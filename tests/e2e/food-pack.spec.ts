import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "../fixtures/navigation";

test("the puppy pack tool compares the same portion and preserves the shop consent step", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/calculator?ruoka=hau-hau-puppy&utm_source=kasvattaja");
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toHaveValue(
    "hau-hau-puppy",
  );
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("20");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("3–4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await page.getByText("Riittävyys ja hinta", { exact: true }).click();
  const budget = page.locator(".pc-budget");
  await budget.getByLabel("Koko (kg)").fill("3");
  await budget.getByLabel("Hinta (€)").fill("24,00");
  await expect(budget).toContainText("15 pv");
  await expect(budget).toContainText("1,60 €");
  await budget.getByRole("button", { name: /Vertaa toiseen/ }).click();
  await budget.getByLabel("Koko (kg)").last().fill("12");
  await budget.getByLabel("Hinta (€)").last().fill("72");
  await expect(budget).toContainText(
    "Pakkaus B on edullisempi. Ero 30 päivässä noin 12,00 €.",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await budget.getByLabel("Hinta (€)").last().fill("-1");
  await expect(budget).not.toContainText("edullisempi");
  await budget.getByRole("button", { name: /Katso kaupan/ }).click();
  await expect(page.locator(".affiliate-food-store")).toBeFocused();
  await expect(
    page
      .locator(".affiliate-food-store")
      .getByRole("button", { name: "Salli Adtraction-seuranta" }),
  ).toBeVisible();
  await page.getByLabel("Käytössä oleva penturuoka").selectOption("rc-4133-fi");
  await expect(budget).toHaveCount(0);
});

test("wet pack estimate excludes kibble when mixed", async ({ page }) => {
  await page.goto("/calculator?ruoka=royal-canin-mini-puppy-gravy&tapa=seka");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("5");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await page.getByText("Riittävyys ja hinta", { exact: true }).click();
  const budget = page.locator(".pc-budget");
  await budget.getByLabel("Pusseja (kpl)").fill("12");
  await budget.getByLabel("Hinta (€)").fill("18");
  await expect(budget).toContainText("Nappulat eivät sisälly hintaan");
  await expect(budget).toContainText("12 pv");
  await expect(budget).toContainText("1,50 €");
});

test("the breeder tool exports a PNG and only copies the selected food and broad source", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(
    "/calculator?kortti=pentu&ruoka=unknown&koira=private&paino=12",
  );
  await expect(page.getByRole("button", { name: "Lataa kuva" })).toHaveCount(0);
  await page
    .getByRole("combobox", { name: "Pentueen ruoka" })
    .selectOption("hau-hau-puppy");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new Error("blocked");
        },
      },
    }),
  );
  await page.getByRole("button", { name: "Kopioi linkki" }).click();
  await expect(page.getByLabel("Jaettava linkki")).toHaveValue(
    "https://www.pentulaskuri.com/calculator?ruoka=hau-hau-puppy&utm_source=kasvattaja",
  );
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Lataa kuva" }).click();
  expect((await download).suggestedFilename()).toBe(
    "Pentulaskuri-ruokakortti.png",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .include(".pc-builder")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByRole("link", { name: /Kerro, mitä tarvitsisit/ }).click();
  await expect(page.getByLabel("Aihe", { exact: true })).toHaveValue(
    /Pentuepaketin kysely/,
  );
  await expect(page.getByText(/Vastauksesi ei ole tilaus/)).toBeVisible();
});
