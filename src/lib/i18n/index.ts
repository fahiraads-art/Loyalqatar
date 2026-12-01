import { ar } from "./ar";
import { en, type Dictionary, type TranslationKey } from "./en";

export type Lang = "en" | "ar";
export type { Dictionary, TranslationKey };

export const dictionaries: Record<Lang, Dictionary> = { en, ar };

export function translate(
  lang: Lang,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  let str = dictionaries[lang]?.[key] ?? dictionaries.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.split(`{${k}}`).join(String(v));
    }
  }
  return str;
}

export function localizedName(
  item: { en: string; ar: string },
  lang: Lang
): string {
  return lang === "ar" ? item.ar || item.en : item.en;
}
