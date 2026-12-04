import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

function isConfiguredValue(value: string, placeholderPrefix: string): boolean {
  return Boolean(value) && !value.startsWith(placeholderPrefix)
}

export const isSupabaseConfigured =
  isConfiguredValue(supabaseUrl, 'https://your-project') &&
  isConfiguredValue(supabaseAnonKey, 'your-anon-key') &&
  /^https?:\/\//i.test(supabaseUrl)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null
