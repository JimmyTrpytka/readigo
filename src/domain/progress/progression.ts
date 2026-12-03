import { applyResult, emptySkill, type SkillRecord, skillStatus } from "../adaptive/skills";
import type { Level } from "../content/types";
import { credit, missionCoins, type Reward } from "../economy/rewards";
import type { RewardConfig } from "../economy/types";
import { getMethod, LEGACY_WORLD_LENGTHS } from "../methods";
import { newMissionsLeft, recordNewMission } from "./daily";
import type { ReadingMethod, WorldConfig, WorldId } from "../methods/types";
import type { MissionPlan, TaskResult } from "../mission/types";
import type { Profile } from "../profile/types";

export const nodeKey = (worldId: string, nodeIndex: number) => `${worldId}:${nodeIndex}`;

/** Kolik světů je odemčeno hned podle výchozí úrovně (přeskočení zvládnutých etap). */
export function worldsUnlockedByLevel(level: Level): number {
  return ({ 1: 1, 2: 2, 3: 4, 4: 5 } as const)[level];
}

export function isWorldUnlocked(profile: Profile, method: ReadingMethod, worldIdx: number): boolean {
  const world = method.worlds[worldIdx];
  if (!world) return false;
  if (worldIdx < worldsUnlockedByLevel(profile.settings.startLevel)) return true;
  if (profile.settings.unlockedWorlds.includes(world.id)) return true;
  const prev = method.worlds[worldIdx - 1];
  if (!prev) return true;
  return !!profile.progress[nodeKey(prev.id, prev.levels.length - 1)];
}

export function isNodeUnlocked(profile: Profile, method: ReadingMethod, worldIdx: number, nodeIndex: number): boolean {
  if (!isWorldUnlocked(profile, method, worldIdx)) return false;
  if (nodeIndex === 0) return true;
  const world = method.worlds[worldIdx]!;
  return !!profile.progress[nodeKey(world.id, nodeIndex - 1)];
}

/** „rest“ = mise je na řadě, ale dnešní výprava je hotová → zítra. */
export type NodeState = "locked" | "open" | "done" | "rest";

export function nodeState(profile: Profile, method: ReadingMethod, worldIdx: number, nodeIndex: number, now = Date.now()): NodeState {
  const world = method.worlds[worldIdx];
  if (!world) return "locked";
  if (profile.progress[nodeKey(world.id, nodeIndex)]) return "done";
  if (!isNodeUnlocked(profile, method, worldIdx, nodeIndex)) return "locked";
  return newMissionsLeft(profile, now) > 0 ? "open" : "rest";
}

/** Smí se mise spustit (splněná se smí vždy opakovat, nová jen v rámci dnešního limitu)? */
export function canPlayNode(profile: Profile, method: ReadingMethod, worldIdx: number, nodeIndex: number, now = Date.now()): boolean {
  const s = nodeState(profile, method, worldIdx, nodeIndex, now);
  return s === "open" || s === "done";
}

// ---------- bonusové mise ----------

/** Bonusový svět metody (nebo null). */
export function bonusWorld(method: ReadingMethod, worldId: string): WorldConfig | null {
  return method.bonusWorlds?.find((w) => w.id === worldId) ?? null;
}

/** Bonusová mise se otevře, když je hotový (nebo přeskočený) svět, po kterém následuje. */
export function bonusNodeState(profile: Profile, method: ReadingMethod, world: WorldConfig, nodeIndex: number): NodeState {
  if (profile.progress[nodeKey(world.id, nodeIndex)]) return "done";
  const after = world.unlockAfter?.[nodeIndex];
  const idx = after ? method.worlds.findIndex((w) => w.id === after) : -1;
  if (idx < 0) return "open";
  const w = method.worlds[idx]!;
  const finished = !!profile.progress[nodeKey(w.id, w.levels.length - 1)];
  return finished || isWorldUnlocked(profile, method, idx + 1) ? "open" : "locked";
}

// ---------- převod starého postupu ----------

export const PROGRESS_VERSION = 2;

/**
 * Světy se prodloužily (víc misí). Kdo měl splněnou tehdejší velkou misi,
 * má hotovou i novou velkou misi – další svět mu zůstane odemčený a nové
 * mise uprostřed si může zahrát.
 */
export function migrateProgress(profile: Profile): Profile {
  if ((profile.progressVersion ?? 1) >= PROGRESS_VERSION) return profile;
  const method = getMethod(profile.settings.methodId);
  const legacy = LEGACY_WORLD_LENGTHS[method.id] ?? {};
  const progress = { ...profile.progress };
  // velké mise se počítají u obou metod (dítě mohlo metodu měnit)
  for (const m of Object.values(LEGACY_WORLD_LENGTHS))
    for (const [wid, oldLen] of Object.entries(m)) {
      const w = method.worlds.find((x) => x.id === wid);
      const oldBig = progress[nodeKey(wid, oldLen - 1)];
      if (!w || !oldBig || legacy[wid as WorldId] !== oldLen) continue;
      const newBig = nodeKey(wid, w.levels.length - 1);
      if (!progress[newBig]) progress[newBig] = { ...oldBig };
    }
  return { ...profile, progress, progressVersion: PROGRESS_VERSION };
}

/** Další doporučený uzel (první otevřený nesplněný). */
export function nextNode(profile: Profile, method: ReadingMethod): { worldIdx: number; nodeIndex: number } | null {
  // Doporučení začíná u světa odpovídajícího výchozí úrovni (přeskočené etapy zůstávají hratelné).
  const start = Math.min(method.worlds.length - 1, profile.settings.startLevel - 1);
  const order = [...method.worlds.keys()].filter((i) => i >= start).concat([...method.worlds.keys()].filter((i) => i < start));
  for (const wi of order) {
    const w = method.worlds[wi]!;
    for (let n = 0; n < w.levels.length; n++) {
      if (nodeState(profile, method, wi, n) === "open") return { worldIdx: wi, nodeIndex: n };
    }
  }
  return null;
}

/** Čtenářské milníky: velká mise i-tého světa → odměny. */
export interface MilestoneUnlocks {
  chapter?: number;
  petStage?: number;
  houseLevel?: number;
  garden?: boolean;
  ability?: string;
}

export const MILESTONES: MilestoneUnlocks[] = [
  { chapter: 1, ability: "sparkle" },
  { chapter: 2, petStage: 1, houseLevel: 2 },
  { chapter: 3, garden: true, ability: "dance" },
  { chapter: 4, petStage: 2, houseLevel: 3 },
  { chapter: 5, ability: "glow" },
  { chapter: 6, ability: "rainbow" },
];

export interface MissionOutcome {
  profile: Profile;
  skills: SkillRecord[];
  reward: Reward;
  replay: boolean;
  unlocks: MilestoneUnlocks | null;
  newCards: string[];
  /** Nově získané nálepky (id sad „najdi všechna slova“). */
  newStickers: string[];
}

/**
 * Promítne dokončenou misi do profilu (čistá funkce): mince se stropem, pokrok,
 * dovednosti, album, milníky. Volá se v jedné transakci úložiště.
 */
export function completeMission(args: {
  profile: Profile;
  plan: MissionPlan;
  results: TaskResult[];
  skills: Map<string, SkillRecord>;
  config: RewardConfig;
  now: number;
}): MissionOutcome {
  const { plan, results, config, now } = args;
  let profile: Profile = { ...args.profile, updatedAt: now };
  const key = nodeKey(plan.worldId, plan.nodeIndex);
  const isCustom = plan.worldId === "custom";
  const prev = profile.progress[key];
  const replay = isCustom || !!prev;

  // dovednosti
  const updated = new Map(args.skills);
  for (const r of results) {
    const keys = [r.itemKey, ...(r.subItems ?? [])];
    for (const k of keys) {
      const s = updated.get(k) ?? emptySkill(profile.id, k);
      updated.set(k, applyResult(s, r, now));
    }
  }
  const touched = new Set(results.flatMap((r) => [r.itemKey, ...(r.subItems ?? [])]));
  const skills = [...touched].map((k) => updated.get(k)!);

  // mince
  const worldIdx = getMethod(profile.settings.methodId).worlds.findIndex((w) => w.id === plan.worldId);
  const coins = missionCoins(
    { worldIdx, isBig: plan.isBig, replay, length: profile.settings.missionLength, custom: isCustom },
    config,
  );
  // hvězdičky (xp) = počet úloh, i těch navíc – za procvičování
  const amount = { coins, xp: results.length };
  const { wallet, reward } = credit(profile.wallet, amount, config, now);
  profile = { ...profile, wallet };

  // denní výprava: počítají se jen poprvé splněné mise hlavní cesty
  const isBonus = !!getMethod(profile.settings.methodId).bonusWorlds?.some((w) => w.id === plan.worldId);
  if (!replay && !isBonus) profile = recordNewMission(profile, now);

  // pokrok
  if (!isCustom) {
    profile = {
      ...profile,
      progress: {
        ...profile.progress,
        [key]: {
          completions: (prev?.completions ?? 0) + 1,
          firstCompletedAt: prev?.firstCompletedAt ?? now,
          lastCompletedAt: now,
        },
      },
    };
  }

  // album slov
  const album = { ...profile.album };
  const newCards: string[] = [];
  for (const r of results) {
    if (!r.itemKey.startsWith("word:")) continue;
    const wordId = r.itemKey.slice(5);
    const mastered = skillStatus(updated.get(r.itemKey)) === "mastered";
    const existing = album[wordId];
    if (existing) {
      if (mastered && !existing.mastered) album[wordId] = { ...existing, mastered: true };
    } else if (r.firstTry && r.hints === 0) {
      album[wordId] = { wordId, collectedAt: now, mastered };
      newCards.push(wordId);
    }
  }
  profile = { ...profile, album };

  // nálepky: za každé dokončené hledání slov k tématu / písmenu jedna nálepka
  const stickers = { ...(profile.stickers ?? {}) };
  const newStickers: string[] = [];
  for (const r of results) {
    if (!r.itemKey.startsWith("hunt:")) continue;
    const id = r.itemKey.slice(5);
    if (stickers[id] === undefined) {
      stickers[id] = now;
      newStickers.push(id);
    }
  }
  profile = { ...profile, stickers };

  // mazlíček se raduje, že se učil s dítětem
  if (profile.pet) profile = { ...profile, pet: { ...profile.pet, joy: Math.min(100, profile.pet.joy + 5) } };

  // milníky
  let unlocks: MilestoneUnlocks | null = null;
  if (plan.isBig && !prev && !isCustom) {
    const method = getMethod(profile.settings.methodId);
    const wi = method.worlds.findIndex((w) => w.id === (plan.worldId as WorldId));
    const m = MILESTONES[wi];
    if (m) {
      unlocks = m;
      profile = applyMilestone(profile, m);
    }
  }

  return { profile, skills, reward, replay, unlocks, newCards, newStickers };
}

export function applyMilestone(profile: Profile, m: MilestoneUnlocks): Profile {
  let p = profile;
  if (m.chapter && !p.chapters.includes(m.chapter)) p = { ...p, chapters: [...p.chapters, m.chapter].sort((a, b) => a - b) };
  if (m.houseLevel && p.house.level < m.houseLevel) p = { ...p, house: { ...p.house, level: m.houseLevel } };
  if (m.garden) p = { ...p, house: { ...p.house, gardenUnlocked: true } };
  if (p.pet) {
    let pet = p.pet;
    if (m.petStage && pet.stage < m.petStage) pet = { ...pet, stage: m.petStage };
    if (m.ability && !pet.abilities.includes(m.ability)) pet = { ...pet, abilities: [...pet.abilities, m.ability] };
    p = { ...p, pet };
  }
  return p;
}
