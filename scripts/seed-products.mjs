// Adds the starter product (Fast Smarting Capsules Plus Qahwa) to the database if it is not there yet.
import fs from "node:fs";
import { SEED_PRODUCTS } from "../src/lib/seed.js";
const env = Object.fromEntries(fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const key = env.SUPABASE_SERVICE_ROLE_KEY;
const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
const rows = SEED_PRODUCTS.map(({ id: _id, ...p }) => p);
const res = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/products?on_conflict=slug`, {
  method: "POST",
  headers: { ...headers, Prefer: "resolution=ignore-duplicates,return=minimal" },
  body: JSON.stringify(rows),
});
if (!res.ok) throw new Error(await res.text());
const list = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/products?select=slug`, { headers }).then((r) => r.json());
console.log("products in database:", list.map((p) => p.slug).join(", "));
