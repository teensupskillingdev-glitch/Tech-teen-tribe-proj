// supabase-js with the PUBLISHABLE key, used for sign-in and sessions only.
// Screens never read Supabase tables: all data goes through Express (src/api).
// The SECRET key must never appear here or in any VITE_ variable.
//
// Identical in web/ and admin/: change both copies together.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

function isConfigured(value: string | undefined, key: string | undefined): value is string {
  if (!value || !key || value.includes('<') || key.endsWith('...')) return false
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

/**
 * null until VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY hold real
 * values, so the app still runs on mocks with the placeholder .env.local.
 */
export const supabase: SupabaseClient | null = isConfigured(url, publishableKey)
  ? createClient(url, publishableKey!)
  : null

if (!supabase && import.meta.env.DEV) {
  console.info('[supabase] Not configured: sign-in is off until .env.local has real keys.')
}
