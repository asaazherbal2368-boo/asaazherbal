import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/drive";

// Email confirmation and password-reset links (code flow) land here.
export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  const n = params.get("next");
  const next = typeof n === "string" && /^\/(?![\/\\])/.test(n) ? n : "/account";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${siteUrl()}${next}`);
  }
  // A used or expired reset link should say so, not drop the customer on a silent login page.
  return NextResponse.redirect(`${siteUrl()}${next === "/reset-password" ? "/forgot-password?expired=1" : "/login"}`);
}
