import { test, expect } from "../fixtures/navigation";

const direct =
  "https://www.petenkoiratarvike.com/tuote/royal-canin-mini-puppy-P026604?pid=026605";
const productId = "royal-canin-mini-puppy-fi";
const affiliate = new URL("https://pin.petenkoiratarvike.com/t/t?a=1979404904&as=2131001890&t=2&tk=1&cupa_sku=026605&fid=2969&url=" + direct);
affiliate.searchParams.set("epi", "food_result");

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
  await page.route(/https:\/\/(track\.adtraction\.com|pin\.petenkoiratarvike\.com)\//, (route) => {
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
  const shopLink = page.getByRole("link", { name: /Katso hinta ja pakkauskoot/ });
  await expect(shopLink).toHaveAttribute("href", direct);
  await expect(shopLink).toHaveAttribute("rel", /sponsored/);
  const card = page.locator(".affiliate-food-store");
  await expect(card.getByText("Mainos · Peten Koiratarvike")).toBeVisible();
  const pack = shopLink.locator("img");
  await pack.scrollIntoViewIfNeeded();
  await expect.poll(() => pack.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Salli analytiikka", exact: true }).click();
  await expect(shopLink).toHaveAttribute("href", direct);
  await card.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  await expect(shopLink).toHaveAttribute("href", affiliate.href);
  await card.getByRole("link", { name: "Evästeasetukset", exact: true }).click();
  await page.getByRole("button", { name: "Peru Adtraction-suostumus" }).click();
  await expect(page.getByText("Käytössä ovat suorat kauppalinkit.")).toBeVisible();
  expect(trackingRequests).toEqual([]);
});

test("the guide discloses both advertisers up front and keeps category links out of the checklist", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/guides/retki");
  await expect(page.getByText("Sisältää Peten Koiratarvikkeen ja Partioaitan mainoslinkkejä.")).toBeVisible();
  await expect(page.locator("#retki-reppu").getByRole("link", { name: /Otsalamput|Termospullot/ })).toHaveCount(0);
});

test("the starter checklist offers one bowl after the list with a working direct option", async ({ page }) => {
  await page.goto("/guides/pennun-hankinnat#hankintalista");
  const section = page.locator("#hankintalista");
  const bowl = section.getByRole("link", { name: /kupin koko ja hinta/i });
  const directUrl = (await bowl.getAttribute("href"))!;
  expect(new URL(directUrl).hostname).toBe("www.petenkoiratarvike.com");
  await section.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  const tracked = new URL((await bowl.getAttribute("href"))!);
  expect(tracked.searchParams.get("cupa_sku")).toBe("105504");
  expect(tracked.searchParams.get("url")).toBe(directUrl);
  expect(tracked.searchParams.get("epi")).toBe("preparation_guide");
});

test("a recipe link overrides remembered food without overwriting it or precomputing a dose", async ({ page }) => {
  await page.goto("/calculator");
  await page.evaluate(() => localStorage.setItem("pentulaskuri-food-puppy-v1", "brit-care-hypoallergenic-puppy"));
  await page.goto("/calculator?ruoka=royal-canin-medium-puppy-fi");
  const select = page.getByLabel("Käytössä oleva penturuoka");
  await expect(select).toHaveValue("royal-canin-medium-puppy-fi");
  await expect(page.getByRole("link", { name: /hinta ja pakkauskoot/ })).toHaveCount(0);
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("11");
  await page.getByLabel("Pennun ikä taulukossa").selectOption("4");
  await page.getByLabel("Aterioita päivässä").selectOption("3");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await expect(page.getByRole("link", { name: /hinta ja pakkauskoot/ })).toHaveAttribute("href", /001397/);
  await page.goto("/calculator?ruoka=tuntematon");
  await expect(select).toHaveValue("");
  await page.goto("/calculator");
  await expect(select).toHaveValue("brit-care-hypoallergenic-puppy");
});

test("Retkireppu shows the three feed products and their matching links", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/guides/retki#retki-reppu");
  const offers = page.getByRole("complementary", { name: "Retkivarusteet Partioaitasta" });
  const products = [
    ["Savotta Niukka", "PAR_6419134210508", "2195"],
    ["Petzl Tikkina", "3342540839083", "168"],
    ["Thermos FBB", "200085338139", "168"],
  ];
  const links = [];
  for (const [name, sku, feed] of products) {
    const link = offers.getByRole("link", { name: new RegExp(name) });
    const direct = (await link.getAttribute("href"))!;
    expect(new URL(direct).hostname).toBe("www.partioaitta.fi");
    const image = link.locator("img");
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    links.push({ link, direct, sku, feed });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Salli Adtraction-seuranta" }).click();
  for (const { link, direct, sku, feed } of links) {
    const target = new URL((await link.getAttribute("href"))!);
    expect(target.hostname).toBe("in.partioaitta.fi");
    expect(target.searchParams.get("cupa_sku")).toBe(sku);
    expect(target.searchParams.get("fid")).toBe(feed);
    expect(target.searchParams.get("url")).toBe(direct);
  }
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
