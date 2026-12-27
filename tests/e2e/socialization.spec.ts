import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { test, expect, SCRAPBOOK_DATABASE } from "../fixtures/navigation";

const route = "/guides/socialization";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const radio = (p: Page, name: string) =>
  p.getByRole("radio", { name, exact: true });
const fits = async (p: Page) =>
  expect(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        [
          ...document.querySelectorAll(
            ".so-guide h1,.so-guide button,.so-sheet button,.so-sheet,.so-lesson",
          ),
        ].every((e) => e.clientWidth + 1 >= e.scrollWidth),
    ),
  ).toBe(true);
async function accessibility(page: Page, selector: string) {
  const result = await new AxeBuilder({ page })
    .include(selector)
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
}
test("body language, annotations and immediate safety advice work with the keyboard and reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);
  await radio(page, "Rento").press("ArrowRight");
  await expect(radio(page, "Epäröi")).toBeFocused();
  await expect(page.locator(".so-response")).toContainText("Anna lisää tilaa.");
  await radio(page, "Epäröi").press("End");
  await expect(page.locator(".so-response")).toContainText("Lopeta heti");
  await expect(radio(page, "Helpompi tapa")).toBeChecked();
  await expect(page.locator(".so-rest")).toContainText("toiselle päivälle");
  await accessibility(page, ".so-guide");
  await button(page, "Tutki eleitä").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeFocused();
  await button(page, "Tutki kohtaa häntä").click();
  await expect(
    dialog.locator(".so-annotations [aria-pressed=true]"),
  ).toContainText("jalkojen väliin");
  await dialog.getByRole("radio", { name: "Epäröi" }).click();
  await expect(button(page, "Tutki kohtaa katse")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await accessibility(page, ".so-sheet");
  await page.keyboard.press("Escape");
  await expect(button(page, "Tutki eleitä")).toBeFocused();
  await expect(
    await page
      .locator(".so-track")
      .first()
      .evaluate((e) => e.getAnimations().length),
  ).toBe(0);
});

for (const width of [320, 355, 390, 768, 1280]) {
  test(
    "guide and photo lessons fit at " + width + "px and retain answers",
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
      await page.goto(route);
      await button(page, "Tutki eleitä").click();
      await expect(page.locator(".so-sheet")).toBeVisible();
      await fits(page);
      await button(page, "Sulje").click();
      await page
        .getByRole("link", { name: "Kuvatehtävät", exact: true })
        .click();
      await expect(page.locator("#so-cases")).toBeInViewport();
      await page.getByRole("button", { name: /Odottelen, kumpi/ }).click();
      await expect(page.locator(".so-reason")).toContainText("Kokeile toisin");
      await page.getByRole("button", { name: /Vien pennun rauhassa/ }).click();
      await expect(page.locator(".so-reason")).toContainText("Hyvä ratkaisu");
      await button(page, "Seuraava tilanne").click();
      await expect(page.locator("#so-question")).toContainText(
        "Kutsutte koirat",
      );
      await fits(page);
      await button(page, "Edellinen kuvatehtävä").click();
      await expect(page.locator(".so-reason")).toContainText("Vapauta kissan");
      await button(page, "Avaa tähän sopiva harjoitus").click();
      await expect(
        page.getByRole("heading", { name: "Kissa portin takana" }),
      ).toBeInViewport();
      await fits(page);
    },
  );
}
test("an observation can be resumed more easily and copied exactly once to the local photo story", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  await button(page, "Vaihda harjoitusta").click();
  await button(page, "Liikenne").click();
  await button(page, "Polkupyörä pihalla").click();
  await expect(page.locator("#harjoitus")).toBeFocused();
  await expect(page.locator(".so-caution")).toContainText("rokotussuoja");
  await button(page, "Epäröi").click();
  await expect(page.locator(".so-advice")).toContainText("polkupyörää kotoa");
  await button(page, "Kirjaa havainto").click();
  await page.getByLabel("Pennun nimi (valinnainen)").fill("Noki");
  await page
    .getByLabel("Mikä auttoi? (valinnainen)")
    .fill("Paluumatka kotiin.");
  await button(page, "Tallenna päiväkirjaan").click();
  await page.getByRole("link", { name: "Avaa päiväkirja" }).click();
  await expect(page.locator(".so-history")).toContainText("Noki");
  await page.reload();
  await button(page, "Katso helpompi tapa").click();
  await expect(radio(page, "Helpompi tapa")).toBeChecked();
  await expect(page.locator(".so-steps")).toContainText("polkupyörää kotoa");
  await button(page, "Tee kirjasivu").click();
  await page
    .getByLabel("Lisää oma kuva (valinnainen)")
    .setInputFiles("src/assets/guide-photos/koirat-leikissa.webp");
  await button(page, "Lisää sivu kokeilukirjaan").click();
  await expect(page.locator(".so-book-done")).toContainText("kasvutarinassa");
  await button(page, "Sulje").click();
  await button(page, "Tee kirjasivu").click();
  await expect(page.locator(".so-book-done")).toContainText(
    "jo kokeilukirjassa",
  );
  await button(page, "Sulje").click();
  await button(page, "Poista").click();
  await button(page, "Peruuta").click();
  await button(page, "Poista").click();
  await button(page, "Poista merkintä").click();
  await expect(page.locator(".so-history")).toHaveCount(0);
  const book = await page.evaluate(
    (dbName) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open(dbName, 1);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const record = req.result
            .transaction("drafts")
            .objectStore("drafts")
            .get("public-trial");
          record.onsuccess = () => {
            const { puppyName, pages } = record.result.draft;
            resolve({
              puppyName,
              count: pages.length,
              caption: pages[0].caption,
              hasPhoto: !!pages[0].image,
              title: pages[0].title,
            });
            req.result.close();
          };
          record.onerror = () => reject(record.error);
        };
      }),
    SCRAPBOOK_DATABASE,
  );
  expect(book).toEqual({
    puppyName: "Noki",
    count: 1,
    caption: "Paluumatka kotiin.",
    hasPhoto: true,
    title: "Polkupyörä pihalla",
  });
  await page.goto("/puppy-book-landing#kokeile-kantta");
  await button(page, "Avaa kasvutarina").click();
  await expect(page.locator(".gs-stage img")).toHaveAttribute(
    "src",
    /^data:image/,
  );
  await expect(page.locator(".gs-overlay")).toContainText("Polkupyörä pihalla");
});
test("fear never starts another exposure, storage failure keeps the note, vaccine anchors open", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("pentulaskuri:sosiaalistaminen:"))
        throw new DOMException("Full", "QuotaExceededError");
      return write.call(this, key, value);
    };
  });
  await page.goto(route);
  await button(page, "Vaihda harjoitusta").click();
  await button(page, "Eläimet").click();
  await button(page, "Leikki ja pieni tauko").click();
  await page.getByRole("link", { name: "Rokotukset ja tartuntariski" }).click();
  await expect(
    page.locator("#turvallisuuden-varmistaminen p"),
  ).toBeInViewport();
  await page.reload();
  await expect(
    page.locator("#turvallisuuden-varmistaminen p"),
  ).toBeInViewport();
  await button(page, "Jähmettyi tai pyrki pois").click();
  await expect(page.locator(".so-advice")).toContainText("Lopeta harjoitus");
  await button(page, "Kirjaa havainto").click();
  await page.getByLabel("Mikä auttoi? (valinnainen)").fill("Lähdimme pois.");
  await button(page, "Tallenna päiväkirjaan").click();
  await expect(page.locator(".so-form [role=alert]")).toContainText(
    "ei onnistunut",
  );
  await expect(page.locator(".so-form textarea")).toHaveValue("Lähdimme pois.");
  await fits(page);
});

test("the diary can isolate one puppy, practice and reaction without prompting another attempt after fear", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.goto(route);
  await page.evaluate(() => {
    let i = 0;
    for (const [name, activity, response] of [
      ["Milo", "passerby", 0],
      ["Noki", "dog", 1],
      ["Milo", "dog", 2],
      ["Milo", "dog", 0],
    ]) {
      const id = crypto.randomUUID();
      localStorage.setItem(
        "pentulaskuri:sosiaalistaminen:1:" + id,
        JSON.stringify({
          name,
          id,
          activity,
          date: "2025-11-06",
          recorded: i++,
          note: name + " " + activity + " " + response,
          easy: false,
          response,
        }),
      );
    }
  });
  await page.reload();
  await page.getByRole("link", { name: "Päiväkirja", exact: true }).click();
  const diary = page.locator("#so-log");
  await diary
    .getByRole("combobox", { name: "Pentu" })
    .selectOption({ label: "Milo" });
  await diary.getByRole("combobox", { name: "Harjoitus" }).selectOption("dog");
  await diary.getByRole("combobox", { name: "Reaktio" }).selectOption("2");
  await expect(diary.locator("blockquote")).toHaveText("Milo dog 2");
  await expect(diary).toContainText("Pitäkää tauko");
  await expect(
    diary.getByRole("button", { name: /Avaa harjoitus|Katso helpompi/ }),
  ).toHaveCount(0);
  await fits(page);
  await button(page, "Tee kirjasivu").click();
  await expect(page.getByRole("dialog")).toContainText("Milo");
  await button(page, "Sulje").click();
  await diary.getByRole("combobox", { name: "Reaktio" }).selectOption("all");
  await expect(diary.locator("blockquote")).toHaveCount(2);
});
