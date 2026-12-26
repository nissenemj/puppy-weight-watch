import { test, expect } from "../fixtures/navigation";

test("the mobile trail can be paused and lets the reader pack once without tracking before consent", async ({ page }) => {
  const tags: string[] = [];
  await page.route(/https:\/\/www\.googletagmanager\.com\//, route => {
    tags.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/guides/retki");
  const hero = page.getByRole("heading", { name: /Kaksi kuonoa/ });
  await expect(hero).toBeInViewport();
  await expect(page.getByRole("button", { name: "Jatka ilman analytiikkaa" })).toBeInViewport();
  expect(tags).toEqual([]);
  await page.getByRole("button", { name: "Salli analytiikka", exact: true }).click();
  await page.getByRole("link", { name: /Avaa pakkauslista/ }).click();
  const map = page.locator("#retkikartta");
  await expect(map).toBeInViewport();
  await expect(map.locator(".retki-map-light")).toBeVisible();
  const before = await map.evaluate(el => el.style.getPropertyValue("--trail-y"));
  await page.mouse.wheel(0, 250);
  await expect.poll(() => map.evaluate(el => el.style.getPropertyValue("--trail-y"))).not.toEqual(before);
  await map.getByRole("button", { name: "Liike pois" }).click();
  await expect(map.locator(".retki-map-light")).toHaveCount(0);
  const items = page.getByRole("group", { name: "Oma pakkauslista" }).getByRole("checkbox");
  await expect(items).toHaveCount(4);
  for (const item of await items.all()) await item.check();
  await expect(page.getByText("Kaikki mukana")).toBeVisible();
  await items.first().uncheck();
  await items.first().check();
  await expect(page.getByRole("link", { name: /Tallenna retkimuisto/ })).toHaveAttribute("href", "/puppy-book?osio=muistot");
  await expect(map.locator("a[target=_blank]")).toHaveAttribute("href", "https://www.suomenkoirametsat.com/map");
  await map.locator("a[target=_blank]").evaluate(el => el.addEventListener("click", e => e.preventDefault()));
  await map.locator("a[target=_blank]").click();
  const events = await page.evaluate(() => (window.dataLayer ?? [])
    .map(entry => Array.from(entry as ArrayLike<unknown>)[1])
    .filter(name => String(name).startsWith("retki_")));
  expect(events).toEqual(process.env.VITE_GA4_PREVIEW_ID ? ["retki_packing_start", "retki_map_open"] : []);
});

test("stock and prices apply to each pack independently, with or without advertising consent", async ({ page }) => {
  const now = Math.floor(Date.now() / 1000);
  await page.route("**/api/peten-food-offers", route => route.fulfill({ json: {
    checkedAt: now, stock: { "139342": false, "1393421393424": true },
    offers: { "1393421393424": { price: 4644, lowest30: null, perKg: 1138, validUntil: now + 3600 } },
  } }));
  await page.goto("/calculator?ruoka=royal-canin-mini-puppy-gravy");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("5");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await expect(page.getByRole("region", { name: "Pennun ruoka-annoksen tulos" })).toContainText("467,5 g");
  await expect(page.locator(".peten-unavailable")).toContainText(/12 × 85 g.*loppunut/);
  const large = page.getByRole("link", { name: /48 × 85 g/ });
  await expect(large).toContainText(/Hinta Petellä 46,44\s*€/);
  await expect(large).not.toContainText("Tarjous");
  await expect(large).toHaveAttribute("href", /www\.petenkoiratarvike\.com.*1393421393424$/);
  await page.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  await expect(large).toHaveAttribute("href", /cupa_sku=1393421393424&/);
  await expect(page.getByRole("link", { name: /12 × 85 g/ })).toHaveCount(0);
});

test("an out-of-stock food stays in the catalog and its link returns after restocking", async ({ page }) => {
  await page.route(/\/rest\/v1\/dog_foods\?/, route => route.fulfill({ json: [{
    id: "essential", name: "ESSENTIAL the BEGINNING", manufacturer: "Essential", product_code: "ESS_BEGIN_SMALL",
    food_type: "Kuiva", nutrition_type: "Täysravinto", dosage_method: "Ei_Tietoa",
    food_ingredients: [], food_allergens: [], food_manufacturers: null, feeding_guidelines: [], food_nutrition: null,
  }] }));
  let available = false;
  await page.route("**/api/peten-food-offers", route => route.fulfill({ json: {
    checkedAt: Math.floor(Date.now() / 1000), offers: {}, stock: { "214106": available },
  } }));
  await page.goto("/guides/feeding");
  await expect(page.locator(".peten-unavailable")).toContainText(/2,5 kg.*loppunut/);
  await expect(page.locator("a[href*='214106']")).toHaveCount(0);
  available = true;
  await page.reload();
  await expect(page.locator("a[href*='214106']")).toBeVisible();
});
