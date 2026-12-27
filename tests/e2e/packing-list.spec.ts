import { test, expect } from "../fixtures/navigation";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";

for (const [width, height] of [
  [320, 568],
  [355, 768],
  [390, 844],
  [430, 932],
  [675, 345],
]) {
  test(`one mobile trail toolbar leaves the checklist and its title unobstructed at ${width} × ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/guides/retki#retki-reppu");
    const toolbar = page.locator("#retkikartta");
    const heading = page.getByRole("heading", { name: "Oma pakkauslista" });
    await expect(
      toolbar.getByRole("button", { name: "Etapit 2/4" }),
    ).toBeInViewport();
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("banner")).not.toBeInViewport();
    await expect(
      page.getByRole("navigation", { name: "Alapalkin navigaatio" }),
    ).not.toBeInViewport();
    const box = (await toolbar.boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(68);
    expect(box.x).toBeCloseTo(0, 0);
    expect(box.width).toBeCloseTo(width, 0);
    const title = (await heading.boundingBox())!;
    const panel = (await page.locator(".pack-heading").boundingBox())!;
    expect(title.y).toBeGreaterThan(panel.y);
    expect(title.y).toBeGreaterThanOrEqual(box.y + box.height);
    expect(title.y + title.height).toBeLessThan(panel.y + panel.height);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    for (const control of await toolbar.locator("a, button").all()) {
      const area = (await control.boundingBox())!;
      expect(area.width).toBeGreaterThanOrEqual(44);
      expect(area.height).toBeGreaterThanOrEqual(44);
    }
    const shots = process.env.SITE_DESIGN_SCREENSHOTS;
    if (shots) await page.screenshot({ path: `${shots}/reppu-${width}.png` });
    await page.getByRole("checkbox", { name: /Vettä/ }).check();
    await page.getByRole("checkbox", { name: /Kakkapussit/ }).check();
    if (shots && width === 390)
      await page.screenshot({ path: `${shots}/checked.png` });
    await page.locator("#pack-title").evaluate((el) => el.scrollIntoView());
    await expect
      .poll(async () => (await heading.boundingBox())!.y)
      .toBeGreaterThanOrEqual(box.height - 1);
    await expect(
      page.getByRole("navigation", { name: "Alapalkin navigaatio" }),
    ).not.toBeInViewport();
    if (width === 355) {
      expect(
        (
          await new AxeBuilder({ page })
            .include(".retki-pack-checklist")
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
  });
}

test("a personalized trail card survives a reload, resets changed requirements and downloads without a network", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/guides/retki#retki-reppu");
  const pack = page.getByRole("group", {
    name: "Oma pakkauslista",
    exact: true,
  });
  const button = (name: string) =>
    pack.getByRole("button", { name, exact: true });
  await pack.getByRole("checkbox", { name: /Vettä/ }).check();
  await button("Kaksi koiraa").click();
  await expect(
    pack.getByRole("checkbox", { name: /kaksi kuppia/ }),
  ).not.toBeChecked();
  for (const name of ["Autolla", "Sadetta", "Evästauko"])
    await button(name).click();
  await button("Retken nimi ja oma varuste").click();
  await pack
    .getByLabel("Retken nimi korttiin")
    .fill("Ludon ja Frodon metsäretki");
  await pack.getByLabel("Oma varuste", { exact: true }).fill("Frodon pallo");
  await button("Sulje muokkaus").click();
  await expect(pack.getByRole("checkbox")).toHaveCount(8);
  for (const box of await pack.getByRole("checkbox").all()) await box.check();
  await expect(pack.getByRole("status")).toHaveText("Kaikki mukana");
  await page.reload();
  await expect(pack.getByRole("status")).toHaveText("Kaikki mukana");
  await expect(
    pack.getByRole("checkbox", { name: "Frodon pallo" }),
  ).toBeChecked();
  await button("Nollaa rastit").click();
  await expect(pack.getByRole("status")).toContainText("0 / 8");
  await button("Peru nollaus").click();
  await expect(pack.getByRole("status")).toHaveText("Kaikki mukana");
  await page.context().setOffline(true);
  await button("Tee retkikortti").click();
  const link = pack.getByRole("link", { name: /Lataa retkikortti/ });
  await expect(link).toBeFocused();
  const waiting = page.waitForEvent("download");
  await link.click();
  const download = await waiting;
  expect(download.suggestedFilename()).toBe("retkikortti.png");
  const png = await readFile(await download.path());
  expect(png.toString("ascii", 1, 4)).toBe("PNG");
  expect(png.readUInt32BE(16)).toBe(1080);
  expect(png.readUInt32BE(20)).toBe(1806);
  if (process.env.SITE_DESIGN_SCREENSHOTS)
    await download.saveAs(`${process.env.SITE_DESIGN_SCREENSHOTS}/card.png`);
  await button("Sadetta").click();
  await expect(link).toHaveCount(0);
  await button("Sadetta").click();
  await expect(pack.getByRole("status")).toContainText("7 / 8");
});
