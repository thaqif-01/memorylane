import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabaseAnonKey, supabaseUrl } from "./env";

/**
 * Acts as the signed-in organiser (from their session cookie). Every query
 * runs under Row Level Security, so it can only reach that organiser's events.
 */
export async function getUserSupabase(): Promise<SupabaseClient> {
  // Request time only: the auth client compares the session's expiry against
  // the clock, which must never run during a prerender or prefetch.
  await connection();
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The
          // proxy refreshes the session on the next request instead.
        }
      },
    },
  });
}

/** Acts as an anonymous guest: sees only what RLS makes public. No cookies involved. */
export function getAnonSupabase(): SupabaseClient {
  return createClient(supabaseUrl(), supabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Bypasses Row Level Security. Server-only (the import above makes bundling
 * it into client code a build error). Use it only after the caller has been
 * validated: for guest submissions to an active event, and for signing
 * storage URLs.
 */
export function getServiceSupabase(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!key) {
    throw new Error("Supabase is not configured: SUPABASE_SERVICE_ROLE_KEY is missing. See README.md → Supabase setup.");
  }
  return createClient(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
