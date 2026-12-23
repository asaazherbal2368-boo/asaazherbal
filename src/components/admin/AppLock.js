"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { awayTooLong, lockCall, markSeen } from "@/lib/use-lock";
import UnlockPanel from "./UnlockPanel";

/** Covers the open page after a minute away. The page stays underneath, so nothing typed is lost. */
export default function AppLock() {
  const path = usePathname();
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (locked) return;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      if (awayTooLong()) {
        setLocked(true);
        lockCall("lock").catch(() => {});
      } else markSeen();
    };
    const seen = () => (document.visibilityState === "hidden" ? markSeen() : check());
    queueMicrotask(check);
    const timer = setInterval(check, 15_000);
    document.addEventListener("visibilitychange", seen);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [locked]);

  if (!locked) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-leaf-900 px-4 print:hidden" role="dialog" aria-modal="true" aria-label="Admin locked">
      <div className="card w-full max-w-sm p-8">
        <h2 className="mb-4 text-center text-2xl font-bold text-leaf-800">Admin locked</h2>
        <UnlockPanel onOpen={() => setLocked(false)} />
        <a href={`/admin-lock?next=${encodeURIComponent(path)}`} className="mt-5 block text-center text-sm font-semibold text-leaf-700 underline">Use password instead</a>
      </div>
    </div>
  );
}
