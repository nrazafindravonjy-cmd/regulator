import * as SecureStore from 'expo-secure-store';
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

export async function authenticate(mode: 'login' | 'register', email: string, password: string) {
  const { token } = await call<{ token: string }>(`/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function pull(since: number) {
  return call<{ records: SyncRecord[]; cursor: number }>(`/sync?since=${since}`);
}

export function push(records: SyncRecord[]) {
  return call<{ cursor: number }>('/sync', { method: 'POST', body: JSON.stringify({ records }) });
}
