import { z } from "zod";
import { getSession } from "@/lib/auth";
import { hasReviewed } from "@/lib/data";

/** The logged-in buyer, for the ready-made shop pages: checkout details, and whether a review is still open. */
export async function GET(request) {
  const { user, profile } = await getSession();
  const headers = { "Cache-Control": "private, no-store" };
  if (!user || !profile) return Response.json(null, { headers });
  const isBuyer = profile.role === "customer";
  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("product"));
  return Response.json(
    {
      name: profile.full_name || "",
      phone: profile.phone || "",
      isBuyer,
      reviewed: isBuyer && id.success ? await hasReviewed(id.data, user.id) : false,
    },
    { headers },
  );
}
