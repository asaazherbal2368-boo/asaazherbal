import "server-only";
import { lang } from "next/root-params";
import { getDict } from "./i18n";
import { DEFAULT_LOCALE, isLocale, RTL } from "./tr";

/** Language of the shop page being built: the hidden first part of its path, app/[lang]. */
export async function getI18n() {
  const v = await lang();
  const locale = isLocale(v) ? v : DEFAULT_LOCALE;
  return { locale, t: getDict(locale), dir: RTL.has(locale) ? "rtl" : "ltr" };
}
