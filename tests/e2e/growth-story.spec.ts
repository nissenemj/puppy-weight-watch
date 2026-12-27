import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { test, expect, SCRAPBOOK_DATABASE } from "../fixtures/navigation";

const route = "/muistokirja?tila=kasvutarina";
const press = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click();
const seek = (p: Page) =>
  p.getByRole("slider", { name: "Valitse hetki kasvukäyrältä" });
const fits = async (p: Page) =>
  expect(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        Array.from(
          document.querySelectorAll(
            ".gs-view button,.gs-view select,.gs-view h3",
          ),
        ).every((el) => el.clientWidth + 1 >= el.scrollWidth),
    ),
  ).toBe(true);
const readings = [
  { id: "a", weight: 4.2, date: "2026-06-03" },
  { id: "b", weight: 10.8, date: "2026-09-03" },
];

test("a swipe changes the photograph, accessible date and reading together, then the graph brings back the correct photo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  const graph = seek(page);
  await expect(graph).toHaveAttribute("aria-valuetext", "3.6.2026, 4,2 kg");
  await expect(graph).toBeInViewport({ ratio: 0.99 });
  await expect(
    page.getByRole("link", { name: "Avaa kirjan sivu" }),
  ).toHaveAttribute("href", "/muistokirja?sivu=ensimmaiset-paivat");
  const area = (await page.locator(".gs-stage").boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  const y = area.y + area.height / 2;
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 290, y }],
  });
  for (let x = 270; x > 110; x -= 20)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y }],
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(graph).toHaveAttribute(
    "aria-valuetext",
    "4.6.2026, ei punnitusta",
  );
  await expect(page.locator(".gs-readout")).toContainText(
    "Edellinen punnitus 3.6.2026",
  );
  await expect(page.locator(".gs-overlay")).toContainText("Näillä tassuilla");
  await graph.press("End");
  await expect(graph).toHaveAttribute("aria-valuetext", "3.5.2027, 22,1 kg");
  await expect(page.locator(".gs-earlier")).toHaveText("Kuva 3.9.2026");
  await graph.click({ position: { x: 12, y: 92 } });
  await expect(page.locator(".gs-overlay")).toContainText(
    "Ensimmäinen ilta kotona",
  );
  await press(page, "Näytä koko kuva");
  await expect(page.locator(".gs-stage img")).toHaveCSS(
    "object-fit",
    "contain",
  );
  await press(page, "Rajaa kuva");
  await press(page, "Toista tarina");
  await press(page, "Seuraava hetki");
  await expect(
    page.getByRole("button", { name: "Toista tarina" }),
  ).toBeVisible();
  await fits(page);
});

test("comparison only uses actual readings on both dates and preserves the story position with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(route);
  await expect(seek(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Toista tarina" })).toHaveCount(
    0,
  );
  await seek(page).press("ArrowRight");
  await press(page, "Silloin ja nyt");
  await expect(page.locator(".gs-readout")).toContainText("92 päivää");
  await expect(page.locator(".gs-readout")).toContainText("+6,6 kg");
  const reveal = page.getByRole("slider", { name: "Pyyhkäise kuvien rajaa" });
  await reveal.press("End");
  await expect(reveal).toHaveAttribute(
    "aria-valuetext",
    "Aiempi kuva 100 %, myöhempi kuva 0 %",
  );
  await page.getByLabel("Aiempi kuva", { exact: true }).selectOption("1");
  await expect(page.locator(".gs-picks")).toContainText(
    "Ei punnitusta kuvapäivänä",
  );
  await expect(page.locator(".gs-readout")).not.toContainText("Painon muutos");
  await fits(page);
  await press(page, "Palaa tarinaan");
  await expect(seek(page)).toHaveAttribute("aria-valuenow", "2");
  await fits(page);
});

test("public story and comparison are accessible without signing in or opening private photo URLs", async ({
  page,
}) => {
  const requested: string[] = [];
  page.on("request", (r) => {
    if (
      /storage\/v1|\/rest\/v1\/(memories|weight_entries|puppy_books)/.test(
        r.url(),
      )
    )
      requested.push(r.url());
  });
  await page.goto(route);
  await expect(seek(page)).toBeVisible();
  for (const compare of [false, true]) {
    if (compare) await press(page, "Silloin ja nyt");
    const results = await new AxeBuilder({ page })
      .include(".gs-public")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  }
  expect(requested).toEqual([]);
});

test("guest sees their own local photo only after a temporary join and returns to the chosen weighing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 355, height: 700 });
  await page.clock.setFixedTime(new Date("2026-12-27T12:00:00Z"));
  await page.addInitScript(
    (rows) =>
      localStorage.setItem("pentulaskuri-guest-data", JSON.stringify(rows)),
    readings,
  );
  await page.goto("/weight-tracker#kasvukayra");
  await page.evaluate(async (dbName) => {
    const image = document.createElement("canvas").toDataURL();
    const id = crypto.randomUUID();
    const draft = {
      version: 1,
      puppyName: "Noki",
      palette: "forest",
      selectedPageId: id,
      pages: [
        {
          id,
          topic: "moment",
          title: "Kotona",
          layout: "poster",
          sticker: "none",
          caption: "Uusi peti",
          quote: "",
          date: "2026-06-03",
          image,
          imageDescription: "Omassa pedissä",
          imageSource: "own",
        },
      ],
    };
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => req.result.createObjectStore("drafts");
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const tx = req.result.transaction("drafts", "readwrite");
        tx.objectStore("drafts").put({ revision: 1, draft }, "public-trial");
        tx.oncomplete = () => {
          req.result.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
    });
  }, SCRAPBOOK_DATABASE);
  await press(page, "Avaa kasvutarina");
  await expect(page.locator(".gs-join")).toContainText("Noki");
  await expect(page.locator(".gs-stage")).toHaveCount(0);
  await press(page, "Yhdistä katselun ajaksi");
  await expect(seek(page)).toHaveAttribute(
    "aria-valuetext",
    "3.9.2026, 10,8 kg",
  );
  await seek(page).press("Home");
  await expect(
    page.getByRole("img", { name: "Omassa pedissä" }),
  ).toHaveAttribute("src", /^data:image/);
  await press(page, "Näytä 3.6.2026 käyrällä");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#kasvukayra")).toBeFocused();
  await expect(
    page.getByRole("slider", { name: "Valitse punnitus käyrältä" }),
  ).toHaveAttribute("aria-valuenow", "1");
  await press(page, "Avaa kasvutarina");
  await press(page, "Näytä vain muistot");
  await expect(page.locator(".gs-plot")).toHaveCount(0);
  await expect(page.locator(".gs-caption")).toContainText("Uusi peti");
  await page.keyboard.press("Escape");
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("pentulaskuri-guest-data")!),
    ),
  ).toMatchObject(readings);
});

test.describe("account book", () => {
  test.use({ userState: "signed-in" });
  test("the selected book reads its own private image and dog series, including a photo without a weigh-in", async ({
    page,
  }) => {
    const owner_id = "11111111-1111-4111-8111-111111111111";
    const dog_id = "22222222-2222-4222-8222-222222222222";
    const book_id = "33333333-3333-4333-8333-333333333333";
    const path = owner_id + "/books/" + book_id + "/photo.webp";
    const book = {
      id: book_id,
      title: "Nokin kirja",
      owner_id,
      dog_id,
      puppy_id: null,
      birth_date: "2026-04-04",
      theme: {},
      privacy_settings: {},
    };
    const memory = {
      id: "m1",
      book_id,
      caption: "Mökillä",
      timeline_entry_id: "ev1",
      content_type: "image",
      content_url: path,
      created_at: "2026-06-10T12:00:00Z",
    };
    const tables: Record<string, unknown> = {
      puppy_books: [book],
      memories: [
        memory,
        {
          ...memory,
          book_id: "other",
          id: "m2",
          content_url: owner_id + "/books/other/b.webp",
        },
      ],
      timeline_entries: [
        {
          id: "ev1",
          book_id,
          entry_type: "event",
          entry_date: "2026-06-04",
          title: "Uimassa",
          description: "Rannalla",
        },
      ],
      weight_entries: [
        ...readings.map((w) => ({ ...w, user_id: owner_id, dog_id })),
        {
          user_id: owner_id,
          dog_id: "other",
          id: "z",
          date: "2026-06-04",
          weight: 99,
        },
      ],
    };
    const signed: string[] = [];
    await page.route(/\.supabase\.co\/rest\/v1\//, async (r) => {
      const table = new URL(r.request().url()).pathname.split("/").at(-1)!;
      if (!(table in tables) || r.request().method() !== "GET")
        return r.fallback();
      await r.fulfill({ json: tables[table] });
    });
    await page.route(
      /\.supabase\.co\/storage\/v1\/object\/sign\//,
      async (r) => {
        if (r.request().method() === "POST") {
          signed.push(new URL(r.request().url()).pathname);
          return r.fulfill({
            json: {
              signedURL: "/object/sign/puppy-books/" + path + "?token=fake",
            },
          });
        }
        await r.fulfill({
          path: "src/assets/puppy-home-640.webp",
          contentType: "image/webp",
        });
      },
    );
    await page.setViewportSize({ width: 375, height: 740 });
    await page.goto("/puppy-book?osio=kasvu");
    await expect(seek(page)).toHaveAttribute("aria-valuemax", "3");
    await seek(page).press("ArrowRight");
    await expect(page.locator(".gs-overlay")).toContainText("Uimassa");
    await expect(page.locator(".gs-stage img")).toHaveJSProperty(
      "complete",
      true,
    );
    await expect(page.locator(".gs-stage img")).toHaveAttribute(
      "src",
      /photo.webp\?token=fake$/,
    );
    await expect(page.locator(".gs-readout")).toContainText(
      "Edellinen punnitus 3.6.2026",
    );
    await expect(page.locator(".gs-readout")).toContainText("4,2 kg");
    await expect(page.locator(".gs-caption")).toContainText("Mökillä");
    expect([...new Set(signed)]).toEqual([
      "/storage/v1/object/sign/puppy-books/" + path,
    ]);
    await fits(page);
  });
});
