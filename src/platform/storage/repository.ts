import { emptySkill, type SkillRecord } from "../../domain/adaptive/skills";
import { applyPurchase, canBuy, type PurchaseError } from "../../domain/economy/rewards";
import { type RewardConfig, rewardConfigFor } from "../../domain/economy/types";
import type { MissionPlan, TaskResult } from "../../domain/mission/types";
import { newId } from "../../domain/profile/factory";
import type { Household, MissionLog, PetSpecies, PlaySession, Profile } from "../../domain/profile/types";
import { type AdoptError, adoptExtraPet } from "../../domain/pet/collection";
import { completeMission, type MissionOutcome } from "../../domain/progress/progression";
import { dayKey } from "../../domain/adaptive/skills";
import { SHOP_ITEMS } from "../../content/shop-items";
import type { ReadigoDB } from "./db";

/**
 * Repozitář = jediné místo, které mluví s úložištěm. Všechny změny peněz,
 * inventáře a pokroku běží v transakcích (atomicky, bez záporného zůstatku).
 */
export class Repository {
  constructor(private db: ReadigoDB) {}

  // ---------- meta ----------
  async getMeta<T>(key: string): Promise<T | undefined> {
    const row = await this.db.meta.get(key);
    return row?.value as T | undefined;
  }

  async setMeta(key: string, value: unknown): Promise<void> {
    await this.db.meta.put({ key, value });
  }

  async ensureHousehold(now: number): Promise<Household> {
    return this.db.transaction("rw", this.db.meta, async () => {
      const existing = await this.getMeta<Household>("household");
      if (existing) return existing;
      const h: Household = { id: newId("h"), mode: "family", uiLang: "cs", createdAt: now, entitlement: "full" };
      await this.setMeta("household", h);
      return h;
    });
  }

  // ---------- profiles ----------
  listProfiles(): Promise<Profile[]> {
    return this.db.profiles.orderBy("id").toArray().then((ps) => ps.sort((a, b) => a.createdAt - b.createdAt));
  }

  getProfile(id: string): Promise<Profile | undefined> {
    return this.db.profiles.get(id);
  }

  async saveProfile(p: Profile): Promise<void> {
    await this.db.profiles.put(p);
  }

  /** Atomická úprava profilu (čtení → změna → zápis v jedné transakci). */
  async updateProfile(id: string, fn: (p: Profile) => Profile | null): Promise<Profile | null> {
    return this.db.transaction("rw", this.db.profiles, async () => {
      const p = await this.db.profiles.get(id);
      if (!p) return null;
      const next = fn(p);
      if (!next) return null;
      await this.db.profiles.put(next);
      return next;
    });
  }

  async deleteProfile(id: string): Promise<void> {
    await this.db.transaction("rw", [this.db.profiles, this.db.skills, this.db.missionLogs, this.db.sessions], async () => {
      await this.db.profiles.delete(id);
      await this.db.skills.where("profileId").equals(id).delete();
      await this.db.missionLogs.where("profileId").equals(id).delete();
      await this.db.sessions.where("profileId").equals(id).delete();
    });
    if ((await this.getMeta<string>("activeProfileId")) === id) await this.setMeta("activeProfileId", null);
  }

  // ---------- shop ----------
  async purchase(profileId: string, itemId: string): Promise<{ ok: true; profile: Profile } | { ok: false; error: PurchaseError }> {
    return this.db.transaction("rw", this.db.profiles, async () => {
      const p = await this.db.profiles.get(profileId);
      if (!p) return { ok: false as const, error: "unknown_item" as const };
      const item = SHOP_ITEMS.find((i) => i.id === itemId);
      const err = canBuy(item, p.wallet, p.inventory, p.house.level);
      if (err) return { ok: false as const, error: err };
      const { wallet, inventory } = applyPurchase(item!, p.wallet, p.inventory);
      const next = { ...p, wallet, inventory, updatedAt: Date.now() };
      await this.db.profiles.put(next);
      return { ok: true as const, profile: next };
    });
  }

  async adoptPet(
    profileId: string,
    species: PetSpecies,
    name: string,
    color: string,
  ): Promise<{ ok: true; profile: Profile } | { ok: false; error: AdoptError }> {
    return this.db.transaction("rw", this.db.profiles, async () => {
      const p = await this.db.profiles.get(profileId);
      if (!p) return { ok: false as const, error: "no_companion" as const };
      const res = adoptExtraPet(p, species, name, color, Date.now());
      if (res.ok) await this.db.profiles.put(res.profile);
      return res;
    });
  }

  // ---------- skills ----------
  async getSkills(profileId: string): Promise<Map<string, SkillRecord>> {
    const rows = await this.db.skills.where("profileId").equals(profileId).toArray();
    return new Map(rows.map((r) => [r.itemKey, r]));
  }

  async setSkillMastered(profileId: string, itemKey: string, mastered: boolean): Promise<void> {
    await this.db.transaction("rw", this.db.skills, async () => {
      const s = (await this.db.skills.get([profileId, itemKey])) ?? emptySkill(profileId, itemKey);
      await this.db.skills.put({ ...s, manualMastered: mastered || undefined });
    });
  }

  // ---------- missions ----------
  async recordMission(args: {
    profileId: string;
    plan: MissionPlan;
    results: TaskResult[];
    startedAt: number;
    activeMs: number;
    now: number;
    config?: RewardConfig;
  }): Promise<MissionOutcome | null> {
    const { profileId, plan, results, now } = args;
    return this.db.transaction("rw", [this.db.profiles, this.db.skills, this.db.missionLogs], async () => {
      const profile = await this.db.profiles.get(profileId);
      if (!profile) return null;
      const skills = await this.getSkills(profileId);
      const outcome = completeMission({ profile, plan, results, skills, config: args.config ?? rewardConfigFor(profile.settings), now });
      await this.db.profiles.put(outcome.profile);
      await this.db.skills.bulkPut(outcome.skills);
      const log: MissionLog = {
        id: newId("m"),
        profileId,
        worldId: plan.worldId,
        nodeIndex: plan.nodeIndex,
        isBig: plan.isBig,
        startedAt: args.startedAt,
        endedAt: now,
        activeMs: args.activeMs,
        total: results.length,
        firstTry: results.filter((r) => r.firstTry).length,
        hints: results.reduce((s, r) => s + r.hints, 0),
        revealed: results.filter((r) => r.revealed).length,
        coins: outcome.reward.coins,
        missed: results.filter((r) => !r.firstTry).map((r) => r.itemKey),
      };
      await this.db.missionLogs.add(log);
      return outcome;
    });
  }

  listMissionLogs(profileId: string): Promise<MissionLog[]> {
    return this.db.missionLogs.where("profileId").equals(profileId).sortBy("endedAt");
  }

  // ---------- time ----------
  async addActiveTime(profileId: string, kind: PlaySession["kind"], ms: number, now: number): Promise<void> {
    if (ms <= 0) return;
    const day = dayKey(now);
    await this.db.transaction("rw", this.db.sessions, async () => {
      const existing = await this.db.sessions.where("[profileId+day+kind]").equals([profileId, day, kind]).first();
      if (existing) await this.db.sessions.put({ ...existing, activeMs: existing.activeMs + ms });
      else await this.db.sessions.add({ id: newId("s"), profileId, kind, day, activeMs: ms });
    });
  }

  listSessions(profileId: string): Promise<PlaySession[]> {
    return this.db.sessions.where("profileId").equals(profileId).toArray();
  }

  // ---------- whole DB ----------
  async dumpAll() {
    const [meta, profiles, skills, missionLogs, sessions] = await Promise.all([
      this.db.meta.toArray(),
      this.db.profiles.toArray(),
      this.db.skills.toArray(),
      this.db.missionLogs.toArray(),
      this.db.sessions.toArray(),
    ]);
    return { meta, profiles, skills, missionLogs, sessions };
  }

  async replaceAll(data: Awaited<ReturnType<Repository["dumpAll"]>>): Promise<void> {
    const t = [this.db.meta, this.db.profiles, this.db.skills, this.db.missionLogs, this.db.sessions];
    await this.db.transaction("rw", t, async () => {
      await Promise.all(t.map((table) => table.clear()));
      await this.db.meta.bulkPut(data.meta);
      await this.db.profiles.bulkPut(data.profiles);
      await this.db.skills.bulkPut(data.skills);
      await this.db.missionLogs.bulkPut(data.missionLogs);
      await this.db.sessions.bulkPut(data.sessions);
    });
  }

  async wipeAll(): Promise<void> {
    await this.replaceAll({ meta: [], profiles: [], skills: [], missionLogs: [], sessions: [] });
  }
}
