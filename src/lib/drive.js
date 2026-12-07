import "server-only";
import { createAdminClient, isSupabaseConfigured } from "./supabase/server";

// Google Drive storage for product images and videos.
// Scope drive.file = the website can only see files it created itself, nothing else in the Drive.
export const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const FOLDER_NAME = "Asaaz Website Media";

let cachedToken = null; // { token, exp }

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function isDriveAppConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && isSupabaseConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

async function getSecret(key) {
  const db = createAdminClient();
  const { data } = await db.from("app_secrets").select("value").eq("key", key).maybeSingle();
  return data?.value ?? null;
}

async function setSecret(key, value) {
  const db = createAdminClient();
  const { error } = await db.from("app_secrets").upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export async function getDriveStatus() {
  if (!isDriveAppConfigured()) return { configured: false, connected: false };
  const [refresh, folder] = await Promise.all([getSecret("google_refresh_token"), getSecret("google_folder_id")]);
  return { configured: true, connected: Boolean(refresh && folder), folderId: folder };
}

export function buildAuthUrl(state) {
  const p = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${siteUrl()}/api/drive/callback`,
    response_type: "code",
    scope: DRIVE_SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

export async function exchangeCodeAndSave(code) {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${siteUrl()}/api/drive/callback`,
      grant_type: "authorization_code",
    }),
  });
  const json = await res.json();
  if (!res.ok || !json.refresh_token) throw new Error(json.error_description || "Google did not return a refresh token");
  await setSecret("google_refresh_token", json.refresh_token);
  cachedToken = { token: json.access_token, exp: Date.now() + (json.expires_in - 60) * 1000 };
  const folderId = await createFolder();
  await setSecret("google_folder_id", folderId);
}

async function accessToken() {
  if (cachedToken && cachedToken.exp > Date.now()) return cachedToken.token;
  const refresh = await getSecret("google_refresh_token");
  if (!refresh) throw new Error("Google Drive is not connected");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error_description || "Could not refresh Google token");
  cachedToken = { token: json.access_token, exp: Date.now() + (json.expires_in - 60) * 1000 };
  return cachedToken.token;
}

async function createFolder() {
  const token = await accessToken();
  const res = await fetch("https://www.googleapis.com/drive/v3/files?fields=id", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder" }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message || "Could not create Drive folder");
  return json.id;
}

/**
 * Starts a resumable upload. The browser then sends the file straight to Google,
 * so big videos never pass through our server. `origin` lets Google accept the browser upload.
 */
export async function createUploadSession({ name, mimeType, size, origin }) {
  const token = await accessToken();
  const folderId = await getSecret("google_folder_id");
  const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,mimeType,size", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": mimeType,
      "X-Upload-Content-Length": String(size),
      Origin: origin,
    },
    body: JSON.stringify({ name, parents: folderId ? [folderId] : undefined }),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error?.message || "Could not start upload");
  }
  return res.headers.get("location");
}

/** Streams a Drive file (supports Range so videos can seek). */
export async function fetchDriveFile(id, range) {
  const token = await accessToken();
  const headers = { Authorization: `Bearer ${token}` };
  if (range) headers.Range = range;
  return fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, { headers });
}

export async function deleteDriveFile(id) {
  const token = await accessToken();
  await fetch(`https://www.googleapis.com/drive/v3/files/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
}

export async function getDriveUsage() {
  const token = await accessToken();
  const res = await fetch("https://www.googleapis.com/drive/v3/about?fields=storageQuota,user(emailAddress)", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

export const DRIVE_ID_RE = /^[A-Za-z0-9_-]{10,100}$/;
