import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { buildAuthUrl, isDriveAppConfigured, siteUrl } from "@/lib/drive";

export async function GET() {
  await requireAdmin();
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
