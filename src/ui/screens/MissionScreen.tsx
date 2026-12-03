import { useCallback, useEffect, useRef, useState } from "react";
import { navigate } from "../../app/router";
import { audio, getPack } from "../../app/services";
import { useActive, useApp } from "../../app/store";
import { useActiveTime } from "../../app/useActiveTime";
import { getMethod } from "../../domain/methods";
import type { WorldId } from "../../domain/methods/types";
import { addHint, answer, continueAfterReveal, currentTask, isFinished, type MissionRun, startRun } from "../../domain/mission/engine";
import { createFollowUp, type GenContext, generateCustomMission, generateMission, isBigNode, MISSION_SIZE } from "../../domain/mission/generator";
import type { Task } from "../../domain/mission/types";
import type { FontChoice } from "../../domain/profile/types";
import type { MissionOutcome } from "../../domain/progress/progression";
import { createRng } from "../../domain/util/random";
import { useT, type UiKey } from "../../i18n";
import { ConfirmDialog, fontClass } from "../common";
import { IconClose, IconSpeaker } from "../icons";
import { Buddy, type BuddyEvent } from "../pet/Buddy";
import { TaskView } from "../tasks/TaskViews";
import { MissionResult } from "./MissionResult";

const PRAISE = Array.from({ length: 8 }, (_, i) => `fb.correct${i + 1}`);

export function MissionScreen({ worldId, node }: { worldId: string; node: number }) {
  const t = useT();
  const profile = useActive();
  const { skills, finishMission, updateActive } = useApp();
  const [askExit, setAskExit] = useState(false);
  const activeTime = useActiveTime(profile.id, "learning");
  const method = getMethod(profile.settings.methodId);
  const pack = getPack(profile.settings.teachingLang);
  const pet = profile.pet!;

  // kontext i misi generujeme jednou při otevření obrazovky
  const [ctx] = useState<GenContext>(() => {
    const now = Date.now();
    return {
      pack,
      method,
      skills,
      interests: profile.settings.interests,
      rng: createRng(now & 0xffffffff),
      now,
      customWords: profile.customWords,
    };
  });

  const [run, setRun] = useState<MissionRun>(() => {
    if (worldId === "custom") return startRun(generateCustomMission(ctx, profile.customWords));
    const world = [...method.worlds, ...(method.bonusWorlds ?? [])].find((w) => w.id === worldId);
    const isBig = world ? isBigNode(world, node) : false;
    const base = isBig ? MISSION_SIZE.big : MISSION_SIZE.normal;
    const len = profile.settings.missionLength;
    const taskCount = len === "short" ? Math.min(5, base) : len === "long" ? base + 3 : base;
    return startRun(
      generateMission({ worldId: worldId as WorldId, nodeIndex: node, taskCount, levelShift: profile.settings.levelShift }, ctx),
    );
  });
  const [startedAt] = useState(() => Date.now());
  const [locked, setLocked] = useState(false);
  // parťák: poslední událost + pořadové číslo (spouští novou reakci), série správných odpovědí
  const [buddy, setBuddy] = useState<{ event: BuddyEvent; id: number }>({
    event: { kind: "start", childName: profile.nickname },
    id: 1,
  });
  // dítě dlouho přemýšlí → zvířátko přemýšlí s ním
  const [thinking, setThinking] = useState(false);
  const streak = useRef(0);
  const lastPraise = useRef<string | null>(null);
  const cheer = useCallback((event: BuddyEvent) => setBuddy((b) => ({ event, id: b.id + 1 })), []);
  const [outcome, setOutcome] = useState<MissionOutcome | null>(null);
  const saving = useRef(false);

  const world = [...method.worlds, ...(method.bonusWorlds ?? [])].find((w) => w.id === worldId) ?? method.worlds[0]!;
  const separators =
    world.syllableSeparators === "always" || (world.syllableSeparators === "fading" && node < Math.ceil(world.levels.length / 2));
  const task = currentTask(run);
  const finished = isFinished(run);
  // pokyn zazní, když je nahrávka, nebo když zařízení má český hlas
  const voiceReady = audio.getVoiceStatus() === "ready" || (!!task && audio.hasRecording(task.instructionKey));

  // pokyn se přečte nahlas při každé nové úloze (dítě ještě nemusí umět číst)
  // povídání mezi úlohami (každá třetí úloha) + přemýšlení s dítětem
  useEffect(() => {
    if (!task) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reakce na novou úlohu (externí běh mise)
    setThinking(false);
    const left = run.plan.tasks.length - run.index;
    if (run.index > 0 && run.index % 3 === 0 && left > 0) {
      cheer({ kind: "chat", text: left <= 3 ? t("buddy.chat.left", { n: left, ulohy: left === 1 ? "úloha" : left <= 4 ? "úlohy" : "úloh" }) : t(`buddy.chat.${(run.index / 3) % 3}` as UiKey) });
    }
    const h = window.setTimeout(() => setThinking(true), 9000);
    return () => window.clearTimeout(h);
    // jen při změně úlohy
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task?.id]);

  const instrTimer = useRef<number | null>(null);
  useEffect(() => {
    if (!task) return;
    const id = (instrTimer.current = window.setTimeout(() => {
      void audio.say(task.instructionKey, { vars: { pet: pet.name } }).then(() => {
        if (task.type === "letter-by-sound") window.setTimeout(() => void audio.say(task.audioKey), 2600);
      });
    }, 350));
    return () => window.clearTimeout(id);
  }, [task, pet.name]);

  // uložení po dokončení
  useEffect(() => {
    if (!finished || saving.current) return;
    saving.current = true;
    void finishMission({ plan: run.plan, results: run.results, startedAt, activeMs: activeTime.current }).then((o) => {
      audio.effect("fanfare");
      void audio.say("mission.done");
      setOutcome(o);
    });
  }, [finished, run, startedAt, finishMission, activeTime]);

  const onAnswer = useCallback(
    (correct: boolean, subItems?: string[]) => {
      if (locked) return;
      // dítě odpovědělo dřív, než zazněl pokyn → pokyn už nepouštět (jinak by se pletl s pochvalou)
      if (instrTimer.current) window.clearTimeout(instrTimer.current);
      const res = answer(run, correct, (tk: Task) => createFollowUp(tk, ctx), subItems);
      if (res.outcome === "correct") {
        setLocked(true);
        audio.effect("correct");
        // náhodná pochvala, ale ne dvakrát stejná po sobě
        const options = PRAISE.filter((k) => k !== lastPraise.current);
        const key = options[Math.floor(Math.random() * options.length)]!;
        lastPraise.current = key;
        void audio.say(key);
        streak.current += 1;
        // poznámka zvířátka k tématu (občas, ať to neomrzí) a společná oslava na konci
        const topic = topicOf(run.plan.tasks[run.index]);
        const comment = topic ? pack.petComments[topic] : undefined;
        cheer({
          kind: "correct",
          streak: streak.current,
          text: pack.instructions[key],
          note: comment && Math.random() < 0.5 ? comment : undefined,
          full: isFinished(res.run),
        });
        // další úloha až po dohrání pochvaly (min. 1,3 s na radost, max. ~3 s navíc)
        const minWait = new Promise((r) => window.setTimeout(r, 1300));
        void minWait
          .then(() => audio.waitIdle(3000))
          .then(() => {
            setRun(res.run);
            setLocked(false);
          });
      } else if (res.outcome === "retry") {
        audio.effect("retry");
        void audio.say("fb.retry");
        streak.current = 0;
        cheer({ kind: "retry", text: pack.instructions["fb.retry"] });
        setRun(res.run);
      } else {
        audio.effect("retry");
        streak.current = 0;
        cheer({ kind: "reveal" });
        setRun(res.run);
      }
    },
    [locked, run, ctx, cheer, pack],
  );

  if (outcome || finished) {
    return <MissionResult outcome={outcome} run={run} worldId={worldId} node={node} />;
  }
  if (!task) return null;

  const progress = run.index / run.plan.tasks.length;

  return (
    <main className={`screen mission bg-warm ${fontClass(profile.settings.font)}`} data-task-type={task.type}>
      <div className="container stack mission-wrap">
        <div className="topbar">
          <button className="btn btn-icon btn-quiet" onClick={() => setAskExit(true)} aria-label={t("mission.exit")} data-testid="mission-exit">
            <IconClose />
          </button>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={run.plan.tasks.length} aria-valuenow={run.index}>
            <div className="progress-fill" style={{ width: `${Math.max(4, progress * 100)}%` }} />
            <span className="sr-only">{t("mission.progress", { n: run.index + 1, total: run.plan.tasks.length })}</span>
          </div>
          <CaseToggle
            font={profile.settings.font}
            onChange={(font) => void updateActive((p) => ({ ...p, settings: { ...p.settings, font }, updatedAt: Date.now() }))}
          />
        </div>

        <section className="task-card card" key={task.id} data-testid="task" data-task-id={task.id} data-solution={solutionFor(task)}>
          <header className="instruction">
            {voiceReady && (
              <button
                className="btn btn-icon btn-sun"
                onClick={() => void audio.say(task.instructionKey, { vars: { pet: pet.name } })}
                aria-label={t("mission.repeat")}
              >
                <IconSpeaker />
              </button>
            )}
            <p>
              {task.followUp && <span className="tag">{t("mission.followUp")}</span>}{" "}
              {instructionText(task.instructionKey, pack.instructions, pet.name)}
            </p>
          </header>
          {!voiceReady && <p className="hint center">{t("mission.voiceMissing")}</p>}
          <TaskView
            task={task}
            revealed={run.revealed}
            locked={locked}
            separators={separators}
            pet={pet}
            letters={pack.letters}
            onAnswer={onAnswer}
            onHint={() => setRun((r) => addHint(r))}
          />
          {run.revealed && (
            <button
              className="btn btn-primary btn-big btn-block"
              data-testid="continue"
              onClick={() => setRun((r) => continueAfterReveal(r))}
            >
              {t("common.continue")}
            </button>
          )}
        </section>
      </div>
      <Buddy
        pet={pet}
        event={buddy.event}
        eventId={buddy.id}
        energy={{ done: run.results.length, total: run.plan.tasks.length }}
        thinking={thinking && !locked}
        onTap={() => {
          audio.effect("pop");
          cheer({ kind: "tap" });
        }}
      />
      {askExit && (
        <ConfirmDialog
          title={t("mission.exitTitle")}
          text={t("mission.exitText")}
          confirmLabel={t("mission.exitYes")}
          cancelLabel={t("mission.exitNo")}
          onConfirm={() => navigate("map")}
          onCancel={() => setAskExit(false)}
        />
      )}
    </main>
  );
}

const CASE_CYCLE: FontChoice[] = ["print", "print-upper", "print-lower"];
const CASE_LABEL: Record<string, string> = { print: "Abc", "print-upper": "ABC", "print-lower": "abc" };

/** Rychlé přepnutí velkých / malých tiskacích písmen přímo ve hře. */
function CaseToggle({ font, onChange }: { font: FontChoice; onChange: (f: FontChoice) => void }) {
  const t = useT();
  if (!CASE_CYCLE.includes(font)) return null;
  const next = CASE_CYCLE[(CASE_CYCLE.indexOf(font) + 1) % CASE_CYCLE.length]!;
  return (
    <button
      className="btn btn-quiet case-toggle"
      onClick={() => onChange(next)}
      aria-label={`${t("mission.caseToggle")}: ${t(`setup.font.${font}` as UiKey)}`}
      data-testid="case-toggle"
    >
      {CASE_LABEL[font]}
    </button>
  );
}

/** Téma úlohy pro poznámku zvířátka (id slova nebo obrázku). */
function topicOf(task: Task | undefined): string | undefined {
  if (!task) return undefined;
  if ("wordId" in task) return task.wordId;
  if ("image" in task && typeof task.image === "string") return task.image;
  if (task.type === "sentence-picture") return task.answer;
  return undefined;
}

function instructionText(key: string, instr: Record<string, string>, petName: string) {
  return (instr[key] ?? key).replaceAll("{pet}", petName);
}

/** Řešení pro E2E testy – jen pokud je zapnutý testovací režim. */
function solutionFor(task: Task): string | undefined {
  if (!(window as unknown as { __READIGO_E2E__?: boolean }).__READIGO_E2E__) return undefined;
  switch (task.type) {
    case "syllable-build":
    case "letter-build":
      return task.pieces.join("|");
    case "sentence-order":
      return task.accepted[0]!.join("|");
    case "pet-mistake":
      return task.petCorrect ? "right" : `wrong|${task.text}`;
    case "word-hunt":
      return task.targets.join("|");
    case "read-do":
      return `${task.answer.object}|${task.answer.place}`;
    default:
      return "answer" in task ? task.answer : undefined;
  }
}

export type { UiKey };
