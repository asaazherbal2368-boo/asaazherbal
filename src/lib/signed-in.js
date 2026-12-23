"use client";
import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const LOGIN_COOKIE = /(?:^|;\s*)sb-[\w-]+?-auth-token(?:\.\d+)?=/;
const never = () => () => {};

export const hasLoginCookie = () => LOGIN_COOKIE.test(document.cookie);

/** Who is logged in (see /api/viewer), or null. */
export async function fetchViewer(productId = "") {
  const res = await fetch(`/api/viewer?product=${productId}`).catch(() => null);
  return res?.ok ? res.json() : null;
}

/**
 * Is someone logged in on this browser? Only decides which button or form to show:
 * the server checks the real login on every private page and action.
 */
export function useSignedIn() {
  usePathname(); // look again after every page change, e.g. right after login or logout
  return useSyncExternalStore(never, hasLoginCookie, () => false);
}
