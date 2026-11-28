import { describe, expect, it } from "vitest";
import { SHOP_ITEMS } from "../../content/shop-items";
import { applyPurchase, canBuy, credit, missionCoins, missionFullCoins } from "../economy/rewards";
import { DEFAULT_REWARDS } from "../economy/types";
import { applyCare, JOY_FLOOR } from "../pet/care";
import { createPet, createProfile } from "../profile/factory";

const wallet = (coins: number) => ({ coins, xp: 0, earnedDay: "", earnedToday: 0 });

describe("rewards", () => {
  const r = (worldIdx: number, o: { isBig?: boolean; replay?: boolean; length?: "short" | "normal" | "long"; custom?: boolean } = {}) =>
    missionCoins({ worldIdx, isBig: !!o.isBig, replay: !!o.replay, length: o.length ?? "normal", custom: o.custom }, DEFAULT_REWARDS);
  it("odměna roste s obtížností světa", () => {
    expect([0, 1, 2, 3, 4, 5].map((w) => r(w))).toEqual([20, 23, 26, 29, 32, 35]);
  });
  it("velká mise dává víc než běžná ve stejném světě", () => {
    expect(r(0, { isBig: true })).toBe(30);
    expect(r(5, { isBig: true })).toBeGreaterThan(r(5));
  });
  it("opakování dává polovinu (žádné nekonečné farmení)", () => {
    expect(r(0, { replay: true })).toBe(10);
    expect(r(2, { replay: true })).toBe(13);
  });
  it("délka mise nastavená rodičem odměnu úměrně mění", () => {
    expect(r(0, { length: "short" })).toBe(15);
    expect(r(0, { length: "long" })).toBe(25);
  });
  it("na mapě ukázaná odměna = skutečná odměna", () => {
    expect(missionFullCoins({ worldIdx: 3, isBig: false, length: "normal" }, DEFAULT_REWARDS)).toBe(r(3));
  });
  it("vlastní slovníček má pevnou odměnu", () => {
    expect(r(0, { custom: true })).toBe(DEFAULT_REWARDS.customMission);
    expect(r(0, { custom: true, replay: true })).toBe(DEFAULT_REWARDS.customMission);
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
