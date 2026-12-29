import { readJson, removeKey, writeJson } from './localStore';

const CONNECTION_KEY = 'gsplay.v1.connection';

export interface SupabaseConnection {
  url: string;
  anonKey: string;
}

const envUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export const envConnection: SupabaseConnection | null =
  envUrl && envKey ? { url: envUrl, anonKey: envKey } : null;

export function readConnection(): SupabaseConnection | null {
  if (envConnection) return envConnection;
  const stored = readJson<SupabaseConnection | null>(CONNECTION_KEY, null);
  if (!stored || !stored.url || !stored.anonKey) return null;
  return stored;
}

export function saveConnection(connection: SupabaseConnection): void {
  writeJson(CONNECTION_KEY, connection);
}

export function clearConnection(): void {
  removeKey(CONNECTION_KEY);
}

export function hasSupabaseConfig(): boolean {
  return readConnection() !== null;
}