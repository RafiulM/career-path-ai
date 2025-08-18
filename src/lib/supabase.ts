import { createClient } from '@supabase/supabase-js';
import { useSession } from '@clerk/nextjs';

// Ensure these environment variables are set in your .env.local file
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Create a Supabase client that can use Clerk session tokens
export function createClerkSupabaseClient() {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
    },
  });
}

// Create a Supabase client that uses Clerk session tokens
export function createClerkSupabaseClientWithAuth(getToken: () => Promise<string | null>) {
  return createClient(supabaseUrl, supabaseAnonKey, {
    accessToken: async () => {
      // Get the Clerk JWT token
      const token = await getToken();
      
      // Return the token
      return token
    },
  });
}

// Default Supabase client (for public data)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);