"use client";
import { useEffect } from "react";

/** Admin only: makes the panel installable. */
export function RegisterAdminApp() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin" }).catch(() => {});
  }, []);
  return null;
}

/** Shop: removes the app helper that earlier versions of the site installed for buyers. */
export function RemoveOldApp() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .getRegistrations()
      .then((all) => all.filter((r) => new URL(r.scope).pathname === "/").forEach((r) => r.unregister()))
      .catch(() => {});
  }, []);
  return null;
}
