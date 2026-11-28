import { describe, expect, it } from "vitest";
import { SHOP_ITEMS } from "../../content/shop-items";
import { applyPurchase, canBuy, credit, missionReward } from "../economy/rewards";
import { DEFAULT_REWARDS } from "../economy/types";
import { applyCare, JOY_FLOOR } from "../pet/care";
import { createPet, createProfile } from "../profile/factory";

const wallet = (coins: number) => ({ coins, xp: 0, earnedDay: "", earnedToday: 0 });

describe("rewards", () => {
  it("2 per task + 10 per mission, 30 per big mission", () => {
    expect(missionReward({ tasksCompleted: 7, isBig: false, replay: false }, DEFAULT_REWARDS).coins).toBe(24);
    expect(missionReward({ tasksCompleted: 10, isBig: true, replay: false }, DEFAULT_REWARDS).coins).toBe(50);
  });
  it("replay gives no mission bonus (no endless farming)", () => {
    expect(missionReward({ tasksCompleted: 7, isBig: false, replay: true }, DEFAULT_REWARDS).coins).toBe(14);
  });
  it("daily cap stops earnings, never removes coins", () => {
    let w = wallet(5);
    const now = Date.UTC(2026, 0, 1, 10);
    for (let i = 0; i < 10; i++) w = credit(w, { coins: 30, xp: 1 }, DEFAULT_REWARDS, now).wallet;
    expect(w.coins).toBe(5 + DEFAULT_REWARDS.dailyCap);
    const next = credit(w, { coins: 30, xp: 1 }, DEFAULT_REWARDS, now + 86_400_000);
    expect(next.reward.coins).toBe(30);
  });
});

describe("shop", () => {
  const inv = { consumables: {}, owned: [] as string[] };
  const bed = SHOP_ITEMS.find((i) => i.id === "bed")!;
  const carrot = SHOP_ITEMS.find((i) => i.id === "carrot")!;
  it("prices are 5–100", () => {
    for (const i of SHOP_ITEMS) {
      expect(i.price).toBeGreaterThanOrEqual(5);
      expect(i.price).toBeLessThanOrEqual(100);
    }
  });
  it("cannot buy without enough coins (never negative)", () => {
    expect(canBuy(bed, wallet(10), inv, 1)).toBe("insufficient_funds");
    expect(() => applyPurchase(bed, wallet(10), inv)).toThrow();
  });
  it("food stacks, permanent items only once", () => {
    let s = applyPurchase(carrot, wallet(20), inv);
    s = applyPurchase(carrot, s.wallet, s.inventory);
    expect(s.inventory.consumables.carrot).toBe(2);
    const b = applyPurchase(bed, wallet(60), inv);
    expect(canBuy(bed, b.wallet, b.inventory, 1)).toBe("already_owned");
  });
});

describe("pet care", () => {
  const base = () => {
    const p = createProfile({ nickname: "Ema", ageGroup: "6", startLevel: 3, font: "print", interests: [] }, "h", 0);
    return { ...p, pet: createPet("fox", "Ryška", "#FF8A4C", 0) };
  };
  it("feeding consumes food and makes the pet happier", () => {
    const p = base();
    const r = applyCare(p, { kind: "feed", itemId: "carrot" }, SHOP_ITEMS, 1)!;
    expect(r.reaction).toBe("eat");
    expect(r.profile.inventory.consumables.carrot).toBe(0);
    expect(r.profile.pet!.joy).toBeGreaterThan(p.pet.joy);
    expect(applyCare(r.profile, { kind: "feed", itemId: "carrot" }, SHOP_ITEMS, 2)).toBeNull();
  });
  it("joy never drops below the floor (pet never suffers)", () => {
    const p = base();
    expect(p.pet.joy).toBeGreaterThanOrEqual(JOY_FLOOR);
  });
  it("cannot wear clothes that are not owned", () => {
    expect(applyCare(base(), { kind: "wear", slot: "head", itemId: "hat" }, SHOP_ITEMS, 1)).toBeNull();
  });
});
