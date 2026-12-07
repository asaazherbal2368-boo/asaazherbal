// Checks the shop's security rules against the live Supabase project, then removes its test data.
// Usage (from the web folder):  node scripts/smoke-test.mjs   [--site http://localhost:3000]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = Object.fromEntries(
  fs
    .readFileSync(path.join(root, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE = env.SUPABASE_SERVICE_ROLE_KEY;
const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const siteArg = process.argv.indexOf("--site");
const SITE = siteArg > 0 ? process.argv[siteArg + 1] : null;

const h = (key, extra = {}) => ({ apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...extra });
const rest = (key, p, opts = {}) => fetch(`${URL_}/rest/v1/${p}`, { ...opts, headers: { ...h(key, { Prefer: "return=representation" }), ...(opts.headers || {}) } });

let pass = 0;
let fail = 0;
function check(name, ok, detail = "") {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}${!ok && detail ? ` — ${detail}` : ""}`);
}

const slug = `smoke-test-${Date.now()}`;
const created = { products: [], orders: [], files: [] };

async function order(body) {
  const r = await rest(SERVICE, "orders", { method: "POST", body: JSON.stringify({ name: "Smoke Test", phone: "03001234567", quantity: 1, ...body }) });
  const j = await r.json();
  if (r.ok) created.orders.push(j[0].id);
  return { ok: r.ok, row: r.ok ? j[0] : null, error: r.ok ? null : j.message };
}

try {
  // Fees the database will use.
  const s = await (await rest(SERVICE, "site_settings?id=eq.1&select=data")).json();
  const fees = { local: Number(s[0]?.data?.delivery?.local ?? 200), other: Number(s[0]?.data?.delivery?.other ?? 300) };

  const pr = await rest(SERVICE, "products", {
    method: "POST",
    body: JSON.stringify({ slug, name: { en: "Smoke test product" }, price: 1000, is_published: true, images: [] }),
  });
  const product = (await pr.json())[0];
  created.products.push(product.id);
  const sp = await rest(SERVICE, "products", {
    method: "POST",
    body: JSON.stringify({ slug: `${slug}-sold`, name: { en: "Sold out test" }, price: 500, is_published: true, sold_out: true, images: [] }),
  });
  const sold = (await sp.json())[0];
  created.products.push(sold.id);

  // 1. Cash on delivery: subtotal + zone fee.
  const cod = await order({ zone: "local", city: "Lahore", address: "Test street 1", payment_method: "cod", items: [{ product_id: product.id, quantity: 2 }] });
  check("COD order saved with subtotal + delivery fee", cod.ok && Number(cod.row.total) === 2000 + fees.local && cod.row.payment_status === "cod", cod.error || JSON.stringify(cod.row?.total));

  // 3. Fake prices are ignored.
  const fake = await order({ zone: "pickup", payment_method: "cod", total: 1, subtotal: 1, items: [{ product_id: product.id, quantity: 1, price: 1, line_total: 1 }] });
  check("Fake prices from the browser are replaced by real prices", fake.ok && Number(fake.row.total) === 1000 && Number(fake.row.items[0].price) === 1000, fake.error);

  // 4. Advance payment without a real receipt is refused.
  const noProof = await order({ zone: "other", city: "Karachi", address: "Test street 2", payment_method: "transfer", payment_proof_path: "2026-12/does-not-exist.jpg", items: [{ product_id: product.id, quantity: 1 }] });
  check("Advance payment without an uploaded receipt is refused", !noProof.ok && /receipt/.test(noProof.error || ""), noProof.error);

  // 2. Advance payment with a receipt in the private bucket.
  const file = `smoke/${Date.now()}.png`;
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082", "hex");
  const up = await fetch(`${URL_}/storage/v1/object/payment-proofs/${file}`, { method: "POST", headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "image/png" }, body: png });
  if (up.ok) created.files.push(file);
  const withProof = await order({ zone: "other", city: "Karachi", address: "Test street 3", payment_method: "transfer", payment_proof_path: file, items: [{ product_id: product.id, quantity: 1 }] });
  check("Advance payment with receipt → awaiting verification", withProof.ok && withProof.row.payment_status === "awaiting_verification" && Number(withProof.row.total) === 1000 + fees.other, withProof.error);

  // Sold-out, unknown products and bad quantities are refused.
  const so = await order({ zone: "pickup", payment_method: "cod", items: [{ product_id: sold.id, quantity: 1 }] });
  check("Sold-out product is refused", !so.ok, so.error);
  const bq = await order({ zone: "pickup", payment_method: "cod", items: [{ product_id: product.id, quantity: 21 }] });
  check("Quantity above 20 is refused", !bq.ok, bq.error);
  const unk = await order({ zone: "pickup", payment_method: "cod", items: [{ product_id: "00000000-0000-0000-0000-000000000000", quantity: 1 }] });
  check("Unknown product is refused", !unk.ok, unk.error);

  // 5. Visitors (anon key).
  const ro = await rest(ANON, "orders?select=id&limit=5");
  const roj = await ro.json();
  check("Visitor cannot read orders", !ro.ok || (Array.isArray(roj) && roj.length === 0), JSON.stringify(roj).slice(0, 120));
  const rp = await rest(ANON, "products?select=id&limit=1");
  check("Visitor can read products", rp.ok);
  const wp = await rest(ANON, "products", { method: "POST", body: JSON.stringify({ slug: `${slug}-hack`, name: { en: "x" } }) });
  check("Visitor cannot add products", !wp.ok);
  const up2 = await rest(ANON, `products?id=eq.${product.id}`, { method: "PATCH", body: JSON.stringify({ price: 1 }) });
  const up2j = await up2.json().catch(() => []);
  check("Visitor cannot change prices", !up2.ok || (Array.isArray(up2j) && up2j.length === 0));
  const oi = await rest(ANON, "orders", { method: "POST", body: JSON.stringify({ name: "x", phone: "03001234567", quantity: 1, zone: "pickup", payment_method: "cod", items: [{ product_id: product.id, quantity: 1 }] }) });
  check("Visitor cannot write orders directly (only through the website server)", !oi.ok);
  const rr = await fetch(`${URL_}/storage/v1/object/payment-proofs/${file}`, { headers: { apikey: ANON, Authorization: `Bearer ${ANON}` } });
  check("Visitor cannot open receipts", !rr.ok);
  const rm = await rest(ANON, "messages?select=id&limit=1");
  const rmj = await rm.json();
  check("Visitor cannot read contact messages", !rm.ok || (Array.isArray(rmj) && rmj.length === 0));
  const ras = await rest(ANON, "app_secrets?select=key&limit=1");
  const rasj = await ras.json();
  check("Visitor cannot read server secrets", !ras.ok || (Array.isArray(rasj) && rasj.length === 0));

  // 9. Cleanup endpoint refuses a wrong secret.
  if (SITE) {
    const c = await fetch(`${SITE}/api/cron/cleanup`, { headers: { Authorization: "Bearer wrong-secret-wrong-secret" } });
    check("Cleanup endpoint refuses a wrong secret", c.status === 401, String(c.status));
  }
} catch (e) {
  fail++;
  console.error("✗ Test crashed:", e.message);
} finally {
  if (created.orders.length) await rest(SERVICE, `orders?id=in.(${created.orders.join(",")})`, { method: "DELETE" });
  if (created.files.length)
    await fetch(`${URL_}/storage/v1/object/payment-proofs`, { method: "DELETE", headers: h(SERVICE), body: JSON.stringify({ prefixes: created.files }) });
  if (created.products.length) await rest(SERVICE, `products?id=in.(${created.products.join(",")})`, { method: "DELETE" });
  console.log(`\n${pass} passed, ${fail} failed. Test data removed.`);
  process.exit(fail ? 1 : 0);
}
