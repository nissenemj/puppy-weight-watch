import { expect, test } from "../fixtures/navigation";

test("the public book opens on scroll, can be held closed, and respects reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByRole("button", { name: "Jatka ilman analytiikkaa" }).click();
  await page.getByRole("link", { name: /Kurkista Ludon/ }).click();
  const preview = page.locator(".opening-book");
  await expect(preview.getByRole("button", { name: "Avaa kirja" })).toBeVisible();
  await preview.evaluate(el => el.scrollIntoView({ block: "center" }));
  await preview.getByRole("button", { name: "Näytä kansi" }).click();
  await page.mouse.wheel(0, 120);
  await preview.getByRole("button", { name: "Avaa kirja" }).press("Enter");
  await expect(preview.getByRole("button", { name: "Näytä kansi" })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/puppy-book-landing");
  await expect(preview.getByRole("button", { name: "Näytä kansi" })).toBeVisible();
  await preview.getByRole("button").click();
  await expect(preview.locator(".opening-leaf")).toHaveCSS("transition-duration", "0s");
  await expect(preview.locator("img")).toHaveCount(2);
  expect(await preview.locator("img").evaluateAll(images => images.every(img => img.naturalWidth > 0))).toBe(true);
});

test("the comparison uses separate manufacturer rows and opens the mixed calculator", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("/guides/puppy-guide");
  await page.getByRole("link", { name: /Vertaa Mini Puppyn/ }).click();
  await expect(page.getByRole("table")).toHaveCount(0);
  await page.getByLabel("Pennun arvioitu aikuispaino").selectOption("5");
  const fourMonths = page.getByRole("row").filter({ hasText: "4 kk" });
  await expect(fourMonths.getByRole("cell")).toHaveText(["110 g", "5,5 pss", "1 pss + 89 g"]);
  await page.getByLabel("Pennun arvioitu aikuispaino").selectOption("8");
  await expect(fourMonths.getByRole("cell")).toHaveText(["155 g", "7,5 pss", "1 pss + 134 g"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Märkäruoka ja nappulat", exact: true }).click();
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toHaveValue("royal-canin-mini-puppy-gravy");
  await expect(page.getByRole("radio", { name: "Märkäruoka ja nappulat" })).toBeChecked();
  await expect(page.getByLabel("Pennun ikä taulukossa")).toHaveValue("");
});

test("only the search origin and canonical public pages reach the consented tag", async ({ page }) => {
  const tags: string[] = [];
  await page.route("https://www.googletagmanager.com/gtag/js?*", route => {
    tags.push(route.request().frame().url());
    return route.fulfill({ contentType: "application/javascript", body: "" });
  });
  await page.goto("/?q=private-query", { referer: "https://www.google.fi/search?q=private-query" });
  await expect(page.locator("iframe[src='/analytics-frame']")).toHaveCount(0);
  await page.getByRole("button", { name: "Salli analytiikka", exact: true }).click();
  await page.getByRole("link", { name: "Laske ruokamäärä", exact: true }).click();
  await expect(page.getByLabel("Käytössä oleva penturuoka")).toBeVisible();
  const views = () => page.evaluate(() => (window.dataLayer ?? [])
    .map(entry => Array.from(entry as ArrayLike<unknown>))
    .filter(([command, event]) => command === "event" && event === "page_view")
    .map(([, , properties]) => properties));
  if (process.env.VITE_GA4_PREVIEW_ID) {
    await expect.poll(() => tags).toEqual([expect.stringMatching(/\/analytics-frame$/)]);
    await expect.poll(views).toEqual([
      expect.objectContaining({ page_referrer: "https://www.google.fi/", page_location: "https://www.pentulaskuri.com/" }),
      expect.objectContaining({ page_referrer: "", page_location: "https://www.pentulaskuri.com/calculator" }),
    ]);
    expect(await page.evaluate(() => JSON.stringify(window.dataLayer))).not.toContain("private-query");
  } else {
    expect(tags).toEqual([]);
    expect(await views()).toEqual([]);
  }
  await page.getByRole("link", { name: "Evästeet", exact: true }).click();
  await page.getByRole("button", { name: "Peru analytiikkasuostumus" }).click();
  await expect(page.locator("iframe[src='/analytics-frame']")).toHaveCount(0);
});

test("the in-stock link is counted once per visible version, separately from a click", async ({ page }) => {
  await page.route("https://www.googletagmanager.com/gtag/js?*", route =>
    route.fulfill({ contentType: "application/javascript", body: "" }));
  await page.route("**/api/peten-food-offers", route => route.fulfill({ json: {
    checkedAt: Math.floor(Date.now() / 1000), offers: {}, stock: { "139342": false, "1393421393424": true },
  } }));
  const events = () => page.evaluate(() => (window.dataLayer ?? [])
    .map(entry => Array.from(entry as ArrayLike<unknown>))
    .filter(([command, event]) => command === "event" && String(event).startsWith("partner_"))
    .map(([, event, data]) => [event, (data as { link_type: string }).link_type]));
  await page.goto("/calculator?ruoka=royal-canin-mini-puppy-gravy");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("5");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  const available = page.getByRole("link", { name: /48 × 85 g/ });
  await available.scrollIntoViewIfNeeded();
  expect(await events()).toEqual([]);
  await page.getByRole("button", { name: "Salli analytiikka" }).click();
  await available.evaluate(el => el.scrollIntoView({ block: "center" }));
  if (process.env.VITE_GA4_PREVIEW_ID) {
    await expect.poll(events).toEqual([["partner_offer_view", "direct"]]);
  }
  await page.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  await available.evaluate(el => {
    el.addEventListener("click", event => event.preventDefault());
    el.scrollIntoView({ block: "center" });
  });
  if (process.env.VITE_GA4_PREVIEW_ID) {
    await expect.poll(events).toEqual([["partner_offer_view", "direct"], ["partner_offer_view", "sponsored"]]);
  }
  await available.click();
  expect(await events()).toEqual(process.env.VITE_GA4_PREVIEW_ID ? [
    ["partner_offer_view", "direct"], ["partner_offer_view", "sponsored"], ["partner_shop_click", "sponsored"],
  ] : []);
});
