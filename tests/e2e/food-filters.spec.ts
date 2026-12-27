import { expect, test } from "../fixtures/navigation";

const toggle = "Suodata proteiinin ja ainesosien mukaan";

test("puppy search preserves exclusions, explains missing data and lets the user recover at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto("/calculator");
  const food = page.getByLabel("Käytössä oleva penturuoka", { exact: true });
  const catalog = page.locator(".food-catalog");
  const summary = catalog.getByText(toggle);
  await food.selectOption("royal-canin-mini-puppy-gravy");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("5");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  const result = page.getByRole("region", {
    name: "Pennun ruoka-annoksen tulos",
  });
  const store = page.locator(
    ".food-calculator-workspace .affiliate-food-store",
  );
  await expect(result).toBeVisible();
  await expect(store).toBeVisible();
  await summary.click();
  const search = catalog.getByRole("searchbox", { name: "Hae ainesosaa" });
  await search.fill(" VEHn ");
  await expect(catalog.getByRole("checkbox")).toHaveCount(1);
  await expect(result).toBeVisible();
  await catalog.getByRole("checkbox", { name: "Vehnä" }).check();
  await expect(result).toHaveCount(0);
  await expect(store).toHaveCount(0);
  await expect(food).toHaveValue("");
  await expect(catalog.getByRole("status")).toContainText("10 / 31");
  await search.fill("ei löydy");
  await expect(catalog.getByText(/Ainesosaa ei löytynyt/)).toBeVisible();
  await search.fill("kana");
  await catalog.getByRole("checkbox", { name: "Kana", exact: true }).check();
  await expect(catalog.getByRole("status")).toContainText("3 / 31");
  await expect(food.locator("option")).toHaveCount(4);
  await search.fill("herne");
  await catalog.getByRole("checkbox", { name: "Herne", exact: true }).check();
  await catalog.getByRole("button", { name: "Valmis (0 / 31)" }).click();
  await expect(search).toBeHidden();
  await expect(summary).toBeFocused();
  await expect(food).toBeDisabled();
  await expect(
    page.getByText("Valitse ensin käytössä oleva penturuoka."),
  ).toHaveCount(0);
  const status = catalog.getByRole("status");
  await expect(status).toContainText("29 tuotteessa on");
  await expect(status).toContainText("2 tuotteen tiedot eivät riitä");
  await catalog.getByText(/Miksi ruokia jäi pois/).click();
  const reasons = catalog.locator(".food-filter-reasons li");
  await expect(reasons).toHaveCount(31);
  await expect(reasons.filter({ hasText: "kananrasva" })).toHaveCount(2);
  await expect(reasons.filter({ hasText: "Mini Puppy Gravy" })).toContainText(
    "Poissulku vahvistamatta",
  );
  await catalog.getByText(/Tarkista tuotetiedot/).click();
  await expect(
    catalog.getByText(/Nämä tuotteet eivät ole osumia/),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await catalog.getByRole("button", { name: "Poista rajaus Herne" }).click();
  await expect(food.locator("option")).toHaveCount(4);
  await catalog
    .getByRole("button", { name: "Poista rajaus Kana", exact: true })
    .click();
  const wheat = catalog.getByRole("button", { name: "Poista rajaus Vehnä" });
  await expect(wheat).toBeFocused();
  await expect(food).toBeEnabled();
  await expect(food.locator("option")).toHaveCount(11);
  await summary.click();
  await expect(search).toHaveValue("");
  await expect(catalog.getByRole("checkbox", { name: "Vehnä" })).toBeChecked();
  await expect(
    catalog.getByRole("checkbox", { name: "Kana", exact: true }),
  ).not.toBeChecked();
  await wheat.press("Enter");
  await expect(summary).toBeFocused();
  await expect(food.locator("option")).toHaveCount(32);
});

test("adult protein and excluded ingredients can be removed separately without submitting", async ({
  page,
}) => {
  await page.goto("/calculator?vaihe=aikuinen");
  const catalog = page.locator(".food-catalog");
  const food = page.getByLabel("Aikuisen koiran ruoka *", { exact: true });
  await food.selectOption("hauhau-lammas-riisi-kaura-adult-fi");
  await catalog.getByText(toggle).click();
  await catalog.getByLabel("Eläinproteiinin lähde").selectOption("lamb");
  const search = catalog.getByRole("searchbox");
  await search.fill("kala");
  await search.press("Enter");
  await expect(page.locator(".adult-food-panel [role=alert]")).toHaveCount(0);
  await catalog.getByRole("checkbox", { name: "Kala", exact: true }).check();
  await catalog.getByRole("button", { name: /Valmis/ }).click();
  await expect(food).toBeFocused();
  await expect(food).toHaveValue("hauhau-lammas-riisi-kaura-adult-fi");
  await catalog
    .getByRole("button", { name: "Poista proteiinirajaus Lammas" })
    .click();
  await expect(
    catalog.getByRole("button", { name: "Poista rajaus Kala" }),
  ).toBeFocused();
  await expect(food).toHaveValue("hauhau-lammas-riisi-kaura-adult-fi");
  await catalog.getByRole("button", { name: "Tyhjennä suodattimet" }).click();
  await expect(food.locator("option")).toHaveCount(77);
  await expect(
    catalog.getByRole("group", { name: "Valitut rajaukset" }),
  ).toHaveCount(0);
});
