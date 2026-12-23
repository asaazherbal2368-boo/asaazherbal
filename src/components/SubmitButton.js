"use client";
import { useFormStatus } from "react-dom";
import { useLinkStatus } from "next/link";

export function Spinner({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" className={`spinner ${className}`} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Submit button with a spinner. It knows by itself when its form is being sent (server actions);
 * pass `loading` for forms that do their work in the browser. The size never changes while loading.
 */
export default function SubmitButton({ children, loading = false, disabled = false, className = "btn-gold", confirmMessage, onClick, ...rest }) {
  const { pending } = useFormStatus();
  const busy = pending || loading;
  return (
    <button
      type="submit"
      {...rest}
      disabled={busy || disabled}
      aria-busy={busy}
      onClick={confirmMessage ? (e) => { if (!window.confirm(confirmMessage)) e.preventDefault(); else onClick?.(e); } : onClick}
      className={`relative ${className}`}
    >
      <span className={`inline-flex items-center justify-center gap-2 transition-opacity ${busy ? "opacity-0" : ""}`}>{children}</span>
      {busy && <span className="absolute inset-0 grid place-items-center"><Spinner /></span>}
    </button>
  );
}

/** Put inside a <Link>: shows a thin moving line under it while the next page loads. */
export function LinkPending() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" className={`link-pending ${pending ? "is-pending" : ""}`} />;
}
