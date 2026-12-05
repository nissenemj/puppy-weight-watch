import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "../fixtures/navigation";

const previewTag = process.env.VITE_GA4_PREVIEW_ID;
const googleTag = "https://www.googletagmanager.com/gtag/js?*";
const canonical = "https://www.pentulaskuri.com";

test("public pages do not request advertising before or after the analytics choice", async ({ page }) => {
  const adRequests: string[] = [];
  await page.route(/https:\/\/[^/]*(?:googlesyndication\.com|doubleclick\.net)\//, (route) => {
    adRequests.push(route.request().url());
    return route.abort();
  });
  await page.route(googleTag, (route) => route.fulfill({ contentType: "application/javascript", body: "" }));
  await page.goto("/");
  await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Jatka ilman analytiikkaa" }).click();
  await page.goto("/calculator");
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
  await page.goto("/cookies");
  await page.getByRole("button", { name: "Salli analytiikka", exact: true }).click();
  await page.goto("/weight-tracker");
  await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);
  expect(adRequests).toEqual([]);
});

async function calculatePuppyPortion(page: Page) {
  await page.getByLabel("Käytössä oleva penturuoka").selectOption("hau-hau-puppy");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("20");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("3–4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
}

function completionEvents(page: Page) {
  return page.evaluate(() => {
    const layer = (window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [];
    return layer
      .map((entry) => Array.from(entry))
      .filter(([command, name]) => command === "event" &&
        (name === "feeding_calculation_complete" || name === "first_weight_saved"));
  });
}

test("consent gates both GA4 milestones and the food result takes a mobile visitor to the first weighing", async ({ page }) => {
  const tagRequests: string[] = [];
  await page.route(googleTag, (route) => {
    tagRequests.push(route.request().url());
    return route.fulfill({ contentType: "application/javascript", body: "// Test intercept." });
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/calculator?test=omit-this");
  await calculatePuppyPortion(page);
  const result = page.getByRole("region", { name: "Pennun ruoka-annoksen tulos" });
  await expect(result).toBeFocused();
  await expect(result).toContainText("200 g");
  expect(await completionEvents(page)).toEqual([]);
  expect(tagRequests).toEqual([]);

  await page.getByRole("button", { name: "Salli analytiikka" }).click();
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  if (previewTag) await expect.poll(() => tagRequests.length).toBe(1);
  const foodEvent = ["event", "feeding_calculation_complete", {
    life_stage: "puppy", calculation_method: "table", partner_offer: "shown",
    send_to: previewTag, page_location: canonical + "/calculator", page_referrer: "",
  }];
  expect(await completionEvents(page)).toEqual(previewTag ? [foodEvent] : []);

  await result.getByRole("link", { name: "Tallenna pennun paino" }).click();
  await expect(page).toHaveURL(/\/weight-tracker#uusi-punnitus$/);
  const entry = page.locator("#uusi-punnitus");
  await expect(entry).toBeFocused();
  await expect(entry.getByLabel("Paino (kg)")).toBeInViewport();
  const weight = entry.getByLabel("Paino (kg)");
  await weight.fill("4,2");
  await entry.getByRole("button", { name: "Lisää paino" }).click();
  await expect(entry.getByRole("status")).toContainText("4,2 kg tallennettu tähän selaimeen");
  const achievements = page.locator("details").filter({ hasText: "Näytä seurannan saavutukset" });
  await expect(achievements).toHaveCount(1);
  await expect(achievements).not.toHaveAttribute("open", "");
  const firstWeightEvent = ["event", "first_weight_saved", {
    life_stage: "puppy", storage_type: "browser",
    send_to: previewTag, page_location: canonical + "/weight-tracker", page_referrer: "",
  }];
  const expected = previewTag ? [foodEvent, firstWeightEvent] : [];
  expect(await completionEvents(page)).toEqual(expected);

  await weight.fill("4,3");
  await entry.getByRole("button", { name: "Lisää paino" }).click();
  await expect(entry.getByRole("status")).toContainText("4,3 kg tallennettu tähän selaimeen");
  expect(await completionEvents(page)).toEqual(expected);

  await page.getByRole("link", { name: "Evästeet", exact: true }).click();
  await page.getByRole("button", { name: "Peru analytiikkasuostumus" }).click();
  await expect(page.getByText("Analytiikka on pois käytöstä.")).toBeVisible();
  if (previewTag) {
    expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), previewTag)).toBe(true);
  }
  await page.getByRole("navigation", { name: "Alatunnisteen linkit" })
    .getByRole("link", { name: "Ruokalaskuri" }).click();
  await calculatePuppyPortion(page);
  expect(await completionEvents(page)).toEqual(expected);
  expect(tagRequests).toHaveLength(previewTag ? 1 : 0);
});

test("a rejected browser save keeps the weight in the form and records no completed weighing", async ({ page }) => {
  await page.route(googleTag, (route) => route.fulfill({ body: "" }));
  await page.addInitScript(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "pentulaskuri-guest-data") throw new DOMException("Test storage limit.", "QuotaExceededError");
      save.call(this, key, value);
    };
  });
  await page.goto("/weight-tracker#uusi-punnitus");
  await page.getByRole("button", { name: "Salli analytiikka" }).click();
  await page.getByLabel("Paino (kg)").fill("4,5");
  await page.getByRole("button", { name: "Lisää paino" }).click();
  await expect(page.getByRole("alert")).toContainText("Selain ei voinut tallentaa painoa");
  await expect(page.getByLabel("Paino (kg)")).toHaveValue("4,5");
  expect(await completionEvents(page)).toEqual([]);
});

test("the return milestone counts a new current-day weighing after the first day", async ({ page }) => {
  await page.route(googleTag, (route) => route.fulfill({ body: "" }));
  await page.clock.setFixedTime(new Date("2026-11-15T12:00:00Z"));
  await page.goto("/weight-tracker");
  await page.getByRole("button", { name: "Salli analytiikka" }).click();
  const weight = page.getByLabel("Paino (kg)");
  const date = page.getByLabel("Punnituspäivä");
  const submit = page.getByRole("button", { name: "Lisää paino", exact: true });
  const followUps = () => page.evaluate(() =>
    (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>))
      .filter(([command, event]) => command === "event" && event === "weight_follow_up_saved"),
  );
  await weight.fill("4,5");
  await submit.click();
  await weight.fill("4,6");
  await submit.click();
  expect(await followUps()).toEqual([]);

  await page.clock.setFixedTime(new Date("2026-11-18T12:00:00Z"));
  await date.fill("2026-11-10");
  await weight.fill("4,2");
  await submit.click();
  expect(await followUps()).toEqual([]);
  await weight.fill("4,8");
  await submit.click();
  expect(await followUps()).toEqual(previewTag ? [["event", "weight_follow_up_saved", {
    life_stage: "puppy",
    storage_type: "browser",
    send_to: previewTag,
    page_location: canonical + "/weight-tracker",
    page_referrer: "",
  }]] : []);
});

function feedingEvents(page: Page) {
  return page.evaluate(() =>
    ((window as Window & { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [])
      .map((entry) => Array.from(entry))
      .filter(
        ([command, name]) =>
          command === "event" && String(name).startsWith("feeding_"),
      ),
  );
}

test("home and guide links record the chosen route only with analytics consent", async ({ page }) => {
  await page.route(googleTag, route => route.fulfill({ contentType: "application/javascript", body: "" }));
  const journeys = () => page.evaluate(() => (window.dataLayer ?? [])
    .map(entry => Array.from(entry as ArrayLike<unknown>))
    .filter(([command, name]) => command === "event" &&
      (name === "home_tool_click" || name === "feeding_guide_calculator_click"))
    .map(([, name, data]) => [name, data]));

  await page.goto("/");
  await page.getByRole("link", { name: "Laske ruokamäärä", exact: true }).click();
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toBeVisible();
  expect(await journeys()).toEqual([]);

  await page.goto("/");
  await page.getByRole("button", { name: "Salli analytiikka", exact: true }).click();
  await page.getByRole("link", { name: "Laske ruokamäärä", exact: true }).click();
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toBeVisible();
  expect(await journeys()).toEqual(previewTag ? [["home_tool_click", {
    tool: "food", send_to: previewTag, page_location: canonical + "/", page_referrer: "",
  }]] : []);

  await page.goto("/guides/puppy-guide");
  await page.getByRole("link", { name: /Laske Mini Puppy Gravyn annos/ }).click();
  const weight = page.getByLabel("Arvioitu aikuispaino taulukossa");
  await weight.selectOption("5");
  expect(await journeys()).toEqual(previewTag ? [["feeding_guide_calculator_click", {
    entry_point: "wet_food_example", send_to: previewTag,
    page_location: canonical + "/guides/puppy-guide", page_referrer: "",
  }]] : []);
  expect((await feedingEvents(page)).filter(([, name]) => name === "feeding_calculation_start"))
    .toHaveLength(previewTag ? 1 : 0);
});

test("users can send an optional product name without analytics and retry a failed delivery", async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route("https://formspree.io/f/xbdlaeel", (route) => {
    requests.push(route.request().postData() ?? "");
    return route.fulfill({
      status: requests.length === 1 ? 503 : 200,
      json: { ok: requests.length > 1 },
    });
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/calculator");
  await page.getByText("En löydä ruokaani", { exact: true }).press("Enter");
  const form = page.getByRole("form", {
    name: "Puuttuvan ruoan ilmoittaminen",
  });
  const name = form.getByRole("textbox", {
    name: "Ruoan nimi (vapaaehtoinen)",
  });
  const send = form.getByRole("button", { name: "Lähetä tuote-ehdotus" });
  await expect(send).toBeDisabled();
  expect(requests).toEqual([]);
  const { violations } = await new AxeBuilder({ page })
    .include('form[aria-label="Puuttuvan ruoan ilmoittaminen"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(violations).toEqual([]);
  await name.fill("  Esimerkkiruoka Puppy Kana  ");
  await send.click();
  await expect(form.getByRole("alert")).toContainText("Yritä uudelleen");
  await expect(name).toHaveValue("  Esimerkkiruoka Puppy Kana  ");
  await send.click();
  await expect(
    page.getByRole("status").filter({ hasText: "tuote-ehdotus lähetettiin" }),
  ).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[0]).toContain(
    'name="message"\r\n\r\nEsimerkkiruoka Puppy Kana\r\n',
  );
  expect(requests[1]).toContain('name="life_stage"\r\n\r\npuppy');
  expect(requests[1]).not.toContain('name="email"');
  expect(await feedingEvents(page)).toEqual([]);
});

test("consented food analytics distinguish catalog gaps, table gaps and a completed estimate", async ({
  page,
}) => {
  await page.route(googleTag, (route) => route.fulfill({ body: "" }));
  await page.goto("/calculator");
  await page.getByRole("button", { name: "Salli analytiikka" }).click();
  const missingFood = page.getByText("En löydä ruokaani", { exact: true });
  await missingFood.click();
  const input = page.getByRole("textbox", {
    name: "Ruoan nimi (vapaaehtoinen)",
  });
  await input.fill("Yksityinen testisyöte");
  await missingFood.click();
  await missingFood.click();
  await expect(input).toBeVisible();
  await page
    .getByLabel("Käytössä oleva penturuoka")
    .selectOption("royal-canin-medium-puppy-fi");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("11");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("12");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await expect(
    page.getByRole("region", { name: "Pennun ruoka-annoksen tulos" }),
  ).toContainText("ei ole annosta");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("3");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await expect(
    page.getByRole("region", { name: "Pennun ruoka-annoksen tulos" }),
  ).toContainText("182 g");
  await page.getByText("Jaa aterioille", { exact: true }).click();
  await page.getByLabel("Aterioita päivässä").selectOption("2");
  await expect(page.getByText(/91 g \/ ateria/)).toBeVisible();

  const payload = {
    life_stage: "puppy",
    send_to: previewTag,
    page_location: canonical + "/calculator",
    page_referrer: "",
  };
  const expected = previewTag
    ? [
        ["event", "feeding_calculation_start", payload],
        ["event", "feeding_product_missing", payload],
        ["event", "feeding_table_row_missing", payload],
        [
          "event",
          "feeding_calculation_complete",
          { ...payload, calculation_method: "table", partner_offer: "shown" },
        ],
      ]
    : [];
  await expect.poll(() => feedingEvents(page)).toEqual(expected);

  await page.getByLabel("Koiran elämänvaihe").selectOption("aikuinen");
  await page.getByText("En löydä ruokaani", { exact: true }).click();
  await page
    .getByLabel("Aikuisen koiran ruoka *", { exact: true })
    .selectOption("hauhau-kana-riisi-kaura-adult-fi");
  await page.getByLabel("Nykyinen paino (kg) *", { exact: true }).fill("12,5");
  await page.locator(".adult-food-panel").getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Laske aikuisen ruoka-annos" })
    .click();
  await expect(
    page.getByRole("region", { name: "Aikuisen ruoka-annoksen tulos" }),
  ).toContainText("ei ole tätä painoa");
  const adult = { ...payload, life_stage: "adult" };
  await expect
    .poll(() => feedingEvents(page))
    .toEqual(
      previewTag
        ? [
            ...expected,
            ["event", "feeding_calculation_start", adult],
            ["event", "feeding_product_missing", adult],
            ["event", "feeding_table_row_missing", adult],
          ]
        : [],
    );
});

test("the preparation guide no longer includes the legacy storefront links", async ({ page }) => {
  await page.goto("/guides/pennun-hankinnat");
  await expect(page.getByRole("heading", { name: "Pennun hankintalista" })).toBeVisible();
  await expect(page.locator('a[href="https://www.petenkoiratarvike.com/"]')).toHaveCount(0);
  await expect(page.locator('a[href="https://koiratarvikehaukkula.fi/"]')).toHaveCount(0);
});
