import type { TeachingLang } from "../content/types";

/**
 * Jazykový modul výuky. Architektura NEpředpokládá české slabikování pro všechny
 * jazyky: slabiky jsou ručně v datech; jazykový modul řeší jen grafémy, velikost
 * písmen a porovnávání.
 */
export interface LanguageModule {
  lang: TeachingLang;
  /** Rozdělí slovo na grafémy (čeština: CH je jeden grafém). */
  graphemes(word: string): string[];
  /** Slabikování je dostupné jen tam, kde ho mají data. */
  hasSyllabification: boolean;
  upper(text: string): string;
  lower(text: string): string;
  /** Hlasový kód pro TTS. */
  bcp47: string;
}

const csGraphemes = (word: string): string[] => {
  const out: string[] = [];
  const chars = Array.from(word);
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i]!;
    const next = chars[i + 1];
    if ((c === "c" || c === "C") && (next === "h" || next === "H")) {
      out.push(c + next);
      i++;
    } else {
      out.push(c);
    }
  }
  return out;
};

export const CS: LanguageModule = {
  lang: "cs",
  graphemes: csGraphemes,
  hasSyllabification: true,
  upper: (t) => t.toLocaleUpperCase("cs-CZ"),
  lower: (t) => t.toLocaleLowerCase("cs-CZ"),
  bcp47: "cs-CZ",
};

/** Angličtina – připraveno pro druhý jazyk. Grafémy po písmenech, slabikování jen z dat. */
export const EN: LanguageModule = {
  lang: "en",
  graphemes: (w) => Array.from(w),
  hasSyllabification: false,
  upper: (t) => t.toLocaleUpperCase("en-GB"),
  lower: (t) => t.toLocaleLowerCase("en-GB"),
  bcp47: "en-GB",
};

export function getLanguage(lang: TeachingLang): LanguageModule {
  return lang === "en" ? EN : CS;
}
