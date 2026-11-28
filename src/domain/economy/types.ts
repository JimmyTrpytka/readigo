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

/**
 * Odměny za mise. Mise má PEVNOU odměnu známou předem (ukazuje se na mapě):
 * roste se světem (obtížností), velká mise dává víc, opakování polovinu.
 * Úlohy navíc po chybě odměnu nemění – chyba nic nebere ani nepřidává.
 */
export interface RewardConfig {
  /** Běžná mise v prvním světě. */
  missionBase: number;
  /** O kolik víc dá běžná mise v každém dalším světě. */
  worldStep: number;
  /** Násobek pro velkou misi na konci světa. */
  bigMultiplier: number;
  /** Podíl odměny při opakování už splněné mise. */
  replayFactor: number;
  /** Násobek podle délky mise nastavené rodičem. */
  lengthFactor: Record<"short" | "normal" | "long", number>;
  /** Mise z vlastního slovníčku rodiče. */
  customMission: number;
  perReadAloud: number;
  /** Strop mincí za den (proti nekonečnému farmení). */
  dailyCap: number;
}

export const DEFAULT_REWARDS: RewardConfig = {
  missionBase: 20,
  worldStep: 3,
  bigMultiplier: 1.5,
  replayFactor: 0.5,
  lengthFactor: { short: 0.75, normal: 1, long: 1.25 },
  customMission: 10,
  perReadAloud: 5,
  dailyCap: 300,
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
