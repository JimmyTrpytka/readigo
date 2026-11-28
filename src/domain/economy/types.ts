export type ShopCategory = "food" | "toys" | "decor" | "furniture" | "garden" | "clothes";

export type HouseSlot = "wall" | "floor" | "rug" | "garden";
/** Kam si mazlíček kousek obléká: hlava, obličej, krk, tělo, záda. */
export type WearSlot = "head" | "face" | "neck" | "body" | "back";
export const WEAR_SLOTS: WearSlot[] = ["head", "face", "neck", "body", "back"];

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
  dailyCap: 300,
  bonusOnlyFirstTime: true,
};

/** Výchozí denní strop mincí (rodič ho může změnit nebo vypnout). */
export const DEFAULT_DAILY_CAP = 300;
/** Volby stropu v rodičovském nastavení; 0 = bez limitu. */
export const DAILY_CAP_CHOICES = [150, 300, 500, 0] as const;

/** Konfigurace odměn podle nastavení profilu (0 = bez denního limitu). */
export function rewardConfigFor(settings: { dailyCoinCap?: number }): RewardConfig {
  const cap = settings.dailyCoinCap ?? DEFAULT_DAILY_CAP;
  return { ...DEFAULT_REWARDS, dailyCap: cap > 0 ? cap : Number.POSITIVE_INFINITY };
}

export interface Wallet {
  coins: number;
  xp: number;
  /** Den (YYYY-MM-DD) a kolik se toho dne vydělalo – pro denní strop. */
  earnedDay: string;
  earnedToday: number;
}
