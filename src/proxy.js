import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const LOGIN_COOKIE = /^sb-.+-auth-token(\.\d+)?$/;

// Runs only on pages that depend on a login (see matcher), so the shop pages never wait for it.
// Keeps the Supabase login fresh and sends logged-out visitors away from private pages.
// Real permission checks happen again on every admin page and action (requireAdmin).
export async function proxy(request) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  let loggedIn = false;
  if (request.cookies.getAll().some((c) => LOGIN_COOKIE.test(c.name))) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    // Renews an expired login, then checks its signature here; no trip to the login server otherwise.
    const { data } = await supabase.auth.getClaims();
    loggedIn = Boolean(data?.claims?.sub);
  }

  const path = request.nextUrl.pathname;
  // The installed app always starts at /admin?source=pwa: ask for the fingerprint or face every time it opens.
  if (loggedIn && path === "/admin" && request.nextUrl.searchParams.get("source") === "pwa") {
    const to = request.nextUrl.clone();
    to.pathname = request.cookies.has("asaaz-lock") ? "/admin-lock" : "/admin";
    to.search = "";
    const start = NextResponse.redirect(to);
    response.cookies.getAll().forEach((c) => start.cookies.set(c));
    start.cookies.delete("asaaz-unlock");
    return start;
  }
  const isPrivate = path === "/admin" || path.startsWith("/admin/") || path.startsWith("/account");
  if (isPrivate && !loggedIn) {
    const login = request.nextUrl.clone();
    login.pathname = path.startsWith("/admin") ? "/admin-login" : "/login";
    login.search = `?next=${encodeURIComponent(path)}`;
    const away = NextResponse.redirect(login);
    response.cookies.getAll().forEach((c) => away.cookies.set(c));
    return away;
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/admin-login", "/admin-lock", "/account/:path*", "/login", "/signup", "/reset-password", "/verify/:code+"],
};
