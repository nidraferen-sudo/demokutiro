import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() || '';
const demoEnvRaw = (import.meta.env.VITE_DEMO_MODE as string | undefined)?.trim();

// Default to isolated demo mode unless explicitly set to 'false' AND Supabase URL/Key are configured.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const isDemoMode = demoEnvRaw === 'false' ? false : true;

export const runtimeModeLabel = isDemoMode
  ? 'DEMO · SYNTHETIC DATA'
  : isSupabaseConfigured
    ? 'PRODUCTION · SUPABASE'
    : 'PRODUCTION UNCONFIGURED · SUPABASE REQUIRED';

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
