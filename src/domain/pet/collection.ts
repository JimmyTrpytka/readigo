import { createPet, PET_SPECIES } from "../profile/factory";
import type { Pet, PetSpecies, Profile } from "../profile/types";

/**
 * Sbírka zvířátek: hlavní parťák je `profile.pet`, ostatní koupená zvířátka
 * bydlí v domečku v `profile.pets`. Za mince si dítě může koupit každý druh jednou.
 */

/** Ceny dalších zvířátek – dlouhodobý cíl, na který se šetří několik dní. */
export const PET_PRICES: Record<PetSpecies, number> = {
  dog: 150,
  cat: 150,
  fox: 200,
  bublin: 200,
  unicorn: 300,
  dragon: 300,
};

/** Kolik zvířátek může v domečku bydlet (parťák + kamarádi). */
export const MAX_PETS = PET_SPECIES.length;

export function otherPets(profile: Profile): Pet[] {
  return profile.pets ?? [];
}

export function ownedSpecies(profile: Profile): PetSpecies[] {
  return [...(profile.pet ? [profile.pet.species] : []), ...otherPets(profile).map((p) => p.species)];
}

export type AdoptError = "already_owned" | "insufficient_funds" | "no_companion" | "unknown_species";

export function canAdoptPet(profile: Profile, species: PetSpecies): AdoptError | null {
  if (!PET_SPECIES.includes(species)) return "unknown_species";
  if (!profile.pet) return "no_companion";
  if (ownedSpecies(profile).includes(species)) return "already_owned";
  if (profile.wallet.coins < PET_PRICES[species]) return "insufficient_funds";
  return null;
}

/** Koupí další zvířátko za mince. Zůstatek nikdy neklesne pod nulu. */
export function adoptExtraPet(
  profile: Profile,
  species: PetSpecies,
  name: string,
  color: string,
  now: number,
): { ok: true; profile: Profile } | { ok: false; error: AdoptError } {
  const err = canAdoptPet(profile, species);
  if (err) return { ok: false, error: err };
  const pet = createPet(species, name, color, now);
  return {
    ok: true,
    profile: {
      ...profile,
      wallet: { ...profile.wallet, coins: profile.wallet.coins - PET_PRICES[species] },
      pets: [...otherPets(profile), pet],
      updatedAt: now,
    },
  };
}

/** Prohodí parťáka s kamarádem z domečku (pořadí ostatních zůstane). */
export function switchCompanion(profile: Profile, index: number, now: number): Profile | null {
  const others = otherPets(profile);
  const next = others[index];
  if (!profile.pet || !next) return null;
  const pets = others.map((p, i) => (i === index ? profile.pet! : p));
  return { ...profile, pet: next, pets, updatedAt: now };
}
