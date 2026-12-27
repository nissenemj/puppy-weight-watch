import { test, expect } from "../fixtures/navigation";
import AxeBuilder from "@axe-core/playwright";

for (const width of [320, 390]) {
  test(`software keyboard must not freeze document scrolling at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/calculator?vaihe=aikuinen");
    const weight = page.getByRole("textbox", {
      name: "Nykyinen paino (kg) *",
      exact: true,
    });
    await weight.fill("12.5");
    // Simulate the viewport resize signal consumed by the real keyboard handler.
    // This checks our lock regression, not an actual iOS/Android keyboard.
    await page.evaluate(() => {
      Object.defineProperty(window.visualViewport, "height", {
        configurable: true,
        value: 400,
      });
      window.visualViewport!.dispatchEvent(new Event("resize"));
    });
    await expect(page.locator("body")).toHaveClass(/keyboard-open/);
    expect(
      await page
        .locator("body")
        .evaluate((element) => getComputedStyle(element).position),
    ).not.toBe("fixed");
    const before = await page.evaluate(() => scrollY);
    await page.mouse.move(width - 8, 450);
    await page.mouse.wheel(0, 450);
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(before);
    await expect(weight).toHaveValue("12.5");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

for (const width of [320, 768, 1024, 1440]) {
  test(`adult food uses current weight, exact manufacturer data and an explicit energy estimate at ${width}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    const writes: string[] = [];
    page.on("request", (request) => {
      if (
        /\.supabase\.co\//.test(request.url()) &&
        !["GET", "OPTIONS"].includes(request.method())
      )
        writes.push(request.url());
    });
    await page.goto("/calculator");
    await page
      .getByLabel("Koiran elämänvaihe", { exact: true })
      .selectOption("aikuinen");
    await expect(page).toHaveURL(/vaihe=aikuinen/);
    const form = page.locator(".adult-food-panel");
    await expect(
      page.getByLabel("Ikä kuukausina *", { exact: true }),
    ).toHaveCount(0);
    const weight = form.getByLabel("Nykyinen paino (kg) *", { exact: true });
    await weight.fill("10");
    await form
      .getByLabel("Aikuisen koiran ruoka *", { exact: true })
      .selectOption("hauhau-kana-riisi-kaura-adult-fi");
    await form.getByRole("checkbox").check();
    await form
      .getByRole("button", { name: "Laske aikuisen ruoka-annos", exact: true })
      .click();
    const result = form.getByRole("region", {
      name: "Aikuisen ruoka-annoksen tulos",
      exact: true,
    });
    await expect(result).toBeFocused();
    await expect(result).toContainText("150 g / päivä");
    await expect(result).toContainText("75 g / ateria");
    await expect(result).toContainText("570 kcal / päivä");
    await weight.fill("12,5");
    await expect(result).toHaveCount(0);
    await expect(form.getByRole("status")).toContainText("Laske uusi annos");
    await form
      .getByRole("button", { name: "Laske aikuisen ruoka-annos", exact: true })
      .click();
    await expect(result).toContainText(
      "Valmistajan taulukossa ei ole tätä painoa.",
    );
    await form
      .getByRole("radio", { name: "Yleinen energia-arvio", exact: true })
      .check();
    await form
      .getByRole("button", { name: "Laske aikuisen ruoka-annos", exact: true })
      .click();
    await expect(result).toContainText("Suuntaa antava energia-arvio");
    const grams = new Intl.NumberFormat("fi-FI", {
      maximumFractionDigits: 0,
    }).format((95 * 12.5 ** 0.75) / 3.8);
    await expect(result).toContainText(`${grams} g / päivä`);
    await expect(result).toContainText("3800 kcal/kg");
    expect(
      (
        await new AxeBuilder({ page })
          .include("main")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(`aikuislaskuri-${width}.png`),
      fullPage: true,
    });
    expect(writes).toEqual([]);
    await form
      .getByRole("link", { name: "Seuraa aikuisen koiran painoa", exact: true })
      .click();
    await expect(page).toHaveURL(/\/weight-tracker\?vaihe=aikuinen/);
  });
}

test("adult form rejects invalid numbers and requires the maintenance assumptions", async ({
  page,
}) => {
  await page.goto("/calculator?vaihe=aikuinen");
  const form = page.locator(".adult-food-panel"),
    button = form.getByRole("button", {
      name: "Laske aikuisen ruoka-annos",
      exact: true,
    });
  const weight = form.getByLabel("Nykyinen paino (kg) *", { exact: true });
  await weight.fill("12kg");
  await button.click();
  await expect(form.getByRole("alert")).toContainText("Syötä paino");
  await expect(weight).toBeFocused();
  await weight.fill("12,5");
  await button.click();
  await expect(form.getByRole("alert")).toContainText(
    "Valitse käytössä oleva ruoka",
  );
  await form
    .getByLabel("Aikuisen koiran ruoka *", { exact: true })
    .selectOption("hauhau-kana-riisi-kaura-adult-fi");
  await button.click();
  await expect(form.getByRole("alert")).toContainText("ylläpitoruokinnasta");
  await expect(form.getByRole("checkbox")).toBeFocused();
});

for (const width of [320, 1440]) {
  test(`adult ingredient filters and composition at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/calculator?vaihe=aikuinen");
    const food = page.getByLabel("Aikuisen koiran ruoka *", { exact: true });
    await page.getByText("Suodata proteiinin ja ainesosien mukaan", { exact: true }).click();
    await page.getByLabel("Eläinproteiinin lähde").selectOption("lamb");
    const exclusions = page.getByRole("group", { name: "Poissuljettavat ainesosat" });
    const fish = exclusions.getByRole("checkbox", { name: "Kala", exact: true });
    const chicken = exclusions.getByRole("checkbox", { name: "Kana", exact: true });
    await fish.check();
    await expect(food.locator("option")).toHaveCount(2);
    await food.selectOption("hauhau-lammas-riisi-kaura-adult-fi");
    await page.getByText("Koostumus · 23 % raakavalkuaista", { exact: true }).click();
    const composition = page.locator(".food-catalog-composition");
    await expect(composition).toContainText("Lammas, Kana");
    await expect(composition.getByRole("link", { name: "Avaa ainesosaluettelo" })).toBeVisible();
    await chicken.focus();
    await chicken.press("Space");
    await expect(chicken).toBeChecked();
    await expect(fish).toBeChecked();
    await expect(food).toHaveValue("");
    await expect(page.getByText(/ei löydy laskuriruokaa/i)).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
    expect(
      (await new AxeBuilder({ page })
        .include("main")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()).violations,
    ).toEqual([]);
    await page.getByRole("button", { name: "Tyhjennä suodattimet" }).click();
    await expect(chicken).not.toBeChecked();
    await expect(fish).not.toBeChecked();
    await expect(food.locator("option")).toHaveCount(77);

    const wheat = exclusions.getByRole("checkbox", { name: "Vehnä", exact: true });
    const oat = exclusions.getByRole("checkbox", { name: "Kaura", exact: true });
    await wheat.check();
    await expect(food.locator("option")).toHaveCount(36);
    await oat.check();
    await expect(food.locator("option")).toHaveCount(28);
    await wheat.uncheck();
    await expect(oat).toBeChecked();
    await expect(food.locator("option")).toHaveCount(56);
  });
}

test.describe("adult weight tracking", () => {
  test.use({ userState: "guest-with-data" });
  test("records an adult measurement without applying a puppy growth model", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/weight-tracker?vaihe=aikuinen");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Aikuisen koiran painonseuranta.",
    );
    await expect(
      page.getByRole("tab", { name: "Kasvu", exact: true }),
    ).toHaveCount(0);
    await page.getByLabel("Paino (kg)", { exact: true }).fill("25,5");
    await page
      .getByRole("button", { name: "Lisää paino", exact: true })
      .click();
    await expect(page.locator(".weight-summary")).toContainText("25,5 kg");
    await expect(
      page.getByRole("img", {
        name: "Painokäyrä omista mittauksista",
        exact: true,
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(() =>
        JSON.parse(
          localStorage.getItem("pentulaskuri-guest-data") || "[]",
        ).some((row: { weight: number }) => row.weight === 25.5),
      ),
    ).toBe(true);
    await page.getByRole("tab", { name: "Ruokinta", exact: true }).click();
    await expect(
      page.getByLabel("Nykyinen paino (kg) *", { exact: true }),
    ).toHaveValue("25.5");
  });
});

test("märkäruoan päiväannos ja pakkauskohtaiset linkit puhelimella", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/guides/puppy-guide#annosesimerkki");
  await expect(page.getByRole("link", { name: "Laske oman penturuoan annos" })).toHaveAttribute("href", "/calculator");
  const example = page.getByRole("region", { name: "Kuinka monta annospussia pentu syö päivässä?" });
  await expect(example.getByRole("heading")).toBeInViewport();
  await expect(example).toContainText("arvioitu aikuispaino on 5 kg");
  await expect(example).toContainText("koko päivän ruoaksi");
  await expect(example.getByRole("definition").nth(0)).toHaveText("5,5 annospussia eli 467,5 g Royal Canin Mini Puppy Gravy -märkäruokaa.");
  await expect(example.getByRole("definition").nth(1)).toHaveText("1 annospussi samaa märkäruokaa ja 89 g Royal Canin Mini Puppy -kuivaruokaa.");
  await expect(example.getByRole("link", { name: "Tarkista Royal Caninin annostaulukko" })).toHaveAttribute("href", /royalcanin\.com/);
  await example.getByRole("link", { name: /Laske Mini Puppy Gravyn annos/ }).click();
  await expect(page).toHaveURL(/\/calculator\?ruoka=royal-canin-mini-puppy-gravy$/);
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toHaveValue("royal-canin-mini-puppy-gravy");
  const multipack = page.getByRole("link", { name: /48 × 85 g/ });
  await expect(multipack).toHaveCount(0);
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("5");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  const result = page.getByRole("region", { name: "Pennun ruoka-annoksen tulos" });
  await expect(result).toContainText("467,5 g");
  await expect(result).toContainText("5,5 annospussia");
  const singleCase = page.getByRole("link", { name: /12 × 85 g/ });
  await expect(singleCase).toContainText("Riittää noin 2,2 vrk");
  await expect(multipack).toContainText("Riittää noin 8,7 vrk");
  await page.getByRole("radio", { name: "Märkäruoka ja nappulat" }).check();
  await expect(result).toHaveCount(0);
  await expect(multipack).toHaveCount(0);
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await expect(result.getByRole("definition").nth(0)).toHaveText("1 annospussi (85 g)");
  await expect(result.getByRole("definition").nth(1)).toHaveText("89 g Royal Canin Mini Puppy -kuivaruokaa");
  await expect(singleCase).toContainText("Riittää noin 12 vrk");
  await expect(multipack).toContainText("Riittää noin 48 vrk");
  await result.getByText("Jaa aterioille", { exact: true }).click();
  await result.getByLabel("Aterioita päivässä").selectOption("2");
  await expect(result.getByText("42,5 g märkäruokaa ja 44,5 g nappuloita / ateria.")).toBeVisible();
  await expect(multipack).toContainText("Riittää noin 48 vrk");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const accessibility = await new AxeBuilder({ page }).include(".food-calculator-workspace")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
  await page.getByRole("radio", { name: "Pelkkä märkäruoka" }).check();
  await page.getByLabel("Pennun ikä taulukossa").selectOption("10");
  await expect(multipack).toHaveCount(0);
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await expect(singleCase).toContainText("Riittää noin 3 vrk");
  await expect(multipack).toContainText("Riittää noin 12 vrk");
  await expect(singleCase).toHaveAttribute("href", /petenkoiratarvike.com.*pid=139342$/);
  await expect(multipack).toHaveAttribute("href", /www.petenkoiratarvike.com.*48x85g-1393421393424$/);
  await page.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  for (const [link, sku] of [[singleCase, "139342"], [multipack, "1393421393424"]] as const) {
    const url = new URL((await link.getAttribute("href"))!);
    expect(url.hostname).toBe("pin.petenkoiratarvike.com");
    expect(url.searchParams.get("cupa_sku")).toBe(sku);
    expect(url.searchParams.get("epi")).toBe("food_result");
  }
});
