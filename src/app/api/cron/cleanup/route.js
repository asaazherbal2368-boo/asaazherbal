import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

// Deletes receipt images 30 days after their order was placed (the order itself stays, or the
// admin totals would shrink every month),
// plus any receipt file older than 30 days that no order points to.
// Called daily by Vercel Cron (vercel.json) with "Authorization: Bearer <CRON_SECRET>".
const DAYS = 30;

function authorized(request) {
  const secret = process.env.CRON_SECRET || "";
  const given = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (secret.length < 16 || given.length !== secret.length) return false;
  return crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
}

export async function GET(request) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const db = createAdminClient();
  const cutoff = new Date(Date.now() - DAYS * 86_400_000).toISOString();

  const { data: old, error } = await db.from("orders").select("id, payment_proof_path").not("payment_proof_path", "is", null).lt("created_at", cutoff).limit(1000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const files = old.map((o) => o.payment_proof_path);
  if (files.length) await db.storage.from("payment-proofs").remove(files);
  if (old.length) await db.from("orders").update({ payment_proof_path: null }).in("id", old.map((o) => o.id));

  // Orphan receipts (upload succeeded but the order was refused or deleted another way).
  const { data: keep } = await db.from("orders").select("payment_proof_path").not("payment_proof_path", "is", null);
  const used = new Set((keep || []).map((o) => o.payment_proof_path));
  const orphans = [];
  const { data: folders } = await db.storage.from("payment-proofs").list("", { limit: 1000 });
  for (const f of folders || []) {
    if (f.id) continue; // a file at the top level — not used by the site
    const { data: inner } = await db.storage.from("payment-proofs").list(f.name, { limit: 1000 });
    for (const file of inner || []) {
      const path = `${f.name}/${file.name}`;
      if (!used.has(path) && file.created_at && file.created_at < cutoff) orphans.push(path);
    }
  }
  if (orphans.length) await db.storage.from("payment-proofs").remove(orphans);

  return NextResponse.json({ clearedOrders: old.length, deletedFiles: files.length + orphans.length });
}
