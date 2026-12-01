import { test, expect } from "../fixtures/navigation";

for (const width of [390, 1440]) {
  test(`two homepage memories survive a return and open separately at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const add = page.getByRole("button", { name: "Lisää päivän muisto" });
    await add.focus();
    await add.press("Enter");
    const save = page.getByRole("button", { name: "Tallenna pentukirjaan" });
    await expect(save).toBeDisabled();
    await page
      .getByLabel("Mitä haluat muistaa?")
      .fill("Ensimmäinen retki lähimetsään.");
    await save.click();
    await expect(
      page.getByText("Viimeisin muisto", { exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByText("Ensimmäinen retki lähimetsään.", { exact: true }),
    ).toBeVisible();
    await add.click();
    await page.getByLabel("Lisää kuva", { exact: true }).setInputFiles({
      name: "testi.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0xkAAAAASUVORK5CYII=",
        "base64",
      ),
    });
    await save.click();
    const photo = page.getByRole("img", { name: "Viimeisin oma muistokuva" });
    await expect(photo).toBeVisible();
    await page.reload();
    await expect(photo).toBeVisible();
    await expect(page.locator(".guest-memory time")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Laske ruokamäärä", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Kirjaa paino", exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Jatka omaa kirjaa" }).click();
    await expect(
      page.getByRole("list", { name: "Leikekirjan sivut" }).getByRole("button"),
    ).toHaveCount(2);
    await expect(
      page.getByRole("button", { name: /^Avaa sivu 2/ }),
    ).toHaveAttribute("aria-current", "page");
    await page.getByRole("button", { name: /^Avaa sivu 1/ }).click();
    await expect(page.getByLabel("Omat sanat (valinnainen)")).toHaveValue(
      "Ensimmäinen retki lähimetsään.",
    );
  });
}

test("food is remembered only on request, separately for puppy and adult, and no dose is reused", async ({
  page,
}) => {
  await page.goto("/calculator");
  const puppy = page.getByLabel("Käytössä oleva penturuoka");
  const puppyId = "royal-canin-mini-puppy-fi";
  const adultId = "hauhau-kana-riisi-kaura-adult-fi";
  await puppy.selectOption(puppyId);
  await page.reload();
  await expect(puppy).toHaveValue("");
  await puppy.selectOption(puppyId);
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("2,5");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByLabel("Aterioita päivässä").selectOption("2");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  const remember = page.getByRole("button", {
    name: "Muista tämä ruoka tässä selaimessa",
  });
  await remember.click();
  await page.reload();
  await expect(puppy).toHaveValue(puppyId);
  await expect(page.getByLabel("Pennun ikä taulukossa")).toHaveValue("");
  await expect(page.getByLabel("Arvioitu aikuispaino taulukossa")).toHaveValue(
    "",
  );
  await expect(
    page.locator(".food-calculator-workspace.has-result"),
  ).toHaveCount(0);

  await page.goto("/calculator?vaihe=aikuinen");
  const adult = page.getByLabel("Aikuisen koiran ruoka *", { exact: true });
  const weight = page.getByLabel("Nykyinen paino (kg) *", { exact: true });
  await expect(adult).toHaveValue("");
  await weight.fill("10");
  await adult.selectOption(adultId);
  await page.locator('input[name="adult-maintenance"]').check();
  await page
    .getByRole("button", { name: "Laske aikuisen ruoka-annos" })
    .click();
  await remember.click();
  await page.reload();
  await expect(adult).toHaveValue(adultId);
  await expect(weight).toHaveValue("");
  await expect(
    page.locator('input[name="adult-maintenance"]'),
  ).not.toBeChecked();
  await page.getByRole("button", { name: "Unohda tallennettu ruoka" }).click();
  await page.reload();
  await expect(adult).toHaveValue("");
  await page.goto("/calculator");
  await expect(puppy).toHaveValue(puppyId);
});

test("guide shortcuts lead directly to the intended section on a small phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/guides");
  await page
    .getByRole("link", { name: "Etsi koirametsä", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Etsi koirametsä Suomesta" }),
  ).toBeInViewport();
  await page.goto("/guides");
  await page.getByRole("link", { name: "Löydä pentukurssi" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Löydä pentukurssi ja harjoittelupaikka läheltäsi",
    }),
  ).toBeInViewport();
  await page.goto("/guides/socialization");
  const intro = page.locator(".socialization-intro");
  await expect(
    intro.getByRole("heading", { name: "Kokeile tänään" }),
  ).toBeVisible();
  await expect(intro.locator("figcaption")).toContainText(
    "© Tonttu Tumppunen",
  );
  await expect
    .poll(() =>
      intro
        .locator("img")
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.goto("/guides/koiran-puhenapit");
  await expect(page.locator("footer")).toHaveCount(1);
  await page
    .getByRole("link", { name: "Takaisin oppaisiin", exact: true })
    .click();
  await expect(page).toHaveURL(/\/guides$/);
});

test("two tabs append their memories without overwriting each other", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  const tabs = [page, other];
  await Promise.all(
    tabs.map(async (tab, index) => {
      await tab.goto("/");
      await tab.getByRole("button", { name: "Lisää päivän muisto" }).click();
      await tab
        .getByLabel("Mitä haluat muistaa?")
        .fill(`Yhteinen retki ${index + 1}`);
    }),
  );
  await Promise.all(
    tabs.map((tab) =>
      tab.getByRole("button", { name: "Tallenna pentukirjaan" }).click(),
    ),
  );
  await Promise.all(
    tabs.map((tab) =>
      expect(
        tab.getByText("Muisto tallennettu pentukirjaan.", { exact: true }),
      ).toBeVisible(),
    ),
  );
  await page.getByRole("link", { name: "Jatka omaa kirjaa" }).click();
  const buttons = page
    .getByRole("list", { name: "Leikekirjan sivut" })
    .getByRole("button");
  await expect(buttons).toHaveCount(2);
  const captions: string[] = [];
  for (const button of await buttons.all()) {
    await button.click();
    captions.push(
      await page.getByLabel("Omat sanat (valinnainen)").inputValue(),
    );
  }
  expect(captions.sort()).toEqual(["Yhteinen retki 1", "Yhteinen retki 2"]);
  await other.close();
});
