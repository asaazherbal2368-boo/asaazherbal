import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, getDict, isLocale, RTL } from "./i18n";

export async function getLocale() {
  const store = await cookies();
  const v = store.get("lang")?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

export async function getI18n() {
  const locale = await getLocale();
  return { locale, t: getDict(locale), dir: RTL.has(locale) ? "rtl" : "ltr" };
}
