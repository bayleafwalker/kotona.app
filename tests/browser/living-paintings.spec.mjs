import { expect, test } from "@playwright/test";

// Full UHD RGBA from the independent native host at samples zero and 617.
for (const [slug, start, later] of [
  [
    "after-the-rain",
    "bfa9c344b715766f3d96af0b41051393c8b19019c98a2c0d91c6b944a9a531da",
    "ed885ffb86e953f825b47f793602c39c70df280c64d560930f3fae254a5c05b7",
  ],
  [
    "the-cobalt-hour",
    "4672059bed477a8bace0faabcecff49cb07ec6616eab49138b5db63c6a647827",
    "94f2cb0c68f55bb8b701801f9c42c2fe4f34841f70794e31370f4bbc8b53d848",
  ],
]) {
  test(
    slug + " matches native through offline seek and return",
    async ({ page, context }) => {
      test.setTimeout(90000);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/notes/where-the-raindrop-lands/");
      await page
        .locator('a[href="/paintings/' + slug + '/"]')
        .first()
        .click();
      await expect(page.locator("#play")).toBeEnabled({ timeout: 45000 });
      await context.setOffline(true);
      for (const [sample, expected] of [
        [0, start],
        [617, later],
        [0, start],
      ]) {
        const result = await page.evaluate(async (n) => {
          const input = document.querySelector("input");
          input.value = String(n);
          input.dispatchEvent(new window.Event("input"));
          const ctx = document.querySelector("canvas").getContext("2d");
          const digest = await window.crypto.subtle.digest(
            "SHA-256",
            ctx.getImageData(0, 0, 3840, 2160).data,
          );
          return Array.from(new Uint8Array(digest), (byte) =>
            byte.toString(16).padStart(2, "0"),
          ).join("");
        }, sample);
        expect(result).toBe(expected);
      }
      await page.setViewportSize({ width: 3440, height: 1440 });
      await page.locator("#full").click();
      const painting = page.locator("canvas:fullscreen");
      await expect(painting).toHaveCSS("object-fit", "cover");
      await expect(painting).toHaveCSS("background-image", "none");
      await painting.click();
      await expect(painting).toHaveCSS("object-fit", "contain");
      await page.keyboard.press("f");
      await expect(painting).toHaveCSS("object-fit", "cover");
      await page.evaluate(() => document.exitFullscreen());
      await page.locator("#play").click();
      await page.waitForFunction(
        () => Number(document.querySelector("input").value) > 2,
      );
    },
  );
}

test("the note animates only visible paintings and preserves manual pauses", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 860, height: 660 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const loaded = [];
  page.on("request", (r) => {
    if (r.url().includes("/reading/")) loaded.push(r.url());
  });
  await page.goto("/notes/where-the-raindrop-lands/");
  const print = (slug) => page.locator('[data-print="' + slug + '"]');
  const rain = print("after-the-rain"),
    fire = print("the-cobalt-hour");
  for (const box of [rain, fire]) {
    await box.scrollIntoViewIfNeeded();
    const canvas = box.locator("canvas");
    await expect(canvas).toBeVisible({ timeout: 30000 });
    const sample = () => canvas.getAttribute("data-sample");
    const first = await sample();
    await expect.poll(sample).not.toBe(first);
    if (box === rain)
      expect(
        loaded.filter((url) => url.includes("the-cobalt-hour")),
      ).toHaveLength(0);
    await box.locator("button").click();
    await expect(box.locator("button")).toHaveText("Play");
    const paused = await sample();
    await page.waitForTimeout(200);
    expect(await sample()).toBe(paused);
    await box.locator("button").click();
    await expect.poll(sample).not.toBe(paused);
  }
  const stopped = await rain.locator("canvas").getAttribute("data-sample");
  await page.waitForTimeout(250);
  expect(await rain.locator("canvas").getAttribute("data-sample")).toBe(
    stopped,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(fire.locator("button")).toHaveText("Play");
});

test("reduced motion keeps both posters until the reader chooses play", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const requests = [];
  page.on("request", (r) => {
    if (r.url().includes("/reading/")) requests.push(r.url());
  });
  await page.goto("/notes/where-the-raindrop-lands/");
  for (const title of ["After the Rain", "The Cobalt Hour"]) {
    const button = page.getByRole("button", {
      name: "Play " + title,
      exact: true,
    });
    await button.scrollIntoViewIfNeeded();
    await expect(button).toBeVisible();
  }
  expect(requests).toHaveLength(0);
  await page
    .getByRole("button", { name: "Play The Cobalt Hour", exact: true })
    .click();
  await expect(
    page.locator('[data-print="the-cobalt-hour"] canvas'),
  ).toBeVisible({ timeout: 30000 });
});

test("reading editions match native UHD pixel centres at the loop seam", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/notes/where-the-raindrop-lands/");
  const hashes = await page.evaluate(async () => {
    const result = [];
    for (const slug of ["after-the-rain", "the-cobalt-hour"]) {
      const worker = new window.Worker("/paintings/uhd/reading-worker.mjs", {
        type: "module",
      });
      for (const sample of [3598, 0]) {
        const buffer = await new Promise((resolve, reject) => {
          worker.onerror = reject;
          worker.onmessage = ({ data }) =>
            data.error ? reject(new Error(slug)) : resolve(data.buffer);
          worker.postMessage({
            slug,
            sample,
            buffer: new ArrayBuffer(960 * 540 * 4),
          });
        });
        const digest = await window.crypto.subtle.digest("SHA-256", buffer);
        result.push(
          Array.from(new Uint8Array(digest), (n) =>
            n.toString(16).padStart(2, "0"),
          ).join(""),
        );
      }
      worker.terminate();
    }
    return result;
  });
  expect(hashes).toEqual([
    "8ae33d0f0f100b5b000d70641f2d604e02991d650bf81fe6c5e89c248794ce0a",
    "26b70d031da500992425ec038d5d4b55a2462185d2087d1e4bd6a30b8a171e1f",
    "35340d6ea5189cbf59781bd6acf18a8c07a4dd6e85c0dcbd041e61ac772be67e",
    "e668984e42f509602f82947ee4da24c2d7c94275d5555992b6e51d6b966634b5",
  ]);
});

test("the note compares measured changes and update areas at both ends of a turn", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/notes/where-the-raindrop-lands/");
  const panel = page.locator(".print-footprint");
  await panel.scrollIntoViewIfNeeded();
  const labels = panel.locator("strong");
  for (const [scene, sample, count, area] of [
    ["after-the-rain", "617", 85454, 8248320],
    ["after-the-rain", "0", 85039, 8172720],
    ["the-cobalt-hour", "0", 247626, 2860527],
    ["the-cobalt-hour", "617", 368058, 2434176],
  ]) {
    await panel.getByLabel("Painting", { exact: true }).selectOption(scene);
    await panel.getByLabel("Transition").selectOption(sample);
    await expect(labels).toHaveText(
      [count, area].map((n) => ((100 * n) / 8294400).toFixed(2) + "%"),
    );
    await expect(panel).not.toHaveAttribute("aria-busy", "true");
    const canvas = panel.locator("canvas").first();
    const frame = () => canvas.evaluate((c) => c.toDataURL());
    const before = await frame();
    await canvas.click();
    await expect(panel.getByRole("button")).toHaveText("Whole frame");
    expect(await frame()).not.toBe(before);
    await panel.getByRole("button").click();
    expect(await frame()).toBe(before);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});
