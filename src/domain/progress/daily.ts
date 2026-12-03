import { dayKey } from "../adaptive/skills";
import type { ShopItem } from "../economy/types";
import type { Profile, ProfileSettings } from "../profile/types";
import type { Rng } from "../util/random";

/**
 * Denní výprava: krátké pravidelné čtení je účinnější než dlouhá dávka
 * (rozložené opakování, pozornost šestiletého dítěte ~15–20 min).
 * Nových misí je denně jen pár; opakování, bonusové ostrovy, péče
 * o zvířátko a obchod jsou bez omezení.
 */

export const DEFAULT_DAILY_NEW = 3;
/** Volby v rodičovském nastavení; 0 = bez limitu (výzva a truhla zůstávají). */
export const DAILY_NEW_CHOICES = [2, 3, 5, 0] as const;
/** Kolik dní v týdnu se splněnou výpravou dá týdenní dárek. */
export const WEEK_BONUS_DAYS = 5;

export interface DailyState {
  day: string;
  /** Nové (poprvé splněné) mise dnes. */
  newDone: number;
  chestOpened: boolean;
}

export interface Gift {
  items: { id: string; count: number }[];
}

export function dailyLimit(settings: Pick<ProfileSettings, "dailyNewMissions">): number {
  return settings.dailyNewMissions ?? DEFAULT_DAILY_NEW;
}

/** Kolik nových misí je dnešní výprava (i bez limitu je výzva 3 mise). */
export function questTarget(settings: Pick<ProfileSettings, "dailyNewMissions">): number {
  const l = dailyLimit(settings);
  return l > 0 ? l : DEFAULT_DAILY_NEW;
}

export function dailyToday(profile: Profile, now: number): DailyState {
  const day = dayKey(now);
  return profile.daily?.day === day ? profile.daily : { day, newDone: 0, chestOpened: false };
}

/** Kolik nových misí dnes ještě jde začít (Infinity = bez limitu). */
export function newMissionsLeft(profile: Profile, now: number): number {
  const limit = dailyLimit(profile.settings);
  if (limit <= 0) return Number.POSITIVE_INFINITY;
  return Math.max(0, limit - dailyToday(profile, now).newDone);
}

export function questDone(profile: Profile, now: number): boolean {
  return dailyToday(profile, now).newDone >= questTarget(profile.settings);
}

/** Zapíše poprvé splněnou misi; při splnění výpravy přidá razítko dne. */
export function recordNewMission(profile: Profile, now: number): Profile {
  const d = dailyToday(profile, now);
  const daily: DailyState = { ...d, newDone: d.newDone + 1 };
  let stampDays = profile.stampDays ?? [];
  if (daily.newDone >= questTarget(profile.settings) && !stampDays.includes(daily.day)) {
    // držíme jen posledních ~2 měsíce
    stampDays = [...stampDays, daily.day].slice(-60);
  }
  return { ...profile, daily, stampDays };
}

export function canOpenChest(profile: Profile, now: number): boolean {
  return questDone(profile, now) && !dailyToday(profile, now).chestOpened;
}

const pickOne = <T>(xs: T[], rng: Rng): T => xs[Math.floor(rng() * xs.length)]!;

function addConsumables(profile: Profile, items: Gift["items"]): Profile {
  const consumables = { ...profile.inventory.consumables };
  for (const { id, count } of items) consumables[id] = (consumables[id] ?? 0) + count;
  return { ...profile, inventory: { ...profile.inventory, consumables } };
}

/** Denní truhla: dvě dobroty pro zvířátko. */
export function openChest(profile: Profile, now: number, catalog: ShopItem[], rng: Rng): { profile: Profile; gift: Gift } | null {
  if (!canOpenChest(profile, now)) return null;
  const food = catalog.filter((i) => i.category === "food");
  const a = pickOne(food, rng);
  const b = pickOne(food, rng);
  const items = a.id === b.id ? [{ id: a.id, count: 2 }] : [{ id: a.id, count: 1 }, { id: b.id, count: 1 }];
  const daily = { ...dailyToday(profile, now), chestOpened: true };
  return { profile: { ...addConsumables(profile, items), daily, updatedAt: now }, gift: { items } };
}

// ---------- týden ----------

/** Pondělí až neděle týdne, ve kterém je `now` (klíče dnů). */
export function weekDays(now: number): string[] {
  const d = new Date(now);
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i).getTime()));
}

export function weekStamps(profile: Profile, now: number): number {
  const days = new Set(weekDays(now));
  return (profile.stampDays ?? []).filter((d) => days.has(d)).length;
}

export function weekBonusAvailable(profile: Profile, now: number): boolean {
  const monday = weekDays(now)[0]!;
  return weekStamps(profile, now) >= WEEK_BONUS_DAYS && !(profile.weekBonusClaimed ?? []).includes(monday);
}

/** Týdenní dárek: oblečení, které zvířátko ještě nemá (jinak dort). */
export function claimWeekBonus(profile: Profile, now: number, catalog: ShopItem[], rng: Rng): { profile: Profile; gift: Gift } | null {
  if (!weekBonusAvailable(profile, now)) return null;
  const monday = weekDays(now)[0]!;
  const notOwned = catalog.filter((i) => i.category === "clothes" && !profile.inventory.owned.includes(i.id));
  let next: Profile = { ...profile, weekBonusClaimed: [...(profile.weekBonusClaimed ?? []), monday].slice(-20), updatedAt: now };
  let gift: Gift;
  if (notOwned.length) {
    const item = pickOne(notOwned, rng);
    next = { ...next, inventory: { ...next.inventory, owned: [...next.inventory.owned, item.id] } };
    gift = { items: [{ id: item.id, count: 1 }] };
  } else {
    gift = { items: [{ id: "cake", count: 2 }] };
    next = addConsumables(next, gift.items);
  }
  return { profile: next, gift };
}
