import { describe, expect, it } from "vitest";
import { applyResult, emptySkill, skillStatus } from "../adaptive/skills";
import { scheduleItems } from "../adaptive/scheduler";
import { createRng } from "../util/random";

const DAY = 86_400_000;
const ok = { firstTry: true, hints: 0, type: "picture-to-word" as const };
const bad = { firstTry: false, hints: 0, type: "picture-to-word" as const };

describe("skills / mastery", () => {
  it("is not mastered after many successes on ONE day in ONE context", () => {
    let s = emptySkill("p", "word:kolo");
    for (let i = 0; i < 6; i++) s = applyResult(s, ok, 1_000 + i);
    expect(skillStatus(s)).toBe("learning");
  });

  it("is mastered after successes across days and contexts", () => {
    let s = emptySkill("p", "word:kolo");
    s = applyResult(s, ok, 0);
    s = applyResult(s, { ...ok, type: "word-to-picture" }, DAY);
    s = applyResult(s, ok, 2 * DAY);
    expect(skillStatus(s)).toBe("mastered");
  });

  it("answers with a hint do not count as independent reading", () => {
    let s = emptySkill("p", "word:kolo");
    s = applyResult(s, { ...ok, hints: 1 }, 0);
    expect(s.firstTryCorrect).toBe(0);
    expect(s.firstTryWrong).toBe(1);
  });

  it("marks repeated first-try errors as weak", () => {
    let s = emptySkill("p", "word:kolo");
    s = applyResult(s, bad, 0);
    s = applyResult(s, bad, 1);
    s = applyResult(s, ok, 2);
    expect(skillStatus(s)).toBe("weak");
  });

  it("respects a manual parent override", () => {
    expect(skillStatus({ ...emptySkill("p", "x"), attempts: 1, manualMastered: true })).toBe("mastered");
  });
});

describe("scheduler mix", () => {
  const pool = Array.from({ length: 40 }, (_, i) => ({
    key: `w${i}`,
    level: ((i % 4) + 1) as 1 | 2 | 3 | 4,
    topics: i % 2 ? (["cars"] as const) : (["animals"] as const),
  })).map((x) => ({ ...x, topics: [...x.topics] }));

  it("returns the requested count without duplicates", () => {
    const res = scheduleItems({ pool, targetLevel: 3, count: 10, skills: new Map(), interests: [], rng: createRng(1), now: 0 });
    expect(res).toHaveLength(10);
    expect(new Set(res.map((r) => r.item.key)).size).toBe(10);
  });

  it("includes weak items (~25 %) and review items (~15 %)", () => {
    const skills = new Map();
    for (const k of ["w0", "w4", "w8"]) {
      let s = emptySkill("p", k);
      s = applyResult(s, bad, 0);
      s = applyResult(s, bad, 1);
      skills.set(k, s);
    }
    for (const k of ["w1", "w5", "w9"]) {
      let s = emptySkill("p", k);
      s = applyResult(s, ok, 0);
      skills.set(k, s);
    }
    const res = scheduleItems({ pool, targetLevel: 3, count: 12, skills, interests: [], rng: createRng(2), now: DAY });
    expect(res.filter((r) => r.bucket === "weak")).toHaveLength(3);
    expect(res.filter((r) => r.bucket === "review").length).toBeGreaterThanOrEqual(1);
    expect(res.filter((r) => r.bucket === "current").length).toBeGreaterThanOrEqual(6);
  });

  it("interests change the selection but never the level", () => {
    const res = scheduleItems({ pool, targetLevel: 2, count: 8, skills: new Map(), interests: ["cars"], rng: createRng(3), now: 0 });
    expect(res.every((r) => r.item.level === 2)).toBe(true);
    const cars = res.filter((r) => r.item.topics.includes("cars")).length;
    expect(cars).toBeGreaterThanOrEqual(5);
  });
});
