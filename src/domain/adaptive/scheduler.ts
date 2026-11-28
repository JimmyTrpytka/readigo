import type { Level, Topic } from "../content/types";
import { type Rng, shuffle, weightedSample } from "../util/random";
import { type SkillRecord, skillStatus } from "./skills";

/** Orientační mix: 60 % aktuální učivo, 25 % slabší dovednosti, 15 % opakování. */
export const DEFAULT_MIX = { current: 0.6, weak: 0.25, review: 0.15 } as const;

export interface Schedulable {
  key: string;
  level: Level;
  topics: Topic[];
}

export interface ScheduleInput<T extends Schedulable> {
  pool: T[];
  targetLevel: Level;
  count: number;
  skills: Map<string, SkillRecord>;
  interests: Topic[];
  rng: Rng;
  now: number;
  mix?: { current: number; weak: number; review: number };
}

export interface ScheduledItem<T> {
  item: T;
  bucket: "current" | "weak" | "review";
}

/**
 * Vybere položky do mise. Zájmy ovlivňují JEN výběr (váhu), nikdy obtížnost.
 * Položky se v jedné misi neopakují (opakování po chybě řeší engine mise).
 */
export function scheduleItems<T extends Schedulable>(input: ScheduleInput<T>): ScheduledItem<T>[] {
  const { pool, targetLevel, count, skills, interests, rng, now } = input;
  const mix = input.mix ?? DEFAULT_MIX;
  const interestWeight = (t: T) => (t.topics.some((tp) => interests.includes(tp)) ? 2.5 : 1);
  const status = (t: T) => skillStatus(skills.get(t.key));

  const current = pool.filter((t) => t.level === targetLevel && status(t) !== "mastered");
  const weak = pool.filter((t) => t.level <= targetLevel && status(t) === "weak");
  const review = pool.filter(
    (t) => t.level <= targetLevel && (status(t) === "mastered" || (t.level < targetLevel && status(t) !== "new")),
  );

  const nWeak = Math.min(weak.length, Math.round(count * mix.weak));
  const nReview = Math.min(review.length, Math.round(count * mix.review));

  const chosen: ScheduledItem<T>[] = [];
  const used = new Set<string>();
  const take = (list: T[], n: number, bucket: ScheduledItem<T>["bucket"], weight: (t: T) => number) => {
    const available = list.filter((t) => !used.has(t.key));
    for (const item of weightedSample(available, weight, n, rng)) {
      used.add(item.key);
      chosen.push({ item, bucket });
    }
  };

  // Slabší: čím horší, tím větší šance.
  take(weak, nWeak, "weak", (t) => {
    const s = skills.get(t.key);
    const wrong = s ? s.firstTryWrong + 1 : 1;
    return wrong * interestWeight(t);
  });
  // Opakování: déle neviděné má přednost.
  take(review, nReview, "review", (t) => {
    const s = skills.get(t.key);
    const age = s ? Math.max(1, now - s.lastSeen) : 1;
    return Math.log10(age + 10) * interestWeight(t);
  });
  // Aktuální učivo doplní zbytek.
  take(current, count - chosen.length, "current", interestWeight);

  // Nouzové doplnění: když aktuálního učiva není dost (malý obsah), vezmi cokoli do úrovně.
  if (chosen.length < count) {
    const fallback = pool.filter((t) => t.level <= targetLevel);
    take(fallback.length ? fallback : pool, count - chosen.length, "current", interestWeight);
  }
  // A když ani to nestačí, dovol opakování položek (malý pool, např. vlastní slova).
  while (chosen.length < count && pool.length > 0) {
    chosen.push({ item: pool[chosen.length % pool.length]!, bucket: "review" });
  }

  return shuffle(chosen, rng);
}
