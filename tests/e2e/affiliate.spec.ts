import { test, expect } from "../fixtures/navigation";

const direct =
  "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-puppy-P026604";
const productId = "royal-canin-mini-puppy-fi";
const affiliate = JSON.parse(process.env.VITE_ADTRACTION_LINKS ?? "{}")[
  productId
];

test("the car travel photo and Peten product are shown with consent-aware links", async ({ page }) => {
  const product = "https://www.petenkoiratarvike.com/tuote/koiran-turvavyo-kong-ultimate-P203487?pid=203487";
  const tracked = "https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=203487&fid=2969&url=" + product;
  const requests: string[] = [];
  await page.route("https://pin.petenkoiratarvike.com/**", route => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/guides/retki#automatka");
  const card = page.locator("#automatka");
  const link = card.getByRole("link", { name: /Peten Koiratarvike.*KONG Ultimate/ });
  await expect(card.getByText("Mainos · Peten Koiratarvike")).toBeVisible();
  await expect(card.getByText("Automatkalla Frodo käyttää Ludoa tyynynä.")).toBeVisible();
  const familyPhoto = card.getByRole("img", { name: /Frodo lepuuttaa/ });
  await familyPhoto.scrollIntoViewIfNeeded();
  await expect.poll(() => familyPhoto.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1153);
  const productPhoto = link.getByRole("img", { name: /KONG Ultimate/ });
  await productPhoto.scrollIntoViewIfNeeded();
  await expect.poll(() => productPhoto.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(600);
  await expect(link).toHaveAttribute("href", product);
  await page.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  await expect(link).toHaveAttribute("href", tracked);
  await expect(link).toHaveAttribute("rel", /sponsored/);
  await page.goto("/cookies");
  await page.getByRole("button", { name: "Peru Adtraction-suostumus" }).click();
  await page.goto("/guides/retki#automatka");
  await expect(link).toHaveAttribute("href", product);
  expect(requests).toEqual([]);
});

test("the selected food has a direct shop link until Adtraction consent", async ({
  page,
}) => {
  const trackingRequests: string[] = [];
  await page.route("https://track.adtraction.com/**", (route) => {
    trackingRequests.push(route.request().url());
    return route.fulfill({ body: "Test link" });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/calculator");
  await page.getByLabel("Käytössä oleva penturuoka").selectOption(productId);
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("2,5");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByLabel("Aterioita päivässä").selectOption("2");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  const shopLink = page.getByRole("link", { name: /Peten Koiratarvike/ });
  await expect(shopLink).toHaveAttribute("href", direct);
  await expect(shopLink).not.toHaveAttribute("rel", /sponsored/);

  if (affiliate) {
    await page
      .getByRole("button", { name: "Salli analytiikka", exact: true })
      .click();
    await expect(shopLink).toHaveAttribute("href", direct);
    await page
      .getByRole("button", { name: "Salli Adtraction-seuranta" })
      .click();
    await expect(shopLink).toHaveAttribute("href", affiliate);
    await expect(shopLink).toHaveText(/Mainoslinkki.*Peten Koiratarvike/);
    await expect(shopLink).toHaveAttribute("rel", /sponsored/);
    await expect(page.getByText(/Sisältää mainoksia/)).toBeVisible();
    await page
      .getByRole("link", { name: "Evästeasetukset", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Peru Adtraction-suostumus" })
      .click();
    await expect(
      page.getByText("Käytössä ovat suorat kauppalinkit."),
    ).toBeVisible();
  } else {
    await expect(
      page.getByRole("button", { name: "Salli Adtraction-seuranta" }),
    ).toHaveCount(0);
  }
  expect(trackingRequests).toEqual([]);
});

test("Partioaitta links use the right guide sections and respect separate consent", async ({
  page,
}) => {
  const configured = JSON.parse(process.env.VITE_ADTRACTION_LINKS ?? "{}");
  const placements = [
    {
      section: "retki-reppu",
      label: "Otsalamput",
      direct: "https://www.partioaitta.fi/varusteet/valaisimet/otsalamput/",
      affiliate: configured.partioaitta_headlamps,
    },
    {
      section: "retki-reppu",
      label: "Termospullot",
      direct:
        "https://www.partioaitta.fi/varusteet/retkiruokailu/termokset/termospullot/",
      affiliate: configured.partioaitta_thermos,
    },
  ];
  const trackingRequests: string[] = [];
  await page.route("https://in.partioaitta.fi/**", (route) => {
    trackingRequests.push(route.request().url());
    return route.abort();
  });

  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/guides/retki");
  const link = ({ section, label }: (typeof placements)[number]) =>
    page
      .locator("#" + section)
      .getByRole("link", { name: new RegExp("Partioaitta.*" + label) });

  for (const placement of placements) {
    if (placement.affiliate) {
      await expect(link(placement)).toHaveAttribute("href", placement.direct);
      await expect(link(placement)).not.toHaveAttribute("rel", /sponsored/);
    } else {
      await expect(link(placement)).toHaveCount(0);
    }
  }

  if (placements.some(({ affiliate }) => affiliate)) {
    await expect(
      page.getByText("Sisältää mainoksia.", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Salli analytiikka", exact: true })
      .click();
    for (const placement of placements.filter(({ affiliate }) => affiliate)) {
      await expect(link(placement)).toHaveAttribute("href", placement.direct);
    }
    await page
      .getByRole("button", { name: "Salli Adtraction-seuranta" })
      .click();
    for (const placement of placements.filter(({ affiliate }) => affiliate)) {
      await expect(link(placement)).toHaveAttribute(
        "href",
        placement.affiliate,
      );
      await expect(link(placement)).toHaveAttribute("rel", /sponsored/);
      await expect(link(placement)).toHaveText(/Mainoslinkki.*Partioaitta/);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.goto("/cookies");
    await page
      .getByRole("button", { name: "Peru Adtraction-suostumus" })
      .click();
    await page.goto("/guides/retki");
    for (const placement of placements.filter(({ affiliate }) => affiliate)) {
      await expect(link(placement)).toHaveAttribute("href", placement.direct);
    }
  }
  expect(trackingRequests).toEqual([]);
});

test("Partioaitta banners load without tracking at both widths and use sponsored URLs only with consent", async ({
  page,
}) => {
  const path = "/guides/retki";
  const direct = "https://www.partioaitta.fi/";
  const trackingRequests: string[] = [];
  await page.route(/https:\/\/(track\.adtraction\.com|in\.partioaitta\.fi)\//, (route) => {
    trackingRequests.push(route.request().url());
    return route.abort();
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(path);
  const banner = page.getByRole("complementary", { name: "Mainos · Partioaitta" });
  await banner.scrollIntoViewIfNeeded();
  const link = banner.getByRole("link");
  const image = banner.getByRole("img");
  await expect(link).toHaveAttribute("href", direct);
  await expect(image).toHaveAttribute("src", /^\/assets\/retkeily-kompakti-/);
  await expect
    .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
    .toBe(300);
  expect(await image.evaluate((element) => element.getBoundingClientRect().right))
    .toBeLessThanOrEqual(320);
  expect(trackingRequests).toEqual([]);

  await page.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  await expect(link).toHaveAttribute("href", /[?&]a=1471943107&/);
  await expect(link).toHaveAttribute("rel", /sponsored/);

  await page.setViewportSize({ width: 1280, height: 900 });
  await banner.scrollIntoViewIfNeeded();
  await expect(link).toHaveAttribute("href", /[?&]a=1471943109&/);
  await expect(image).toHaveAttribute("src", /^\/assets\/retkeily-levea-/);
  await expect
    .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
    .toBe(980);

  await page.goto("/cookies");
  await page.getByRole("button", { name: "Peru Adtraction-suostumus" }).click();
  await page.goto(path);
  await expect(image).toBeVisible();
  await expect(link).toHaveAttribute("href", direct);
  expect(trackingRequests).toEqual([]);
});
