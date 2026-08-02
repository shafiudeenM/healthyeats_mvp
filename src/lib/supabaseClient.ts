import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client using Vite environment variables.
// VITE_ prefix is required for variables to be exposed to the client bundle.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
