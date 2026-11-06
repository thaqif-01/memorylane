// Public Supabase settings. Both values are safe in the browser: the anon
// (publishable) key only grants what Row Level Security allows.

export const MEMORIES_BUCKET = "memories";

export function supabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new SupabaseNotConfiguredError("NEXT_PUBLIC_SUPABASE_URL");
  return url;
}

export function supabaseAnonKey(): string {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!key) throw new SupabaseNotConfiguredError("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  return key;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
  );
}

/** Public address of the guest site, used for QR codes. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://guestbook.nyoptech.my").replace(/\/+$/, "");
}

export class SupabaseNotConfiguredError extends Error {
  constructor(variable: string) {
    super(`Supabase is not configured: ${variable} is missing. See README.md → Supabase setup.`);
    this.name = "SupabaseNotConfiguredError";
  }
}
