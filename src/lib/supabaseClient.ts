import { createClient } from "@supabase/supabase-js"

// These values are loaded from your .env.local file
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL as string
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string

// Create a single Supabase client to use across your app
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)