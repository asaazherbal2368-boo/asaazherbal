// One-time Supabase setup. Reads SUPABASE_ACCESS_TOKEN from web/.env.local (or the environment), then:
//   1. finds your Supabase project
//   2. copies its URL + keys into web/.env.local
//   3. creates all tables, security rules and functions (supabase/schema.sql)
//   4. sets the login redirect URLs
//   5. (optional) makes an account admin:  node scripts/setup-supabase.mjs --admin owner@email.com
// Usage (from the web folder):  node scripts/setup-supabase.mjs [--project <ref>] [--site https://your-domain] [--admin email]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.local");
const API = "https://api.supabase.com/v1";

function readEnv() {
  if (!fs.existsSync(envPath)) return {};
  return Object.fromEntries(
    fs
      .readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .filter((l) => l.trim() && !l.trim().startsWith("#") && l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
  );
}

function writeEnv(updates) {
  let text = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : fs.readFileSync(path.join(root, ".env.example"), "utf8");
  for (const [k, v] of Object.entries(updates)) {
    const re = new RegExp(`^${k}=.*$`, "m");
    text = re.test(text) ? text.replace(re, `${k}=${v}`) : `${text.trimEnd()}\n${k}=${v}\n`;
  }
  fs.writeFileSync(envPath, text);
}

const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const env = readEnv();
const token = process.env.SUPABASE_ACCESS_TOKEN || env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error("No SUPABASE_ACCESS_TOKEN. Create one at https://supabase.com/dashboard/account/tokens and add it to web/.env.local");
  process.exit(1);
}

async function api(method, p, body) {
  const res = await fetch(`${API}${p}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  if (!res.ok) throw new Error(`${method} ${p} → ${res.status}: ${typeof json === "string" ? json : JSON.stringify(json)}`);
  return json;
}

const sql = (query) => api("POST", `/projects/${ref}/database/query`, { query });

// 1. project
const projects = await api("GET", "/projects");
let ref = arg("project");
if (!ref) {
  if (projects.length === 1) ref = projects[0].id || projects[0].ref;
  else {
    console.log("Projects on this account:");
    projects.forEach((p) => console.log(`  ${p.id || p.ref}  ${p.name}  (${p.region})`));
    console.error("More than one project: run again with --project <ref>");
    process.exit(1);
  }
}
const project = projects.find((p) => (p.id || p.ref) === ref);
console.log(`✓ Project: ${project?.name || ref}`);

// 2. keys → .env.local
const keys = await api("GET", `/projects/${ref}/api-keys?reveal=true`);
const pick = (...names) => keys.find((k) => names.includes(k.name) || names.includes(k.type))?.api_key;
const anon = pick("anon") || pick("publishable");
const service = pick("service_role") || pick("secret");
if (!anon || !service) throw new Error("Could not read the project's API keys");
const site = (arg("site") || env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
writeEnv({
  NEXT_PUBLIC_SITE_URL: site,
  NEXT_PUBLIC_SUPABASE_URL: `https://${ref}.supabase.co`,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: anon,
  SUPABASE_SERVICE_ROLE_KEY: service,
});
console.log("✓ Keys saved to web/.env.local");

// 3. schema
await sql(fs.readFileSync(path.join(root, "supabase", "schema.sql"), "utf8"));
console.log("✓ Database tables, security rules and functions created");

// 4. auth URLs
const redirects = new Set([`${site}/auth/callback`, "http://localhost:3000/auth/callback"]);
await api("PATCH", `/projects/${ref}/config/auth`, {
  site_url: site,
  uri_allow_list: [...redirects].join(","),
});
console.log(`✓ Login redirect URLs set for ${site}`);

// 5. admin
const adminEmail = arg("admin");
if (adminEmail) {
  if (!/^[^\s@'"]+@[^\s@'"]+\.[^\s@'"]+$/.test(adminEmail)) throw new Error("Bad email");
  // Only one admin can exist: the database refuses this if there is already another one (profiles_only_one_admin).
  const rows = await sql(
    `update public.profiles set role = 'admin' where id = (select id from auth.users where lower(email) = lower('${adminEmail}')) returning id;`,
  );
  console.log(rows.length ? `✓ ${adminEmail} is now admin` : `! No account with ${adminEmail} yet — sign up on the site first, then run again with --admin`);
}
console.log("Done. Restart the dev server (npm run dev).");
