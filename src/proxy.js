import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Keeps the Supabase login fresh and sends logged-out visitors away from private pages.
// Real permission checks happen again on every admin page and action (requireAdmin).
export async function proxy(request) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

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

  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const isPrivate = path === "/admin" || path.startsWith("/admin/") || path.startsWith("/account");
  if (isPrivate && !data?.user) {
    const login = request.nextUrl.clone();
    login.pathname = path.startsWith("/admin") ? "/admin-login" : "/login";
    login.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|brand/|icons/|photos/|sw.js|favicon.ico|api/media).*)"],
};
