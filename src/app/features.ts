import type { Household } from "../domain/profile/types";

/**
 * Feature flag „plná verze“. Platby se v MVP neimplementují; bezplatná ukázka
 * = první dva světy. Výchozí entitlement je "full" (vývoj/test).
 */
export const FREE_WORLDS = 2;

export function isFullVersion(h: Household | null | undefined): boolean {
  return h?.entitlement !== "free";
}

export function isWorldIncluded(h: Household | null | undefined, worldIdx: number): boolean {
  return isFullVersion(h) || worldIdx < FREE_WORLDS;
}
