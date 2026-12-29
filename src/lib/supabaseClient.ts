import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readConnection } from './supabaseConnection';

let client: SupabaseClient | null = null;

/** Lazily built so the Supabase SDK stays out of the first-paint bundle. */
export function supabase(): SupabaseClient {
  if (client) return client;
  const connection = readConnection();
  if (!connection) throw new Error('Supabase is not connected.');
  client = createClient(connection.url, connection.anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}