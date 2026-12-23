"use client";
import { useEffect, useState } from "react";
import SubmitButton from "@/components/SubmitButton";

export default function LogoutForm({ children, className, buttonClassName }) {
  const [busy, setBusy] = useState(false);

  // The Back button can bring back the old page from memory: load it again, so it asks for the login.
  useEffect(() => {
    const back = (e) => e.persisted && window.location.reload();
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);

  return (
    <form action="/api/logout" method="post" className={className} onSubmit={() => setBusy(true)}>
      <SubmitButton loading={busy} className={buttonClassName}>{children}</SubmitButton>
    </form>
  );
}
