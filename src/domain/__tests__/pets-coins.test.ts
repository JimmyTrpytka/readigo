import { describe, expect, it } from "vitest";
import { credit } from "../economy/rewards";
import { DEFAULT_DAILY_CAP, rewardConfigFor } from "../economy/types";
import { adoptExtraPet, canAdoptPet, ownedSpecies, PET_PRICES, switchCompanion } from "../pet/collection";
import { createPet, createProfile } from "../profile/factory";
import type { Profile } from "../profile/types";

const NOW = Date.UTC(2026, 0, 1, 10);

function kid(coins: number): Profile {
  const p = createProfile({ nickname: "Ema", ageGroup: "6", startLevel: 2, font: "print", interests: [] }, "h", NOW);
  return { ...p, pet: createPet("fox", "Ryška", "#FF8A4C", NOW), wallet: { ...p.wallet, coins } };
}

describe("denní limit mincí podle nastavení rodiče", () => {
  it("nový profil má výchozí limit, starý profil bez nastavení také", () => {
    expect(kid(0).settings.dailyCoinCap).toBe(DEFAULT_DAILY_CAP);
    expect(rewardConfigFor({}).dailyCap).toBe(DEFAULT_DAILY_CAP);
  });
  it("vlastní limit se uplatní", () => {
    const cfg = rewardConfigFor({ dailyCoinCap: 150 });
    const w = credit({ coins: 0, xp: 0, earnedDay: "", earnedToday: 140 }, { coins: 30, xp: 8 }, cfg, NOW);
    // earnedDay je prázdný → nový den, takže se počítá od nuly
    expect(w.reward.coins).toBe(30);
    const again = credit(w.wallet, { coins: 200, xp: 8 }, cfg, NOW);
    expect(again.reward.coins).toBe(120);
    expect(again.reward.capped).toBe(80);
    expect(again.reward.xp).toBe(8);
  });
  it("0 znamená bez limitu", () => {
    const cfg = rewardConfigFor({ dailyCoinCap: 0 });
    let w = { coins: 0, xp: 0, earnedDay: "", earnedToday: 0 };
    for (let i = 0; i < 40; i++) w = credit(w, { coins: 30, xp: 1 }, cfg, NOW).wallet;
    expect(w.coins).toBe(1200);
  });
});

describe("další zvířátka za mince", () => {
  it("nákup odečte mince a zvířátko přibude do domečku", () => {
    const res = adoptExtraPet(kid(500), "unicorn", "Duhovka", "#FFFFFF", NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.profile.wallet.coins).toBe(500 - PET_PRICES.unicorn);
    expect(ownedSpecies(res.profile)).toEqual(["fox", "unicorn"]);
    expect(res.profile.pet?.species).toBe("fox");
  });
  it("bez dostatku mincí nebo podruhé stejný druh to nejde", () => {
    expect(canAdoptPet(kid(10), "dog")).toBe("insufficient_funds");
    expect(canAdoptPet(kid(1000), "fox")).toBe("already_owned");
    const p = kid(1000);
    expect(canAdoptPet({ ...p, pet: null }, "dog")).toBe("no_companion");
  });
  it("starý profil bez seznamu zvířátek funguje", () => {
    const p = kid(1000);
    delete p.pets;
    expect(ownedSpecies(p)).toEqual(["fox"]);
  });
  it("prohození parťáka zachová všechna zvířátka", () => {
    let p = kid(1000);
    for (const s of ["dog", "cat"] as const) {
      const r = adoptExtraPet(p, s, s, "#E8A86B", NOW);
      if (r.ok) p = r.profile;
    }
    const swapped = switchCompanion(p, 1, NOW)!;
    expect(swapped.pet?.species).toBe("cat");
    expect(swapped.pets!.map((x) => x.species)).toEqual(["dog", "fox"]);
    expect(switchCompanion(p, 5, NOW)).toBeNull();
  });
});
