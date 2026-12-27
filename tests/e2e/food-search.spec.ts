import { test, expect } from "../fixtures/navigation";

test("name search preserves the manufacturer's puppy range on a small screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/calculator");
  await page.getByRole("button", { name: "Hae nimellä" }).click();
  const search = page.getByLabel("Ruoan nimi tai merkki");
  await expect(search).toBeFocused();
  await search.fill("  LOHI fish4dogs  ");
  await page.getByRole("button", { name: /Finest Salmon Puppy/ }).click();
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toBeFocused();
  await page
    .getByLabel("Pennun nykyinen paino taulukossa")
    .selectOption("6–10");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("2–4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  const result = page.getByRole("region", {
    name: "Pennun ruoka-annoksen tulos",
  });
  await expect(result.locator(".food-result-total strong")).toHaveText(
    "210–310 g",
  );
  await result.getByText("Jaa aterioille").click();
  await result.getByLabel("Aterioita päivässä").selectOption("2");
  await expect(result).toContainText("105–155 g / ateria");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByLabel("Käytössä oleva penturuoka").selectOption("rc-4133-fi");
  await expect(page.getByLabel("Arvioitu aikuispaino taulukossa")).toHaveValue(
    "",
  );
  await expect(result).toHaveCount(0);
});

test("changes between current and ideal weight require a new weight", async ({
  page,
}) => {
  await page.goto("/calculator?vaihe=aikuinen");
  const food = page.getByLabel("Aikuisen koiran ruoka *", { exact: true });
  await page.getByLabel("Nykyinen paino (kg) *").fill("5");
  await page.getByRole("button", { name: "Hae nimellä" }).click();
  const search = page.getByLabel("Ruoan nimi tai merkki");
  await search.fill("naturcroq balance");
  await search.press("Enter");
  await expect(food).toHaveValue("happy-dog-naturcroq-balance");
  const ideal = page.getByLabel("Ihannepaino (kg) *");
  await expect(ideal).toHaveValue("");
  await ideal.fill("10");
  await page.getByRole("checkbox", { name: /Koira on täysikasvuinen/ }).check();
  await page
    .getByRole("button", { name: "Laske aikuisen ruoka-annos" })
    .click();
  const result = page.locator(".adult-food-result");
  await expect(result).toContainText("155 g / päivä");
  await expect(result).not.toContainText("kcal");
  await food.selectOption("hauhau-kana-riisi-kaura-adult-fi");
  await expect(page.getByLabel("Nykyinen paino (kg) *")).toHaveValue("");
  await expect(result).toHaveCount(0);
});

test("album turns only on request, supports reduced motion and retains its photo on error", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const album = page.locator(".site-home-photo");
  await expect(album).toContainText("Ensimmäinen kesä");
  await album.getByRole("button", { name: "Seuraava kuva" }).click();
  await expect(album).toContainText("Oma pallo");
  await expect(album.locator("img")).toHaveCSS("transform", "none");
  await page.route(/editorial-snow.*\.webp/, (route) => route.abort());
  await album.getByRole("button", { name: "Seuraava kuva" }).click();
  await expect(album).toContainText("Kuva ei latautunut");
  await expect(album).toContainText("Oma pallo");
  await album.getByRole("button", { name: "Edellinen kuva" }).click();
  await expect(album).toContainText("Ensimmäinen kesä");
});
