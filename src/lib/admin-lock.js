import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createAdminClient } from "./supabase/server";

// Fingerprint / face lock of the admin panel, per phone.
// LOCK: this phone has the lock on (holds the id of its key). UNLOCK: signed proof that it was opened.
// While LOCK is there without a valid UNLOCK, no admin page or action works, whatever the browser does.
export const LOCK = "asaaz-lock";
export const UNLOCK = "asaaz-unlock";
const CHALLENGE = "asaaz-lock-ch";
const UNLOCK_HOURS = 12;

const opts = (maxAge) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", ...(maxAge ? { maxAge } : {}) });
const mac = (text) => crypto.createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY || "").update(`admin-lock:${text}`).digest("base64url");

function sign(purpose, value, seconds) {
  const body = Buffer.from(JSON.stringify([purpose, value, Date.now() + seconds * 1000])).toString("base64url");
  return `${body}.${mac(body)}`;
}
function open(purpose, token) {
  const [body, sig] = String(token || "").split(".");
  if (!body || !sig) return null;
  const good = Buffer.from(mac(body));
  const given = Buffer.from(sig);
  if (good.length !== given.length || !crypto.timingSafeEqual(good, given)) return null;
  const [p, value, until] = JSON.parse(Buffer.from(body, "base64url").toString());
  return p === purpose && until > Date.now() ? value : null;
}

export async function lockState(userId) {
  const store = await cookies();
  const on = store.has(LOCK);
  return { on, open: !on || open("unlock", store.get(UNLOCK)?.value) === userId };
}

/** After the right password, fingerprint or face. No maxAge: also forgotten when the browser closes. */
export async function setUnlocked(userId) {
  (await cookies()).set(UNLOCK, sign("unlock", userId, UNLOCK_HOURS * 3600), opts());
}
export async function lockAgain() {
  (await cookies()).delete(UNLOCK);
}
export async function setDevice(id) {
  const store = await cookies();
  if (id) store.set(LOCK, id, opts(60 * 60 * 24 * 400));
  else store.delete(LOCK);
}
export async function deviceId() {
  return (await cookies()).get(LOCK)?.value ?? null;
}

export async function saveChallenge(kind, challenge) {
  (await cookies()).set(CHALLENGE, sign(kind, challenge, 300), opts(300));
}
/** Each challenge works once in this browser. */
export async function takeChallenge(kind) {
  const store = await cookies();
  const value = open(kind, store.get(CHALLENGE)?.value);
  store.delete(CHALLENGE);
  return value;
}

// Public keys only (nothing secret, never a fingerprint), in the server-only app_secrets table.
const keyName = (userId) => `admin_lock_keys:${userId}`;
export async function getKeys(userId) {
  const { data, error } = await createAdminClient().from("app_secrets").select("value").eq("key", keyName(userId)).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? JSON.parse(data.value) : {};
}
/** Which admin a key belongs to, for the login page (nobody is logged in yet). */
export async function ownerOf(id) {
  if (!id) return null;
  const { data, error } = await createAdminClient().from("app_secrets").select("key, value").like("key", "admin_lock_keys:%");
  if (error) throw new Error(error.message);
  const row = data.find((r) => Object.hasOwn(JSON.parse(r.value), id));
  return row ? row.key.slice(keyName("").length) : null;
}
export async function saveKeys(userId, keys) {
  const { error } = await createAdminClient().from("app_secrets").upsert({ key: keyName(userId), value: JSON.stringify(keys), updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
