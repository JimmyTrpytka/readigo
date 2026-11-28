import { dayKey } from "../adaptive/skills";
import type { RewardConfig, ShopItem, Wallet } from "./types";

export interface MissionRewardInput {
  /** Pořadí světa v metodě (0 = první, nejlehčí). */
  worldIdx: number;
  isBig: boolean;
  /** Uzel už byl dříve splněn (opakování). */
  replay: boolean;
  length: "short" | "normal" | "long";
  /** Mise z vlastního slovníčku rodiče. */
  custom?: boolean;
}

export interface Reward {
  coins: number;
  xp: number;
  /** Mince, které by byly, ale strop dne je zastavil. */
  capped: number;
}

/** Odměna za první splnění mise (bez opakování) – to, co se ukazuje na mapě. */
export function missionFullCoins(input: Omit<MissionRewardInput, "replay">, config: RewardConfig): number {
  if (input.custom) return config.customMission;
  const base = config.missionBase + Math.max(0, input.worldIdx) * config.worldStep;
  return Math.round(base * (input.isBig ? config.bigMultiplier : 1) * config.lengthFactor[input.length]);
}

/**
 * Mince za misi: pevná částka známá předem. Nezávisí na počtu chyb ani na
 * úlohách navíc po chybě – mince jsou za dokončení, ne za rychlost či bezchybnost.
 */
export function missionCoins(input: MissionRewardInput, config: RewardConfig): number {
  const full = missionFullCoins(input, config);
  return input.replay && !input.custom ? Math.round(full * config.replayFactor) : full;
}

export function normalizeWallet(wallet: Wallet, now: number): Wallet {
  const today = dayKey(now);
  return wallet.earnedDay === today ? wallet : { ...wallet, earnedDay: today, earnedToday: 0 };
}

/** Připíše odměnu se zohledněním denního stropu. Zůstatek nikdy neklesne. */
export function credit(wallet: Wallet, amount: { coins: number; xp: number }, config: RewardConfig, now: number) {
  const w = normalizeWallet(wallet, now);
  const room = Math.max(0, config.dailyCap - w.earnedToday);
  const coins = Math.max(0, Math.min(amount.coins, room));
  const next: Wallet = { ...w, coins: w.coins + coins, xp: w.xp + Math.max(0, amount.xp), earnedToday: w.earnedToday + coins };
  return { wallet: next, reward: { coins, xp: amount.xp, capped: Math.max(0, amount.coins - coins) } satisfies Reward };
}

export type PurchaseError = "insufficient_funds" | "already_owned" | "unknown_item" | "locked";

export interface Inventory {
  /** Počty spotřebních předmětů (jídlo). */
  consumables: Record<string, number>;
  /** Vlastněné trvalé předměty. */
  owned: string[];
}

export function canBuy(
  item: ShopItem | undefined,
  wallet: Wallet,
  inventory: Inventory,
  houseLevel: number,
): PurchaseError | null {
  if (!item) return "unknown_item";
  if (item.requiresHouseLevel && houseLevel < item.requiresHouseLevel) return "locked";
  if (item.category !== "food" && inventory.owned.includes(item.id)) return "already_owned";
  if (wallet.coins < item.price) return "insufficient_funds";
  return null;
}

/** Čistý nákup (volá se uvnitř atomické transakce úložiště). */
export function applyPurchase(item: ShopItem, wallet: Wallet, inventory: Inventory): { wallet: Wallet; inventory: Inventory } {
  const coins = wallet.coins - item.price;
  if (coins < 0) throw new Error("insufficient_funds");
  if (item.category === "food") {
    return {
      wallet: { ...wallet, coins },
      inventory: { ...inventory, consumables: { ...inventory.consumables, [item.id]: (inventory.consumables[item.id] ?? 0) + 1 } },
    };
  }
  return { wallet: { ...wallet, coins }, inventory: { ...inventory, owned: [...inventory.owned, item.id] } };
}

export function consume(inventory: Inventory, itemId: string): Inventory | null {
  const n = inventory.consumables[itemId] ?? 0;
  if (n <= 0) return null;
  return { ...inventory, consumables: { ...inventory.consumables, [itemId]: n - 1 } };
}
