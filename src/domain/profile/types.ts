import type { Level, TeachingLang, Topic, WordItem } from "../content/types";
import type { Inventory } from "../economy/rewards";
import type { Wallet, WearSlot } from "../economy/types";
import type { MethodId, WorldId } from "../methods/types";

export const SCHEMA_VERSION = 1;

/**
 * Domácnost / instituce. MVP: jen "family". Školní režim (učitel, třída,
 * sdílený iPad) přidá mode "school" + skupiny bez přepisu profilů.
 */
export interface Household {
  id: string;
  mode: "family" | "school";
  /** Jazyk rozhraní (oddělený od jazyka výuky). */
  uiLang: "cs" | "en";
  createdAt: number;
  /** Feature flag „plná verze“ – platby se v MVP neřeší. */
  entitlement: "full" | "free";
}

/** Skupina dětí (třída). Připraveno pro školní režim, v MVP se nepoužívá. */
export interface Group {
  id: string;
  householdId: string;
  name: string;
}

export type PetSpecies = "dog" | "cat" | "fox" | "dragon" | "unicorn" | "bublin";

export interface Pet {
  species: PetSpecies;
  name: string;
  color: string;
  /** Vývojová etapa (0 mládě → 2 dospělý) – odemyká se čtenářskými milníky. */
  stage: number;
  /** Kosmetické schopnosti odemčené velkými misemi. */
  abilities: string[];
  /** Oblečené předměty podle slotu. */
  wearing: Partial<Record<WearSlot, string>>;
  /** Spokojenost 40–100. Nikdy neklesne pod 40, mazlíček netrpí ani neumírá. */
  joy: number;
  lastCareAt: number;
}

export type AgeGroup = "4-5" | "6" | "7-8" | "unspecified";
export type FontChoice = "print" | "print-upper" | "print-lower" | "school-cursive";

export interface ProfileSettings {
  methodId: MethodId;
  teachingLang: TeachingLang;
  startLevel: Level;
  font: FontChoice;
  interests: Topic[];
  sound: { voice: boolean; effects: boolean; music: boolean };
  /** Počet úloh v misi (rodič nastaví délku). */
  missionLength: "short" | "normal" | "long";
  /** Doporučená přestávka po N minutách (0 = bez upozornění). */
  breakAfterMinutes: number;
  /** Ruční posun obtížnosti (−1, 0, +1). */
  levelShift: -1 | 0 | 1;
  /** Světy, které rodič odemkl ručně (přeskočení zvládnutých etap). */
  unlockedWorlds: WorldId[];
  /** Denní strop mincí; 0 = bez limitu. Chybí u starších profilů → výchozí hodnota. */
  dailyCoinCap?: number;
  /** Kolik nových misí denně (0 = bez limitu). Chybí → 3. */
  dailyNewMissions?: number;
}

export interface NodeProgress {
  completions: number;
  firstCompletedAt: number;
  lastCompletedAt: number;
}

export interface HouseState {
  /** Etapa domečku (1 chaloupka → 3). */
  level: number;
  /** Umístěné předměty: slot → id předmětu. */
  placed: Record<string, string>;
  gardenUnlocked: boolean;
}

export interface AlbumCard {
  wordId: string;
  collectedAt: number;
  /** Zlatý rámeček = slovo zvládnuté (více úspěchů v různých dnech a kontextech). */
  mastered: boolean;
}

export interface Profile {
  id: string;
  householdId: string;
  groupId?: string;
  nickname: string;
  ageGroup: AgeGroup;
  avatarColor: string;
  createdAt: number;
  updatedAt: number;
  settings: ProfileSettings;
  /** Hlavní parťák (chodí na mise). */
  pet: Pet | null;
  /** Další koupená zvířátka, která bydlí v domečku. Chybí u starších profilů. */
  pets?: Pet[];
  wallet: Wallet;
  inventory: Inventory;
  house: HouseState;
  /** Klíč `${worldId}:${nodeIndex}`. */
  progress: Record<string, NodeProgress>;
  /** Odemčené kapitoly kouzelné knihy (indexy 1..6). */
  chapters: number[];
  album: Record<string, AlbumCard>;
  /** Vlastní slova rodiče/učitele. */
  customWords: WordItem[];
  readAloudDone: Record<string, number>;
  onboardingDone: boolean;
  /** Verze uložení postupu (2 = delší světy). Chybí u starších profilů. */
  progressVersion?: number;
  /** Dnešní výprava (nové mise, truhla). */
  daily?: { day: string; newDone: number; chestOpened: boolean };
  /** Dny se splněnou výpravou (razítka v kalendáři). */
  stampDays?: string[];
  /** Týdny (pondělí), za které už byl vyzvednut týdenní dárek. */
  weekBonusClaimed?: string[];
  /** Nálepky za hledání slov: id sady → čas získání. */
  stickers?: Record<string, number>;
}

export interface MissionLog {
  id: string;
  profileId: string;
  worldId: string;
  nodeIndex: number;
  isBig: boolean;
  startedAt: number;
  endedAt: number;
  /** Aktivní čas (bez nečinnosti) v ms – NEjde o ověřený čas čtení. */
  activeMs: number;
  total: number;
  firstTry: number;
  hints: number;
  revealed: number;
  coins: number;
  /** Položky s chybou v prvním pokusu. */
  missed: string[];
}

export interface PlaySession {
  id: string;
  profileId: string;
  kind: "learning" | "play";
  day: string;
  activeMs: number;
}
