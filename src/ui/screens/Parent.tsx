import { useEffect, useState } from "react";
import { navigate } from "../../app/router";
import { getPack, repo } from "../../app/services";
import { useApp } from "../../app/store";
import { type SkillRecord, skillStatus } from "../../domain/adaptive/skills";
import { makeBackup, parseBackup } from "../../domain/backup/backup";
import type { Level, WordItem } from "../../domain/content/types";
import { validateWord } from "../../domain/content/validate";
import { DAILY_CAP_CHOICES, DEFAULT_DAILY_CAP } from "../../domain/economy/types";
import { DAILY_NEW_CHOICES, DEFAULT_DAILY_NEW } from "../../domain/progress/daily";
import { getMethod } from "../../domain/methods";
import { newId } from "../../domain/profile/factory";
import { type MissionLog, type PlaySession, type Profile, SCHEMA_VERSION } from "../../domain/profile/types";
import { useT, type UiKey } from "../../i18n";
import { WORD_ART } from "../../art/words";
import { ConfirmButton, Picture } from "../common";
import { FontPicker, InterestPicker, LEVELS, MethodPicker } from "./Setup";

type Tab = "profiles" | "settings" | "overview" | "words" | "data";

export function Parent() {
  const t = useT();
  const { profiles, active, voiceStatus } = useApp();
  const [tab, setTab] = useState<Tab>("overview");
  const [selId, setSelId] = useState<string | null>(active?.id ?? profiles[0]?.id ?? null);
  const sel = profiles.find((p) => p.id === selId) ?? profiles[0] ?? null;

  return (
    <main className="screen bg-parent parent-ui">
      <div className="container stack">
        <div className="topbar">
          <h1 className="title">{t("parent.title")}</h1>
          <span className="spacer" />
          <button className="btn btn-primary" onClick={() => navigate(active?.pet ? "home" : "")} data-testid="parent-exit">
            {t("parent.exit")}
          </button>
        </div>
        {profiles.length > 1 && (
          <label className="field profile-select">
            <span>{t("parent.profile")}</span>
            <select className="input" value={sel?.id} onChange={(e) => setSelId(e.target.value)}>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nickname}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="tabs" role="tablist">
          {(["overview", "settings", "words", "profiles", "data"] as Tab[]).map((tb) => (
            <button key={tb} role="tab" className="tab" aria-selected={tab === tb} onClick={() => setTab(tb)} data-testid={`tab-${tb}`}>
              {t(`parent.tab.${tb}` as UiKey)}
            </button>
          ))}
        </div>
        {tab === "profiles" && <ProfilesTab onSelect={(id) => { setSelId(id); setTab("settings"); }} />}
        {tab === "settings" && sel && <SettingsTab profile={sel} voiceStatus={voiceStatus} />}
        {tab === "overview" && sel && <OverviewTab profile={sel} />}
        {tab === "words" && sel && <WordsTab profile={sel} />}
        {tab === "data" && <DataTab />}
        <p className="hint">{t("parent.disclaimer")}</p>
      </div>
    </main>
  );
}

function ProfilesTab({ onSelect }: { onSelect: (id: string) => void }) {
  const t = useT();
  const { profiles, reload } = useApp();
  return (
    <section className="card stack">
      {profiles.map((p) => (
        <div key={p.id} className="row profile-row">
          <span className="avatar-dot" style={{ background: p.avatarColor }}>
            {p.nickname.charAt(0).toUpperCase()}
          </span>
          <b className="grow">{p.nickname}</b>
          <button className="btn btn-quiet" onClick={() => onSelect(p.id)}>
            {t("common.edit")}
          </button>
          <ConfirmButton
            confirmText={t("common.confirmDelete")}
            onConfirm={async () => {
              await repo.deleteProfile(p.id);
              await reload();
            }}
          >
            {t("common.delete")}
          </ConfirmButton>
        </div>
      ))}
      <button className="btn btn-primary" onClick={() => navigate("setup/parent")} data-testid="add-profile">
        + {t("parent.addProfile")}
      </button>
    </section>
  );
}

function SettingsTab({ profile, voiceStatus }: { profile: Profile; voiceStatus: string }) {
  const t = useT();
  const { updateProfile } = useApp();
  const s = profile.settings;
  const set = (patch: Partial<Profile["settings"]>) =>
    void updateProfile(profile.id, (p) => ({ ...p, settings: { ...p.settings, ...patch }, updatedAt: Date.now() }));
  const method = getMethod(s.methodId);

  return (
    <section className="stack">
      <div className="card stack">
        <label className="field">
          <span>{t("setup.nickname")}</span>
          <input
            className="input"
            defaultValue={profile.nickname}
            maxLength={24}
            onBlur={(e) => {
              const v = e.target.value.trim();
              if (v) void updateProfile(profile.id, (p) => ({ ...p, nickname: v }));
            }}
          />
        </label>
        <div className="field">
          <span>{t("parent.method")}</span>
          <MethodPicker value={s.methodId} onChange={(methodId) => set({ methodId })} />
          <small>{t("parent.methodNote")}</small>
        </div>
        <div className="field">
          <span>{t("parent.level")}</span>
          <div className="choices" role="radiogroup">
            {LEVELS.map((l) => (
              <button key={l} role="radio" className="choice" aria-checked={s.startLevel === l} onClick={() => set({ startLevel: l as Level })}>
                {t(`setup.level.${l}` as UiKey)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>{t("parent.unlockWorlds")}</span>
          <div className="choices">
            {method.worlds.map((w) => (
              <button
                key={w.id}
                className="choice"
                aria-pressed={s.unlockedWorlds.includes(w.id)}
                onClick={() =>
                  set({
                    unlockedWorlds: s.unlockedWorlds.includes(w.id) ? s.unlockedWorlds.filter((x) => x !== w.id) : [...s.unlockedWorlds, w.id],
                  })
                }
              >
                {t(`map.world.${w.id}` as UiKey)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>{t("parent.levelShift")}</span>
          <div className="choices" role="radiogroup">
            {([-1, 0, 1] as const).map((v) => (
              <button key={v} role="radio" className="choice" aria-checked={s.levelShift === v} onClick={() => set({ levelShift: v })}>
                {t(`parent.levelShift.${v}` as UiKey)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>{t("setup.font")}</span>
          <FontPicker value={s.font} onChange={(font) => set({ font })} />
        </div>
        <div className="field">
          <span>{t("setup.interests")}</span>
          <InterestPicker value={s.interests} onChange={(interests) => set({ interests })} />
          <small>{t("setup.interestsHint")}</small>
        </div>
      </div>
      <div className="card stack">
        <div className="field">
          <span>{t("parent.sound")}</span>
          <div className="choices">
            {(["voice", "effects", "music"] as const).map((k) => (
              <button key={k} className="choice" aria-pressed={s.sound[k]} onClick={() => set({ sound: { ...s.sound, [k]: !s.sound[k] } })}>
                {t(`parent.sound.${k}` as UiKey)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>{t("parent.voiceStatus")}</span>
          <p className={voiceStatus === "ready" ? "ok-text" : "warn"}>{t(`parent.voice.${voiceStatus}` as UiKey)}</p>
          <small>{t("parent.voiceNote")}</small>
        </div>
        <div className="field">
          <span>{t("parent.length")}</span>
          <div className="choices" role="radiogroup">
            {(["short", "normal", "long"] as const).map((v) => (
              <button key={v} role="radio" className="choice" aria-checked={s.missionLength === v} onClick={() => set({ missionLength: v })}>
                {t(`parent.length.${v}` as UiKey)}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>{t("parent.dailyNew")}</span>
          <div className="choices" role="radiogroup">
            {DAILY_NEW_CHOICES.map((v) => (
              <button
                key={v}
                role="radio"
                className="choice"
                aria-checked={(s.dailyNewMissions ?? DEFAULT_DAILY_NEW) === v}
                onClick={() => set({ dailyNewMissions: v })}
                data-testid={`daily-new-${v}`}
              >
                {v === 0 ? t("parent.dailyNew.none") : t("parent.dailyNew.n", { n: v, mis: v >= 5 ? "misí" : "mise" })}
              </button>
            ))}
          </div>
          <small>{t("parent.dailyNewNote")}</small>
        </div>
        <div className="field">
          <span>{t("parent.coinCap")}</span>
          <div className="choices" role="radiogroup">
            {DAILY_CAP_CHOICES.map((v) => (
              <button
                key={v}
                role="radio"
                className="choice"
                aria-checked={(s.dailyCoinCap ?? DEFAULT_DAILY_CAP) === v}
                onClick={() => set({ dailyCoinCap: v })}
                data-testid={`coin-cap-${v}`}
              >
                {v === 0 ? t("parent.coinCap.none") : t("parent.coinCap.n", { n: v })}
              </button>
            ))}
          </div>
          <small>{t("parent.coinCapNote")}</small>
        </div>
        <div className="field">
          <span>{t("parent.break")}</span>
          <div className="choices" role="radiogroup">
            {[0, 10, 15, 20, 30].map((v) => (
              <button key={v} role="radio" className="choice" aria-checked={s.breakAfterMinutes === v} onClick={() => set({ breakAfterMinutes: v })}>
                {v === 0 ? t("parent.break.0") : t("parent.break.n", { n: v })}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const minutes = (ms: number) => Math.round(ms / 60000);

function OverviewTab({ profile }: { profile: Profile }) {
  const t = useT();
  const [logs, setLogs] = useState<MissionLog[]>([]);
  const [sessions, setSessions] = useState<PlaySession[]>([]);
  const [skills, setSkills] = useState<Map<string, SkillRecord>>(new Map());
  const [tick, setTick] = useState(0);
  const pack = getPack(profile.settings.teachingLang);

  useEffect(() => {
    void Promise.all([repo.listMissionLogs(profile.id), repo.listSessions(profile.id), repo.getSkills(profile.id)]).then(([l, s, k]) => {
      setLogs(l);
      setSessions(s);
      setSkills(k);
    });
  }, [profile.id, tick]);

  const total = logs.reduce((s, l) => s + l.total, 0);
  const firstTry = logs.reduce((s, l) => s + l.firstTry, 0);
  const hints = logs.reduce((s, l) => s + l.hints, 0);
  const learning = sessions.filter((s) => s.kind === "learning").reduce((a, s) => a + s.activeMs, 0);
  const play = sessions.filter((s) => s.kind === "play").reduce((a, s) => a + s.activeMs, 0);
  const wordText = (key: string) => {
    const id = key.split(":")[1] ?? key;
    if (key.startsWith("word:")) return [...pack.words, ...profile.customWords].find((w) => w.id === id)?.text ?? id;
    if (key.startsWith("sentence:")) return pack.sentences.find((s) => s.id === id)?.text ?? id;
    if (key.startsWith("letter:")) return pack.letters.find((l) => l.id === id)?.upper ?? id;
    return id;
  };
  const hard = [...skills.values()]
    .filter((s) => skillStatus(s) === "weak" && !s.itemKey.startsWith("syllable:"))
    .sort((a, b) => b.firstTryWrong - a.firstTryWrong)
    .slice(0, 12);
  const mastered = [...skills.values()].filter((s) => skillStatus(s) === "mastered" && s.itemKey.startsWith("word:"));

  return (
    <section className="stack">
      <div className="stats">
        <div className="stat card">
          <b>{logs.length}</b>
          <span>{t("parent.missions")}</span>
        </div>
        <div className="stat card">
          <b>{total ? Math.round((firstTry / total) * 100) : 0} %</b>
          <span>{t("parent.firstTry")}</span>
        </div>
        <div className="stat card">
          <b>{hints}</b>
          <span>{t("parent.hints")}</span>
        </div>
        <div className="stat card">
          <b>{t("parent.minutes", { n: minutes(learning) })}</b>
          <span>{t("parent.learningTime")}</span>
        </div>
        <div className="stat card">
          <b>{t("parent.minutes", { n: minutes(play) })}</b>
          <span>{t("parent.playTime")}</span>
        </div>
      </div>
      <p className="hint">{t("parent.timeNote")}</p>
      <div className="card stack">
        <h2>{t("parent.hardWords")}</h2>
        {hard.length === 0 ? (
          <p className="hint">{t("parent.noHardWords")}</p>
        ) : (
          hard.map((s) => (
            <div key={s.itemKey} className="row">
              <span className="read grow">{wordText(s.itemKey)}</span>
              <span className="hint">
                {s.firstTryCorrect}/{s.attempts}
              </span>
              <button
                className="btn btn-quiet"
                onClick={async () => {
                  await repo.setSkillMastered(profile.id, s.itemKey, true);
                  setTick((x) => x + 1);
                }}
              >
                {t("parent.markMastered")}
              </button>
            </div>
          ))
        )}
      </div>
      <div className="card stack">
        <h2>
          {t("parent.mastered")} ({mastered.length})
        </h2>
        <p className="read">{mastered.map((s) => wordText(s.itemKey)).join(", ") || "—"}</p>
      </div>
      <div className="card stack">
        <h2>{t("parent.recent")}</h2>
        {logs.length === 0 && <p className="hint">{t("parent.noMissions")}</p>}
        {logs
          .slice(-8)
          .reverse()
          .map((l) => (
            <div key={l.id} className="row log-row">
              <span className="grow">
                {new Date(l.endedAt).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })} ·{" "}
                {l.worldId === "custom" ? t("map.custom") : t(`map.world.${l.worldId}` as UiKey)} {l.isBig ? `· ${t("map.bigMission")}` : ""}
              </span>
              <span>
                {l.firstTry}/{l.total} · {t("parent.hints")}: {l.hints}
              </span>
            </div>
          ))}
      </div>
    </section>
  );
}

function WordsTab({ profile }: { profile: Profile }) {
  const t = useT();
  const { updateProfile, selectProfile } = useApp();
  const [text, setText] = useState("");
  const [syl, setSyl] = useState("");
  const [image, setImage] = useState("");
  const [level, setLevel] = useState<Level>(2);
  const [error, setError] = useState<string | null>(null);

  const add = async () => {
    const word = text.trim().toLocaleLowerCase("cs-CZ");
    const syllables = (syl.trim() || word).split("-").map((s) => s.trim().toLocaleLowerCase("cs-CZ"));
    const issues = validateWord({ id: "new", text: word, syllables });
    if (issues.length) return setError(t(`words.error.${issues[0]!.message}` as UiKey));
    if (profile.customWords.some((w) => w.text === word)) return setError(t("words.error.duplicate"));
    const item: WordItem = {
      id: newId("cw"),
      kind: "word",
      lang: profile.settings.teachingLang,
      text: word,
      syllables,
      level,
      topics: [],
      image: image || undefined,
      audioKey: `word.custom.${word}`,
      similar: [],
      custom: true,
    };
    await updateProfile(profile.id, (p) => ({ ...p, customWords: [...p.customWords, item], updatedAt: Date.now() }));
    setText("");
    setSyl("");
    setImage("");
    setError(null);
  };

  return (
    <section className="stack">
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
      >
        <h2>{t("words.title")}</h2>
        <p className="hint">{t("words.intro")}</p>
        <div className="row">
          <label className="field grow">
            <span>{t("words.word")}</span>
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} data-testid="cw-text" />
          </label>
          <label className="field grow">
            <span>{t("words.syllables")}</span>
            <input className="input" value={syl} onChange={(e) => setSyl(e.target.value)} placeholder="ko-lo" data-testid="cw-syl" />
          </label>
        </div>
        <div className="row">
          <label className="field grow">
            <span>{t("words.image")}</span>
            <select className="input" value={image} onChange={(e) => setImage(e.target.value)}>
              <option value="">{t("words.noImage")}</option>
              {Object.keys(WORD_ART).map((k) => (
                <option key={k} value={k}>
                  {getPack("cs").words.find((w) => w.id === k)?.text ?? k}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{t("words.level")}</span>
            <select className="input" value={level} onChange={(e) => setLevel(Number(e.target.value) as Level)}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary" data-testid="cw-add">
          {t("words.add")}
        </button>
      </form>
      <div className="card stack">
        {profile.customWords.length === 0 && <p className="hint">{t("words.empty")}</p>}
        {profile.customWords.map((w) => (
          <div key={w.id} className="row">
            {w.image ? <Picture id={w.image} className="thumb" /> : <span className="thumb" />}
            <span className="read grow">{w.syllables.join("-")}</span>
            <button className="btn btn-quiet" onClick={() => void repo.setSkillMastered(profile.id, `word:${w.id}`, true)}>
              {t("parent.markMastered")}
            </button>
            <ConfirmButton
              confirmText={t("common.confirmDelete")}
              onConfirm={() => void updateProfile(profile.id, (p) => ({ ...p, customWords: p.customWords.filter((x) => x.id !== w.id) }))}
            >
              {t("common.delete")}
            </ConfirmButton>
          </div>
        ))}
        {profile.customWords.length >= 3 && (
          <button
            className="btn btn-lav"
            onClick={async () => {
              await selectProfile(profile.id);
              navigate("mission/custom/0");
            }}
          >
            {t("words.train")}
          </button>
        )}
      </div>
    </section>
  );
}

function DataTab() {
  const t = useT();
  const { reload } = useApp();
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const pack = getPack("cs");

  const exportBackup = async () => {
    const data = await repo.dumpAll();
    const backup = makeBackup(data as unknown as Parameters<typeof makeBackup>[0], Date.now());
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `readigo-zaloha-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <section className="stack">
      <div className="card stack">
        <h2>{t("data.title")}</h2>
        <p className="warn">{t("data.warning")}</p>
        <p className="hint">{t("data.privacy")}</p>
        <button className="btn btn-primary" onClick={() => void exportBackup()} data-testid="export">
          {t("data.export")}
        </button>
        <label className="btn btn-quiet file-btn">
          {t("data.import")}
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            data-testid="import"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              const text = await f.text();
              const res = parseBackup(text);
              if (!res.ok) return setMsg(t("data.importError", { error: res.error }));
              setPending(text);
            }}
          />
        </label>
        {pending && (
          <div className="card-flat stack">
            <p>{t("data.importConfirm")}</p>
            <div className="row">
              <button
                className="btn btn-primary"
                data-testid="import-confirm"
                onClick={async () => {
                  const res = parseBackup(pending);
                  if (!res.ok) return;
                  const pin = await repo.getMeta("parentPin");
                  await repo.replaceAll(res.backup.data as unknown as Parameters<typeof repo.replaceAll>[0]);
                  if (pin) await repo.setMeta("parentPin", pin);
                  setPending(null);
                  setMsg(t("data.importOk"));
                  await reload();
                }}
              >
                {t("common.yes")}
              </button>
              <button className="btn btn-quiet" onClick={() => setPending(null)}>
                {t("common.cancel")}
              </button>
            </div>
          </div>
        )}
        {msg && <p role="status">{msg}</p>}
      </div>
      <div className="card stack">
        <button
          className="btn btn-quiet"
          onClick={async () => {
            await repo.setMeta("parentPin", null);
            window.dispatchEvent(new Event("readigo:lock-parent"));
          }}
        >
          {t("data.changePin")}
        </button>
        <ConfirmButton
          confirmText={t("data.wipeConfirm")}
          onConfirm={async () => {
            await repo.wipeAll();
            await reload();
            navigate("");
          }}
        >
          {t("data.wipe")}
        </ConfirmButton>
        <p className="hint">{t("data.version", { v: pack.version, s: SCHEMA_VERSION })}</p>
      </div>
    </section>
  );
}
