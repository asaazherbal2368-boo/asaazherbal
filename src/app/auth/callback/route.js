import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/drive";

// Email confirmation and password-reset links (code flow) land here.
export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  const n = params.get("next");
  const next = typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/account";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${siteUrl()}${next}`);
  }
  return NextResponse.redirect(`${siteUrl()}/login`);
}
