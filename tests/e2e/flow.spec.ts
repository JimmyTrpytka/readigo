import { expect, test } from "@playwright/test";
import { answerWrong, boot, coins, createProfile, finishMission, openNextMission, solveTask, waitNextTask } from "./helpers";

test("vertical slice: profil → metoda → mazlíček → mapa → mise → mince → obchod → domeček → reload", async ({ page }) => {
  await boot(page);
  await page.getByTestId("start-setup").click();
  await createProfile(page, "Ema", { level: "Čte jednoduché slabiky (MA, LE)" });
  await openNextMission(page);
  await finishMission(page);
  const gained = Number((await page.getByTestId("coins-gained").innerText()).replace(/\D/g, ""));
  expect(gained).toBeGreaterThanOrEqual(20);

  await page.getByTestId("to-home").click();
  expect(await coins(page)).toBe(gained);
  await page.getByTestId("go-shop").click();
  await page.getByTestId("item-strawberry").getByRole("button").click();
  await expect(page.getByText("Koupeno!")).toBeVisible();
  expect(await coins(page)).toBe(gained - 8);

  // domeček: nakrmit jahodou
  await page.getByRole("button", { name: "Zpět" }).click();
  await page.getByTestId("feed-strawberry").click();
  await expect(page.getByTestId("feed-strawberry")).toHaveCount(0);

  // obnovení po reloadu
  await page.reload();
  await expect(page.getByTestId("go-map")).toBeVisible();
  expect(await coins(page)).toBe(gained - 8);
  await page.getByTestId("go-map").click();
  await expect(page.locator(".node-done")).toHaveCount(1);
});

test("chyba vede k laskavé nápovědě, opakovaná chyba ukáže řešení, bez ztráty mincí", async ({ page }) => {
  await boot(page);
  await page.getByTestId("start-setup").click();
  await createProfile(page, "Tom", { level: "Čte slova a zkouší věty" });
  await openNextMission(page);
  // najdi výběrovou úlohu
  for (let i = 0; i < 12; i++) {
    if (await answerWrong(page)) break;
    const id = await page.getByTestId("task").getAttribute("data-task-id");
    await solveTask(page);
    await waitNextTask(page, id);
  }
  // parťák povzbuzuje v bublině stejnými slovy, jaká zazní, a dá se pohladit
  await expect(page.getByTestId("buddy-bubble")).toHaveText("Skoro. Zkusíme to ještě jednou.");
  await page.getByTestId("buddy").click();
  await expect(page.getByTestId("buddy-bubble")).toBeVisible();
  await page.getByTestId("hint").click();
  await answerWrong(page);
  await expect(page.getByTestId("continue")).toBeVisible();
  await page.getByTestId("continue").click();
  await finishMission(page);
  const gained = Number((await page.getByTestId("coins-gained").innerText()).replace(/\D/g, ""));
  expect(gained).toBeGreaterThan(0);
});

test("více profilů: nezávislý pokrok, rodičovská brána s PINem", async ({ page }) => {
  await boot(page);
  await page.getByTestId("start-setup").click();
  await createProfile(page, "Ema");
  await openNextMission(page);
  await finishMission(page);
  await page.getByTestId("to-home").click();
  const emaCoins = await coins(page);

  // druhý profil přes rodičovskou sekci (nastavení PINu)
  await page.getByRole("button", { name: "Pro rodiče" }).click();
  for (const d of "1234") await page.getByTestId(`pin-${d}`).click();
  for (const d of "1234") await page.getByTestId(`pin-${d}`).click();
  await page.getByTestId("tab-profiles").click();
  await page.getByTestId("add-profile").click();
  await createProfile(page, "Bára", { species: "unicorn" });
  expect(await coins(page)).toBe(0);

  // zpět na Emu: mince zůstaly
  await page.getByRole("button", { name: "Změnit čtenáře" }).click();
  await page.getByTestId("profile-Ema").click();
  expect(await coins(page)).toBe(emaCoins);

  // špatný PIN nepustí dál
  await page.getByRole("button", { name: "Pro rodiče" }).click();
  for (const d of "9999") await page.getByTestId(`pin-${d}`).click();
  await expect(page.getByText("Nesprávný PIN")).toBeVisible();
});

test("offline: po načtení funguje bez sítě (service worker)", async ({ page, context }) => {
  await boot(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId("start-setup")).toBeVisible();
  await page.getByTestId("start-setup").click();
  await createProfile(page, "Offline");
  await openNextMission(page);
  await solveTask(page);
});

test("rodič: přehled a export zálohy", async ({ page }) => {
  await boot(page);
  await page.getByTestId("start-setup").click();
  await createProfile(page, "Ema");
  await page.getByRole("button", { name: "Pro rodiče" }).click();
  for (const d of "4321") await page.getByTestId(`pin-${d}`).click();
  for (const d of "4321") await page.getByTestId(`pin-${d}`).click();
  await expect(page.getByText("Splněné mise")).toBeVisible();
  await page.getByTestId("tab-data").click();
  const download = page.waitForEvent("download");
  await page.getByTestId("export").click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^readigo-zaloha-.*\.json$/);
  await page.getByTestId("parent-exit").click();
  await expect(page.getByTestId("go-map")).toBeVisible();
});

test("přepínač písma ve hře a vlídné okno pro ukončení mise", async ({ page }) => {
  await boot(page);
  await page.getByTestId("start-setup").click();
  await createProfile(page, "Kuba");
  await openNextMission(page);

  const toggle = page.getByTestId("case-toggle");
  await expect(toggle).toHaveText("Abc");
  await toggle.click();
  await expect(toggle).toHaveText("ABC");
  await expect(page.locator("main.mission")).toHaveClass(/font-upper/);
  await toggle.click();
  await expect(toggle).toHaveText("abc");
  await expect(page.locator("main.mission")).toHaveClass(/font-lower/);

  // ukončení: nejdřív „Hrát dál“, mise pokračuje
  await page.getByTestId("mission-exit").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByTestId("confirm-cancel").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("task")).toBeVisible();
  // pak „Ano, skončit“ → mapa
  await page.getByTestId("mission-exit").click();
  await page.getByTestId("confirm-ok").click();
  await expect(page.locator(".node-next").first()).toBeVisible();

  // volba písma zůstala uložená
  await page.locator(".node-next").first().click({ force: true });
  await expect(page.getByTestId("case-toggle")).toHaveText("abc");
});
