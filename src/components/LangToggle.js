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
    <div role="group" aria-label="Language" className={`inline-flex rounded-full bg-black/20 p-1 ${pending ? "opacity-70" : ""} ${className}`}>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => choose(l)}
          aria-pressed={l === locale}
          className={`rounded-full px-3 py-1 text-sm font-semibold transition ${
            l === locale ? "bg-gold-400 text-gold-900" : "text-white/85 hover:text-white"
          }`}
        >
          {LOCALE_LABELS[l]}
        </button>
      ))}
    </div>
  );
}
