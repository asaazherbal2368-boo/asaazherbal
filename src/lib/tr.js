// Small language helpers for browser code. The full texts (i18n.js) stay on the server.
export const LOCALES = ["en", "ur", "ar"];
export const DEFAULT_LOCALE = "en";
export const RTL = new Set(["ur", "ar"]);
export const LOCALE_LABELS = { en: "English", ur: "اردو", ar: "العربية" };

export function isLocale(v) {
  return LOCALES.includes(v);
}

/** Pick the right language from a {en, ur, ar} object, falling back to English. */
export function tr(field, locale) {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field[locale] || field.en || "";
}

/** Fill {placeholders}: fill("Order #{id}", { id: 5 }) */
export function fill(text, values) {
  return String(text).replace(/\{(\w+)\}/g, (_, k) => (values[k] ?? ""));
}
