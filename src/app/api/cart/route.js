import { z } from "zod";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/server";

const Ids = z.array(z.string().uuid()).min(1).max(20);

/**
 * Latest catalogue data for the items in a cart (public fields only): /api/cart?ids=a,b
 * A plain request, not a server action: actions hold up page changes and empty the browser's page cache.
 */
export async function GET(request) {
  const ids = Ids.safeParse((new URL(request.url).searchParams.get("ids") || "").split(","));
  if (!ids.success || !isSupabaseConfigured()) return Response.json({ error: "invalid" }, { status: 400 });
  const { data, error } = await createPublicClient()
    .from("products")
    .select("id, slug, name, price, images, sold_out, options")
    .in("id", ids.data)
    .eq("is_published", true);
  if (error) return Response.json({ error: "server" }, { status: 503 });
  return Response.json(data, { headers: { "Cache-Control": "no-store" } });
}
