import { createContext, useContext } from "react";
import { cs, type UiKey } from "./cs";
import { en } from "./en";

export type UiLang = "cs" | "en";
export type { UiKey };

const TABLES: Record<UiLang, Partial<Record<UiKey, string>>> = { cs, en };

export function translate(lang: UiLang, key: UiKey, vars?: Record<string, string | number>): string {
  let s: string = TABLES[lang][key] ?? cs[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export type T = (key: UiKey, vars?: Record<string, string | number>) => string;

export const I18nContext = createContext<{ lang: UiLang; t: T }>({
  lang: "cs",
  t: (k, v) => translate("cs", k, v),
});

export const useT = () => useContext(I18nContext).t;
