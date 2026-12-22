import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSession } from "@/lib/auth";
import { buildAuthUrl, isDriveAppConfigured, siteUrl } from "@/lib/drive";

export async function GET() {
  const { profile } = await getSession();
  if (profile?.role !== "admin") return NextResponse.redirect(`${siteUrl()}/admin-login?next=/admin/settings`);
  if (!isDriveAppConfigured()) return NextResponse.redirect(`${siteUrl()}/admin/settings?drive=not_configured`);

  const state = crypto.randomBytes(24).toString("hex");
  const res = NextResponse.redirect(buildAuthUrl(state));
  res.cookies.set("drive_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/drive",
    maxAge: 600,
  });
  return res;
}
