import type { Level, Topic } from "../content/types";
import { DEFAULT_DAILY_CAP } from "../economy/types";
import { DEFAULT_METHOD } from "../methods";
import type { MethodId, WorldId } from "../methods/types";
import type { AgeGroup, FontChoice, Pet, PetSpecies, Profile } from "./types";

export const PET_SPECIES: PetSpecies[] = ["dog", "cat", "fox", "dragon", "unicorn", "bublin"];

export const PET_COLORS: Record<PetSpecies, string[]> = {
  dog: ["#E8A86B", "#C98B5A", "#F3D9A4"],
  cat: ["#F2A93B", "#A99BFF", "#C9C3D6"],
  fox: ["#FF8A4C", "#E35D52", "#F3D9A4"],
  dragon: ["#5CC17A", "#7CC8FF", "#A99BFF"],
  unicorn: ["#FFFFFF", "#FFB3C7", "#D9EEFF"],
  bublin: ["#7CC8FF", "#FFB3C7", "#FFC94D"],
};

export interface NewProfileInput {
  nickname: string;
  ageGroup: AgeGroup;
  methodId?: MethodId;
  startLevel: Level;
  font: FontChoice;
  interests: Topic[];
  unlockedWorlds?: WorldId[];
}

export function newId(prefix: string): string {
  const rnd =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  return `${prefix}_${rnd}`;
}

const AVATAR_COLORS = ["#FF7A6B", "#2FA58F", "#A99BFF", "#F2A93B", "#4BA3E3", "#E879A6"];

export function createProfile(input: NewProfileInput, householdId: string, now: number): Profile {
  const nickname = input.nickname.trim().slice(0, 24);
  if (!nickname) throw new Error("nickname_required");
  return {
    id: newId("p"),
    householdId,
    nickname,
    ageGroup: input.ageGroup,
    avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]!,
    createdAt: now,
    updatedAt: now,
    settings: {
      methodId: input.methodId ?? DEFAULT_METHOD,
      teachingLang: "cs",
      startLevel: input.startLevel,
      font: input.font,
      interests: input.interests,
      sound: { voice: true, effects: true, music: false },
      missionLength: "normal",
      breakAfterMinutes: 20,
      levelShift: 0,
      unlockedWorlds: input.unlockedWorlds ?? [],
      dailyCoinCap: DEFAULT_DAILY_CAP,
      dailyNewMissions: 3,
    },
    pet: null,
    wallet: { coins: 0, xp: 0, earnedDay: "", earnedToday: 0 },
    // startovní dárek: trochu jídla, ať je co dát mazlíčkovi hned po první misi
    inventory: { consumables: { carrot: 1, cookie: 1 }, owned: [] },
    house: { level: 1, placed: {}, gardenUnlocked: false },
    progress: {},
    chapters: [],
    album: {},
    customWords: [],
    readAloudDone: {},
    onboardingDone: false,
    progressVersion: 2,
  };
}

export function createPet(species: PetSpecies, name: string, color: string, now: number): Pet {
  const n = name.trim().slice(0, 16);
  if (!n) throw new Error("pet_name_required");
  return { species, name: n, color, stage: 0, abilities: [], wearing: {}, joy: 70, lastCareAt: now };
}
