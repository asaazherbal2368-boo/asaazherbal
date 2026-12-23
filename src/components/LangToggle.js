"use client";
import { useState } from "react";
import { LOCALES, LOCALE_LABELS } from "@/lib/tr";

function saveLocale(l) {
  document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax${window.location.protocol === "https:" ? "; secure" : ""}`;
  // Every page exists ready-made in each language, so a reload is the quickest full switch.
  window.location.reload();
}

export default function LangToggle({ locale, className = "" }) {
  const [pending, setPending] = useState(false);

  function choose(l) {
    if (l === locale) return;
    setPending(true);
    saveLocale(l);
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
