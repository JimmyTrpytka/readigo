import { dayKey } from "../adaptive/skills";
import type { RewardConfig, ShopItem, Wallet } from "./types";

export interface MissionRewardInput {
  tasksCompleted: number;
  isBig: boolean;
  /** Uzel už byl dříve splněn (opakování). */
  replay: boolean;
}

export interface Reward {
  coins: number;
  xp: number;
  /** Mince, které by byly, ale strop dne je zastavil. */
  capped: number;
}

/** Spočítá odměnu za misi. Chyby odměnu nesnižují – mince jsou za snahu a dokončení. */
export function missionReward(input: MissionRewardInput, config: RewardConfig): Omit<Reward, "capped"> {
  const taskCoins = input.tasksCompleted * config.perTask;
  const bonus = input.replay && config.bonusOnlyFirstTime ? 0 : input.isBig ? config.perBigMission : config.perMission;
  return { coins: taskCoins + bonus, xp: input.tasksCompleted };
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
