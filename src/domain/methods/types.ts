import type { Level, TeachingLang } from "../content/types";
import type { TaskType } from "../mission/types";

export type MethodId = "analytic-synthetic" | "genetic";

export type WorldId = "letters" | "firstWords" | "syllables" | "words" | "sentences" | "stories" | "bonus";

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
  /** Bonusový svět: uzel n procvičuje sadu huntFocus[n] (např. písmeno CH). */
  huntFocus?: string[];
  /** Bonusový svět: uzel n se otevře po dokončení světa unlockAfter[n]. */
  unlockAfter?: WorldId[];
  /** Pevný počet úloh v misi (jinak podle běžné/velké mise). */
  taskCount?: number;
  /** Popisky uzlů na mapě místo čísel (např. „CH“). */
  nodeLabels?: string[];
  /** Svět nemá velkou misi (bonusové mise). */
  noBig?: boolean;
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
  /** Volitelné bonusové mise mimo hlavní cestu (neblokují postup). */
  bonusWorlds?: WorldConfig[];
  /** Jak se skládají slova: ze slabik, nebo z hlásek/písmen. */
  buildUnit: "syllable" | "letter";
}
