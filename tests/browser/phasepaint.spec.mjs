import { expect, test } from "@playwright/test";

test("the four panes light in order while the mullions stay dark", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/phasepaint/");
  const demo = page.locator("phasepaint-lantern");
  const button = demo.getByRole("button");
  const range = demo.getByRole("slider");
  await expect(button).toHaveText("Play");
  await expect(range).toHaveValue("72");
  const samples = () =>
    demo
      .locator("canvas")
      .first()
      .evaluate((canvas) => {
        const ctx = canvas.getContext("2d");
        return [1447, 1460, 1475, 1494, 1453, 1470, 1488].map(
          (x) => ctx.getImageData(x, 95, 1, 1).data[1],
        );
      });
  const expected = [
    [72, [255, 235, 174, 86]],
    [78, [235, 255, 235, 117]],
    [84, [174, 235, 255, 174]],
    [0, [86, 117, 174, 255]],
    [48, [86, 76, 74, 74]],
  ];
  for (const [tick, glass] of expected) {
    await range.fill(String(tick));
    expect(await samples()).toEqual([...glass, 5, 5, 5]);
  }
  await button.click();
  await expect(button).toHaveText("Pause");
  await expect(range).not.toHaveValue("48");
  await range.fill("72");
  await expect(button).toHaveText("Play");
  await expect(range).toHaveValue("72");
  await page.setViewportSize({ width: 320, height: 680 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the painting stands alone without dead controls", async ({ page }) => {
    await page.goto("/projects/phasepaint/");
    const demo = page.locator("phasepaint-lantern");
    await expect(demo.locator("img")).toBeVisible();
    await expect(demo.locator("canvas").first()).toBeHidden();
    await expect(demo.locator(".detail")).toBeHidden();
    await expect(
      demo.getByRole("link", { name: "Play the full painting" }),
    ).toBeVisible();
  });
});

test("River hours keeps a shared moment local and rejects damaged paint", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 680 });
  const packs = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".lfd")) packs.push(r.url());
  });
  await page.goto("/projects/phasepaint/");
  expect(packs).toHaveLength(0);
  await page
    .getByRole("link", { name: "Open River hours", exact: true })
    .click();
  const main = page.locator("main");
  await expect(main).toBeVisible();
  expect(packs).toHaveLength(1);
  await expect(page.locator("#pause")).toHaveText("Play");
  await expect(page.locator("meter")).toHaveCount(5);
  const frame = () => page.locator("#water").evaluate((c) => c.toDataURL());
  const start = await frame();
  await page.locator("#light").selectOption("120");
  await page.locator("#day").fill("60000");
  await page.locator("#later").click();
  const night = await frame();
  expect(night === start).toBe(false);
  expect(packs).toHaveLength(1);
  await page.locator("#share").click();
  await expect(page.locator("#warning")).toHaveText("View link copied.");
  const link = await page.evaluate(() => window.navigator.clipboard.readText());
  expect(link.length).toBeLessThan(512);
  await page.goto("about:blank");
  await page.goto(link);
  await expect(page.locator("#time")).toContainText("Day 46");
  expect((await frame()) === night).toBe(true);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.goto(link.split("#")[0] + "#bad");
  await expect(page.locator("#warning")).toContainText("Invalid view");
  await page.route("**/*.lfd", (route) => route.fulfill({ body: "damaged" }));
  await page.reload();
  await expect(page.locator("#warning")).toContainText("Damaged file");
  await expect(main).toBeHidden();
});

test("the inline waterfall matches native poses and runs only while visible", async ({
  page,
}) => {
  const packs = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".lfd")) packs.push(r.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/phasepaint/#river-hours");
  const demo = page.locator("phasepaint-river");
  const mode = (name) => demo.getByRole("button", { name, exact: true });
  const range = demo.getByRole("slider");
  await expect(mode("Play")).toBeVisible();
  expect(packs).toHaveLength(0);
  async function digest() {
    return demo.locator("canvas").evaluate(async (c) => {
      const rgba = c.getContext("2d").getImageData(0, 0, 320, 180).data;
      const hash = await window.crypto.subtle.digest("SHA-256", rgba);
      return Array.from(new Uint8Array(hash), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("");
    });
  }
  // A fragment jump can move during layout. Playwright can fill an offscreen
  // range, but the painting intentionally defers drawing until visible.
  await page.evaluate(() =>
    window.customElements.whenDefined("phasepaint-river").then(() => true),
  );
  await range.scrollIntoViewIfNeeded();
  await expect(range).toBeInViewport();
  // Native Blood --draw-phases at tick 24, then tick 24 on just the third clock.
  await range.fill("2000");
  const normal =
    "62d8f4e30e44f9f5e1a78090d2863f1afecbd3e63f0443712cfa31c742cb30e3";
  await expect.poll(digest).toBe(normal);
  await mode("One current").click();
  await expect
    .poll(digest)
    .toBe("4959d06807ec66c31bce360d4a3bc1fa1a1b8c064dc27d405cab080b678fa3ab");
  await mode("Light alone").click();
  await range.fill("0");
  const noon =
    "712fc0de105e4cbb17dc2a11e612e47f731c4351e86b42421f71eef501726e59";
  await expect.poll(digest).toBe(noon);
  await range.fill("12000");
  await expect.poll(digest).not.toBe(noon);
  const night = await digest();
  await mode("Noon and midnight").click();
  await range.fill("0");
  await expect.poll(digest).not.toBe(night);
  expect(await digest()).not.toBe(noon);
  await mode("All currents").click();
  await range.fill("2000");
  await expect.poll(digest).toBe(normal);
  expect(packs).toHaveLength(1);
  await mode("Play").click();
  await expect.poll(digest).not.toBe(normal);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(mode("Play")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 680 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test("Current brush edits, reopens and exports the water locally", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 880 });
  await page.goto("/projects/phasepaint/");
  await page
    .getByRole("link", { name: "Paint the waterfall in Current brush" })
    .click();
  await expect(page.locator("#reports button")).toHaveCount(4);
  const canvas = page.locator("#canvas");
  await canvas.press("Enter");
  await expect(page.locator("#undo")).toBeEnabled();
  await page.locator("#review").click();
  await expect(page.locator("#witness")).toBeVisible();
  const save = page.waitForEvent("download");
  await page.locator("#save").click();
  const edits = await (await save).path();
  await page.reload();
  await expect(page.locator("#undo")).toBeDisabled();
  await expect(page.locator("main")).toBeVisible();
  await page.locator("#file").setInputFiles(edits);
  await expect(page.locator("#status")).toHaveText("Edits restored.");
  const output = page.waitForEvent("download");
  await page.locator("#export").click();
  expect((await output).suggestedFilename()).toBe("demo.qfp.gz");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
