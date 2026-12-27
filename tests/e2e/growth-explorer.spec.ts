import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "../fixtures/navigation";

const route = "/weight-tracker#kasvukayra";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const slider = (page: Page) =>
  page.getByRole("slider", { name: "Valitse punnitus käyrältä" });

async function demo(page: Page) {
  await page.goto(route);
  await button(page, "Kokeile esimerkillä").click();
  await expect(slider(page)).toHaveAttribute("aria-valuenow", "15");
}

async function cursorDistance(page: Page) {
  return page.locator(".gx-plot").evaluate((plot) => {
    const i =
      Number(
        plot.querySelector("[role=slider]")!.getAttribute("aria-valuenow"),
      ) - 1;
    const c = plot
      .querySelectorAll("circle.recharts-line-dot")
      .item(i)
      ?.getBoundingClientRect();
    const d = plot
      .querySelector(".gx-overlay g g circle")
      ?.getBoundingClientRect();
    return c && d
      ? Math.hypot(
          c.x + c.width / 2 - d.x - d.width / 2,
          c.y + c.height / 2 - d.y - d.height / 2,
        )
      : 999;
  });
}

test("touch scrub stays on the growth tab, locks to measurements and leaves vertical scrolling alone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 355, height: 665 });
  await demo(page);
  await expect(slider(page)).toBeInViewport({ ratio: 0.99 });
  const box = (await slider(page).boundingBox())!;
  const session = await page.context().newCDPSession(page);
  const x = Math.round(box.x + box.width * 0.84),
    y = Math.round(box.y + box.height * 0.66);
  async function swipe(dx: number, dy: number) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 8; i++)
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }],
      });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  await swipe(-box.width * 0.76, 0);
  await expect(slider(page)).toHaveAttribute("aria-valuenow", "1");
  await expect(slider(page)).toHaveAttribute(
    "aria-valuetext",
    /1\.3\.2026, 4,1 kg/,
  );
  await expect.poll(() => cursorDistance(page)).toBeLessThan(1.1);
  await expect(
    page.getByRole("tab", { name: "Kasvu", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  const scrollY = await page.evaluate(() => window.scrollY);
  await swipe(0, -120);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(scrollY + 30);
  await expect(slider(page)).toHaveAttribute("aria-valuenow", "1");
});

test("period, keyboard, interval bounds and reduced motion work without saving example weights", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await demo(page);
  await expect(button(page, "Toista kasvu")).toHaveCount(0);
  await button(page, "4 vko").click();
  await expect(slider(page)).toHaveAttribute("aria-valuemax", "2");
  await button(page, "12 vko").click();
  await expect(slider(page)).toHaveAttribute("aria-valuemax", "6");
  await button(page, "Kaikki").click();
  await slider(page).press("Home");
  await slider(page).press("ArrowRight");
  await expect(slider(page)).toHaveAttribute("aria-valuenow", "2");
  await expect.poll(() => cursorDistance(page)).toBeLessThan(1.1);
  await slider(page).press("End");
  await button(page, "Vertaa").click();
  await page.getByLabel("Alkupunnitus").selectOption("11");
  await page.getByLabel("Loppupunnitus").selectOption("13");
  await expect(
    page.getByText("Muutos +1,4 kg · 35 päivää punnitusten välillä"),
  ).toBeVisible();
  await slider(page).press("Home");
  await expect(slider(page)).toHaveAttribute("aria-valuenow", "13");
  await expect(slider(page)).toHaveAttribute("aria-valuemin", "13");
  await expect(
    page.getByText("Muutos +400 g · 14 päivää punnitusten välillä"),
  ).toBeVisible();
  await button(page, "Lopeta vertailu").click();
  await button(page, "Piilota viitealue").click();
  await expect(
    page.getByText("Odotettu kasvukäyrä", { exact: true }),
  ).toHaveCount(0);
  await button(page, "Sulje esimerkki").click();
  await expect(button(page, "Kokeile esimerkillä")).toBeFocused();
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("pentulaskuri-guest-data") || "[]"),
    ),
  ).toEqual([]);
  await expect(slider(page)).toHaveCount(0);
});

test("the selected point and all controls fit short mobiles, tablets and desktop", async ({
  page,
}) => {
  await demo(page);
  await button(page, "Toista kasvu").click();
  await expect(button(page, "Pysäytä toisto")).toBeVisible();
  await expect(slider(page)).toHaveAttribute("aria-valuenow", "2");
  await button(page, "Pysäytä toisto").click();
  await button(page, "Vertaa").click();
  for (const [width, height] of [
    [320, 568],
    [355, 529],
    [390, 844],
    [430, 932],
    [767, 390],
    [768, 980],
    [1280, 860],
  ]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => cursorDistance(page)).toBeLessThan(1.1);
    expect(
      await page.locator(".gx").evaluate((el) => {
        const content = [
          ...el.querySelectorAll(
            "button,select,.gx-readout strong,.recharts-cartesian-axis-tick text",
          ),
        ];
        return (
          document.documentElement.scrollWidth <= innerWidth + 1 &&
          content.every((node) => {
            const rect = node.getBoundingClientRect();
            return rect.left >= -1 && rect.right <= innerWidth + 1;
          })
        );
      }),
      String(width),
    ).toBe(true);
  }
  const audit = await new AxeBuilder({ page })
    .include("#kasvukayra")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  ).toEqual([]);
});

test("return from the form, edit a local picture, download a PNG and restore focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 355, height: 529 });
  await page.clock.setFixedTime(new Date("2026-12-27T12:00:00Z"));
  await page.goto(route);
  await button(page, "Lisää painomittaus").click();
  const field = page.getByLabel("Paino (kg)", { exact: true });
  await expect(field).toBeFocused();
  await field.fill("3,42");
  await button(page, "Lisää paino").click();
  await button(page, "Näytä punnitus käyrällä").click();
  await expect(
    page.locator(".gx-readout").getByText("3,42 kg"),
  ).toBeInViewport();
  await button(page, "Lisää punnitus").click();
  await page.getByLabel("Punnituspäivä", { exact: true }).fill("2026-12-01");
  await field.fill("2,1");
  await button(page, "Lisää paino").click();
  await button(page, "Näytä punnitus käyrällä").click();
  await expect(slider(page)).toHaveAttribute(
    "aria-valuetext",
    "1.12.2026, 2,1 kg",
  );
  await expect(slider(page)).toBeInViewport();
  await button(page, "Seuraava punnitus").click();
  await expect(slider(page)).toHaveAttribute(
    "aria-valuetext",
    "27.12.2026, 3,42 kg",
  );
  const open = button(page, "Tee kasvukuva");
  await open.click();
  const dialog = page.getByRole("dialog", { name: "Kasvukuva" });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Nimi kuvassa").fill("Nuppu");
  await dialog
    .locator("input[type=file]")
    .setInputFiles("src/assets/editorial-home-small.webp");
  await expect(button(page, "Poista kuva")).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  expect(
    await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
  const result = page.waitForEvent("download");
  await dialog.getByRole("link", { name: /Lataa kasvukuva/ }).click();
  const file = await result;
  const bytes = await readFile(await file.path());
  expect(file.suggestedFilename()).toBe("kasvukuva.png");
  expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
    1080, 1350,
  ]);
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await page
    .getByRole("link", { name: "Avaa kasvukäyrä", exact: true })
    .click();
  await expect(page.locator(".gx-readout")).toBeInViewport();
});
