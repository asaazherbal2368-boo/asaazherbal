"use client";

/** Browser side of the admin fingerprint / face lock (see /api/admin-lock). */
const SEEN = "asaaz-admin-seen";
export const LOCK_AFTER = 60_000; // away longer than this: ask again

export const markSeen = () => localStorage.setItem(SEEN, String(Date.now()));
export const awayTooLong = () => Date.now() - Number(localStorage.getItem(SEEN) || 0) > LOCK_AFTER;

export async function lockCall(op, response) {
  const res = await fetch("/api/admin-lock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, response }) });
  return res.json();
}

export async function phoneCanLock() {
  return Boolean(await window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.().catch(() => false));
}

/** Shows the phone's own fingerprint / face window. True when the server accepted it. */
export async function unlock() {
  try {
    const start = await lockCall("unlock-start");
    if (!start.ok) return false;
    const { startAuthentication } = await import("@simplewebauthn/browser");
    const response = await startAuthentication({ optionsJSON: start.options });
    const { ok } = await lockCall("unlock-finish", response);
    if (ok) markSeen();
    return Boolean(ok);
  } catch {
    return false; // cancelled, or not recognised
  }
}

export async function turnOn() {
  try {
    const start = await lockCall("on-start");
    if (!start.ok) return false;
    const { startRegistration } = await import("@simplewebauthn/browser");
    const response = await startRegistration({ optionsJSON: start.options });
    const { ok } = await lockCall("on-finish", response);
    if (ok) markSeen();
    return Boolean(ok);
  } catch {
    return false;
  }
}
