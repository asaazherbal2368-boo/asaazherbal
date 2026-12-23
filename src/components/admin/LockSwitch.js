"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SubmitButton from "@/components/SubmitButton";
import { lockCall, phoneCanLock, turnOn } from "@/lib/use-lock";

/** Turns the lock on or off for this phone. `invite`: the short version on the dashboard, only where it can be used. */
export default function LockSwitch({ on, invite = false }) {
  const router = useRouter();
  const [can, setCan] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    phoneCanLock().then((ok) => setCan(ok && !(invite && localStorage.getItem("asaaz-lock-later"))));
  }, [invite]);

  if (invite && (on || !can)) return null;

  async function change() {
    setBusy(true);
    setError("");
    const ok = on ? (await lockCall("off").catch(() => ({}))).ok : await turnOn();
    setBusy(false);
    if (ok) router.refresh();
    else setError("It did not work. Please try again.");
  }

  return (
    <section className="card grid gap-3 p-5">
      <h2 className="text-xl font-bold text-leaf-800">Fingerprint / face lock</h2>
      {on ? (
        <p className="text-ink/80"><b className="text-leaf-700">On for this device.</b> Use it to log in too. It asks when you open the app, or come back after 1 minute. Your password always works too.</p>
      ) : can === false ? (
        <p className="text-ink/80">This device or browser has no fingerprint or face unlock. Open the admin on your phone and set a screen lock there first.</p>
      ) : (
        <p className="text-ink/80">Log in and open the admin with your fingerprint or face. Your fingerprint never leaves your phone.</p>
      )}
      {error && <p className="text-sm font-semibold text-red-700" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {(on || can) && <SubmitButton type="button" loading={busy} onClick={change} className={on ? "btn-ghost text-leaf-800" : "btn-green"}>{on ? "Turn off" : "Turn on"}</SubmitButton>}
        {invite && (
          <button type="button" className="btn-ghost text-leaf-800" onClick={() => { localStorage.setItem("asaaz-lock-later", "1"); setCan(false); }}>Not now</button>
        )}
      </div>
    </section>
  );
}
