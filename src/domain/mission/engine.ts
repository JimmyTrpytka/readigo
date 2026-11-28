import type { MissionPlan, Task, TaskResult } from "./types";

/**
 * Průběh mise – čistá funkce stavu. Chyba nikdy nebere mince ani „životy“:
 * vede k laskavé nápovědě, po 2. chybě se řešení ukáže a jde se dál.
 */
export interface MissionRun {
  plan: MissionPlan;
  index: number;
  attempts: number;
  hints: number;
  results: TaskResult[];
  followUps: number;
  /** Úloha čeká na „pokračovat“ po ukázání řešení. */
  revealed: boolean;
}

export const MAX_ATTEMPTS_BEFORE_REVEAL = 2;
export const MAX_FOLLOW_UPS = 2;

export type AnswerOutcome = "correct" | "retry" | "reveal";

export function startRun(plan: MissionPlan): MissionRun {
  return { plan, index: 0, attempts: 0, hints: 0, results: [], followUps: 0, revealed: false };
}

export function currentTask(run: MissionRun): Task | undefined {
  return run.plan.tasks[run.index];
}

export function isFinished(run: MissionRun): boolean {
  return run.index >= run.plan.tasks.length;
}

export function addHint(run: MissionRun): MissionRun {
  return { ...run, hints: run.hints + 1 };
}

function pushResult(run: MissionRun, task: Task, firstTry: boolean, revealed: boolean, subItems?: string[]): MissionRun {
  const result: TaskResult = {
    taskId: task.id,
    type: task.type,
    itemKey: task.itemKey,
    firstTry,
    attempts: run.attempts + 1,
    hints: run.hints,
    revealed,
    subItems,
  };
  return { ...run, results: [...run.results, result], index: run.index + 1, attempts: 0, hints: 0, revealed: false };
}

/**
 * Zaznamená odpověď. `makeFollowUp` vytvoří podobnou úlohu v jiné podobě,
 * která se zařadí o pár úloh později (jen po první chybě, max. 2 na misi).
 */
export function answer(
  run: MissionRun,
  correct: boolean,
  makeFollowUp?: (task: Task) => Task | null,
  subItems?: string[],
): { run: MissionRun; outcome: AnswerOutcome } {
  const task = currentTask(run);
  if (!task || run.revealed) return { run, outcome: "correct" };
  if (correct) {
    return { run: pushResult(run, task, run.attempts === 0, false, subItems), outcome: "correct" };
  }

  let next: MissionRun = { ...run, attempts: run.attempts + 1 };
  if (run.attempts === 0 && makeFollowUp && run.followUps < MAX_FOLLOW_UPS && !task.followUp) {
    const fu = makeFollowUp(task);
    if (fu) {
      const tasks = run.plan.tasks.slice();
      const at = Math.min(tasks.length, run.index + 3);
      tasks.splice(at, 0, fu);
      next = { ...next, plan: { ...run.plan, tasks }, followUps: run.followUps + 1 };
    }
  }
  if (next.attempts >= MAX_ATTEMPTS_BEFORE_REVEAL) {
    return { run: { ...next, revealed: true }, outcome: "reveal" };
  }
  return { run: next, outcome: "retry" };
}

/** Po ukázání řešení pokračuje – úloha se počítá jako dokončená (bez trestu). */
export function continueAfterReveal(run: MissionRun, subItems?: string[]): MissionRun {
  const task = currentTask(run);
  if (!task || !run.revealed) return run;
  return pushResult({ ...run, attempts: run.attempts - 1 }, task, false, true, subItems);
}

export interface MissionSummary {
  total: number;
  firstTry: number;
  hints: number;
  revealed: number;
}

export function summarize(run: MissionRun): MissionSummary {
  return {
    total: run.results.length,
    firstTry: run.results.filter((r) => r.firstTry).length,
    hints: run.results.reduce((s, r) => s + r.hints, 0),
    revealed: run.results.filter((r) => r.revealed).length,
  };
}
