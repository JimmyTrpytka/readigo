import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SkillRecord } from "../domain/adaptive/skills";
import type { CareAction, PetReaction } from "../domain/pet/care";
import { applyCare } from "../domain/pet/care";
import { migrateProgress } from "../domain/progress/progression";
import { type AdoptError, switchCompanion } from "../domain/pet/collection";
import { createPet, createProfile, type NewProfileInput } from "../domain/profile/factory";
import type { Household, PetSpecies, Profile } from "../domain/profile/types";
import type { MissionPlan, TaskResult } from "../domain/mission/types";
import type { MissionOutcome } from "../domain/progress/progression";
import type { PurchaseError } from "../domain/economy/rewards";
import { SHOP_ITEMS } from "../content/shop-items";
import type { VoiceStatus } from "../platform/audio/audio";
import { audio, repo, startServices } from "./services";

interface AppStore {
  ready: boolean;
  household: Household | null;
  profiles: Profile[];
  active: Profile | null;
  skills: Map<string, SkillRecord>;
  voiceStatus: VoiceStatus;
  reload: () => Promise<void>;
  selectProfile: (id: string | null) => Promise<void>;
  createProfile: (input: NewProfileInput) => Promise<Profile>;
  adoptPet: (species: PetSpecies, name: string, color: string) => Promise<void>;
  updateActive: (fn: (p: Profile) => Profile | null) => Promise<Profile | null>;
  updateProfile: (id: string, fn: (p: Profile) => Profile | null) => Promise<Profile | null>;
  buy: (itemId: string) => Promise<PurchaseError | null>;
  buyPet: (species: PetSpecies, name: string, color: string) => Promise<AdoptError | null>;
  switchPet: (index: number) => Promise<void>;
  care: (action: CareAction) => Promise<PetReaction | null>;
  finishMission: (args: { plan: MissionPlan; results: TaskResult[]; startedAt: number; activeMs: number }) => Promise<MissionOutcome | null>;
}

const Ctx = createContext<AppStore | null>(null);

export function useApp(): AppStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside provider");
  return v;
}

/** Profil, který obrazovka potřebuje (router zaručí, že existuje). */
export function useActive(): Profile {
  const { active } = useApp();
  if (!active) throw new Error("no active profile");
  return active;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [household, setHousehold] = useState<Household | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [skills, setSkills] = useState<Map<string, SkillRecord>>(new Map());
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>(audio.getVoiceStatus());

  const active = useMemo(() => profiles.find((p) => p.id === activeId) ?? null, [profiles, activeId]);

  const reload = useCallback(async () => {
    const h = await repo.ensureHousehold(Date.now());
    // převod staršího postupu (delší světy) – jen jednou, uloží se
    const ps = await Promise.all(
      (await repo.listProfiles()).map(async (p) => {
        const m = migrateProgress(p);
        if (m !== p) await repo.saveProfile(m);
        return m;
      }),
    );
    const savedActive = await repo.getMeta<string | null>("activeProfileId");
    const id = ps.some((p) => p.id === savedActive) ? savedActive! : null;
    setHousehold(h);
    setProfiles(ps);
    setActiveId(id);
    setSkills(id ? await repo.getSkills(id) : new Map());
    setReady(true);
  }, []);

  useEffect(() => {
    startServices();
    const off = audio.onVoiceStatus(setVoiceStatus);
    // načtení dat z IndexedDB (externí systém) – stav se nastaví až po await
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    return () => {
      off();
    };
  }, [reload]);

  // zvukové nastavení podle aktivního profilu
  useEffect(() => {
    if (active) audio.setSettings(active.settings.sound);
  }, [active]);

  const replaceProfile = (p: Profile) => setProfiles((ps) => ps.map((x) => (x.id === p.id ? p : x)));

  const store: AppStore = {
    ready,
    household,
    profiles,
    active,
    skills,
    voiceStatus,
    reload,
    async selectProfile(id) {
      await repo.setMeta("activeProfileId", id);
      setActiveId(id);
      setSkills(id ? await repo.getSkills(id) : new Map());
    },
    async createProfile(input) {
      const h = household ?? (await repo.ensureHousehold(Date.now()));
      const p = createProfile(input, h.id, Date.now());
      await repo.saveProfile(p);
      await repo.setMeta("activeProfileId", p.id);
      setProfiles((ps) => [...ps, p]);
      setActiveId(p.id);
      setSkills(new Map());
      return p;
    },
    async adoptPet(species, name, color) {
      if (!activeId) return;
      const pet = createPet(species, name, color, Date.now());
      const p = await repo.updateProfile(activeId, (x) => ({ ...x, pet, onboardingDone: true, updatedAt: Date.now() }));
      if (p) replaceProfile(p);
    },
    async updateActive(fn) {
      if (!activeId) return null;
      const p = await repo.updateProfile(activeId, fn);
      if (p) replaceProfile(p);
      return p;
    },
    async updateProfile(id, fn) {
      const p = await repo.updateProfile(id, fn);
      if (p) replaceProfile(p);
      return p;
    },
    async buy(itemId) {
      if (!activeId) return "unknown_item";
      const res = await repo.purchase(activeId, itemId);
      if (!res.ok) return res.error;
      replaceProfile(res.profile);
      return null;
    },
    async buyPet(species, name, color) {
      if (!activeId) return "no_companion";
      const res = await repo.adoptPet(activeId, species, name, color);
      if (!res.ok) return res.error;
      replaceProfile(res.profile);
      return null;
    },
    async switchPet(index) {
      if (!activeId) return;
      const p = await repo.updateProfile(activeId, (x) => switchCompanion(x, index, Date.now()));
      if (p) replaceProfile(p);
    },
    async care(action) {
      if (!activeId) return null;
      let reaction: PetReaction | null = null;
      const p = await repo.updateProfile(activeId, (x) => {
        const r = applyCare(x, action, SHOP_ITEMS, Date.now());
        reaction = r?.reaction ?? null;
        return r?.profile ?? null;
      });
      if (p) replaceProfile(p);
      return reaction;
    },
    async finishMission({ plan, results, startedAt, activeMs }) {
      if (!activeId) return null;
      const outcome = await repo.recordMission({ profileId: activeId, plan, results, startedAt, activeMs, now: Date.now() });
      if (outcome) {
        replaceProfile(outcome.profile);
        setSkills(await repo.getSkills(activeId));
      }
      return outcome;
    },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
