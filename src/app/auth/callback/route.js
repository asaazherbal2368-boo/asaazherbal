import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/drive";

// Email confirmation link lands here.
export async function GET(request) {
  const code = new URL(request.url).searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${siteUrl()}/account`);
  }
  return NextResponse.redirect(`${siteUrl()}/login`);
}
