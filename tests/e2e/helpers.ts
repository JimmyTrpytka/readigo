import { expect, type Page } from "@playwright/test";

export async function boot(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __READIGO_E2E__: boolean }).__READIGO_E2E__ = true;
  });
  await page.goto("/");
}

export async function createProfile(page: Page, nickname: string, opts: { level?: string; species?: string } = {}) {
  await page.getByTestId("setup-next").waitFor();
  await page.fill("input[name=nickname]", nickname);
  await page.getByTestId("setup-next").click();
  if (opts.level) await page.getByRole("radio", { name: opts.level }).click();
  await page.getByTestId("setup-next").click();
  await page.getByRole("button", { name: "Zvířata" }).click();
  await page.getByTestId("setup-next").click();
  await page.getByTestId(`species-${opts.species ?? "fox"}`).click();
  await page.getByTestId("pet-confirm").click();
  await expect(page.getByTestId("go-map")).toBeVisible();
}

export async function openNextMission(page: Page) {
  await page.getByTestId("go-map").click();
  await page.locator(".node-next").first().click({ force: true });
  await expect(page.getByTestId("task")).toBeVisible();
}

/** Vyřeší aktuální úlohu správně (řešení z data-solution v testovacím režimu). */
export async function solveTask(page: Page) {
  const task = page.getByTestId("task");
  const type = await page.locator("main").getAttribute("data-task-type");
  const sol = (await task.getAttribute("data-solution")) ?? "";
  if (type === "syllable-build" || type === "letter-build" || type === "sentence-order") {
    const used = new Set<number>();
    for (const piece of sol.split("|")) {
      const tiles = page.locator(".tiles .tile");
      const n = await tiles.count();
      for (let k = 0; k < n; k++) {
        if (used.has(k)) continue;
        const v = await tiles.nth(k).getAttribute("data-value");
        if (v && v.toLocaleLowerCase("cs") === piece.toLocaleLowerCase("cs")) {
          used.add(k);
          await tiles.nth(k).click();
          break;
        }
      }
    }
  } else if (type === "read-do") {
    const [obj, place] = sol.split("|");
    await page.locator(`.do-object[data-id="${obj}"]`).click();
    await page.locator(`.do-place[data-id="${place}"]`).click();
  } else if (type === "word-hunt") {
    for (const w of sol.split("|")) await page.locator(`.hunt-word[data-word="${w}"]`).click();
  } else if (type === "pet-mistake") {
    if (sol === "right") await page.getByTestId("pet-right").click();
    else {
      await page.getByTestId("pet-wrong").click();
      await page.locator(`.option[data-option="${sol.split("|")[1]}"]`).click();
    }
  } else {
    await page.locator(`.option[data-option="${sol}"]`).click();
  }
}

/** Zvolí špatnou odpověď (jen u výběrových úloh). Vrací false, když úloha není výběrová. */
export async function answerWrong(page: Page): Promise<boolean> {
  const type = await page.locator("main").getAttribute("data-task-type");
  if (!type || ["syllable-build", "letter-build", "sentence-order", "pet-mistake", "word-hunt", "read-do"].includes(type)) return false;
  const sol = (await page.getByTestId("task").getAttribute("data-solution")) ?? "";
  const wrong = page.locator(`.option:not([data-option="${sol}"]):not([disabled])`).first();
  await wrong.click();
  return true;
}

/** Po správné odpovědi počká, až přijde další úloha nebo výsledek (pochvala může chvíli znít). */
export async function waitNextTask(page: Page, prevId: string | null) {
  await page.waitForFunction(
    (prev) => {
      if (document.querySelector('[data-testid="result"]')) return true;
      const el = document.querySelector('[data-testid="task"]');
      return !!el && el.getAttribute("data-task-id") !== prev;
    },
    prevId,
    { timeout: 10_000 },
  );
}

export async function finishMission(page: Page) {
  for (let i = 0; i < 30; i++) {
    if (await page.getByTestId("result").isVisible().catch(() => false)) return;
    const task = page.getByTestId("task");
    if (await task.isVisible().catch(() => false)) {
      const id = await task.getAttribute("data-task-id");
      await solveTask(page);
      await waitNextTask(page, id);
    } else await page.waitForTimeout(300);
  }
  await expect(page.getByTestId("result")).toBeVisible();
}

export const coins = async (page: Page) => Number((await page.getByTestId("coins").first().innerText()).trim());
