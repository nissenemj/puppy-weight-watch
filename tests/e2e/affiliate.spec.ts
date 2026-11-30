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
    await expect(page.getByText(/Sisältää mainoslinkkejä/)).toBeVisible();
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
