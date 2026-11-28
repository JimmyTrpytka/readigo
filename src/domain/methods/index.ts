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
      levels: [1, 1, 1, 1],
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
      levels: [2, 2, 3, 3, 3],
      syllableSeparators: "always",
      textCase: "sentence",
    },
    {
      id: "firstWords",
      tasks: [
        { type: "word-to-picture", weight: 3 },
        { type: "picture-to-word", weight: 3 },
        { type: "syllable-build", weight: 2 },
      ],
      levels: [1, 2, 2, 3],
      syllableSeparators: "fading",
      textCase: "sentence",
    },
    {
      id: "words",
      tasks: [
        { type: "picture-to-word", weight: 3 },
        { type: "word-to-picture", weight: 2 },
        { type: "missing-syllable", weight: 2 },
        { type: "syllable-build", weight: 1 },
      ],
      levels: [3, 3, 4, 4, 4],
      syllableSeparators: "never",
      textCase: "sentence",
    },
    {
      id: "sentences",
      tasks: [
        { type: "sentence-picture", weight: 3 },
        { type: "sentence-gap", weight: 2 },
        { type: "sentence-order", weight: 2 },
      ],
      levels: [1, 1, 2, 3, 4],
      syllableSeparators: "never",
      textCase: "sentence",
    },
    {
      id: "stories",
      tasks: [{ type: "story-question", weight: 1 }],
      levels: [1, 2, 3, 4, 4],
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
      levels: [1, 1, 1, 1],
      syllableSeparators: "never",
      textCase: "upper",
    },
    {
      id: "firstWords",
      tasks: [
        { type: "letter-build", weight: 4 },
        { type: "word-to-picture", weight: 2 },
        { type: "picture-to-word", weight: 1 },
      ],
      levels: [1, 1, 2, 2, 2],
      syllableSeparators: "never",
      textCase: "upper",
    },
    {
      id: "words",
      tasks: [
        { type: "letter-build", weight: 2 },
        { type: "picture-to-word", weight: 3 },
        { type: "word-to-picture", weight: 2 },
      ],
      levels: [2, 3, 3, 4, 4],
      syllableSeparators: "never",
      textCase: "upper",
    },
    {
      id: "syllables",
      tasks: [
        { type: "syllable-build", weight: 3 },
        { type: "missing-syllable", weight: 2 },
      ],
      levels: [2, 3, 3, 4],
      syllableSeparators: "fading",
      textCase: "upper",
    },
    {
      id: "sentences",
      tasks: [
        { type: "sentence-picture", weight: 3 },
        { type: "sentence-gap", weight: 2 },
        { type: "sentence-order", weight: 2 },
        { type: "letter-case", weight: 1 },
      ],
      levels: [1, 1, 2, 3, 4],
      syllableSeparators: "never",
      // zde se přechází na malá písmena
      textCase: "sentence",
    },
    {
      id: "stories",
      tasks: [{ type: "story-question", weight: 1 }],
      levels: [1, 2, 3, 4, 4],
      syllableSeparators: "never",
      textCase: "sentence",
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

export function worldIndex(method: ReadingMethod, worldId: WorldId): number {
  return method.worlds.findIndex((w) => w.id === worldId);
}

export type { MethodId, ReadingMethod, WorldId, WorldConfig, TextCase } from "./types";
