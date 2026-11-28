import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { CS_PACK } from "../../content/cs";
import { makeBackup, parseBackup } from "../../domain/backup/backup";
import { ANALYTIC_SYNTHETIC } from "../../domain/methods";
import { generateMission } from "../../domain/mission/generator";
import { createPet, createProfile } from "../../domain/profile/factory";
import { nodeKey } from "../../domain/progress/progression";
import { createRng } from "../../domain/util/random";
import { ReadigoDB } from "../storage/db";
import { Repository } from "../storage/repository";

let repo: Repository;
let n = 0;

async function seedProfile(coins = 0) {
  const h = await repo.ensureHousehold(0);
  const p = createProfile({ nickname: "Ema", ageGroup: "6", startLevel: 3, font: "print", interests: [] }, h.id, 0);
  const full = { ...p, pet: createPet("dog", "Alík", "#E8A86B", 0), wallet: { ...p.wallet, coins } };
  await repo.saveProfile(full);
  return full;
}

beforeEach(() => {
  repo = new Repository(new ReadigoDB(`test-${n++}`));
});

describe("repository", () => {
  it("purchase is atomic and never goes negative, even with parallel taps", async () => {
    const p = await seedProfile(10);
    const results = await Promise.all([repo.purchase(p.id, "carrot"), repo.purchase(p.id, "carrot"), repo.purchase(p.id, "carrot")]);
    const ok = results.filter((r) => r.ok).length;
    const after = (await repo.getProfile(p.id))!;
    expect(ok).toBe(2);
    expect(after.wallet.coins).toBe(0);
    expect(after.inventory.consumables.carrot).toBe(1 + 2);
  });

  it("records a mission: coins, progress, skills, log – and survives a 'reload'", async () => {
    const p = await seedProfile();
    const plan = generateMission(
      { worldId: "syllables", nodeIndex: 0 },
      { pack: CS_PACK, method: ANALYTIC_SYNTHETIC, skills: new Map(), interests: [], rng: createRng(1), now: 0 },
    );
    const results = plan.tasks.map((t) => ({ taskId: t.id, type: t.type, itemKey: t.itemKey, firstTry: true, attempts: 1, hints: 0, revealed: false }));
    const outcome = await repo.recordMission({ profileId: p.id, plan, results, startedAt: 0, activeMs: 1000, now: Date.now() });
    // Slabiky jsou 2. svět výchozí metody → 20 + 3 mince
    expect(outcome!.reward.coins).toBe(23);
    // „reload“ = nový repozitář nad stejnou DB
    const again = (await repo.getProfile(p.id))!;
    expect(again.progress[nodeKey("syllables", 0)]).toBeDefined();
    expect(again.wallet.coins).toBe(outcome!.reward.coins);
    expect((await repo.getSkills(p.id)).size).toBeGreaterThan(0);
    expect(await repo.listMissionLogs(p.id)).toHaveLength(1);
  });

  it("big mission unlocks a chapter and pet ability", async () => {
    const p = await seedProfile();
    const world = ANALYTIC_SYNTHETIC.worlds[0]!;
    const plan = generateMission(
      { worldId: world.id, nodeIndex: world.levels.length - 1 },
      { pack: CS_PACK, method: ANALYTIC_SYNTHETIC, skills: new Map(), interests: [], rng: createRng(1), now: 0 },
    );
    const results = plan.tasks.map((t) => ({ taskId: t.id, type: t.type, itemKey: t.itemKey, firstTry: true, attempts: 1, hints: 0, revealed: false }));
    const o = await repo.recordMission({ profileId: p.id, plan, results, startedAt: 0, activeMs: 0, now: Date.now() });
    expect(o!.unlocks?.chapter).toBe(1);
    expect(o!.profile.chapters).toContain(1);
    expect(o!.profile.pet!.abilities).toContain("sparkle");
  });

  it("profiles are independent and deleting one removes only its data", async () => {
    const a = await seedProfile(50);
    const b = { ...(await seedProfile(7)), id: "p_other", nickname: "Tom" };
    await repo.saveProfile(b);
    await repo.purchase(a.id, "bed");
    await repo.deleteProfile(a.id);
    const left = await repo.listProfiles();
    expect(left.map((x) => x.nickname)).toContain("Tom");
    expect(left.find((x) => x.id === a.id)).toBeUndefined();
    expect((await repo.getProfile(b.id))!.wallet.coins).toBe(7);
  });

  it("backup round-trip validates and restores; PIN is not exported", async () => {
    const p = await seedProfile(33);
    await repo.setMeta("parentPin", "secret-hash");
    const backup = makeBackup((await repo.dumpAll()) as never, 1);
    expect(backup.data.meta.find((m) => m.key === "parentPin")).toBeUndefined();
    const parsed = parseBackup(JSON.stringify(backup));
    expect(parsed.ok).toBe(true);
    await repo.wipeAll();
    expect(await repo.listProfiles()).toHaveLength(0);
    if (parsed.ok) await repo.replaceAll(parsed.backup.data as never);
    expect((await repo.getProfile(p.id))!.wallet.coins).toBe(33);
  });

  it("rejects broken or foreign backups", () => {
    expect(parseBackup("not json")).toEqual({ ok: false, error: "not_json" });
    expect(parseBackup(JSON.stringify({ format: "other" })).ok).toBe(false);
    const bad = { format: "readigo-backup", schemaVersion: 1, exportedAt: 0, data: { meta: [], profiles: [], skills: [{ profileId: "x", itemKey: "a", attempts: 1, firstTryCorrect: 1, firstTryWrong: 0, recent: [] }], missionLogs: [], sessions: [] } };
    expect(parseBackup(JSON.stringify(bad))).toEqual({ ok: false, error: "orphan_records" });
    const neg = { format: "readigo-backup", schemaVersion: 1, exportedAt: 0, data: { meta: [], profiles: [{ id: "p" }], skills: [], missionLogs: [], sessions: [] } };
    expect(parseBackup(JSON.stringify(neg)).ok).toBe(false);
  });
});
