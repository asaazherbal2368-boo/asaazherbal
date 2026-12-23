import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { lockState } from "@/lib/admin-lock";
import { createUploadSession, getDriveStatus } from "@/lib/drive";
import { rateLimit } from "@/lib/ratelimit";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm", "video/quicktime"];
const MAX_IMAGE = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO = 500 * 1024 * 1024; // 500 MB

const Body = z.object({
  name: z.string().trim().min(1).max(150),
  mimeType: z.enum(ALLOWED),
  size: z.number().int().positive(),
});

export async function POST(request) {
  const { user, profile } = await getSession();
  if (profile?.role !== "admin" || !(await lockState(user.id)).open) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (!(await rateLimit("upload", 60, 60_000))) return NextResponse.json({ error: "Too many uploads" }, { status: 429 });

  // Only accept requests made from our own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || new URL(origin).host !== host) return NextResponse.json({ error: "Bad origin" }, { status: 403 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unsupported file" }, { status: 400 });
  const { name, mimeType, size } = parsed.data;
  const max = mimeType.startsWith("video/") ? MAX_VIDEO : MAX_IMAGE;
  if (size > max) return NextResponse.json({ error: "File is too large" }, { status: 413 });

  const status = await getDriveStatus();
  if (!status.connected) return NextResponse.json({ error: "Google Drive is not connected yet (Admin → Settings)" }, { status: 409 });

  try {
    const safeName = name.replace(/[^\w.\- ]+/g, "_");
    const uploadUrl = await createUploadSession({ name: safeName, mimeType, size, origin });
    return NextResponse.json({ uploadUrl });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
