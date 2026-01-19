import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;
let supabaseAnonClient: SupabaseClient | null = null;

/**
 * Get or create a Supabase client with service role key
 * Use this for backend services that need full database access
 */
export function getSupabaseClient(): SupabaseClient {
  if (!supabaseClient) {
    const supabaseUrl = process.env['SUPABASE_URL'];
    const supabaseKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables'
      );
    }

    supabaseClient = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return supabaseClient;
}

/**
 * Get or create a Supabase client with anon key
 * Use this for frontend or when RLS should be enforced
 */
export function getSupabaseAnonClient(): SupabaseClient {
  if (!supabaseAnonClient) {
    const supabaseUrl = process.env['SUPABASE_URL'];
    const supabaseKey = process.env['SUPABASE_ANON_KEY'];

    if (!supabaseUrl || !supabaseKey) {
      throw new Error(
        'Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables'
      );
    }

    supabaseAnonClient = createClient(supabaseUrl, supabaseKey);
  }

  return supabaseAnonClient;
}

/**
 * Create a new Supabase client instance
 * Use when you need a fresh client or custom configuration
 */
export function createSupabaseClient(
  url?: string,
  key?: string
): SupabaseClient {
  const supabaseUrl = url || process.env['SUPABASE_URL'];
  const supabaseKey = key || process.env['SUPABASE_SERVICE_ROLE_KEY'];

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase URL or key');
  }

  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Create a Supabase client with a user's JWT token
 * Use for authenticated requests on behalf of a user
 */
export function createSupabaseClientWithToken(token: string): SupabaseClient {
  const supabaseUrl = process.env['SUPABASE_URL'];
  const supabaseKey = process.env['SUPABASE_ANON_KEY'];

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables'
    );
  }

  return createClient(supabaseUrl, supabaseKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });
}

// Re-export SupabaseClient type for convenience
export type { SupabaseClient } from '@supabase/supabase-js';
