import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/drive";

const TYPES = ["recovery", "signup", "email", "invite", "magiclink", "email_change"];

// Links in Supabase emails land here: /auth/confirm?token_hash=...&type=recovery
// Works in any browser (no code verifier needed), unlike the code flow in /auth/callback.
export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const token_hash = params.get("token_hash");
  const type = params.get("type");
  if (token_hash && TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) return NextResponse.redirect(`${siteUrl()}${type === "recovery" ? "/reset-password" : "/account"}`);
  }
  return NextResponse.redirect(`${siteUrl()}${type === "signup" || type === "email" ? "/login?expired=1" : "/forgot-password?expired=1"}`);
}
