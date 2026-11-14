import "server-only";

// A small in-memory rate limit for booking requests: at most LIMIT requests
// per address in WINDOW_MS. Serverless functions keep this per instance, so it
// slows down floods rather than guaranteeing a hard cap; a shared store
// (for example Upstash or Vercel Firewall rules) would make it global.

const WINDOW_MS = 15 * 60 * 1000;
const LIMIT = 5;
const MAX_TRACKED = 5000;

const hits = new Map<string, { count: number; resetAt: number }>();

/** The caller's IP from Vercel's forwarding headers. */
export function clientAddress(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/** Records a request and returns the seconds to wait, or 0 when allowed. */
export function rateLimit(key: string, now = Date.now()): number {
  if (hits.size > MAX_TRACKED) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    if (hits.size > MAX_TRACKED) hits.clear();
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return 0;
  }
  entry.count += 1;
  return entry.count > LIMIT ? Math.ceil((entry.resetAt - now) / 1000) : 0;
}
