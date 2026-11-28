export type ShopCategory = "food" | "toys" | "decor" | "furniture" | "garden" | "clothes";

export type HouseSlot = "wall" | "floor" | "rug" | "garden";
export type WearSlot = "head" | "neck" | "face";

export interface ShopItem {
  id: string;
  category: ShopCategory;
  price: number;
  nameKey: string;
  /** Kam se předmět v domečku umisťuje. */
  slot?: HouseSlot;
  /** Kam si ho mazlíček obléká. */
  wear?: WearSlot;
  /** Předmět je dostupný až od určité etapy domečku. */
  requiresHouseLevel?: number;
}

export interface RewardConfig {
  perTask: number;
  perMission: number;
  perBigMission: number;
  perReadAloud: number;
  /** Strop mincí za den (proti nekonečnému farmení). */
  dailyCap: number;
  /** Bonus za misi jen při prvním splnění uzlu; opakování dává jen mince za úlohy. */
  bonusOnlyFirstTime: boolean;
}

export const DEFAULT_REWARDS: RewardConfig = {
  perTask: 2,
  perMission: 10,
  perBigMission: 30,
  perReadAloud: 5,
  dailyCap: 150,
  bonusOnlyFirstTime: true,
};

export interface Wallet {
  coins: number;
  xp: number;
  /** Den (YYYY-MM-DD) a kolik se toho dne vydělalo – pro denní strop. */
  earnedDay: string;
  earnedToday: number;
}
