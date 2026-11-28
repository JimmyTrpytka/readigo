import { describe, expect, it } from "vitest";
import { CS_PACK } from "../../content/cs";
import { validatePack } from "../content/validate";
import { getMethod } from "../methods";
import { generateMission } from "../mission/generator";
import { createRng } from "../util/random";

describe("seed content (cs)", () => {
  it("passes validation", () => {
    expect(validatePack(CS_PACK)).toEqual([]);
  });
  it("has the planned amounts", () => {
    expect(CS_PACK.words).toHaveLength(40);
    expect(CS_PACK.sentences).toHaveLength(50);
    expect(CS_PACK.stories).toHaveLength(10);
  });
  it("syllables always join back to the word", () => {
    for (const w of CS_PACK.words) expect(w.syllables.join("")).toBe(w.text);
  });
});

describe("věty k obrázku", () => {
  const wordOf = new Map(CS_PACK.words.filter((w) => w.image).map((w) => [w.image!, w.text.toLocaleLowerCase("cs")]));
  it("každá věta má slovo z obrázku na začátku i na konci, většina i uprostřed", () => {
    let middle = 0;
    for (const s of CS_PACK.sentences) {
      const v = s.pictureVariants!;
      expect(v.start, s.id).toBeTruthy();
      expect(v.end, s.id).toBeTruthy();
      if (v.middle) middle++;
      for (const [pos, text] of Object.entries(v)) {
        const words = text.replace(/[.!?]$/, "").toLocaleLowerCase("cs").split(" ");
        const at = words.indexOf(wordOf.get(s.image)!);
        if (pos === "start") expect(at, `${s.id}:${pos}`).toBe(0);
        else if (pos === "end") expect(at, `${s.id}:${pos}`).toBe(words.length - 1);
        else expect(at > 0 && at < words.length - 1, `${s.id}:${pos}`).toBe(true);
        for (const d of s.distractorImages) expect(words, `${s.id}:${pos}:${d}`).not.toContain(wordOf.get(d));
      }
    }
    expect(middle).toBeGreaterThanOrEqual(30);
  });

  it("v jedné misi se pozice rozhodujícího slova střídá", () => {
    const method = getMethod("analytic-synthetic");
    const ctx = { pack: CS_PACK, method, skills: new Map(), interests: [], rng: createRng(7), now: 0, customWords: [] };
    const positions = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const plan = generateMission({ worldId: "sentences", nodeIndex: 6, taskCount: 10 }, { ...ctx, rng: createRng(i) });
      for (const t of plan.tasks) if (t.type === "sentence-picture") positions.add(t.audioKey.split(".").pop()!);
    }
    expect([...positions].sort()).toEqual(["end", "middle", "start"]);
  });
});
