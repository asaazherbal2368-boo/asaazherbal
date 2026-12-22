"use client";
import { useTransition } from "react";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n";
import { setLocale } from "@/app/actions/locale";

export default function LangToggle({ locale, className = "" }) {
  const [pending, start] = useTransition();

  function choose(l) {
    start(() => setLocale(l));
  }

  return (
    <div role="group" aria-label="Language" className={`inline-flex shrink-0 gap-3 ${pending ? "animate-pulse" : ""} ${className}`}>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => choose(l)}
          aria-pressed={l === locale}
          className={`py-1 text-sm font-semibold transition-colors ${
            l === locale ? "text-gold-300" : "text-white/75 hover:text-white"
          }`}
        >
          {LOCALE_LABELS[l]}
        </button>
      ))}
    </div>
  );
}
