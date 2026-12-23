import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSession } from "@/lib/auth";
import { lockState } from "@/lib/admin-lock";
import { exchangeCodeAndSave, siteUrl } from "@/lib/drive";

export async function GET(request) {
  const back = (q) => {
    const res = NextResponse.redirect(`${siteUrl()}/admin/settings?drive=${q}`);
    res.cookies.delete({ name: "drive_oauth_state", path: "/api/drive" });
    return res;
  };

  const { user, profile } = await getSession();
  if (profile?.role !== "admin" || !(await lockState(user.id)).open) return back("forbidden");

  const url = new URL(request.url);
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code");
  const saved = request.cookies.get("drive_oauth_state")?.value || "";
  const ok =
    saved.length === state.length && saved.length > 0 && crypto.timingSafeEqual(Buffer.from(saved), Buffer.from(state));
  if (!ok || !code) return back("bad_state");

  try {
    await exchangeCodeAndSave(code);
    return back("connected");
  } catch (e) {
    console.error("drive callback", e.message);
    return back("error");
  }
}
