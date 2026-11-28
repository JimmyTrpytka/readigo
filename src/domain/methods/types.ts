import type { Level, TeachingLang } from "../content/types";
import type { TaskType } from "../mission/types";

export type MethodId = "analytic-synthetic" | "genetic";

export type WorldId = "letters" | "firstWords" | "syllables" | "words" | "sentences" | "stories";

/** Jak zobrazovat text dítěti. */
export type TextCase = "upper" | "sentence";

export interface WorldConfig {
  id: WorldId;
  /** Úlohy, ze kterých se skládají mise tohoto světa (vážený výběr). */
  tasks: { type: TaskType; weight: number }[];
  /** Úroveň obsahu podle čísla uzlu (0..nodes-1). Poslední uzel = velká mise. */
  levels: Level[];
  /** Zobrazovat oddělovače slabik (KO-LO) v textech světa. */
  syllableSeparators: "always" | "fading" | "never";
  textCase: TextCase;
}

/**
 * Metoda výuky čtení = samostatná konfigurace. Určuje pořadí světů, typy úloh,
 * písmo (velikost písmen) a postup odemykání. Přidání metody = nový objekt.
 */
export interface ReadingMethod {
  id: MethodId;
  lang: TeachingLang;
  nameKey: string;
  descriptionKey: string;
  worlds: WorldConfig[];
  /** Jak se skládají slova: ze slabik, nebo z hlásek/písmen. */
  buildUnit: "syllable" | "letter";
}
