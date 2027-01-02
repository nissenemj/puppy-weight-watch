import { test, expect } from "../fixtures/navigation";

test("ruokintaoppaasta löytyy kasvattajan kortti ja Mini Puppy -annosteluohje mobiilissa", async ({ page }) => {
  await page.route(/\/rest\/v1\/dog_foods\?/, route => route.fulfill({ json: [] }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/guides/feeding");
  const links = page.getByRole("region", { name: "Hae päiväannos ruokalaskurista" });
  await expect(links.getByRole("link", { name: "Royal Canin Mini Puppy – annosteluohje" })).toHaveAttribute("href", "/guides/royal-canin-mini-puppy");
  await links.getByRole("link", { name: "Kasvattajalle · Tee maksuton ruokakortti" }).click();
  await expect(page.getByRole("heading", { name: "Ruokakortti pentukotiin" })).toBeVisible();
  await expect(page.getByLabel("Pentueen ruoka")).toBeVisible();
});

test("vehnättömät tuotetiedot, pakkauskuva ja suostumus toimivat mobiilissa", async ({page}) => {
  const base = {
    manufacturer: "Test", food_type: "Kuiva", nutrition_type: "Täysravinto", dosage_method: "Ei_Tietoa",
    food_ingredients: [], food_allergens: [], food_manufacturers: null, feeding_guidelines: [],
  };
  const rows = [
    { ...base, id: "acana", name: "Acana Puppy & Junior", manufacturer: "Acana", product_code: "ACANA_PUPPY_DRY", food_nutrition: null },
    { ...base, id: "flag", name: "Kauraruoka", product_code: "TEST-1", food_nutrition: {wheat_free:true,grain_free:false,gluten_free:false} },
    { ...base, id: "unknown", name: "Puuttuvat tiedot", product_code:"TEST-2", food_nutrition: null },
  ];
  await page.route(/\/rest\/v1\/dog_foods\?/, route=>route.fulfill({ json:rows }));
  const now = Math.floor(Date.now() / 1000);
  await page.route("**/api/peten-food-offers", route => route.fulfill({ json: {
    checkedAt: now, offers: { "113508": { price: 1800, lowest30: 2000, perKg: 900, validUntil: now + 3600 } }
  } }));
  await page.setViewportSize({width:390,height:844});
  await page.goto("/guides/feeding");
  await expect(page.getByText("Näytetään 7 / 7 tuotetta")).toBeVisible();
  await page.getByRole("checkbox",{name:"Vehnätön",exact:true}).check();
  await expect(page.getByText("Näytetään 4 / 7 tuotetta")).toBeVisible();
  await expect(page.getByText("Puuttuvat tiedot",{exact:true})).toHaveCount(0);
  const pkg=page.getByRole("link",{name:/Acana Dog Puppy Junior.*Katso pakkaus/});
  await expect(pkg).toContainText(/Tarjous 18,00\s*€/);
  await expect(pkg).toContainText(/Alin hinta 30 päivän aikana 20,00\s*€/);
  await expect(pkg).toHaveAttribute("rel",/sponsored/);
  const direct=new URL((await pkg.getAttribute("href"))!);
  expect(direct.hostname).toBe("www.petenkoiratarvike.com");
  expect(direct.searchParams.get("pid")).toBe("113508");
  await pkg.scrollIntoViewIfNeeded();
  await expect.poll(()=>pkg.locator("img").evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button",{name:"Salli Adtraction-seuranta"}).click();
  const tracked=new URL((await pkg.getAttribute("href"))!);
  expect(tracked.hostname).toBe("pin.petenkoiratarvike.com");
  expect(tracked.searchParams.get("url")).toBe(direct.href);
  expect(tracked.searchParams.get("epi")).toBe("food_catalog");
  await page.getByRole("tab",{name:"Analyysi",exact:true}).click();
  await page.getByRole("checkbox",{name:"Vehnätön",exact:true}).check();
  await expect(page.getByText("Test - Kauraruoka",{exact:true})).toBeVisible();
  await expect(page.getByText("Test - Puuttuvat tiedot",{exact:true})).toHaveCount(0);
});

test("raakaruoka, kypsäpakaste sekä täydennysravinto löytyvät erikseen", async ({ page }) => {
  await page.route(/\/rest\/v1\/dog_foods\?/, route => route.fulfill({ json: [] }));
  await page.goto("/guides/feeding");
  await page.getByRole("checkbox", { name: "Lähteistä tarkistetut" }).check();
  await page.getByRole("combobox", { name: "Ruokatyyppi" }).click();
  await page.getByRole("option", { name: "Raakaruoka" }).click();
  await page.getByRole("combobox", { name: "Ravintotyyppi" }).click();
  await page.getByRole("option", { name: "Täydennysravinto", exact: true }).click();
  await expect(page.getByText("DIBO Nautajauheliha", {exact:true})).toBeVisible();
  await page.getByRole("button", {name:"Näytä ainesosatiedot"}).click();
  const panel = page.getByRole("region", {name:"Tarkistetut tuotetiedot"});
  await expect(panel).toContainText("212 kcal / 100 g");
  await expect(panel.getByRole("link", {name:/K-Ruoka/})).toHaveAttribute("href", /6410180005247/);
  await page.getByRole("combobox", { name: "Ruokatyyppi" }).click();
  await page.getByRole("option", { name: "Kypsäpakaste" }).click();
  await expect(page.getByText("PentuNEU 500 g", {exact:true})).toBeVisible();
  await expect(page.getByText("DIBO Nautajauheliha", {exact:true})).toHaveCount(0);
});
