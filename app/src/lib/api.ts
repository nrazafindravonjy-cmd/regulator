import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Secure from 'expo-secure-store';
import { Platform } from 'react-native';

// Le stockage sécurisé n’existe pas sur le web : on se rabat alors sur le stockage local.
const SecureStore = Platform.OS === 'web'
  ? { getItemAsync: AsyncStorage.getItem, setItemAsync: AsyncStorage.setItem, deleteItemAsync: AsyncStorage.removeItem }
  : Secure;
import { SyncRecord } from './types';

const DEFAULT_API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8787';
const TOKEN_KEY = 'auth_token';
const URL_KEY = 'api_url';

export async function getApiUrl() {
  return (await SecureStore.getItemAsync(URL_KEY)) ?? DEFAULT_API;
}
export async function setApiUrl(url: string) {
  await SecureStore.setItemAsync(URL_KEY, url.replace(/\/+$/, ''));
}
export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);
export const clearToken = () => SecureStore.deleteItemAsync(TOKEN_KEY);

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${await getApiUrl()}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((body as { error?: string }).error ?? `Erreur ${res.status}`);
  return body as T;
}

/** Renvoie le code de récupération lors d’une création de compte. */
export async function authenticate(mode: 'login' | 'register', email: string, password: string) {
  const { token, recoveryCode } = await call<{ token: string; recoveryCode?: string }>(`/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  return recoveryCode ?? null;
}

/** Mot de passe oublié : renvoie le nouveau code de récupération. */
export async function resetPassword(email: string, recoveryCode: string, newPassword: string) {
  const { token, recoveryCode: next } = await call<{ token: string; recoveryCode: string }>('/auth/reset', {
    method: 'POST',
    body: JSON.stringify({ email, recoveryCode, newPassword }),
  });
  await SecureStore.setItemAsync(TOKEN_KEY, token);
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

export function pull(since: number) {
  return call<{ records: SyncRecord[]; cursor: number }>(`/sync?since=${since}`);
}

export function push(records: SyncRecord[]) {
  return call<{ cursor: number }>('/sync', { method: 'POST', body: JSON.stringify({ records }) });
}
