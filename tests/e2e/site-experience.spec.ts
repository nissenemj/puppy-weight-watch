import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect, expectHeaderToFit } from "../fixtures/navigation";

test.use({ contextOptions: { reducedMotion: "reduce" } });

const owner = "11111111-1111-4111-8111-111111111111";
const dogId = "22222222-2222-4222-8222-222222222222";
const firstBookId = "33333333-3333-4333-8333-333333333333";
const weights = [
  { id: "weight-1", date: "2026-06-03", weight: 4.2 },
  { id: "weight-2", date: "2026-07-03", weight: 6.5 },
].map((entry) => ({
  ...entry,
  dog_id: dogId,
  user_id: owner,
  created_at: entry.date + "T12:00:00Z",
}));

async function sourceFixtures(page: Page) {
  const firstBook = {
    id: firstBookId,
    owner_id: owner,
    dog_id: dogId,
    birth_date: "2026-04-01",
    title: "Nupun pentukirja",
    theme: {},
    privacy_settings: { visibility: "private" },
  };
  const books = [firstBook];
  const state = {
    failDogs: false,
  };
  const writes: string[] = [];
  page.on("request", (request) => {
    if (
      /\.supabase\.co\/rest\/v1\//.test(request.url()) &&
      !["GET", "OPTIONS"].includes(request.method())
    )
      writes.push(request.url());
  });
  await page.route(
    /https:\/\/[^/]+\.supabase\.co\/rest\/v1\/(dogs|weight_entries|puppy_books)/,
    async (route) => {
      if (route.request().method() !== "GET") return route.abort();
      const url = new URL(route.request().url());
      const table = url.pathname.split("/").pop();
      if (state.failDogs && table === "dogs")
        return route.fulfill({
          status: 503,
          contentType: "application/json",
          body: '{"message":"synthetic failure"}',
        });
      let data: unknown = [];
      if (table === "dogs")
        data = [
          {
            id: dogId,
            user_id: owner,
            name: "Nuppu (testitiedot)",
            breed: "Kultainennoutaja",
            created_at: "2026-04-01T12:00:00Z",
          },
        ];
      if (table === "weight_entries")
        data = url.searchParams.get("limit") === "1" ? [weights[1]] : weights;
      if (table === "puppy_books") {
        data = route.request().headers().accept?.includes("vnd.pgrst.object")
          ? (books.find(
              ({ id }) => url.searchParams.get("id") === `eq.${id}`,
            ) ?? firstBook)
          : books;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(data),
      });
    },
  );
  return { books, state, writes };
}

async function checkLayout(page: Page) {
  await expect(page.getByRole("banner")).toHaveCount(1);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.locator("main h1")).toBeVisible();
  await expectHeaderToFit(page);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const result = await new AxeBuilder({ page })
    .include("body")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        summary: n.failureSummary,
      })),
    })),
  ).toEqual([]);
}

async function screenshot(page: Page, name: string, width: number) {
  if (process.env.SITE_DESIGN_SCREENSHOTS) {
    if (name === "ruokalaskuri-tulos" && width < 768) {
      await page
        .getByRole("region", { name: "Pennun ruoka-annoksen tulos" })
        .scrollIntoViewIfNeeded();
    } else if (name === "kasvun-seuranta") {
      await page
        .getByRole("tabpanel", { name: "Kasvu" })
        .scrollIntoViewIfNeeded();
    } else {
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    await page.screenshot({
      path: `${process.env.SITE_DESIGN_SCREENSHOTS}/${name}-${width}.png`,
    });
    const native =
      name === "etusivu"
        ? { width: 1435, height: 1096 }
        : ["ruokalaskuri", "ruokalaskuri-tulos", "painonseuranta"].includes(
              name,
            )
          ? { width: 1469, height: 1071 }
          : null;
    if (width === 1440 && native) {
      const previous = page.viewportSize()!;
      await page.setViewportSize(native);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `${process.env.SITE_DESIGN_SCREENSHOTS}/${name}-native.png`,
      });
      await page.setViewportSize(previous);
    }
  }
}

async function calculateFood(
  page: Page,
  food = "hau-hau-puppy",
  weight = "20",
) {
  await page.getByLabel("Käytössä oleva penturuoka").selectOption(food);
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption(weight);
  await page.getByLabel("Pennun ikä taulukossa").selectOption("3–4");
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
}

test("the homepage reloads once when its startup script is missing", async ({ page, baseURL }) => {
  const response = await page.request.get("/");
  const modulePath = /<script\b[^>]*type="module"[^>]*src="([^"]+)"/.exec(await response.text())?.[1];
  test.skip(!modulePath?.startsWith("/assets/"), "Requires the production HTML build.");
  const moduleUrl = new URL(modulePath!, baseURL);
  let loads = 0;
  await page.route(moduleUrl.href, (route) => {
    loads += 1;
    return loads === 1 ? route.fulfill({ status: 404 }) : route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { name: "Pennun arki, päivä kerrallaan." })).toBeVisible();
  expect(loads).toBe(2);
});

test("the nearby hiking guide links to the map and regional dog forest directory", async ({
  page,
}) => {
  await page.goto("/guides/koiran-talviulkoilu#koirametsat");
  await expect(page).toHaveURL(/\/guides\/retki#koirametsat$/);
  const card = page.getByRole("region", { name: "Etsi koirametsä Suomesta" });
  await expect(card).toBeInViewport();
  await expect(
    card.getByRole("link", { name: "Avaa koirametsäkartta" }),
  ).toHaveAttribute("href", "https://www.suomenkoirametsat.com/map");
  await expect(
    card.getByRole("link", { name: "Selaa maakunnittain" }),
  ).toHaveAttribute("href", "https://www.suomenkoirametsat.com/regions");
});

test("the Retki story exposes its stages and respects reduced motion", async ({
  page,
}) => {
  const path = "/guides/retki";
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(path);
  await expect(
    page.getByRole("heading", { name: "Lähdetään pienelle retkelle." }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", {
      name: "Kaksi koiraa seisoo lumisella retkipolulla.",
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: /01 Ennen kuin lähdetään/ }).click();
  await expect(page).toHaveURL(/#retki-alku$/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await page
    .getByRole("navigation", { name: "Retken vaiheet" })
    .getByRole("link", { name: /04 Takaisin kotiin/ })
    .click();
  await expect(page).toHaveURL(/#retki-paluu$/);
  await expect(
    page.getByRole("link", { name: "Avaa koirametsäkartta" }),
  ).toBeVisible();
  const map = page.getByRole("complementary", { name: "Retken eteneminen" });
  await map.getByRole("link", { name: "02: Reppu mukaan" }).click();
  await expect(page).toHaveURL(/#retki-reppu$/);
  await expect(map.locator(".retki-map-trail-travelled[stroke-opacity='1']"))
    .toHaveCount(1);
  await expect.poll(() => map.locator("img").evaluate((img) => img.naturalWidth))
    .toBe(768);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const [id, label] of [
      ["reppu", "02: Reppu mukaan"],
      ["polku", "03: Polulla"],
      ["paluu", "04: Takaisin kotiin"],
    ]) {
      await page.locator(`#retki-${id}`).evaluate((section) => section.scrollIntoView());
      await expect(page.getByRole("link", { name: label, exact: true }))
        .toHaveAttribute("aria-current", "step");
    }
  }
});

test("home shortcuts open preparation, the book trial and the weighing form", async ({ page }) => {
  await sourceFixtures(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Viimeisin punnitus" })).toHaveCount(0);
  await page.getByRole("link", { name: "Valmistaudu pennun tuloon" }).click();
  await expect(page).toHaveURL(/\/guides\/pennun-hankinnat$/);

  await page.goto("/");
  await page.getByRole("link", { name: "Tee ensimmäinen kirjasivu" }).click();
  await expect(page).toHaveURL(/\/puppy-book-landing#kokeile-kantta$/);
  await expect(page.locator("#kokeile-kantta")).toBeFocused();
  await expect(page.locator("#kokeile-kantta")).toBeInViewport();

  await page.goto("/");
  await page.getByRole("link", { name: "Kirjaa paino" }).click();
  await expect(page.locator("#uusi-punnitus")).toBeInViewport();
});

test("mobile navigation marks the active link and opens guides", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await sourceFixtures(page);
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Alapalkin navigaatio" });
  await expect(nav.getByRole("link")).toHaveText(["Koti", "Paino", "Ruoka", "Kirja", "Oppaat"]);
  await expect(nav.getByRole("link", { name: "Siirry etusivulle" }).locator("[data-active-indicator]")).toHaveCount(1);

  const guides = nav.getByRole("link", { name: "Siirry oppaisiin" });
  await guides.click();
  await page.getByRole("link", { name: "Avaa opas: Retki koiran kanssa" }).click();
  await expect(page).toHaveURL(/\/guides\/retki$/);
  await expect(guides).toHaveAttribute("aria-current", "page");
  await expect(guides.locator("[data-active-indicator]")).toHaveCount(1);
});

test("mobile Retki map opens at the current stage and navigates to another", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await sourceFixtures(page);
  await page.goto("/guides/retki#retki-polku");
  const opener = page.getByRole("button", { name: "Etapit 3/4" });
  await expect(opener).toBeInViewport();
  await opener.focus();
  const scrollY = await page.evaluate(() => window.scrollY);
  await page.keyboard.press("Enter");
  const map = page.getByRole("dialog", { name: "Retken etapit" });
  await expect(map.getByRole("link", { name: "03: Polulla" })).toHaveAttribute("aria-current", "step");
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollY);

  await opener.click();
  await map.getByRole("link", { name: "02: Reppu mukaan" }).click();
  await expect(map).toBeHidden();
  await expect(page).toHaveURL(/#retki-reppu$/);
  await expect(page.locator("#retki-reppu")).toBeFocused();
  await expect(page.getByRole("button", { name: "Etapit 2/4" })).toBeInViewport();
});

for (const width of [320, 768, 1024, 1440]) {
  for (const [route, screenshotName] of [
    ["/", "etusivu"],
    ["/guides", "tietopankki"],
    ["/guides/retki", "retki"],
  ]) {
    test(`${route} uses the shared design and accessible navigation at ${width}`, async ({
      page,
    }) => {
      await sourceFixtures(page);
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(route);
      await checkLayout(page);
      await expect(page.locator("main video")).toHaveCount(0);
      await screenshot(page, screenshotName, width);
    });
  }
  test(`food calculation keeps its actual result, units and keyboard access at ${width}`, async ({
    page,
  }) => {
    const calls = await sourceFixtures(page);
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/calculator");
    await calculateFood(page);
    const result = page.getByRole("region", {
      name: "Pennun ruoka-annoksen tulos",
      exact: true,
    });
    await expect(result).toBeFocused();
    await expect(result.locator(".food-result-total strong")).toHaveText(
      "200 g",
    );
    await screenshot(page, "ruokalaskuri-tulos", width);
    const source = result.getByRole("link", {
      name: "Valmistajan annosteluohje",
    });
    await result.press("Tab");
    await expect(source).toBeFocused();
    await expect(source).toHaveAttribute(
      "href",
      /^https:\/\/hauhau\.fi\/products\//,
    );
    await result.getByText("Jaa aterioille", { exact: true }).click();
    await result.getByLabel("Aterioita päivässä").selectOption("4");
    await expect(result).toContainText("50 g / ateria, 4 ateriaa päivässä");
    await checkLayout(page);
    // Every form label resolves to its own control, including when reused by weight tracking.
    expect(
      await page.locator("main [id]").evaluateAll((elements) => {
        const ids = elements.map((e) => e.id);
        return ids.length === new Set(ids).size;
      }),
    ).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await screenshot(page, "ruokalaskuri", width);
    expect(calls.writes).toEqual([]);
  });
}

test("UX: login validation identifies each field and explains password-free login", async ({
  page,
}) => {
  const calls = await sourceFixtures(page);
  await page.goto("/login");
  await page.getByRole("button", { name: "Kirjaudu", exact: true }).click();
  await expect(page.locator("#email")).toBeFocused();
  await expect(page.locator("#email")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#email")).toHaveAccessibleDescription(
    "Syötä kelvollinen sähköpostiosoite",
  );
  await expect(page.locator("#password")).toHaveAccessibleDescription(
    "Vähintään 8 merkkiä",
  );
  await page
    .getByText("Kirjaudu ilman salasanaa tai palauta salasana", { exact: true })
    .click();
  await page
    .getByRole("button", { name: "Lähetä kirjautumislinkki", exact: true })
    .click();
  await expect(page.locator("#magic-email")).toBeFocused();
  await expect(page.locator("#magic-email")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.locator("#magic-email")).toHaveAccessibleDescription(
    "Syötä kelvollinen sähköpostiosoite",
  );
  await checkLayout(page);
  expect(calls.writes).toEqual([]);
});

test("puppy food tables work without an API and an incomplete row cannot produce a portion", async ({
  page,
}) => {
  const foodRequests: string[] = [];
  await page.route(
    /\.supabase\.co\/rest\/v1\/(dog_foods|feeding_guidelines)/,
    (route) => {
      foodRequests.push(route.request().url());
      return route.abort();
    },
  );
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.goto("/calculator");
  await calculateFood(page, "brit-care-hypoallergenic-puppy", "25");
  const result = page.getByRole("region", {
    name: "Pennun ruoka-annoksen tulos",
  });
  await expect(result).toContainText("Valmistajan taulukossa ei ole annosta");
  await expect(result.locator(".food-result-total")).toHaveCount(0);
  await expect(result).toContainText("Tarkista annos pakkauksesta");
  await page.getByLabel("Arvioitu aikuispaino taulukossa").selectOption("20");
  await expect(result).toHaveCount(0);
  await page.getByRole("button", { name: "Laske päiväannos" }).click();
  await expect(result).toContainText("180 g");
  await result.getByText("Jaa aterioille", { exact: true }).click();
  await result.getByLabel("Aterioita päivässä").selectOption("4");
  await expect(result).toContainText("45 g / ateria");
  expect(foodRequests).toEqual([]);
});

test.describe("the redesigned signed-in workspace", () => {
  test.use({ userState: "signed-in" });
  test("a puppy with a known birth date shows its measurements without sample comparison data", async ({
    page,
  }) => {
    await sourceFixtures(page);
    await page.clock.setFixedTime(new Date("2026-11-30T12:00:00Z"));
    const comparisonRequests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/rest/v1/growth_centiles"))
        comparisonRequests.push(request.url());
    });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto("/weight-tracker");
    await expect(
      page.getByRole("img", { name: "Kasvukäyrä omista painomittauksista" }),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Kasvu", exact: true }).click();
    await expect(page.getByText(/^Ikä: /)).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Kasvukäyrä omista painomittauksista" }),
    ).toBeVisible();
    await expect(page.getByText("6,5 kg", { exact: true })).toBeVisible();
    await expect(page.getByText("Odotuspaino tänään")).toHaveCount(0);
    await expect(page.getByLabel("Syntymäpäivä", { exact: true })).toHaveValue(
      "2026-04-01",
    );
    await expect(
      page.getByRole("link", { name: "Walthamin kasvukäyrät" }),
    ).toBeVisible();
    await page.getByLabel("Sukupuoli").selectOption("female");
    await page.getByLabel("Arvioitu aikuiskoko").selectOption("2");
    await expect(page.getByText("Ryhmän mediaanipaino tänään")).toBeVisible();
    await expect(page.getByText(/vähintään 14 päivän välein/)).toBeVisible();
    await expect(page.getByText("Odotuspaino tänään")).toHaveCount(0);
    expect(comparisonRequests).toEqual([]);
    await checkLayout(page);
    await screenshot(page, "kasvun-seuranta", 320);
  });
  for (const width of [320, 768, 1024, 1440]) {
    for (const route of ["/", "/weight-tracker"]) {
      test(`${route} displays only real fixture measurements at ${width}`, async ({
        page,
      }) => {
        const calls = await sourceFixtures(page);
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(route);
        if (route === "/")
          await expect(
            page.getByRole("heading", {
              name: "Viimeisin painomittaus",
              exact: true,
            }),
          ).toBeVisible();
        else
          await expect(
            page.getByRole("button", { name: "Lisää paino", exact: true }),
          ).toBeVisible();
        if (route === "/weight-tracker") {
          const share = page.getByRole("button", { name: "Jaa kasvukäyrä" });
          const icon = share.locator("svg");
          await expect(icon).toHaveCSS("width", "16px");
          await expect(icon).toHaveCSS("height", "16px");
          await share.press("Enter");
          await expect(
            page.getByRole("menuitem", { name: "WhatsApp" }),
          ).toBeVisible();
          await page.keyboard.press("Escape");
          await expect(share).toBeFocused();

          const measurements = page
            .locator("summary")
            .filter({ hasText: "Näytä tarkat mittaukset" });
          await measurements.focus();
          await measurements.press("Enter");
          await expect(page.getByRole("table")).toContainText("6,5");
          await measurements.press("Enter");
        }
        await checkLayout(page);
        await expect(
          page.locator(
            route === "/" ? ".site-dashboard-weight" : ".weight-summary",
          ),
        ).toContainText("6,5 kg");
        await screenshot(
          page,
          route === "/" ? "oma-etusivu" : "painonseuranta",
          width,
        );
        if (route === "/weight-tracker") {
          await page
            .getByRole("tab", { name: "Ruokinta", exact: true })
            .click();
          await calculateFood(page);
          expect(
            await page.locator("main input[id]").evaluateAll((elements) => {
              const ids = elements.map((e) => e.id);
              return ids.length === new Set(ids).size;
            }),
          ).toBe(true);
        }
        expect(calls.writes).toEqual([]);
      });
    }
  }
  test("a failed dashboard read offers a retry instead of pretending that the account is empty", async ({
    page,
  }) => {
    const calls = await sourceFixtures(page);
    calls.state.failDogs = true;
    await page.goto("/");
    await expect(page.getByRole("alert")).toContainText(
      "Pennun tietoja ei voitu hakea",
    );
    calls.state.failDogs = false;
    await page
      .getByRole("button", { name: "Yritä uudelleen", exact: true })
      .click();
    await expect(page.locator(".site-dashboard-weight")).toContainText(
      "6,5 kg",
    );
    expect(calls.writes).toEqual([]);
  });

  test("today's memory saves from the dashboard into the explicitly selected book", async ({
    page,
  }) => {
    const { books } = await sourceFixtures(page);
    const secondBook = {
      ...books[0],
      id: "44444444-4444-4444-8444-444444444444",
      title: "Toisen koiran pentukirja",
    };
    books.push(secondBook);
    const caption = "Ensimmäinen yhteinen retki sateessa.";
    const inserts: Array<{
      book_id: string;
      caption: string;
      content_type: string;
    }> = [];
    await page.route(
      /https:\/\/[^/]+\.supabase\.co\/rest\/v1\/memories(?:\?|$)/,
      async (route) => {
        const request = route.request();
        if (request.method() === "POST") {
          inserts.push(request.postDataJSON());
        } else if (request.method() !== "GET") {
          return route.abort();
        }
        const bookFilter = new URL(request.url()).searchParams.get("book_id");
        await route.fulfill({
          status: request.method() === "POST" ? 201 : 200,
          json: inserts
            .filter(
              ({ book_id }) => !bookFilter || bookFilter === `eq.${book_id}`,
            )
            .map((record) => ({
              ...record,
              id: "synthetic-memory",
              created_at: "2026-11-30T12:00:00Z",
            })),
        });
      },
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const shortcut = page.getByRole("region", { name: "Päivän muisto" });
    const launcher = shortcut.getByRole("button", {
      name: "Lisää päivän muisto",
    });
    await launcher.click();
    const picker = shortcut.getByLabel("Pentukirja");
    await expect(picker).toBeFocused();
    await expect(picker).toHaveValue("");
    await picker.selectOption(secondBook.id);
    await launcher.click();
    const composer = page.getByRole("dialog", { name: "Lisää muisto" });
    await expect(composer).toContainText(secondBook.title);
    await composer.getByRole("textbox", { name: "Muisto" }).fill(caption);
    await composer
      .getByRole("button", { name: "Tallenna", exact: true })
      .click();
    await expect(composer).toBeHidden();
    await expect(launcher).toBeFocused();
    await expect(shortcut.getByRole("status")).toContainText(secondBook.title);
    expect(inserts).toEqual([
      expect.objectContaining({
        book_id: secondBook.id,
        caption,
        content_type: "text",
      }),
    ]);

    await shortcut.getByRole("link", { name: "Avaa pentukirja" }).click();
    await expect(page).toHaveURL(/\/puppy-book\?kirja=/);
    await expect(page.getByText(caption, { exact: true })).toBeVisible();
  });

  test("the dashboard offers book setup when the account has no book", async ({
    page,
  }) => {
    const { books, writes } = await sourceFixtures(page);
    books.length = 0;
    await page.goto("/");
    const shortcut = page.getByRole("region", { name: "Päivän muisto" });
    await shortcut.getByRole("button", { name: "Lisää päivän muisto" }).click();
    await expect(
      shortcut.getByRole("link", { name: "Luo pentukirja" }),
    ).toHaveAttribute("href", "/puppy-book");
    expect(writes).toEqual([]);
  });

  test("the book timeline displays the corrected weight and day", async ({
    page,
  }) => {
    await sourceFixtures(page);
    await page.route(
      /https:\/\/[^/]+\.supabase\.co\/rest\/v1\/timeline_entries/,
      (route) =>
        route.fulfill({
          json: [
            {
              id: "weight-timeline",
              book_id: firstBookId,
              entry_type: "weight_measurement",
              title: "Vanha mitattu paino 6 kg",
              entry_date: "2026-06-30",
              metadata: {
                weight_entry_id: weights[1].id,
                weight_kg: 6,
                auto_generated: true,
              },
              is_highlight: false,
            },
          ],
        }),
    );
    await page.goto("/puppy-book?osio=aikajana");
    await expect(
      page.getByRole("heading", { name: /Pennun aikajana/ }),
    ).toBeVisible();
    await expect(page.getByText("6,5 kg", { exact: true })).toBeVisible();
    await expect(page.getByText("3.7.2026", { exact: true })).toBeVisible();
    await expect(page.getByText("Vanha mitattu paino 6 kg")).toHaveCount(0);
  });
});

test.describe("local guest measurement", () => {
  test.use({ userState: "guest-with-data" });

  test("guest home shows the latest measurement day and resumes weighing", async ({ page }) => {
    const calls = await sourceFixtures(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.clock.setFixedTime(new Date("2026-01-03T12:00:00Z"));
    await page.goto("/");

    const card = page.getByRole("region", { name: "Viimeisin punnitus" });
    const addWeight = card.getByRole("link", { name: "Kirjaa uusi paino" });
    const home = page.getByRole("link", { name: "Siirry etusivulle" });
    const entry = page.locator("#uusi-punnitus");

    await expect(card).toContainText("4,2 kg");
    await expect(card.locator("time")).toHaveText("1.1.2026");
    await expect(addWeight).toBeInViewport();
    await checkLayout(page);
    await addWeight.click();
    await expect(page).toHaveURL(/\/weight-tracker#uusi-punnitus$/);
    await expect(entry).toBeFocused();

    await entry.getByLabel("Paino (kg)").fill("3,8");
    await entry.getByLabel("Punnituspäivä").fill("2025-12-31");
    await entry.getByRole("button", { name: "Lisää paino", exact: true }).click();
    await expect(entry.getByRole("status")).toContainText("3,8 kg tallennettu");
    await home.click();
    await expect(card).toContainText("4,2 kg");

    await addWeight.click();
    await entry.getByLabel("Paino (kg)").fill("4,5");
    await entry.getByRole("button", { name: "Lisää paino", exact: true }).click();
    await expect(entry.getByRole("status")).toContainText("4,5 kg tallennettu");
    await home.click();
    await expect(card).toContainText("4,5 kg");
    await expect(card.locator("time")).toHaveAttribute("datetime", "2026-01-03");
    expect(calls.writes).toEqual([]);
  });

  for (const width of [320, 768, 1024, 1440]) {
    test(`the redesigned entry saves only to this browser at ${width}`, async ({
      page,
    }) => {
      const calls = await sourceFixtures(page);
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/weight-tracker");
      await page.getByLabel("Paino (kg)", { exact: true }).fill("7.2");
      await page
        .getByRole("button", { name: "Lisää paino", exact: true })
        .click();
      await expect(page.locator(".weight-summary")).toContainText("7,2 kg");
      expect(
        await page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("pentulaskuri-guest-data") || "[]")
              .length,
        ),
      ).toBe(2);
      await checkLayout(page);
      expect(calls.writes).toEqual([]);
    });
  }
});

test("puppy food requires the product and the manufacturer's weight row", async ({
  page,
}) => {
  await page.goto("/calculator");
  const calculate = page.getByRole("button", { name: "Laske päiväannos" });
  await expect(calculate).toBeDisabled();
  await page
    .getByLabel("Käytössä oleva penturuoka")
    .selectOption("hau-hau-puppy");
  const adultWeight = page.getByLabel("Arvioitu aikuispaino taulukossa");
  await expect(adultWeight).toHaveAttribute("required", "");
  await calculate.click();
  await expect(adultWeight).toBeFocused();
  await expect(
    page.getByRole("region", { name: "Pennun ruoka-annoksen tulos" }),
  ).toHaveCount(0);
});

for (const width of [320, 768, 1024, 1440]) {
  test(`UX: changing the age hides a stale portion and meal count updates the same result at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/calculator");
    await calculateFood(page);
    const result = page.getByRole("region", {
      name: "Pennun ruoka-annoksen tulos",
    });
    const calculate = page.getByRole("button", { name: "Laske päiväannos" });
    await expect(result.locator(".food-result-total strong")).toHaveText(
      "200 g",
    );
    await page.getByLabel("Pennun ikä taulukossa").selectOption("5–6");
    await expect(result).toHaveCount(0);
    await expect(
      page.getByRole("status").filter({ hasText: "Valinta muuttui" }),
    ).toBeVisible();
    await calculate.click();
    await expect(result.locator(".food-result-total strong")).toHaveText(
      "230 g",
    );
    await result.getByText("Jaa aterioille", { exact: true }).click();
    await result.getByLabel("Aterioita päivässä").selectOption("2");
    await expect(result.locator(".food-result-total strong")).toHaveText(
      "230 g",
    );
    await expect(result).toContainText("115 g / ateria");
    await checkLayout(page);
  });
}

test.describe("UX: the first measurement has a useful outcome", () => {
  test.use({ userState: "guest-with-data" });
  for (const width of [320, 768, 1024, 1440]) {
    test(`a decimal comma and Enter save the measurement and reveal its chart at ${width}`, async ({
      page,
    }) => {
      const calls = await sourceFixtures(page);
      await page.setViewportSize({ width, height: 1000 });
      await page.goto("/weight-tracker");
      await page.getByLabel("Paino (kg)", { exact: true }).fill("5,7");
      await page.getByLabel("Paino (kg)", { exact: true }).press("Enter");
      await expect(page.locator(".weight-summary")).toContainText("5,7 kg");
      await expect(
        page
          .getByRole("form", { name: "Uusi painomittaus" })
          .getByRole("status"),
      ).toContainText("tallennettu tähän selaimeen");
      await expect(
        page.getByRole("img", { name: "Kasvukäyrä omista painomittauksista" }),
      ).toBeVisible();
      await page.locator(".weight-history-chart summary").click();
      await expect(
        page.getByRole("table", { name: "Painomittaukset", exact: true }),
      ).toContainText("5,7");
      await checkLayout(page);
      if (process.env.UX_SCREENSHOTS) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: `${process.env.UX_SCREENSHOTS}/paino-${width}.png`,
        });
      }
      expect(calls.writes).toEqual([]);
    });
  }
  test("invalid weight stays in the field with a focused inline error", async ({
    page,
  }) => {
    const calls = await sourceFixtures(page);
    await page.goto("/weight-tracker");
    for (const value of ["", "koira", "0", "-2", "201"]) {
      await page.getByLabel("Paino (kg)", { exact: true }).fill(value);
      await page
        .getByRole("button", { name: "Lisää paino", exact: true })
        .click();
      await expect(page.locator("#weight-error")).toContainText(
        "Anna paino kilogrammoina",
      );
      await expect(page.getByLabel("Paino (kg)", { exact: true })).toHaveValue(
        value,
      );
      await expect(
        page.getByLabel("Paino (kg)", { exact: true }),
      ).toBeFocused();
    }
    await expect(page.locator(".weight-summary")).toContainText("4,2 kg");
    expect(calls.writes).toEqual([]);
  });
});

test.describe("UX: a failed cloud save keeps the measurement", () => {
  test.use({ userState: "signed-in" });
  test("retry preserves the value and a pending save cannot be submitted twice", async ({
    page,
  }) => {
    await sourceFixtures(page);
    let rows = [...weights];
    let fail = true;
    let attempts = 0;
    const submittedIds: string[] = [];
    let releaseSave: () => void = () => {};
    await page.route(
      /https:\/\/[^/]+\.supabase\.co\/rest\/v1\/weight_entries/,
      async (route) => {
        const request = route.request();
        if (request.method() === "GET")
          return route.fulfill({ status: 200, json: rows });
        attempts++;
        submittedIds.push(request.postDataJSON()[0].id);
        if (fail)
          return route.fulfill({
            status: 503,
            json: { message: "synthetic save failure" },
          });
        await new Promise<void>((resolve) => {
          releaseSave = resolve;
        });
        const payload = request.postDataJSON()[0];
        rows = [
          ...rows,
          {
            ...payload,
            id: "saved-weight",
            created_at: new Date().toISOString(),
          },
        ];
        await route.fulfill({ status: 201, json: [] });
      },
    );
    await page.goto("/weight-tracker");
    await page.getByLabel("Paino (kg)", { exact: true }).fill("7,2");
    await page
      .getByRole("button", { name: "Lisää paino", exact: true })
      .click();
    await expect(page.locator("#weight-error")).toContainText(
      "Kirjoittamasi arvo säilyi",
    );
    await expect(page.getByLabel("Paino (kg)", { exact: true })).toHaveValue(
      "7,2",
    );
    fail = false;
    await page.getByLabel("Paino (kg)", { exact: true }).press("Enter");
    await expect(
      page.getByRole("button", { name: "Tallennetaan…", exact: true }),
    ).toBeDisabled();
    await expect.poll(() => attempts).toBe(2);
    await page.keyboard.press("Enter");
    releaseSave();
    await expect(page.locator(".weight-summary")).toContainText("7,2 kg");
    await expect(page.getByLabel("Paino (kg)", { exact: true })).toHaveValue(
      "",
    );
    expect(attempts).toBe(2);
    expect(submittedIds[0]).toBeTruthy();
    expect(submittedIds[1]).toBe(submittedIds[0]);
  });
  test("a same-day measurement updates the existing record", async ({
    page,
  }) => {
    await sourceFixtures(page);
    const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
    const rows = [{ ...weights[1], id: "today-weight", date: today }];
    const methods: string[] = [];
    await page.route(
      /https:\/\/[^/]+\.supabase\.co\/rest\/v1\/weight_entries/,
      async (route) => {
        const request = route.request();
        if (request.method() === "GET")
          return route.fulfill({ status: 200, json: rows });
        methods.push(request.method());
        expect(new URL(request.url()).searchParams.get("id")).toBe(
          "eq.today-weight",
        );
        rows[0].weight = request.postDataJSON().weight;
        await route.fulfill({ status: 200, json: { id: rows[0].id } });
      },
    );
    await page.goto("/weight-tracker");
    await expect(
      page.getByText(/Tallennus päivittää valitun päivän/),
    ).toBeVisible();
    await page.getByLabel("Paino (kg)", { exact: true }).fill("7.1");
    await page.getByLabel("Paino (kg)", { exact: true }).press("Enter");
    await expect(page.locator(".weight-summary")).toContainText("7,1 kg");
    await expect(
      page.getByRole("form", { name: "Uusi painomittaus" }).getByRole("status"),
    ).toContainText("päivitetty");
    expect(methods).toEqual(["PATCH"]);
  });

  test("adds a historical weighing and moves it to a different day on the selected dog's account", async ({
    page,
  }) => {
    await sourceFixtures(page);
    const rows = [...weights];
    const operations: string[] = [];
    await page.route(
      /https:\/\/[^/]+\.supabase\.co\/rest\/v1\/weight_entries/,
      async (route) => {
        const request = route.request();
        if (request.method() === "GET") return route.fulfill({ json: rows });
        operations.push(request.method());
        if (request.method() === "POST") {
          const [measurement] = request.postDataJSON();
          expect(measurement).toMatchObject({
            weight: 3.7,
            date: "2026-06-01",
            dog_id: dogId,
            user_id: owner,
          });
          rows.push({ ...measurement, created_at: new Date().toISOString() });
          return route.fulfill({ status: 201, json: [] });
        }
        const edited = rows[2];
        const filters = new URL(request.url()).searchParams;
        expect(filters.get("id")).toBe(`eq.${edited.id}`);
        expect(filters.get("dog_id")).toBe(`eq.${dogId}`);
        expect(filters.get("user_id")).toBe(`eq.${owner}`);
        expect(request.postDataJSON()).toMatchObject({
          date: "2026-07-10",
          weight: 6.9,
        });
        Object.assign(edited, request.postDataJSON());
        await route.fulfill({ json: { id: edited.id } });
      },
    );
    await page.goto("/weight-tracker");
    await page.getByLabel("Punnituspäivä", { exact: true }).fill("2026-06-01");
    await page.getByLabel("Paino (kg)", { exact: true }).fill("3,7");
    await page
      .getByRole("button", { name: "Lisää paino", exact: true })
      .click();
    await expect(
      page.getByRole("form", { name: "Uusi painomittaus" }).getByRole("status"),
    ).toContainText("1.6.2026");
    await expect(page.locator(".weight-summary")).toContainText("6,5 kg");
    await page.getByText("Näytä tarkat mittaukset", { exact: true }).click();
    await page
      .getByRole("button", { name: /Muokkaa mittausta 1\.6\.2026/ })
      .click();
    await expect(page.getByLabel("Punnituspäivä", { exact: true })).toHaveValue(
      "2026-06-01",
    );
    await page.getByLabel("Punnituspäivä", { exact: true }).fill("2026-07-10");
    await page.getByLabel("Paino (kg)", { exact: true }).fill("6,9");
    await page
      .getByRole("button", { name: "Tallenna muutos", exact: true })
      .click();
    await expect(page.locator(".weight-summary")).toContainText("6,9 kg");
    await expect(page.locator(".weight-summary")).toContainText("+0,4 kg");
    expect(operations).toEqual(["POST", "PATCH"]);
  });
});

test.describe("guest weight history across local calendar days", () => {
  test.use({ timezoneId: "Pacific/Honolulu" });
  test("stores three old weighings locally and edits the selected record", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date("2026-11-30T02:15:00Z"));
    const { writes } = await sourceFixtures(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/weight-tracker");
    const date = page.getByLabel("Punnituspäivä", { exact: true });
    const weight = page.getByLabel("Paino (kg)", { exact: true });
    await expect(date).toHaveValue("2026-11-29");
    for (const [day, value] of [
      ["2026-11-20", "5,6"],
      ["2026-11-05", "4,2"],
      ["2026-11-12", "5,1"],
    ]) {
      await date.fill(day);
      await weight.fill(value);
      await page
        .getByRole("button", { name: "Lisää paino", exact: true })
        .click();
      await expect(weight).toHaveValue("");
    }
    await expect(page.locator(".weight-summary")).toContainText("5,6 kg");
    await expect(page.locator(".weight-summary")).toContainText("+0,5 kg");
    const storedDays = await page.evaluate(() =>
      (
        JSON.parse(localStorage.getItem("pentulaskuri-guest-data") ?? "[]") as {
          date: string;
        }[]
      )
        .map((entry) => entry.date)
        .sort(),
    );
    expect(storedDays).toEqual(["2026-11-05", "2026-11-12", "2026-11-20"]);
    await page.getByText("Näytä tarkat mittaukset", { exact: true }).click();
    const rows = page
      .getByRole("table", { name: "Painomittaukset" })
      .locator("tbody tr");
    for (const [index, label] of [
      "5.11.2026",
      "12.11.2026",
      "20.11.2026",
    ].entries()) {
      await expect(rows.nth(index)).toContainText(label);
    }
    await rows
      .first()
      .getByRole("button", { name: /Muokkaa mittausta/ })
      .click();
    await expect(weight).toBeFocused();
    await date.fill("2026-11-20");
    await page
      .getByRole("button", { name: "Tallenna muutos", exact: true })
      .click();
    await expect(page.locator("#weight-date-error")).toContainText(
      "Tälle päivälle on jo mittaus",
    );
    await date.fill("2026-11-25");
    await weight.fill("6,2");
    await page
      .getByRole("button", { name: "Tallenna muutos", exact: true })
      .click();
    await expect(rows).toHaveCount(3);
    await expect(rows.last()).toContainText("25.11.2026");
    await expect(page.locator(".weight-summary")).toContainText("6,2 kg");
    await expect(page.locator(".weight-summary")).toContainText("+0,6 kg");
    expect(writes).toEqual([]);
  });
});

for (const width of [320, 1440]) {
  test(`UX: login explains the benefit and offers the guest path at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/login");
    await expect(
      page.getByRole("heading", { name: "Kirjaudu sisään", exact: true }),
    ).toBeVisible();
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(
      page.getByRole("link", {
        name: "Kokeile painonseurantaa ilman tiliä.",
        exact: true,
      }),
    ).toHaveAttribute("href", "/weight-tracker");
    await page
      .getByRole("link", {
        name: "Kokeile painonseurantaa ilman tiliä.",
        exact: true,
      })
      .click();
    await expect(
      page.getByRole("form", { name: "Uusi painomittaus" }),
    ).toBeVisible();
  });
}

async function recordGuestWeighing(page: Page, day: string, value: string) {
  await page.getByLabel("Punnituspäivä", { exact: true }).fill(day);
  const weight = page.getByLabel("Paino (kg)", { exact: true });
  await weight.fill(value);
  await page.getByRole("button", { name: "Lisää paino", exact: true }).click();
  await expect(weight).toHaveValue("");
}

test("guest growth comparison follows the same centile after the first two dated weighings", async ({
  page,
}) => {
  await sourceFixtures(page);
  await page.clock.setFixedTime(new Date("2026-12-05T12:00:00Z"));
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/weight-tracker");

  const growthLink = page.getByRole("link", {
    name: "Avaa kasvukäyrä",
    exact: true,
  });
  await expect(growthLink).toBeInViewport();
  await recordGuestWeighing(page, "2026-11-07", "2,51");
  await recordGuestWeighing(page, "2026-10-24", "2,15");
  await growthLink.click();
  await expect(page).toHaveURL(/#kasvukayra$/);
  await expect(page.locator("#kasvukayra")).toBeFocused();
  const growth = page.getByRole("tabpanel", { name: "Kasvu" });
  await expect(
    growth.getByRole("img", { name: "Kasvukäyrä omista painomittauksista" }),
  ).toBeVisible();
  await growth.getByLabel("Syntymäpäivä").fill("2026-08-01");
  await growth.getByLabel("Sukupuoli").selectOption("female");
  await growth.getByLabel("Arvioitu aikuiskoko").selectOption("1");
  await expect(
    growth.getByRole("status").filter({ hasText: "Odotuspaino tänään" }),
  ).toContainText("noin 3,2 kg");
  await expect(
    growth.locator(".recharts-line-curve[stroke-dasharray='7 4']"),
  ).toBeVisible();
  const chart = growth.getByRole("img", { name: "Kasvukäyrä ja viitealue" });
  const week14 = chart.locator(".recharts-xAxis .recharts-cartesian-axis-tick")
    .filter({ hasText: /^14$/ });
  await expect(week14).toBeVisible();
  const measuredWeek14 = chart.locator("circle.recharts-line-dot").nth(1);
  expect(Number(await measuredWeek14.getAttribute("cx"))).toBeCloseTo(
    Number(await week14.locator("line").getAttribute("x1")),
  );

  await page.getByRole("tab", { name: "Paino", exact: true }).click();
  await recordGuestWeighing(page, "2026-12-03", "4,5");
  await page.getByRole("tab", { name: "Kasvu", exact: true }).click();
  await expect(
    growth.getByRole("status").filter({ hasText: "Odotuspaino tänään" }),
  ).toContainText("noin 3,2 kg");
  await expect(growth.getByText("4,5 kg", { exact: true })).toBeVisible();
  await expect(
    growth.getByText("Odotettu kasvukäyrä", { exact: true }),
  ).toBeVisible();
  await checkLayout(page);

  await growth.getByLabel("Arvioitu aikuiskoko").selectOption("5");
  await expect(
    growth.getByText(/kattavat aikuiskoot 40 kiloon asti/),
  ).toBeVisible();
  await expect(growth.getByText("Odotuspaino tänään")).toHaveCount(0);

  await page.reload();
  await page.getByRole("tab", { name: "Kasvu", exact: true }).click();
  await expect(growth.getByLabel("Syntymäpäivä")).toHaveValue("2026-08-01");
  await expect(growth.getByLabel("Arvioitu aikuiskoko")).toHaveValue("5");
});

test("an adult dog's puppy measurements still have their historical growth reference", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-05T12:00:00Z"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/weight-tracker?vaihe=aikuinen");
  await recordGuestWeighing(page, "2023-10-24", "2,15");
  await recordGuestWeighing(page, "2023-11-07", "2,51");
  await recordGuestWeighing(page, "2026-11-28", "6");
  await expect(
    page.getByRole("tab", { name: "Kasvu", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Avaa pentuajan kasvukäyrä" }).click();
  const growth = page.getByRole("tabpanel", { name: "Kasvu" });
  await expect(
    growth.getByRole("img", { name: "Kasvukäyrä omista painomittauksista" }),
  ).toBeVisible();
  await growth.getByLabel("Syntymäpäivä").fill("2023-08-01");
  await growth.getByLabel("Sukupuoli").selectOption("female");
  await growth.getByLabel("Arvioitu aikuiskoko").selectOption("1");
  await expect(
    growth.getByRole("img", { name: "Kasvukäyrä ja viitealue" }),
  ).toBeVisible();
  await expect(
    growth.locator(".recharts-line-curve[stroke-dasharray='7 4']"),
  ).toBeVisible();
  await expect(
    growth.getByText("Odotuspaino 7.11.2023 oli noin 2,5 kg."),
  ).toBeVisible();
  await expect(growth.getByText("Odotuspaino tänään")).toHaveCount(0);
});

test("a direct growth link shows the population curve for a younger puppy without forecasting today", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-05T12:00:00Z"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/weight-tracker#kasvukayra");
  const growth = page.getByRole("tabpanel", { name: "Kasvu" });
  await growth.getByLabel("Syntymäpäivä").fill("2026-10-03");
  await growth.getByLabel("Sukupuoli").selectOption("female");
  await growth.getByLabel("Arvioitu aikuiskoko").selectOption("1");
  await expect(
    growth.getByRole("img", { name: "Kasvukäyrä ja viitealue" }),
  ).toBeVisible();
  await expect(
    growth.getByText("Ryhmän viitekäyrä alkaa 12 viikon iässä."),
  ).toBeVisible();
  await expect(growth.getByText("Odotuspaino tänään")).toHaveCount(0);
  await page.getByRole("tab", { name: "Paino", exact: true }).click();
  await expect(page).not.toHaveURL(/#kasvukayra$/);
});
