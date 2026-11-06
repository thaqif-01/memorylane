import "server-only";

import { SupabaseNotConfiguredError } from "@/lib/supabase/env";

/** JSON error response with a message safe to show to guests. */
export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Logs the real cause on the server and returns a generic message. */
export function serverError(error: unknown) {
  console.error(error);
  if (error instanceof SupabaseNotConfiguredError || (error instanceof Error && error.message.startsWith("Supabase is not configured"))) {
    return jsonError("The guestbook isn't connected to its database yet.", 503);
  }
  return jsonError("Something went wrong on our side. Please try again in a moment.", 500);
}

/** Rejects cross-site form posts: browsers always send Origin on POST. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export async function readJson(request: Request, maxBytes = 16 * 1024): Promise<unknown> {
  const text = await request.text();
  if (text.length > maxBytes) throw new RangeError("Request body too large");
  return JSON.parse(text);
}
