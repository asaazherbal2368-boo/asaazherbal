import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { lockState } from "./admin-lock";
import { createClient, isSupabaseConfigured } from "./supabase/server";

/**
 * Returns { user, profile } for the current visitor, or nulls. Asked once per request, however many
 * parts of the page need it. The login token's signature is checked here with Supabase's public key,
 * without a call to the login server; the role always comes fresh from the database.
 */
export const getSession = cache(async function getSession() {
  if (!isSupabaseConfigured()) return { user: null, profile: null };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return { user: null, profile: null };
  const user = { id: claims.sub, email: claims.email };
  const { data: profile } = await supabase.from("profiles").select("id, full_name, phone, role").eq("id", user.id).single();
  return { user, profile: profile ?? null };
});

export async function requireUser(next = "/account") {
  const s = await getSession();
  if (!s.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (s.profile?.role === "admin") redirect("/admin"); // buyer pages are for buyers
  return s;
}

/** Every admin page and admin action calls this — the proxy check alone is not trusted. */
export async function requireAdmin() {
  const s = await getSession();
  if (s.profile?.role !== "admin") redirect("/admin-login");
  if (!(await lockState(s.user.id)).open) redirect("/admin-lock");
  return s;
}

/** For server actions: throws when not the admin; a locked phone goes to the lock page. */
export async function assertAdmin() {
  const s = await getSession();
  if (!s.user || s.profile?.role !== "admin") throw new Error("Not allowed");
  if (!(await lockState(s.user.id)).open) redirect("/admin-lock");
  return s;
}
