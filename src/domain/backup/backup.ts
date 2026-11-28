import { z } from "zod";
import { SCHEMA_VERSION } from "../profile/types";

/**
 * Formát zálohy. Validujeme strukturu (zod), abychom do úložiště nepustili
 * poškozená nebo cizí data. Neznámá pole se zachovají (budoucí verze).
 */
const walletSchema = z.looseObject({
  coins: z.number().int().min(0),
  xp: z.number().min(0),
  earnedDay: z.string(),
  earnedToday: z.number().min(0),
});

const petSchema = z
  .looseObject({
    species: z.enum(["dog", "cat", "fox", "dragon", "unicorn", "bublin"]),
    name: z.string().min(1).max(32),
    color: z.string(),
    stage: z.number().int().min(0).max(5),
    abilities: z.array(z.string()),
    wearing: z.record(z.string(), z.string()),
    joy: z.number().min(0).max(100),
    lastCareAt: z.number(),
  })
  .nullable();

const profileSchema = z.looseObject({
  id: z.string().min(1),
  householdId: z.string(),
  nickname: z.string().min(1).max(48),
  ageGroup: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  settings: z.looseObject({
    methodId: z.enum(["analytic-synthetic", "genetic"]),
    teachingLang: z.enum(["cs", "en"]),
    startLevel: z.number().int().min(1).max(4),
    interests: z.array(z.string()),
  }),
  pet: petSchema,
  pets: z.array(petSchema.unwrap()).max(12).optional(),
  wallet: walletSchema,
  inventory: z.looseObject({
    consumables: z.record(z.string(), z.number().int().min(0)),
    owned: z.array(z.string()),
  }),
  house: z.looseObject({ level: z.number().int().min(1), placed: z.record(z.string(), z.string()) }),
  progress: z.record(z.string(), z.looseObject({ completions: z.number() })),
  chapters: z.array(z.number()),
  album: z.record(z.string(), z.looseObject({ wordId: z.string() })),
  customWords: z.array(z.looseObject({ id: z.string(), text: z.string(), syllables: z.array(z.string()) })),
});

const skillSchema = z.looseObject({
  profileId: z.string(),
  itemKey: z.string(),
  attempts: z.number(),
  firstTryCorrect: z.number(),
  firstTryWrong: z.number(),
  recent: z.array(z.boolean()),
});

export const backupSchema = z.object({
  format: z.literal("readigo-backup"),
  schemaVersion: z.number().int().min(1).max(SCHEMA_VERSION),
  exportedAt: z.number(),
  data: z.object({
    meta: z.array(z.object({ key: z.string(), value: z.unknown() })),
    profiles: z.array(profileSchema),
    skills: z.array(skillSchema),
    missionLogs: z.array(z.looseObject({ id: z.string(), profileId: z.string() })),
    sessions: z.array(z.looseObject({ id: z.string(), profileId: z.string() })),
  }),
});

export type BackupFile = z.infer<typeof backupSchema>;

export function makeBackup(data: BackupFile["data"], now: number): BackupFile {
  // PIN rodiče do zálohy nepatří
  const meta = data.meta.filter((m) => m.key !== "parentPin");
  return { format: "readigo-backup", schemaVersion: SCHEMA_VERSION, exportedAt: now, data: { ...data, meta } };
}

export type ParseResult = { ok: true; backup: BackupFile } | { ok: false; error: string };

export function parseBackup(text: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "not_json" };
  }
  const res = backupSchema.safeParse(json);
  if (!res.success) {
    const first = res.error.issues[0];
    return { ok: false, error: first ? `${first.path.join(".")}: ${first.message}` : "invalid" };
  }
  // každý záznam musí patřit existujícímu profilu
  const ids = new Set(res.data.data.profiles.map((p) => p.id));
  const orphan =
    res.data.data.skills.find((s) => !ids.has(s.profileId)) ??
    res.data.data.missionLogs.find((s) => !ids.has(s.profileId));
  if (orphan) return { ok: false, error: "orphan_records" };
  return { ok: true, backup: res.data };
}
