import type { Page } from "@playwright/test";
import { test, expect } from "../fixtures/navigation";

const owner = "11111111-1111-4111-8111-111111111111";
const dogA = "22222222-2222-4222-8222-222222222222";
const dogB = "22222222-2222-4222-8222-888888888888";
const bookA = "33333333-3333-4333-8333-333333333333";
const bookB = "33333333-3333-4333-8333-444444444444";
const guide = "/guides/socialization";
const firstId = "44444444-4444-4444-8444-444444444444";
const note = "Pysähdyimme penkin luo.";
const localKey = "pentulaskuri:sosiaalistaminen:1:";
const press = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click();
const select = (p: Page) => p.getByRole("combobox", { name: "Oma koira" });
const fits = async (p: Page) =>
  expect(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        [
          ...document.querySelectorAll(
            ".so-account button,.so-sheet button,.so-history li,.ob-timeline li,.ob-timeline button,.gs-caption",
          ),
        ].every((e) => e.clientWidth >= e.scrollWidth - 1),
    ),
  ).toBe(true);
const firstRow = {
  id: firstId,
  dog_id: dogA,
  user_id: owner,
  activity: "dog",
  easy: false,
  note: "Ensimmäinen ohitus",
  response: 1,
  day: "2026-03-03",
  created_at: "2026-03-03T09:00:00Z",
};

function fixture() {
  const dogs = [dogA, dogB].map((id, i) => ({
    id,
    user_id: owner,
    name: "Milo",
    breed: i === 0 ? "Terrieri" : "Noutaja",
    created_at: "2026-01-01T04:00:00Z",
  }));
  const books = [bookA, bookB].map((id, i) => ({
    id,
    title: "Kirja " + (i + 1),
    dog_id: dogs[i].id,
    puppy_id: null,
    owner_id: owner,
    theme: {},
    privacy_settings: {},
    birth_date: "2026-01-01",
  }));
  const rows: (typeof firstRow)[] = [];
  const fault = { lost: false, fail: false };
  async function mount(p: Page) {
    await p.route(/https:\/\/[^/]+\.supabase\.co\//, async (r) => {
      const req = r.request(),
        url = new URL(req.url()),
        q = url.searchParams;
      const table = url.pathname.split("/").at(-1);
      if (url.pathname === "/auth/v1/user")
        return r.fulfill({
          json: {
            id: owner,
            role: "authenticated",
            email: "test@example.invalid",
          },
        });
      if (table === "dogs" || table === "puppy_books") {
        if (req.method() === "POST") {
          const payload = req.postDataJSON();
          if (table === "dogs") dogs.push(payload);
          else books.push(payload);
          return r.fulfill({ json: payload, status: 201 });
        }
        return r.fulfill({ json: table === "dogs" ? dogs : books });
      }
      if (table !== "socialization_observations") {
        if (req.method() !== "GET") return r.abort();
        return r.fulfill({
          json: req.headers().accept?.includes("vnd.pgrst.object") ? null : [],
        });
      }
      if (req.method() === "POST") {
        const row = req.postDataJSON();
        if (fault.fail)
          return r.fulfill({ status: 403, json: { code: "42501" } });
        expect(row.user_id).toBe(owner);
        expect([dogA, dogB, ...dogs.map((d) => d.id)]).toContain(row.dog_id);
        if (rows.some((old) => old.id === row.id && old.user_id === owner))
          return r.fulfill({ status: 409, json: { code: "23505" } });
        const newRow = { ...row, created_at: new Date().toISOString() };
        rows.unshift(newRow);
        if (fault.lost) {
          fault.lost = false;
          return r.abort();
        }
        return r.fulfill({ json: newRow, status: 201 });
      }
      expect(q.get("user_id")).toBe("eq." + owner);
      const filter = q.get("dog_id")?.slice(3);
      expect(filter).toBeTruthy();
      const found = rows.filter(
        (row) =>
          row.user_id === owner &&
          row.dog_id === filter &&
          (!q.get("id") || q.get("id") === "eq." + row.id),
      );
      if (req.method() === "DELETE") {
        expect(q.get("id")).toBeTruthy();
        for (const entry of found) rows.splice(rows.indexOf(entry), 1);
        return r.fulfill({ json: found.map(({ id }) => ({ id })) });
      }
      if (req.method() !== "GET") return r.abort();
      if (q.get("limit") === "1")
        return r.fulfill({
          json: found.slice(0, 1),
          headers: { "Content-Range": "0-0/" + found.length },
        });
      return r.fulfill({ json: found });
    });
  }
  return { rows, books, dogs, mount, fault };
}
async function write(p: Page) {
  await press(p, "Katseli rennosti");
  await press(p, "Kirjaa havainto");
  const dialog = p.getByRole("dialog");
  await dialog.getByLabel("Päivä", { exact: true }).fill("2026-03-03");
  await dialog.getByLabel(/Mikä auttoi/).fill(note);
  await press(p, "Tallenna tilille");
}
test.describe("synchronized dog diary", () => {
  test.use({ userState: "signed-in" });
  test("an open second device receives a save and deletion, the exact same-day moment opens from the book", async ({
    page,
    browser,
    baseURL,
  }) => {
    const f = fixture();
    f.rows.push({ ...firstRow });
    await f.mount(page);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(guide);
    await select(page).selectOption(dogA);
    await expect(page.locator(".so-account")).toContainText("Tilillä");
    const state = await page.context().storageState();
    const second = await browser.newContext({
      baseURL,
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
      storageState: {
        cookies: [],
        origins: state.origins.map((o) => ({
          ...o,
          localStorage: o.localStorage.filter((e) =>
            e.name.endsWith("-auth-token"),
          ),
        })),
      },
    });
    try {
      const other = await second.newPage();
      await other.route("**/*", (r) =>
        new URL(r.request().url()).origin === new URL(baseURL!).origin
          ? r.continue()
          : r.abort(),
      );
      await f.mount(other);
      await other.clock.install();
      await other.goto("/puppy-book?kirja=" + bookA + "&osio=aikajana");
      await expect(other.locator(".ob-timeline")).toContainText(
        "Ensimmäinen ohitus",
      );
      await write(page);
      await expect(page.locator(".so-confirm")).toContainText(
        "Tallennettu tilille",
      );
      await expect(page.locator(".so-history")).toContainText(note);
      await expect(page.locator(".so-history li")).toHaveCount(2);
      expect(f.rows).toHaveLength(2);
      await fits(page);
      await other.clock.fastForward(16000);
      await expect(other.locator(".ob-timeline")).toContainText(note);
      await fits(other);
      await other
        .locator(".ob-timeline li")
        .filter({ hasText: note })
        .getByRole("link", { name: "Näytä kasvutarinassa" })
        .click();
      await expect(other.locator(".gs-caption")).toContainText(note);
      await expect(other.locator(".gs-caption")).toContainText(
        "Katseli rennosti",
      );
      await expect(other.locator(".gs-stamp")).toContainText(
        "Sosiaalistaminen",
      );
      await fits(other);
      await select(page).selectOption(dogB);
      await expect(page.locator(".so-history")).toHaveCount(0);
      await expect(page.locator(".so-confirm")).toHaveCount(0);
      await expect(
        page.getByRole("link", { name: "Pentukirjan aikajana" }),
      ).toHaveAttribute("href", new RegExp(bookB));
      await select(page).selectOption(dogA);
      await page
        .locator(".so-history li")
        .filter({ hasText: note })
        .getByRole("button", { name: "Poista", exact: true })
        .click();
      await expect(page.getByRole("dialog")).toContainText(
        "kaikilla laitteilla",
      );
      await press(page, "Poista merkintä");
      await expect(page.locator(".so-history li")).toHaveCount(1);
      await other.evaluate(() => window.dispatchEvent(new Event("focus")));
      await expect(other.locator(".gs-caption")).not.toContainText(note);
      await expect(other.locator(".gs-caption")).toContainText(
        "Ensimmäinen ohitus",
      );
      expect(f.rows).toEqual([firstRow]);
      expect(
        await page.evaluate(
          (p) => Object.keys(localStorage).some((k) => k.startsWith(p)),
          localKey,
        ),
      ).toBe(false);
    } finally {
      await second.close();
    }
  });
  test("a lost acknowledgement replays the same id, an unauthorized dog hint never selects another profile", async ({
    page,
  }) => {
    const f = fixture();
    f.fault.lost = true;
    await f.mount(page);
    await page.goto(guide + "?koira=unknown");
    await expect(select(page)).toHaveValue("");
    await select(page).selectOption(dogB);
    await write(page);
    await expect(page.getByRole("dialog")).toContainText(
      "Tallennusta ei voitu vahvistaa",
    );
    await expect(page.getByLabel(/Mikä auttoi/)).toHaveValue(note);
    await press(page, "Tallenna tilille");
    await expect(page.locator(".so-confirm")).toContainText("Noutaja");
    expect(f.rows).toHaveLength(1);
    expect(f.rows[0].dog_id).toEqual(dogB);
    await page
      .locator(".so-confirm")
      .getByRole("link", { name: "Näytä kasvutarinassa" })
      .click();
    await expect(page.locator(".gs-caption")).toContainText(note);
  });
  test("an offline phone keeps the unsent note open until a confirmed save", async ({
    page,
  }) => {
    const f = fixture();
    await f.mount(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(guide);
    await select(page).selectOption(dogB);
    await expect(page).toHaveURL(new RegExp("koira=" + dogB));
    await page.reload();
    await expect(select(page)).toHaveValue(dogB);
    await expect(page.locator(".so-account")).toContainText("Tilillä");
    await page.context().setOffline(true);
    try {
      await expect(page.locator(".so-account")).toContainText("Ei yhteyttä");
      await write(page);
      await expect(page.getByRole("dialog")).toContainText("Ei verkkoyhteyttä");
      await expect(page.getByLabel(/Mikä auttoi/)).toHaveValue(note);
      await expect(page.locator(".so-confirm")).toHaveCount(0);
      expect(f.rows).toHaveLength(0);
    } finally {
      await page.context().setOffline(false);
    }
    await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(true);
    await press(page, "Tallenna tilille");
    await expect(page.locator(".so-confirm")).toContainText("Noutaja");
    expect(f.rows).toHaveLength(1);
    expect(f.rows[0].dog_id).toBe(dogB);
    f.rows.splice(0);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(
      page.getByText("Havainto on poistettu päiväkirjasta."),
    ).toBeVisible();
  });
  test("an unavailable book link does not silently select a different dog", async ({
    page,
  }) => {
    const f = fixture();
    await f.mount(page);
    await page.goto("/puppy-book?kirja=missing&osio=aikajana");
    await expect(
      page.getByText(/Linkin pentukirjaa ei löytynyt/),
    ).toBeVisible();
    await expect(page.locator(".ob-timeline")).toHaveCount(0);
    await page.getByRole("combobox", { name: "Valitse pentukirja" }).click();
    await page.getByRole("option").first().click();
    await expect(page.locator(".ob-timeline")).toBeVisible();
    await expect(page).not.toHaveURL(/kirja=missing/);
  });
  test("signed-in users explicitly move selected browser rows, failures leave them untouched", async ({
    page,
  }) => {
    const f = fixture();
    await f.mount(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(guide + "?koira=" + dogB + "#merkinnat");
    await page.evaluate(
      ({ localKey, firstId }) => {
        for (const [id, name] of [
          [firstId, "Aiempi nimi"],
          [crypto.randomUUID(), "Toinen pentu"],
        ]) {
          localStorage.setItem(
            localKey + id,
            JSON.stringify({
              id,
              recorded: 1,
              name,
              date: "2026-03-03",
              activity: "guest",
              note: "Nukkui",
              response: 0,
              easy: true,
            }),
          );
        }
      },
      { localKey, firstId },
    );
    await page.reload();
    await press(page, "Siirrä selaimesta (2)");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("checkbox", { name: /Aiempi nimi/ }).check();
    expect(f.rows).toHaveLength(0);
    f.fault.fail = true;
    const move = dialog.getByRole("button", { name: /Siirrä valitut/ });
    await move.click();
    await expect(dialog.getByRole("alert")).toBeVisible();
    expect(
      await page.evaluate((k) => localStorage.getItem(k), localKey + firstId),
    ).toBeTruthy();
    f.fault.fail = false;
    await move.click();
    await expect(dialog.getByRole("status")).toContainText("1 / 1");
    await fits(page);
    await press(page, "Palaa päiväkirjaan");
    expect(
      await page.evaluate((k) => localStorage.getItem(k), localKey + firstId),
    ).toBeNull();
    expect(
      await page.evaluate(
        (k) =>
          Object.keys(localStorage).filter((key) => key.startsWith(k)).length,
        localKey,
      ),
    ).toBe(1);
    expect(f.rows[0]).toMatchObject({
      dog_id: dogB,
      id: firstId,
      note: "Nukkui",
    });
    await page.reload();
    await expect(page.locator(".so-history")).toContainText("Nukkui");
  });
  test("the very first dog can get a book after an observation without losing it", async ({
    page,
  }) => {
    const f = fixture();
    f.dogs.length = 0;
    f.books.length = 0;
    await f.mount(page);
    await page.goto(guide);
    await page.getByLabel("Koiran nimi", { exact: true }).fill("Lenni");
    await press(page, "Lisää koira tilille");
    await expect(select(page)).toHaveValue(/.+/);
    await write(page);
    await press(page, "Luo pentukirja");
    await page.getByRole("link", { name: "Pentukirjan aikajana" }).click();
    await expect(page.locator(".ob-timeline")).toContainText(note);
    expect(f.books[0].dog_id).toBe(f.rows[0].dog_id);
  });
});
