import { test, expect } from "../fixtures/navigation";

// Unlike API fixture tests, this checks a real worker on an isolated local origin.
test.use({ serviceWorkers: "allow" });
test("online navigation replaces old cached HTML and the refreshed page remains available offline", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  const target = "/calculator?vaihe=aikuinen&cachetest=1";
  await page.evaluate(async (path) => {
    const cache = await caches.open("dynamic-v6");
    await cache.put(
      new URL(path, location.origin).href,
      new Response(
        '<!doctype html><html lang="fi"><title>Vanha julkaisu</title><body>Vanhentunut sivu</body></html>',
        { headers: { "Content-Type": "text/html" } },
      ),
    );
  }, target);
  await page.goto(target);
  await expect(
    page.getByRole("heading", {
      name: "Aikuisen koiran ruoka-annos",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText("Vanhentunut sivu", { exact: true })).toHaveCount(
    0,
  );
  try {
    await context.setOffline(true);
    await page.reload();
    await expect(
      page.getByRole("heading", {
        name: "Aikuisen koiran ruoka-annos",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByLabel("Nykyinen paino (kg) *", { exact: true }),
    ).toBeEnabled();
  } finally {
    await context.setOffline(false);
  }
});

test("the guide video plays with an active worker and delivers byte ranges", async ({
  page,
}) => {
  await page.goto("/guides/koiran-puhenapit");
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  await expect(
    page.getByRole("heading", { name: "Ensin sana arjessa, sitten nappiin" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Parhaimmillaan käytössä 42 sanaa" }),
  ).toBeVisible();

  const mp4 = "/media/frodo-puhenappi.mp4";
  const fetchRange = () =>
    page.evaluate(async (path) => {
      const response = await fetch(path, { headers: { Range: "bytes=0-1" } });
      return {
        status: response.status,
        range: response.headers.get("Content-Range"),
        length: (await response.arrayBuffer()).byteLength,
      };
    }, mp4);

  const range = await fetchRange();
  expect(range).toMatchObject({ status: 206, length: 2 });
  expect(range.range).toMatch(/^bytes 0-1\/\d+$/);

  await page.evaluate(async (path) => {
    const cache = await caches.open("dynamic-v6");
    await cache.put(
      new URL(path, location.origin).href,
      new Response("Stale media"),
    );
  }, mp4);
  expect(await fetchRange()).toEqual(range);

  const clip = page.locator("video");
  await expect(clip).toBeVisible();
  await clip.evaluate(async (element: HTMLVideoElement) => {
    element.muted = true;
    await element.play();
  });
  await expect
    .poll(() =>
      clip.evaluate((element: HTMLVideoElement) => element.currentTime),
    )
    .toBeGreaterThan(0.1);
  await expect(
    page.getByRole("link", { name: /Avaa video suoraan/ }),
  ).toHaveAttribute("href", mp4);
});
