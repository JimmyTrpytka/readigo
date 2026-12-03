import { describe, expect, it } from "vitest";
import { SHOP_ITEMS } from "../../content/shop-items";
import { getMethod } from "../methods";
import { createPet, createProfile } from "../profile/factory";
import type { Profile } from "../profile/types";
import {
  canOpenChest,
  claimWeekBonus,
  newMissionsLeft,
  openChest,
  recordNewMission,
  weekBonusAvailable,
  weekDays,
} from "../progress/daily";
import { nodeKey, nodeState } from "../progress/progression";
import { createRng } from "../util/random";

const DAY = 86_400_000;
const MON = new Date(2026, 11, 7, 10).getTime(); // pondělí 7. 12. 2026

function kid(): Profile {
  const p = createProfile({ nickname: "Erik", ageGroup: "6", startLevel: 2, font: "print", interests: [] }, "h", 0);
  return { ...p, pet: createPet("fox", "Ryška", "#FF8A4C", 0) };
}

describe("denní výprava", () => {
  it("po 3 nových misích je další nová mise až zítra, opakování jde vždy", () => {
    const method = getMethod("analytic-synthetic");
    const wi = method.worlds.findIndex((w) => w.id === "syllables");
    let p = kid();
    p = { ...p, progress: { [nodeKey("syllables", 0)]: { completions: 1, firstCompletedAt: 1, lastCompletedAt: 1 } } };
    for (let i = 0; i < 3; i++) p = recordNewMission(p, MON);
    expect(newMissionsLeft(p, MON)).toBe(0);
    expect(nodeState(p, method, wi, 1, MON)).toBe("rest");
    expect(nodeState(p, method, wi, 0, MON)).toBe("done");
    // další den je zase otevřeno
    expect(nodeState(p, method, wi, 1, MON + DAY)).toBe("open");
  });

  it("rodič může limit změnit nebo vypnout", () => {
    let p = kid();
    p = { ...p, settings: { ...p.settings, dailyNewMissions: 0 } };
    for (let i = 0; i < 10; i++) p = recordNewMission(p, MON);
    expect(newMissionsLeft(p, MON)).toBe(Number.POSITIVE_INFINITY);
  });

  it("truhla jde otevřít jednou denně po splnění výpravy", () => {
    let p = kid();
    expect(canOpenChest(p, MON)).toBe(false);
    for (let i = 0; i < 3; i++) p = recordNewMission(p, MON);
    const r = openChest(p, MON, SHOP_ITEMS, createRng(1))!;
    expect(r.gift.items.reduce((s, i) => s + i.count, 0)).toBe(2);
    expect(openChest(r.profile, MON, SHOP_ITEMS, createRng(2))).toBeNull();
    expect(r.profile.stampDays).toContain(r.profile.daily!.day);
  });

  it("za 5 výprav v týdnu je týdenní dárek (jednou)", () => {
    let p = kid();
    expect(weekDays(MON)).toHaveLength(7);
    for (let d = 0; d < 5; d++) for (let i = 0; i < 3; i++) p = recordNewMission(p, MON + d * DAY);
    const fri = MON + 4 * DAY;
    expect(weekBonusAvailable(p, fri)).toBe(true);
    const r = claimWeekBonus(p, fri, SHOP_ITEMS, createRng(3))!;
    expect(r.profile.inventory.owned.length).toBe(1);
    expect(weekBonusAvailable(r.profile, fri)).toBe(false);
    // další týden znovu od nuly
    expect(weekBonusAvailable(r.profile, MON + 7 * DAY)).toBe(false);
  });
});

describe("nálepky a výprava při dokončení mise", () => {
  it("za hledání slov je nálepka (jen poprvé) a nová mise se počítá do výpravy", async () => {
    const { completeMission } = await import("../progress/progression");
    const { DEFAULT_REWARDS } = await import("../economy/types");
    const plan = { id: "m", worldId: "words", nodeIndex: 0, isBig: false, tasks: [] };
    const results = [{ taskId: "x", type: "word-hunt" as const, itemKey: "hunt:t-football", firstTry: true, attempts: 1, hints: 0, revealed: false }];
    const a = completeMission({ profile: kid(), plan, results, skills: new Map(), config: DEFAULT_REWARDS, now: MON });
    expect(a.newStickers).toEqual(["t-football"]);
    expect(a.profile.daily?.newDone).toBe(1);
    const b = completeMission({ profile: a.profile, plan, results, skills: new Map(), config: DEFAULT_REWARDS, now: MON });
    expect(b.newStickers).toEqual([]);
    expect(b.profile.daily?.newDone).toBe(1); // opakování se do výpravy nepočítá
  });
});
