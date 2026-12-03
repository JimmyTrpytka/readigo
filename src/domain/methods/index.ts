import type { MethodId, ReadingMethod, WorldId } from "./types";

/**
 * Analyticko-syntetická (slabiková) metoda – výchozí.
 * Písmena → slabiky → první slova → slova → věty → příběhy.
 */
export const ANALYTIC_SYNTHETIC: ReadingMethod = {
  id: "analytic-synthetic",
  lang: "cs",
  nameKey: "method.analytic.name",
  descriptionKey: "method.analytic.desc",
  buildUnit: "syllable",
  worlds: [
    {
      id: "letters",
      tasks: [
        { type: "letter-by-sound", weight: 3 },
        { type: "letter-case", weight: 2 },
      ],
      levels: [1, 1, 1, 1, 1, 1],
      syllableSeparators: "never",
      textCase: "sentence",
    },
    {
      id: "syllables",
      tasks: [
        { type: "syllable-build", weight: 4 },
        { type: "missing-syllable", weight: 2 },
        { type: "word-to-picture", weight: 1 },
      ],
      levels: [2, 2, 2, 2, 3, 3, 3, 3],
      syllableSeparators: "always",
      textCase: "sentence",
    },
    {
      id: "firstWords",
      tasks: [
        { type: "rhyme", weight: 1 },
        { type: "word-to-picture", weight: 3 },
        { type: "picture-to-word", weight: 3 },
        { type: "syllable-build", weight: 2 },
      ],
      levels: [1, 1, 2, 2, 2, 3, 3, 3],
      syllableSeparators: "fading",
      textCase: "sentence",
    },
    {
      id: "words",
      tasks: [
        { type: "rhyme", weight: 1 },
        { type: "word-hunt", weight: 2 },
        { type: "picture-to-word", weight: 3 },
        { type: "word-to-picture", weight: 2 },
        { type: "missing-syllable", weight: 2 },
        { type: "syllable-build", weight: 1 },
      ],
      levels: [3, 3, 3, 3, 4, 4, 4, 4],
      syllableSeparators: "never",
      textCase: "sentence",
    },
    {
      id: "sentences",
      tasks: [
        { type: "read-do", weight: 1 },
        { type: "sentence-truth", weight: 2 },
        { type: "word-hunt", weight: 1 },
        { type: "sentence-picture", weight: 3 },
        { type: "sentence-gap", weight: 2 },
        { type: "sentence-order", weight: 2 },
      ],
      levels: [1, 1, 1, 2, 2, 3, 3, 4],
      syllableSeparators: "never",
      textCase: "sentence",
    },
    {
      id: "stories",
      tasks: [
        { type: "story-question", weight: 3 },
        { type: "sentence-truth", weight: 1 },
        { type: "read-do", weight: 1 },
      ],
      levels: [1, 1, 2, 3, 4, 4],
      syllableSeparators: "never",
      textCase: "sentence",
    },
  ],
  bonusWorlds: [
    {
      id: "bonus",
      // každá bonusová mise procvičí jedno méně obvyklé písmeno nebo měkčení
      tasks: [{ type: "word-hunt", weight: 1 }],
      levels: [2, 2, 3, 3, 4],
      huntFocus: ["g-ch", "g-x", "g-y", "g-dtn-e", "g-dtn-i"],
      nodeLabels: ["CH", "X", "Y", "DĚ", "DI"],
      unlockAfter: ["firstWords", "firstWords", "words", "words", "sentences"],
      taskCount: 5,
      noBig: true,
      syllableSeparators: "never",
      textCase: "sentence",
    },
  ],
};

/**
 * Genetická metoda – velká tiskací písmena, skládání slov z hlásek,
 * malá písmena a delší texty až později (v Údolí vět a Království příběhů).
 */
export const GENETIC: ReadingMethod = {
  id: "genetic",
  lang: "cs",
  nameKey: "method.genetic.name",
  descriptionKey: "method.genetic.desc",
  buildUnit: "letter",
  worlds: [
    {
      id: "letters",
      tasks: [{ type: "letter-by-sound", weight: 1 }],
      levels: [1, 1, 1, 1, 1, 1],
      syllableSeparators: "never",
      textCase: "upper",
    },
    {
      id: "firstWords",
      tasks: [
        { type: "rhyme", weight: 1 },
        { type: "letter-build", weight: 4 },
        { type: "word-to-picture", weight: 2 },
        { type: "picture-to-word", weight: 1 },
      ],
      levels: [1, 1, 1, 2, 2, 2, 2, 2],
      syllableSeparators: "never",
      textCase: "upper",
    },
    {
      id: "words",
      tasks: [
        { type: "rhyme", weight: 1 },
        { type: "word-hunt", weight: 2 },
        { type: "letter-build", weight: 2 },
        { type: "picture-to-word", weight: 3 },
        { type: "word-to-picture", weight: 2 },
      ],
      levels: [2, 2, 3, 3, 3, 4, 4, 4],
      syllableSeparators: "never",
      textCase: "upper",
    },
    {
      id: "syllables",
      tasks: [
        { type: "syllable-build", weight: 3 },
        { type: "missing-syllable", weight: 2 },
      ],
      levels: [2, 2, 3, 3, 3, 4],
      syllableSeparators: "fading",
      textCase: "upper",
    },
    {
      id: "sentences",
      tasks: [
        { type: "read-do", weight: 1 },
        { type: "sentence-truth", weight: 2 },
        { type: "word-hunt", weight: 1 },
        { type: "sentence-picture", weight: 3 },
        { type: "sentence-gap", weight: 2 },
        { type: "sentence-order", weight: 2 },
        { type: "letter-case", weight: 1 },
      ],
      levels: [1, 1, 1, 2, 2, 3, 3, 4],
      syllableSeparators: "never",
      // zde se přechází na malá písmena
      textCase: "sentence",
    },
    {
      id: "stories",
      tasks: [
        { type: "story-question", weight: 3 },
        { type: "sentence-truth", weight: 1 },
        { type: "read-do", weight: 1 },
      ],
      levels: [1, 1, 2, 3, 4, 4],
      syllableSeparators: "never",
      textCase: "sentence",
    },
  ],
  bonusWorlds: [
    {
      id: "bonus",
      // každá bonusová mise procvičí jedno méně obvyklé písmeno nebo měkčení
      tasks: [{ type: "word-hunt", weight: 1 }],
      levels: [2, 2, 3, 3, 4],
      huntFocus: ["g-ch", "g-x", "g-y", "g-dtn-e", "g-dtn-i"],
      nodeLabels: ["CH", "X", "Y", "DĚ", "DI"],
      unlockAfter: ["firstWords", "firstWords", "words", "words", "sentences"],
      taskCount: 5,
      noBig: true,
      syllableSeparators: "never",
      textCase: "upper",
    },
  ],
};

export const METHODS: Record<MethodId, ReadingMethod> = {
  "analytic-synthetic": ANALYTIC_SYNTHETIC,
  genetic: GENETIC,
};

export const DEFAULT_METHOD: MethodId = "analytic-synthetic";

export function getMethod(id: MethodId): ReadingMethod {
  return METHODS[id] ?? ANALYTIC_SYNTHETIC;
}

/**
 * Počty misí ve světech před rozšířením (verze postupu 1). Slouží k převodu
 * rozehraného postupu: kdo měl splněnou tehdejší velkou misi, má svět hotový.
 */
export const LEGACY_WORLD_LENGTHS: Record<MethodId, Partial<Record<WorldId, number>>> = {
  "analytic-synthetic": { letters: 4, syllables: 5, firstWords: 4, words: 5, sentences: 5, stories: 5 },
  genetic: { letters: 4, firstWords: 5, words: 5, syllables: 4, sentences: 5, stories: 5 },
};

export function worldIndex(method: ReadingMethod, worldId: WorldId): number {
  return method.worlds.findIndex((w) => w.id === worldId);
}

export type { MethodId, ReadingMethod, WorldId, WorldConfig, TextCase } from "./types";
