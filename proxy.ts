import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Keeps organiser sessions fresh: Supabase access tokens are short-lived, and
// Server Components can't write cookies, so the refresh happens here before
// the page renders. This is not the access check itself; every admin page and
// action verifies the organiser on the server, and RLS checks again.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // Validates the token and refreshes it if needed.
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // Only organiser pages and APIs need a session; guest pages stay untouched.
  matcher: ["/:slug/admin/:path*", "/api/events/:slug/admin/:path*"],
};
