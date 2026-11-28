import Dexie, { type EntityTable } from "dexie";
import type { SkillRecord } from "../../domain/adaptive/skills";
import type { MissionLog, PlaySession, Profile } from "../../domain/profile/types";

export interface MetaRow {
  key: string;
  value: unknown;
}

/** Lokální databáze (IndexedDB přes Dexie). Žádný backend, žádný účet. */
export class ReadigoDB extends Dexie {
  meta!: EntityTable<MetaRow, "key">;
  profiles!: EntityTable<Profile, "id">;
  skills!: Dexie.Table<SkillRecord, [string, string]>;
  missionLogs!: EntityTable<MissionLog, "id">;
  sessions!: EntityTable<PlaySession, "id">;

  constructor(name = "readigo") {
    super(name);
    this.version(1).stores({
      meta: "key",
      profiles: "id, householdId, groupId",
      skills: "[profileId+itemKey], profileId",
      missionLogs: "id, profileId, endedAt",
      sessions: "id, profileId, day, [profileId+day+kind]",
    });
  }
}
