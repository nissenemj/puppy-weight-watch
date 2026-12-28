import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { test, expect } from "../fixtures/navigation";

const owner = "11111111-1111-4111-8111-111111111111";
const dog = "22222222-2222-4222-8222-222222222222";
const other = "33333333-3333-4333-8333-333333333333";
const local = "pentulaskuri-guest-data";
const signupMail = "weight@example.invalid";

async function guest(page: Page, consent = false) {
  await page.goto("/calculator");
  // The navigation fixture resets storage in every new frame. Load the
  // consented test frame before collecting any local measurements.
  if (consent) {
    await page
      .getByRole("button", { name: "Salli analytiikka", exact: true })
      .click();
    if (process.env.VITE_GA4_PREVIEW_ID)
      await expect(page.locator("iframe[src='/analytics-frame']")).toHaveCount(
        1,
      );
  }
  await page
    .getByLabel("Käytössä oleva penturuoka")
    .selectOption("hau-hau-puppy");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("20");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("3–4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await page.getByRole("button", { name: "Kirjaa tämän päivän paino" }).click();
  const field = page.getByLabel("Tänään mitattu paino (kg)");
  await expect(field).toHaveValue("");
  await field.fill("4,25");
  await page.getByRole("button", { name: "Kirjaa punnitus" }).click();
  await expect(
    page.getByText("4,25 kg tallessa tässä selaimessa."),
  ).toBeVisible();
}

function testSession() {
  const part = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  const expires_at = Math.floor(Date.now() / 1000) + 3600;
  const user = {
    id: owner,
    created_at: "2026-01-02T00:00:00Z",
    aud: "authenticated",
    role: "authenticated",
    email: signupMail,
    app_metadata: { provider: "email" },
    user_metadata: {},
  };
  return {
    access_token:
      part({ alg: "HS256" }) +
      "." +
      part({ sub: owner, exp: expires_at }) +
      ".test-only",
    token_type: "bearer",
    expires_at,
    expires_in: 3600,
    refresh_token: "fixture-only",
    user,
  };
}

async function setupLogin(page: Page) {
  const session = testSession();
  await page.route("**/auth/v1/token?**", (route) =>
    route.fulfill({ json: session }),
  );
  await page.route("**/auth/v1/user", (route) =>
    route.fulfill({ json: session.user }),
  );
  await page.route("**/rest/v1/dogs?**", (route) =>
    route.fulfill({
      json: [
        { id: other, user_id: owner, name: "Halla" },
        { id: dog, user_id: owner, name: "Kajo" },
      ],
    }),
  );
}

test("320px, explicit measurement, consent and local calendar reminder", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await guest(page);
  await page.getByRole("button", { name: "Jatka ilman analytiikkaa" }).click();
  await page.getByRole("button", { name: "Muistuta punnituksesta" }).click();
  const form = page.locator(".wr-reminder form");
  const download = page.waitForEvent("download");
  await form.getByRole("button", { name: /Lataa kalenteriin/ }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/\.ics$/);
  const event = (await readFile(await file.path(), "utf8")).replace(
    /\r\n /g,
    "",
  );
  expect(event).toContain("BEGIN:VALARM");
  expect(event).toContain(
    "URL:https://www.pentulaskuri.com/weight-tracker#punnitus-local",
  );
  expect(event).not.toContain("4,25");
  expect(await page.evaluate(() => window.dataLayer ?? [])).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page
    .locator(".wr-after")
    .screenshot({ path: info.outputPath("reminder.png") });
  await page.getByRole("link", { name: "Katso kasvukäyrä" }).click();
  await expect(page.locator("#kasvukayra")).toBeVisible();
  expect(
    await page.evaluate(
      (k) => JSON.parse(localStorage.getItem(k) ?? "[]")[0].weight,
      local,
    ),
  ).toBe(4.25);
});

test("email confirmation waits for a real session and retains the original weight", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 810 });
  await page.route("**/auth/v1/signup**", (route) =>
    route.fulfill({ json: testSession().user }),
  );
  await guest(page);
  await page
    .getByRole("button", { name: "Tallenna kasvukäyrä tilille" })
    .click();
  const modal = page.getByRole("dialog");
  await modal.getByLabel("Sähköposti").fill(signupMail);
  await modal.getByLabel("Salasana").fill("example-test");
  const request = page.waitForRequest(/auth\/v1\/signup/);
  await modal.getByRole("button", { name: "Rekisteröidy" }).click();
  expect(
    new URL((await request).url()).searchParams.get("redirect_to"),
  ).toContain("/auth/callback?next=weights");
  await expect(modal.getByRole("status")).toContainText("Vahvista tili");
  expect(await page.evaluate((k) => localStorage.getItem(k), local)).toContain(
    "4.25",
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("password login requires a dog, retries the same transfer and preserves concurrent data", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await setupLogin(page);
  const attempts: string[] = [];
  await page.route(
    "**/rest/v1/rpc/import_weight_measurements*",
    async (route) => {
      const body = route.request().postDataJSON();
      expect(body.p_owner).toBe(owner);
      expect(body.p_dog).toBe(dog);
      expect(body.p_entries).toHaveLength(1);
      expect(body.p_entries[0].weight).toBe(4.25);
      attempts.push(body.p_entries[0].id);
      if (attempts.length === 1) return route.abort();
      await page.evaluate((k) => {
        const list = JSON.parse(localStorage.getItem(k)!);
        localStorage.setItem(
          k,
          JSON.stringify([
            ...list,
            { id: "new", date: "2025-01-01", weight: 3.1 },
          ]),
        );
      }, local);
      await route.fulfill({
        json: { added: 1, first_save: true, accepted: [attempts[0]] },
      });
    },
  );
  await page.route("https://www.googletagmanager.com/gtag/js?*", (route) =>
    route.fulfill({ body: "" }),
  );
  await guest(page, true);
  await page.getByRole("button", { name: "Kirjaudu", exact: true }).click();
  const modal = page.getByRole("dialog");
  await modal.getByLabel("Sähköposti").fill(signupMail);
  await modal.getByLabel("Salasana").fill("example-test");
  await modal
    .getByRole("button", { name: "Kirjaudu sisään", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Siirrä punnitukset tilille" }),
  ).toBeVisible();
  expect(attempts).toEqual([]);
  await page.locator("select[name=target]").selectOption(dog);
  const save = page.getByRole("button", { name: "Tallenna valitut tilille" });
  await save.click();
  await expect(page.locator(".wr-transfer [role=alert]")).toContainText(
    "säilyvät selaimessa",
  );
  expect(await page.evaluate((k) => localStorage.getItem(k), local)).toContain(
    "4.25",
  );
  await page.screenshot({ path: info.outputPath("transfer.png") });
  await save.click();
  await expect(page.getByText(/Kajo · Tilillä on nyt tallessa/)).toBeVisible();
  expect(attempts).toHaveLength(2);
  expect(attempts[0]).toBe(attempts[1]);
  expect(
    await page.evaluate(
      (k) =>
        JSON.parse(localStorage.getItem(k)!).map((e: { id: string }) => e.id),
      local,
    ),
  ).toEqual(["new"]);
  const events = await page.evaluate(() =>
    JSON.stringify(window.dataLayer ?? []),
  );
  for (const value of [signupMail, owner, dog, "4.25", "Kajo"])
    expect(events).not.toContain(value);
  if (process.env.VITE_GA4_PREVIEW_ID) {
    expect(events).toContain("weight_transfer_failed");
    expect(events.match(/weight_transfer_confirmed/g)).toHaveLength(1);
  }
});

test.describe("account calendar", () => {
  test.use({ userState: "signed-in" });
  test("opens the right dog without exposing account details or selecting a fallback", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 840 });
    await setupLogin(page);
    await page.route("**/rest/v1/weight_entries?**", (route) => {
      const id = new URL(route.request().url()).searchParams
        .get("dog_id")
        ?.slice(3);
      return route.fulfill({
        json: [
          {
            id: "fixture",
            date: "2026-03-01",
            weight: id === dog ? 3.5 : 9.2,
            created_at: "2026-03-01T04:05:06Z",
          },
        ],
      });
    });
    await page.goto("/weight-tracker");
    await page
      .getByRole("button", { name: "Jatka ilman analytiikkaa" })
      .click();
    await page
      .getByRole("group", { name: "Koiran valinta" })
      .getByRole("combobox")
      .click();
    await page.getByRole("option", { name: "Kajo" }).click();
    await expect(page.locator(".weight-summary")).toContainText("3,5 kg");
    await page.getByRole("button", { name: "Muistuta punnituksesta" }).click();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: /Lataa kalenteriin/ }).click();
    const file = await readFile(await (await download).path(), "utf8");
    const ics = file.replace(/\r\n /g, "");
    for (const text of [owner, dog, "3.5", "Kajo"])
      expect(ics).not.toContain(text);
    const url = new URL(ics.split("\r\nURL:")[1].split("\r\n")[0]);
    await page.goto("/calculator");
    await page.goto(url.pathname + url.hash);
    await expect(page.locator("#uusi-punnitus")).toContainText(
      "Kajo · Edellinen paino 3,5 kg",
    );
    await page.goto("/weight-tracker#punnitus-" + "c".repeat(32));
    await expect(
      page.getByText("Muistutuksen koiraa ei löydy tältä tililtä."),
    ).toBeVisible();
    await expect(page.locator("#uusi-punnitus")).toHaveCount(0);
  });

  test("confirmation in an empty second browser explains how to finish on the original device", async ({
    page,
  }) => {
    await page.goto("/auth/callback?next=weights");
    await expect(page).toHaveURL(/weight-tracker#siirra$/);
    await expect(
      page.getByText(/Tässä selaimessa ei ole siirrettäviä painoja/),
    ).toBeVisible();
  });
});

test("internal checks stay excluded across navigation", async ({ page }) => {
  const tags: string[] = [];
  await page.route("https://www.googletagmanager.com/gtag/js?*", (route) => {
    tags.push(route.request().url());
    return route.fulfill({ body: "" });
  });
  await page.goto("/calculator?oma-testi=1");
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toBeVisible();
  await page.goto("/weight-tracker");
  await expect(page.getByLabel("Punnituspäivä")).toBeVisible();
  expect(tags).toEqual([]);
  await expect(page.locator("iframe[src='/analytics-frame']")).toHaveCount(0);
});

test("a reminder opened in a fresh browser counts once on consent without sharing its key", async ({
  page,
}) => {
  const key = "a".repeat(32);
  await page.route("https://www.googletagmanager.com/gtag/js?*", (route) =>
    route.fulfill({ body: "" }),
  );
  await page.goto("/weight-tracker#punnitus-" + key);
  await expect(
    page.getByText("Kirjaudu samalle tilille, jolla teit muistutuksen."),
  ).toBeVisible();
  const events = () =>
    page.evaluate(() => JSON.stringify(window.dataLayer ?? []));
  expect(await events()).toBe("[]");
  await page
    .getByRole("button", { name: "Salli analytiikka", exact: true })
    .click();
  if (process.env.VITE_GA4_PREVIEW_ID) {
    await expect.poll(events).toContain("weight_reminder_return");
    await page
      .getByRole("button", { name: "Kirjaudu sisään", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect((await events()).match(/weight_reminder_return/g)).toHaveLength(1);
    expect(await events()).not.toContain(key);
  } else {
    expect(await events()).toBe("[]");
  }
});
