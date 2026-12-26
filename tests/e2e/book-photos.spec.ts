import sharp from "sharp";
import { expect, test } from "../fixtures/navigation";

const original = /\/editorial-(sand|ball|snow)(?:-[\w-]+)?\.webp$/;

test("the selected photo stays visible on mobile when the originals fail", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 730 });
  await page.route(original, route => route.abort());
  await page.goto("/puppy-book-landing");
  await page.getByRole("button", { name: "Jatka ilman analytiikkaa" }).click();
  const picker = page.locator(".book-spread-picker");
  await picker.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const photos = new Set<string>();
  for (const [label, alt] of [
    ["Hiekka", "Pentu seisoo hiekalla"],
    ["Pallo", "vihreä pallo"],
    ["Lumi", "Kaksi koiraa"],
  ]) {
    await picker.getByRole("button", { name: label, exact: true }).click();
    const photo = picker.getByRole("img", { name: new RegExp(alt) });
    await expect(photo).toBeInViewport();
    await photo.evaluate((img: HTMLImageElement) => img.decode());
    photos.add(await photo.evaluate((img: HTMLImageElement) => img.currentSrc));
    // Measure the actual painted area. A blank photo frame can still pass a visibility check.
    const { channels } = await sharp(await photo.screenshot()).stats();
    expect(channels[1].stdev).toBeGreaterThan(15);
  }
  expect(photos.size).toBe(3);
});

test("a late original cannot cover a newer spread", async ({ page }) => {
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route(original, async route => {
    if (route.request().url().includes("editorial-ball")) await delayed;
    await route.continue();
  });
  await page.setViewportSize({ width: 393, height: 730 });
  await page.goto("/puppy-book-landing");
  await page.getByRole("button", { name: "Jatka ilman analytiikkaa" }).click();
  const picker = page.locator(".book-spread-picker");
  await picker.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const request = page.waitForRequest(req => req.url().includes("editorial-ball") && original.test(req.url()));
  await picker.getByRole("button", { name: "Pallo", exact: true }).click();
  await request;
  await picker.getByRole("button", { name: "Lumi", exact: true }).click();
  release();
  await expect(picker.locator(".editorial-original-ready")).toHaveAttribute("src", /editorial-snow/);
  await expect(picker.getByRole("img", { name: /Kaksi koiraa/ })).toBeVisible();
});
