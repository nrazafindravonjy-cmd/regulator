import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Secure from 'expo-secure-store';
import { Platform } from 'react-native';

// Le stockage sécurisé n’existe pas sur le web : on se rabat alors sur le stockage local.
const SecureStore = Platform.OS === 'web'
  ? { getItemAsync: AsyncStorage.getItem, setItemAsync: AsyncStorage.setItem, deleteItemAsync: AsyncStorage.removeItem }
  : Secure;
import { SyncRecord } from './types';

const DEFAULT_API = process.env.EXPO_PUBLIC_API_URL ?? 'https://my-phd-journey-api.n-razafindravonjy.workers.dev';
const TOKEN_KEY = 'auth_token';
const URL_KEY = 'api_url';
const EMAIL_KEY = 'account_email';
const ACCOUNT_KEY = 'account_id';
/** Adresse du dernier compte connecté sur cet appareil. */
export const lastEmail = () => SecureStore.getItemAsync(EMAIL_KEY);
/** Serveur + e-mail : changer de serveur avec le même e-mail est aussi un autre compte (autre curseur). */
export const lastAccount = () => SecureStore.getItemAsync(ACCOUNT_KEY);
export const accountId = async (email: string) => `${await getApiUrl()}|${email.trim().toLowerCase()}`;
// L’e-mail (pas le jeton) est aussi gardé hors du coffre : la sauvegarde Android le restaure après une réinstallation.
const HINT_KEY = 'login_hint';
export const loginHint = () => AsyncStorage.getItem(HINT_KEY).catch(() => null);
async function remember(token: string, email: string) {
  await AsyncStorage.setItem(HINT_KEY, email.trim().toLowerCase()).catch(() => {});
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(EMAIL_KEY, email.trim().toLowerCase());
  await SecureStore.setItemAsync(ACCOUNT_KEY, await accountId(email));
}

export async function getApiUrl() {
  return (await SecureStore.getItemAsync(URL_KEY)) ?? DEFAULT_API;
}
export async function setApiUrl(url: string) {
  await SecureStore.setItemAsync(URL_KEY, url.replace(/\/+$/, ''));
}
export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);
export const clearToken = () => SecureStore.deleteItemAsync(TOKEN_KEY);

/** Erreur HTTP avec son code (401 : session expirée ou révoquée). */
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  // Délai maximal : une connexion instable ne doit pas bloquer la synchronisation indéfiniment.
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  let res: Response;
  try {
    res = await fetch(`${await getApiUrl()}${path}`, {
    ...init,
    signal: ctrl.signal,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  } catch (e) {
    throw new ApiError(ctrl.signal.aborted ? 'Le serveur ne répond pas. Vérifie ta connexion.' : 'Connexion impossible. Tes données restent sur l’appareil et seront envoyées plus tard.', 0);
  } finally {
    clearTimeout(timer);
  }
  const fresh = res.headers.get('X-Refresh-Token');
  if (fresh && res.ok) await SecureStore.setItemAsync(TOKEN_KEY, fresh);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((body as { error?: string }).error ?? `Erreur ${res.status}`, res.status);
  return body as T;
}

/** Renvoie le code de récupération lors d’une création de compte. */
export async function authenticate(mode: 'login' | 'register', email: string, password: string) {
  const { token, recoveryCode } = await call<{ token: string; recoveryCode?: string }>(`/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  await remember(token, email);
  return recoveryCode ?? null;
}

/** Mot de passe oublié : renvoie le nouveau code de récupération. */
export async function resetPassword(email: string, recoveryCode: string, newPassword: string) {
  const { token, recoveryCode: next } = await call<{ token: string; recoveryCode: string }>('/auth/reset', {
    method: 'POST',
    body: JSON.stringify({ email, recoveryCode, newPassword }),
  });
  await remember(token, email);
  return next;
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const { token } = await call<{ token: string }>('/account/password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) });
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function regenerateRecovery(password: string) {
  return (await call<{ recoveryCode: string }>('/account/recovery', { method: 'POST', body: JSON.stringify({ password }) })).recoveryCode;
}

/** Crée un nouveau lien de lecture seule (l’ancien cesse de fonctionner) et renvoie son adresse complète. */
export async function createShareLink() {
  const { path } = await call<{ path: string }>('/account/share', { method: 'POST' });
  return `${await getApiUrl()}${path}`;
}
export async function revokeShareLink() {
  await call('/account/share', { method: 'DELETE' });
}

export async function deleteAccount(password: string) {
  await call('/account', { method: 'DELETE', body: JSON.stringify({ password }) });
}

export const privacyUrl = async () => `${await getApiUrl()}/privacy`;

/** Récupère tout ce qui a changé depuis le curseur, page par page. */
export async function pull(since: number) {
  const records: SyncRecord[] = [];
  let cursor = since;
  for (let i = 0; i < 1000; i++) {
    const page = await call<{ records: SyncRecord[]; cursor: number; more?: boolean }>(`/sync?since=${cursor}`);
    records.push(...page.records);
    cursor = page.cursor;
    if (!page.more) break;
  }
  return { records, cursor };
}

/** Envoie les modifications par lots (le serveur en accepte 500 au plus par envoi). */
export async function push(records: SyncRecord[]) {
  for (let i = 0; i < records.length; i += 400) {
    await call<{ cursor: number }>('/sync', { method: 'POST', body: JSON.stringify({ records: records.slice(i, i + 400) }) });
  }
}
