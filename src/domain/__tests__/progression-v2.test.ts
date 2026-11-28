import { describe, expect, it } from "vitest";
import { getMethod, LEGACY_WORLD_LENGTHS } from "../methods";
import { createPet, createProfile } from "../profile/factory";
import type { Profile } from "../profile/types";
import { bonusNodeState, isWorldUnlocked, migrateProgress, nodeKey } from "../progress/progression";

const method = getMethod("analytic-synthetic");
const done = { completions: 1, firstCompletedAt: 1, lastCompletedAt: 1 };

function kid(progress: Profile["progress"], version?: number): Profile {
  const p = createProfile({ nickname: "Erik", ageGroup: "6", startLevel: 2, font: "print", interests: [] }, "h", 0);
  const out: Profile = { ...p, pet: createPet("fox", "Ryška", "#FF8A4C", 0), progress };
  if (version === undefined) delete out.progressVersion;
  else out.progressVersion = version;
  return out;
}

describe("delší světy a převod postupu", () => {
  it("světy mají víc misí než dřív", () => {
    for (const w of method.worlds) expect(w.levels.length, w.id).toBeGreaterThan(LEGACY_WORLD_LENGTHS[method.id][w.id]! - 1);
    const total = method.worlds.reduce((s, w) => s + w.levels.length, 0);
    expect(total).toBeGreaterThanOrEqual(44);
  });

  it("dokončená stará velká mise = svět zůstává hotový, další svět odemčený", () => {
    const old = kid({ [nodeKey("syllables", 4)]: done, [nodeKey("syllables", 0)]: done });
    const syllablesIdx = method.worlds.findIndex((w) => w.id === "syllables");
    expect(isWorldUnlocked(old, method, syllablesIdx + 1)).toBe(false); // bez převodu by se zamkl
    const m = migrateProgress(old);
    expect(m.progressVersion).toBe(2);
    expect(isWorldUnlocked(m, method, syllablesIdx + 1)).toBe(true);
    // převod je jednorázový
    expect(migrateProgress(m)).toBe(m);
  });

  it("nový profil převod nepotřebuje", () => {
    const p = kid({}, 2);
    expect(migrateProgress(p)).toBe(p);
  });
});

describe("bonusové mise", () => {
  const bonus = method.bonusWorlds![0]!;
  it("CH a X se otevřou po Kamínkové cestě, měkčení později", () => {
    const fw = method.worlds.find((w) => w.id === "firstWords")!;
    const p = kid({ [nodeKey("firstWords", fw.levels.length - 1)]: done }, 2);
    expect(bonusNodeState(p, method, bonus, 0)).toBe("open"); // CH
    expect(bonusNodeState(p, method, bonus, 1)).toBe("open"); // X
    expect(bonusNodeState(kid({}, 2), method, bonus, 0)).toBe("locked");
    expect(bonusNodeState(p, method, bonus, 4)).toBe("locked"); // DI TI NI
  });
});
