import { DRIVE_ID_RE, fetchDriveFile } from "@/lib/drive";

// Serves product images/videos stored in Google Drive. Files stay private in Drive;
// only files this website uploaded can be read (drive.file scope).
export async function GET(request, { params }) {
  const { id } = await params;
  if (!DRIVE_ID_RE.test(id)) return new Response("Not found", { status: 404 });

  try {
    const range = request.headers.get("range");
    const upstream = await fetchDriveFile(id, range);
    if (!upstream.ok && upstream.status !== 206) return new Response("Not found", { status: 404 });

    const type = upstream.headers.get("content-type") || "application/octet-stream";
    if (!/^(image|video)\//.test(type)) return new Response("Not found", { status: 404 });

    const headers = new Headers({
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
      "Accept-Ranges": "bytes",
      "X-Content-Type-Options": "nosniff",
    });
    for (const h of ["content-length", "content-range"]) {
      const v = upstream.headers.get(h);
      if (v) headers.set(h, v);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
