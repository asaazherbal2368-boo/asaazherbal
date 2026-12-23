"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import SubmitButton from "@/components/SubmitButton";
import { unlock } from "@/lib/use-lock";

/** Asks for the fingerprint or face at once; the button is there if the phone waits for a tap. */
export default function UnlockPanel({ onOpen, next = "/admin", login = false }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const asked = useRef(false);

  const ask = useCallback(async () => {
    setBusy(true);
    if (await unlock(login ? "login" : "unlock")) {
      if (onOpen) onOpen();
      else window.location.replace(next);
      return;
    }
    setBusy(false);
    setFailed(true);
  }, [login, next, onOpen]);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    queueMicrotask(ask);
  }, [ask]);

  return (
    <div className="grid gap-4 text-center">
      <p className="text-ink/75">{failed ? `Not opened. Tap the button to try again${login ? ", or use your password" : ""}.` : `Use your fingerprint or face to ${login ? "log in" : "open"}.`}</p>
      <SubmitButton type="button" className="btn-gold w-full justify-center" loading={busy} onClick={ask}>{login ? "Login with fingerprint / face" : "Unlock"}</SubmitButton>
    </div>
  );
}
