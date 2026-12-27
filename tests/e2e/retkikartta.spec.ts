import { expect, test } from "../fixtures/navigation";

test("the trail follows the reader both ways and stays visible when paused", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/guides/retki#retki-alku");
  const map = page.locator("#retkikartta");
  const landscape = map.locator(".retki-stage-art");
  const dusk = () => landscape.evaluate(el => Number(getComputedStyle(el).getPropertyValue("--dusk")));
  const stops = map.getByRole("list", { name: "Retken vaiheet" }).getByRole("link");
  await expect(stops).toHaveCount(4);
  for (const stop of await stops.all()) await expect(stop).toBeInViewport({ ratio: 0.99 });
  await stops.last().click();
  await expect(stops.last()).toHaveAttribute("aria-current", "step");
  await expect.poll(dusk).toBe(1);
  await stops.nth(1).click();
  await expect.poll(dusk).toBe(0);
  await expect(stops.nth(1)).toHaveAttribute("aria-current", "step");

  const height = await landscape.evaluate(el => el.clientHeight);
  await map.getByRole("button", { name: "Liike pois" }).click();
  await expect(landscape).toBeInViewport({ ratio: 0.99 });
  expect(await landscape.evaluate(el => el.clientHeight)).toBe(height);
  await expect(map.locator(".retki-map-light")).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 800 });
  await map.getByRole("button", { name: "Liike päälle" }).click();
  await stops.last().click();
  await expect.poll(dusk).toBe(1);
  const paw = await map.locator(".retki-map-light").boundingBox();
  const lantern = await stops.last().boundingBox();
  expect(Math.abs(paw!.x + paw!.width / 2 - lantern!.x - lantern!.width / 2)).toBeLessThan(2);
});

test("the home page and guides open the story map directly with motion reduced", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const from of ["/", "/guides"]) {
    await page.goto(from);
    await page.getByRole("link", { name: "Avaa tarinakartta" }).click();
    await expect(page).toHaveURL(/\/guides\/retki#retkikartta$/);
    const map = page.locator("#retkikartta");
    await expect(map.locator(".retki-stage-art")).toBeInViewport({ ratio: 0.99 });
    await expect(map.locator(".retki-map-light")).toHaveCount(0);
    await map.getByRole("link", { name: "02: Reppu mukaan" }).click();
    await expect(map.getByRole("button", { name: "Etapit 2/4" })).toBeVisible();
    await map.getByRole("button", { name: "Liike päälle" }).click();
    await map.getByRole("button", { name: "Liike pois" }).click();
    await expect(map.getByRole("button", { name: "Etapit 2/4" })).toBeVisible();
    const label = page.getByRole("heading", { name: "Vielä vesikuppi." });
    await expect(label).toBeInViewport({ ratio: 0.99 });
    expect(await label.evaluate(el => el.getBoundingClientRect().top))
      .toBeGreaterThanOrEqual(await map.evaluate(el => el.getBoundingClientRect().bottom));
  }
});
