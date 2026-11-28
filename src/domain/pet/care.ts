import { consume } from "../economy/rewards";
import type { ShopItem } from "../economy/types";
import type { Pet, Profile } from "../profile/types";

/** Mazlíček nikdy netrpí: radost má spodní hranici a nečinnost ji nesnižuje pod ni. */
export const JOY_FLOOR = 40;

export type PetReaction = "eat" | "play" | "giggle" | "wear" | "idle";

export type CareAction =
  | { kind: "feed"; itemId: string }
  | { kind: "play"; itemId: string }
  | { kind: "pet" }
  | { kind: "wear"; itemId: string | null; slot: "head" | "neck" | "face" };

const bump = (pet: Pet, amount: number, now: number): Pet => ({
  ...pet,
  joy: Math.max(JOY_FLOOR, Math.min(100, pet.joy + amount)),
  lastCareAt: now,
});

/**
 * Vrací nový profil a reakci mazlíčka, nebo null, když akci nejde provést
 * (např. došlo jídlo) – UI pak tlačítko nenabízí.
 */
export function applyCare(
  profile: Profile,
  action: CareAction,
  catalog: ShopItem[],
  now: number,
): { profile: Profile; reaction: PetReaction } | null {
  const pet = profile.pet;
  if (!pet) return null;
  switch (action.kind) {
    case "feed": {
      const item = catalog.find((i) => i.id === action.itemId && i.category === "food");
      if (!item) return null;
      const inventory = consume(profile.inventory, item.id);
      if (!inventory) return null;
      return { profile: { ...profile, inventory, pet: bump(pet, 8, now), updatedAt: now }, reaction: "eat" };
    }
    case "play": {
      const item = catalog.find((i) => i.id === action.itemId && i.category === "toys");
      if (!item || !profile.inventory.owned.includes(item.id)) return null;
      return { profile: { ...profile, pet: bump(pet, 6, now), updatedAt: now }, reaction: "play" };
    }
    case "pet":
      return { profile: { ...profile, pet: bump(pet, 2, now), updatedAt: now }, reaction: "giggle" };
    case "wear": {
      if (action.itemId) {
        const item = catalog.find((i) => i.id === action.itemId && i.wear === action.slot);
        if (!item || !profile.inventory.owned.includes(item.id)) return null;
      }
      const wearing = { ...pet.wearing };
      if (action.itemId) wearing[action.slot] = action.itemId;
      else delete wearing[action.slot];
      return { profile: { ...profile, pet: { ...bump(pet, 3, now), wearing }, updatedAt: now }, reaction: "wear" };
    }
  }
}

/** Nálada pro animaci – vždy pozitivní nebo klidná, nikdy smutná/nemocná. */
export function petMood(pet: Pet): "happy" | "calm" | "sleepy" {
  if (pet.joy >= 75) return "happy";
  if (pet.joy >= 55) return "calm";
  return "sleepy";
}
