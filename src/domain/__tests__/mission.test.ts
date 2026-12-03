import { describe, expect, it } from "vitest";
import { CS_PACK } from "../../content/cs";
import { addHint, answer, continueAfterReveal, currentTask, isFinished, startRun, summarize } from "../mission/engine";
import { createFollowUp, type GenContext, generateMission, isOrderAccepted } from "../mission/generator";
import { ANALYTIC_SYNTHETIC, GENETIC } from "../methods";
import type { Task } from "../mission/types";
import { createRng } from "../util/random";

const ctx = (seed = 1, method = ANALYTIC_SYNTHETIC): GenContext => ({
  pack: CS_PACK,
  method,
  skills: new Map(),
  interests: [],
  rng: createRng(seed),
  now: 0,
});

describe("mission generator", () => {
  it("builds valid syllable missions for every node of every world (both methods)", () => {
    for (const method of [ANALYTIC_SYNTHETIC, GENETIC]) {
      for (const world of method.worlds) {
        for (let n = 0; n < world.levels.length; n++) {
          for (let seed = 1; seed < 6; seed++) {
            const plan = generateMission({ worldId: world.id, nodeIndex: n }, ctx(seed, method));
            expect(plan.tasks.length).toBeGreaterThanOrEqual(5);
            expect(plan.isBig).toBe(n === world.levels.length - 1);
            for (const t of plan.tasks) assertSolvable(t);
          }
        }
      }
    }
  });

  it("uses the KO-LO example: syllable tiles contain the correct syllables plus distractors", () => {
    const plan = generateMission({ worldId: "syllables", nodeIndex: 0 }, ctx(7));
    const build = plan.tasks.find((t) => t.type === "syllable-build");
    expect(build).toBeDefined();
    if (build?.type === "syllable-build") {
      for (const p of build.pieces) expect(build.options).toContain(p);
      expect(build.options.length).toBeGreaterThan(build.pieces.length);
    }
  });

  it("genetic method shows upper case in early worlds and composes from letters", () => {
    const plan = generateMission({ worldId: "firstWords", nodeIndex: 0 }, ctx(3, GENETIC));
    const build = plan.tasks.find((t) => t.type === "letter-build");
    expect(build).toBeDefined();
    if (build?.type === "letter-build") expect(build.text).toBe(build.text.toLocaleUpperCase("cs-CZ"));
  });

  it("includes a pet-mistake task in word worlds", () => {
    const plan = generateMission({ worldId: "words", nodeIndex: 0 }, ctx(2));
    expect(plan.tasks.some((t) => t.type === "pet-mistake")).toBe(true);
  });

  it("pet-mistake never shows the picture (child must read)", () => {
    for (let seed = 1; seed < 20; seed++) {
      const plan = generateMission({ worldId: "words", nodeIndex: 1 }, ctx(seed));
      for (const t of plan.tasks) if (t.type === "pet-mistake") expect(t.image).toBeUndefined();
    }
  });

  it("accepts alternative word orders", () => {
    const plan = generateMission({ worldId: "sentences", nodeIndex: 2 }, ctx(11));
    const order = plan.tasks.find((t) => t.type === "sentence-order");
    if (order?.type === "sentence-order") {
      expect(isOrderAccepted(order, order.accepted[0]!)).toBe(true);
      expect(isOrderAccepted(order, [...order.accepted[0]!].reverse())).toBe(order.accepted.some((a) => a.join() === [...order.accepted[0]!].reverse().join()));
    }
  });

  it("follow-up after an error has the same item in a different form", () => {
    const plan = generateMission({ worldId: "words", nodeIndex: 0 }, ctx(5));
    for (const t of plan.tasks) {
      const fu = createFollowUp(t, ctx(9));
      if (!fu) continue;
      expect(fu.itemKey).toBe(t.itemKey);
      expect(fu.type).not.toBe(t.type);
      expect(fu.followUp).toBe(true);
    }
  });
});

describe("mission engine", () => {
  const plan = generateMission({ worldId: "syllables", nodeIndex: 0 }, ctx(4));

  it("correct first try → firstTry result, next task", () => {
    const { run, outcome } = answer(startRun(plan), true);
    expect(outcome).toBe("correct");
    expect(run.results[0]!.firstTry).toBe(true);
    expect(run.index).toBe(1);
  });

  it("an error is gentle: retry, then reveal; no penalty, follow-up inserted once", () => {
    let run = startRun(plan);
    const len = run.plan.tasks.length;
    const r1 = answer(run, false, (t) => createFollowUp(t, ctx(8)));
    expect(r1.outcome).toBe("retry");
    expect(r1.run.plan.tasks.length).toBe(len + 1);
    run = addHint(r1.run);
    const r2 = answer(run, false, (t) => createFollowUp(t, ctx(8)));
    expect(r2.outcome).toBe("reveal");
    expect(r2.run.plan.tasks.length).toBe(len + 1); // jen jedno opakování za úlohu
    run = continueAfterReveal(r2.run);
    expect(run.results[0]).toMatchObject({ firstTry: false, revealed: true, hints: 1, attempts: 2 });
    expect(run.index).toBe(1);
  });

  it("finishes and summarizes", () => {
    let run = startRun(plan);
    while (!isFinished(run)) run = answer(run, true).run;
    expect(currentTask(run)).toBeUndefined();
    expect(summarize(run)).toMatchObject({ total: plan.tasks.length, firstTry: plan.tasks.length });
  });
});

function assertSolvable(t: Task) {
  const lower = (s: string) => s.toLocaleLowerCase("cs-CZ");
  switch (t.type) {
    case "syllable-build":
    case "letter-build": {
      const pool = t.options.map(lower);
      for (const p of t.pieces) {
        const i = pool.indexOf(lower(p));
        expect(i, `${t.type} ${t.text}`).toBeGreaterThanOrEqual(0);
        pool.splice(i, 1);
      }
      break;
    }
    case "sentence-order":
      expect(isOrderAccepted(t, t.accepted[0]!)).toBe(true);
      expect(t.shuffled).toHaveLength(t.accepted[0]!.length);
      break;
    case "pet-mistake":
      if (!t.petCorrect) expect(t.fixOptions.map(lower)).toContain(lower(t.text));
      break;
    case "rhyme": {
      // každá špatná možnost z jiné skupiny rýmů
      const groupOf = (w: string) => CS_PACK.rhymes.find((g) => g.words.some((x) => x.toLocaleLowerCase("cs") === w.toLocaleLowerCase("cs")))?.id;
      const wrong = t.options.filter((o) => o !== t.answer).map(groupOf);
      expect(new Set(wrong).size).toBe(wrong.length);
      expect(groupOf(t.answer)).toBe(groupOf(t.word));
      break;
    }
    case "read-do":
      expect(t.objects).toContain(t.answer.object);
      expect(t.places).toContain(t.answer.place);
      expect(t.text.endsWith(".")).toBe(true);
      break;
    case "word-hunt":
      expect(t.targets.length, "hunt targets").toBeGreaterThanOrEqual(3);
      for (const w of t.targets) expect(t.words).toContain(w);
      expect(new Set(t.words).size, "hunt unique words").toBe(t.words.length);
      expect(t.words.length).toBeGreaterThan(t.targets.length);
      break;
    default:
      expect(t.options, t.type).toContain(t.answer);
      expect(new Set(t.options).size, `${t.type} unique options`).toBe(t.options.length);
  }
}
