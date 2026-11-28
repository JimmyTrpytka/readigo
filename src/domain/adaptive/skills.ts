import type { TaskResult } from "../mission/types";

/**
 * Záznam o jedné sledované položce (slovo, věta, písmeno, slabika, otázka).
 * Neukládáme rychlost – rychlé klikání neznamená schopnost číst.
 */
export interface SkillRecord {
  profileId: string;
  itemKey: string;
  attempts: number;
  firstTryCorrect: number;
  firstTryWrong: number;
  hints: number;
  /** Posledních max. 8 výsledků prvního pokusu (true = správně), nejnovější na konci. */
  recent: boolean[];
  /** Typy úloh (kontexty), ve kterých dítě uspělo napoprvé. */
  successContexts: string[];
  /** Dny (YYYY-MM-DD), kdy dítě uspělo napoprvé. */
  successDays: string[];
  lastSeen: number;
  /** Rodič ručně označil jako zvládnuté / ručně přepsal. */
  manualMastered?: boolean;
}

export type SkillStatus = "new" | "learning" | "weak" | "mastered";

export const MASTERY = {
  minFirstTrySuccesses: 3,
  minContexts: 2,
  minDays: 2,
  minRecentAccuracy: 0.75,
  weakBelow: 0.6,
} as const;

export function dayKey(ts: number): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function emptySkill(profileId: string, itemKey: string): SkillRecord {
  return {
    profileId,
    itemKey,
    attempts: 0,
    firstTryCorrect: 0,
    firstTryWrong: 0,
    hints: 0,
    recent: [],
    successContexts: [],
    successDays: [],
    lastSeen: 0,
  };
}

export function applyResult(skill: SkillRecord, result: Pick<TaskResult, "firstTry" | "hints" | "type">, now: number): SkillRecord {
  // Pokus s nápovědou se nepočítá jako samostatné čtení.
  const independent = result.firstTry && result.hints === 0;
  const recent = [...skill.recent, independent].slice(-8);
  const next: SkillRecord = {
    ...skill,
    attempts: skill.attempts + 1,
    firstTryCorrect: skill.firstTryCorrect + (independent ? 1 : 0),
    firstTryWrong: skill.firstTryWrong + (independent ? 0 : 1),
    hints: skill.hints + result.hints,
    recent,
    lastSeen: now,
  };
  if (independent) {
    if (!next.successContexts.includes(result.type)) next.successContexts = [...next.successContexts, result.type];
    const day = dayKey(now);
    if (!next.successDays.includes(day)) next.successDays = [...next.successDays, day].slice(-10);
  }
  return next;
}

export function recentAccuracy(skill: SkillRecord): number {
  if (skill.recent.length === 0) return 0;
  return skill.recent.filter(Boolean).length / skill.recent.length;
}

/**
 * Zvládnutí se odvozuje z více úspěchů napoprvé v RŮZNÝCH kontextech a v RŮZNÝCH dnech.
 */
export function skillStatus(skill: SkillRecord | undefined): SkillStatus {
  if (!skill) return "new";
  if (skill.manualMastered) return "mastered";
  if (skill.attempts === 0) return "new";
  const acc = recentAccuracy(skill);
  if (
    skill.firstTryCorrect >= MASTERY.minFirstTrySuccesses &&
    skill.successContexts.length >= MASTERY.minContexts &&
    skill.successDays.length >= MASTERY.minDays &&
    acc >= MASTERY.minRecentAccuracy
  ) {
    return "mastered";
  }
  if (skill.recent.length >= 2 && acc < MASTERY.weakBelow) return "weak";
  return "learning";
}
