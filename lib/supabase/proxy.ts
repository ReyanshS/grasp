import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";
import { getSupabaseEnv, type SupabaseEnv } from "@/lib/env";

/**
 * Pages a logged-out visitor may open. API routes are listed too: they check the session themselves
 * and answer 401 as JSON (a redirect to the login page would be an HTML response to a fetch).
 */
const PUBLIC_PATHS = ["/login", "/signup", "/auth/", "/api/"];
/** Pages a logged-in student shouldn't see. */
const LOGGED_OUT_ONLY = ["/login", "/signup"];

function matches(pathname: string, paths: string[]): boolean {
  return paths.some((p) => (p.endsWith("/") ? pathname.startsWith(p) : pathname === p));
}

/**
 * Refreshes the Supabase auth session cookies on every matched request,
 * then sends logged-out visitors to /login and logged-in students away from it.
 * Whether onboarding is done is checked in the tab layout, not here (it needs a DB read).
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  let env: SupabaseEnv;
  try {
    env = getSupabaseEnv();
  } catch (error) {
    // Let the app shell load so the setup error is visible, not a blank page.
    console.error(error instanceof Error ? error.message : error);
    return response;
  }

  const supabase = createServerClient<Database>(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Do not run code between createServerClient and getClaims: it validates
  // the JWT and refreshes the session if needed.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  const redirectTo = !signedIn && !matches(pathname, PUBLIC_PATHS)
    ? "/login"
    : signedIn && matches(pathname, LOGGED_OUT_ONLY)
      ? "/"
      : null;

  if (redirectTo) {
    const url = request.nextUrl.clone();
    url.pathname = redirectTo;
    url.search = "";
    // Remember where a logged-out student was going, so log in can send them back there.
    if (redirectTo === "/login" && pathname !== "/") url.searchParams.set("next", pathname);
    const redirect = NextResponse.redirect(url);
    // Keep any refreshed session cookies on the redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  return response;
}
