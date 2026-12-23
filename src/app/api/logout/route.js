import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { lockAgain } from "@/lib/admin-lock";
import { siteUrl } from "@/lib/drive";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

/**
 * Logs out and opens the home page with a full page load. A plain form post, not a server action:
 * it goes from the admin panel to the shop (two separate layouts), and it must also work in a tab
 * that was left open while a new version of the site went live.
 */
export async function POST(request) {
  const home = NextResponse.redirect(`${siteUrl()}/`, 303);
  if (request.headers.get("origin") !== siteUrl()) return home; // only our own buttons may log out
  if (isSupabaseConfigured()) await (await createClient()).auth.signOut().catch(() => {});
  // Also when the login server did not answer: this browser is logged out in any case.
  const store = await cookies();
  store.getAll().filter((c) => /^sb-.+-auth-token/.test(c.name)).forEach((c) => store.delete(c.name));
  await lockAgain();
  return home;
}
