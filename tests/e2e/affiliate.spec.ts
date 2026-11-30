import { test, expect } from "../fixtures/navigation";

const direct =
  "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-puppy-P026604";
const productId = "royal-canin-mini-puppy-fi";
const affiliate = JSON.parse(process.env.VITE_ADTRACTION_LINKS ?? "{}")[
  productId
];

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
      section: "talvilenkki",
      label: "Otsalamput",
      direct: "https://www.partioaitta.fi/varusteet/valaisimet/otsalamput/",
      affiliate: configured.partioaitta_headlamps,
    },
    {
      section: "lahiretki",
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
  await page.goto("/guides/koiran-talviulkoilu");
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
    await page.goto("/guides/koiran-talviulkoilu");
    for (const placement of placements.filter(({ affiliate }) => affiliate)) {
      await expect(link(placement)).toHaveAttribute("href", placement.direct);
    }
  }
  expect(trackingRequests).toEqual([]);
});

test("Partioaitta loads only the matching banner after consent to impression tracking", async ({
  page,
}) => {
  const path = "/guides/koiran-talviulkoilu";
  const imageRequests: string[] = [];
  await page.route("https://track.adtraction.com/**", (route) => {
    imageRequests.push(new URL(route.request().url()).searchParams.get("a")!);
    return route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
    });
  });
  await page.addInitScript(() => {
    localStorage.setItem("pentulaskuri-adtraction-choice-v1", "allowed");
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(path);
  const banner = page.getByRole("complementary", { name: "Mainos · Partioaitta" });
  const allow = page.getByRole("button", { name: "Salli Adtraction-seuranta" });
  await expect(allow).toBeVisible();
  await expect(banner).toHaveCount(0);
  expect(imageRequests).toEqual([]);

  await allow.click();
  await banner.scrollIntoViewIfNeeded();
  const link = banner.getByRole("link");
  const image = banner.getByRole("img");
  await expect(link).toHaveAttribute("href", /[?&]a=1471943107&/);
  await expect(link).toHaveAttribute("rel", /sponsored/);
  await expect(image).toHaveAttribute("width", "300");
  await expect(image).toHaveAttribute("height", "250");
  await expect.poll(() => imageRequests).toEqual(["1471943107"]);
  expect(await image.evaluate((element) => element.getBoundingClientRect().right))
    .toBeLessThanOrEqual(320);

  await page.setViewportSize({ width: 1280, height: 900 });
  await banner.scrollIntoViewIfNeeded();
  await expect(link).toHaveAttribute("href", /[?&]a=1471943109&/);
  await expect(image).toHaveAttribute("width", "980");
  await expect(image).toHaveAttribute("height", "120");
  await expect.poll(() => imageRequests).toEqual(["1471943107", "1471943109"]);

  await page.goto("/cookies");
  await page.getByRole("button", { name: "Peru Adtraction-suostumus" }).click();
  await page.goto(path);
  await expect(page.getByRole("heading", { name: "Koirametsät Suomessa" })).toBeVisible();
  await expect(banner).toHaveCount(0);
  expect(imageRequests).toEqual(["1471943107", "1471943109"]);
});
