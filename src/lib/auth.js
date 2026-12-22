import "server-only";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "./supabase/server";

/** Returns { user, profile } for the current visitor, or nulls. Always verified with Supabase Auth. */
export async function getSession() {
  if (!isSupabaseConfigured()) return { user: null, profile: null };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data?.user ?? null;
  if (!user) return { user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("id, full_name, phone, role").eq("id", user.id).single();
  return { user, profile: profile ?? null };
}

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
  return s;
}

/** For server actions: throws instead of redirecting. */
export async function assertAdmin() {
  const s = await getSession();
  if (!s.user || s.profile?.role !== "admin") throw new Error("Not allowed");
  return s;
}
