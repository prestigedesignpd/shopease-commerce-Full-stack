import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from './environment'

let cachedClient: SupabaseClient | null = null

/**
 * Returns the server-side Supabase client initialized with the SERVICE_ROLE key.
 * NEVER expose this client or key to frontend bundles.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!env.isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env'
    )
  }
  if (!cachedClient) {
    cachedClient = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  }
  return cachedClient
}
