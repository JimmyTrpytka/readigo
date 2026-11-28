import { describe, expect, it } from "vitest";
import { ITEM_ART } from "../../art/items";
import { WEARABLES } from "../../art/wearables";
import { SHOP_ITEMS } from "../../content/shop-items";
import { cs } from "../../i18n/cs";
import { WEAR_SLOTS } from "../economy/types";
import { applyCare } from "../pet/care";
import { createPet, createProfile } from "../profile/factory";
import type { Profile } from "../profile/types";

describe("šatník mazlíčka", () => {
  const clothes = SHOP_ITEMS.filter((i) => i.category === "clothes");

  it("každý oblečený kousek má místo, obrázek a český název", () => {
    for (const item of clothes) {
      expect(WEAR_SLOTS, item.id).toContain(item.wear);
      expect(ITEM_ART[item.id], item.id).toBeTypeOf("function");
      expect(cs[item.nameKey as keyof typeof cs], item.id).toBeTruthy();
    }
  });

  it("kresby oblečků odpovídají místu v obchodě", () => {
    for (const [id, w] of Object.entries(WEARABLES)) {
      expect(clothes.find((i) => i.id === id)?.wear, id).toBe(w.slot);
    }
  });

  it("v každém místě je výběr aspoň ze tří kousků", () => {
    for (const slot of WEAR_SLOTS) expect(clothes.filter((i) => i.wear === slot).length, slot).toBeGreaterThanOrEqual(3);
  });

  it("mazlíček může mít oblečené všechna místa najednou a zase je svléknout", () => {
    const base = createProfile({ nickname: "Ema", ageGroup: "6", startLevel: 2, font: "print", interests: [] }, "h", 0);
    let p: Profile = { ...base, pet: createPet("cat", "Micka", "#A99BFF", 0), inventory: { ...base.inventory, owned: clothes.map((i) => i.id) } };
    const pick = { head: "tophat", face: "mustache", neck: "pearls", body: "tshirt", back: "cape" } as const;
    for (const slot of WEAR_SLOTS) p = applyCare(p, { kind: "wear", slot, itemId: pick[slot] }, SHOP_ITEMS, 1)!.profile;
    expect(p.pet!.wearing).toEqual(pick);
    p = applyCare(p, { kind: "wear", slot: "back", itemId: null }, SHOP_ITEMS, 2)!.profile;
    expect(p.pet!.wearing.back).toBeUndefined();
    // nekoupený kousek nejde obléct
    const poor = { ...p, inventory: { ...p.inventory, owned: [] } };
    expect(applyCare(poor, { kind: "wear", slot: "head", itemId: "crown" }, SHOP_ITEMS, 3)).toBeNull();
  });
});
