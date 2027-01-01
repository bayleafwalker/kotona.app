import { test, expect } from "@playwright/test";

const gallery = "/showcases/";
const pixels = (canvas) => canvas.evaluate((item) => item.toDataURL());

test("filters preserve direct links, including every note-bound experiment", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 730 });
  await page.goto(gallery);
  const filters = page.getByRole("group", { name: "Filter showcases" });
  await filters.getByRole("button", { name: "Experiments" }).click();
  await expect(page.locator("#last-collection")).toBeHidden();
  await expect(page.locator("#day-at-the-mill")).toBeVisible();
  for (const id of [
    "queue-study",
    "spa-week",
    "three-clocks",
    "decimal-iron-replay",
    "take-my-shift",
    "fab-orders",
  ]) {
    await expect(page.locator("#" + id)).toHaveAttribute(
      "href",
      /^\/notes\/.+\/#exhibit$/,
    );
  }
  await filters.getByRole("button", { name: "Tours" }).click();
  await page.reload();
  await expect(page.locator("#snapshot a")).toHaveCount(4);
  await expect(page.locator("#studio")).toBeHidden();
  const map = page.locator(".showcase-overview");
  await expect(map.locator('a[href^="/map/#topic-"]')).toHaveCount(6);
  await expect(map.locator('a[href="/map/"]')).toBeVisible();
  await expect(page.locator("#workshop")).toBeVisible();
  await expect(page.locator("#night-mail")).toContainText("WebGL2");
  await expect(page.locator("#night-mail + a")).toHaveAttribute(
    "href",
    "/notes/who-pays-for-the-view-from-the-train/",
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.goto(gallery + "?kind=tour#last-collection");
  await expect(page.locator("#last-collection")).toBeVisible();
});

test("one preview runs at a time and the note, slide and viewer receive the same held frame", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(gallery);
  const post = page.locator("#last-collection");
  const ferry = page.locator("#last-ferry");
  await expect(page.locator(".showcase-card canvas:visible")).toHaveCount(0);
  await post
    .getByRole("button", { name: "Preview The Last Collection" })
    .click();
  await expect(post.locator("canvas")).toBeVisible();
  await post.getByRole("button", { name: "Pause The Last Collection" }).click();
  await post.getByRole("button", { name: "Step 0.1 s" }).click();
  await expect(post.locator(".showcase-reading")).toHaveText(
    "10.1 s · 49 waiting",
  );
  const paused = await pixels(post.locator("canvas"));
  const state = (await post.locator(".showcase-slide").getAttribute("href"))
    .split("/")
    .at(-1);
  expect(state).toMatch(/^p0\.101h\.\d+\.\d+$/);
  await expect(post.locator(".showcase-open")).toHaveAttribute(
    "href",
    "/phasepaint/painting/#station/" + state + "/post",
  );
  await post.locator(".showcase-context").click();
  const figure = page.locator("#sorting-office");
  await expect(figure.locator("canvas")).toBeVisible();
  expect(await pixels(figure.locator("canvas"))).toEqual(paused);
  await figure.locator(".gallery-link").click();
  await expect(post.locator("canvas")).toBeVisible();
  expect(await pixels(post.locator("canvas"))).toEqual(paused);
  await ferry.getByRole("button", { name: "Preview Last Ferry" }).click();
  await ferry.getByRole("button", { name: "Hold ferry" }).click();
  await expect(ferry.locator(".showcase-slide")).toHaveAttribute(
    "href",
    /#ferry\/0\.\d+h\.\d+\.\d+$/,
  );
  await expect(post.locator("canvas")).toBeHidden();
  await expect(post.locator("img")).toBeVisible();
  await page
    .getByRole("group", { name: "Filter showcases" })
    .getByRole("button", { name: "Tools" })
    .click();
  await expect(page.locator(".showcase-card canvas:not([hidden])")).toHaveCount(
    0,
  );
});

test("a reduced-motion visit keeps a shared preview on its poster until requested", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const assets = [];
  page.on("request", (request) => {
    if (
      /\/phasepaint\/assets\/(figure-|life-|station-.*qfp)/.test(request.url())
    )
      assets.push(request.url());
  });
  await page.goto(gallery + "?view=p0.101h.0.0#last-collection");
  const post = page.locator("#last-collection");
  await expect(post.locator(".showcase-toggle")).toBeVisible();
  await expect(post.locator("canvas")).toBeHidden();
  expect(assets).toHaveLength(0);
  await post.locator(".showcase-toggle").click();
  await expect(post.locator(".showcase-reading")).toHaveText(
    "10.1 s · 49 waiting",
  );
  await expect(post.locator(".showcase-slide")).toHaveAttribute(
    "href",
    "/phasepaint/#post/p0.101h.0.0",
  );
});

test("gallery works without scripting", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(gallery);
  await expect(page.locator(".showcase-filters")).toBeHidden();
  await expect(page.locator("#last-collection .showcase-open")).toHaveAttribute(
    "href",
    "/phasepaint/painting/#station",
  );
  await expect(page.locator("#snapshot")).toBeVisible();
  await expect(page.locator("#take-my-shift")).toBeVisible();
  await page.close();
});

test("a failed preview leaves the static artwork and working links", async ({
  page,
}) => {
  await page.route("**/phasepaint/assets/figure-*.js", (route) =>
    route.abort(),
  );
  await page.goto(gallery);
  const post = page.locator("#last-collection");
  await post.locator(".showcase-toggle").click();
  await expect(post.getByRole("status")).toContainText("couldn’t start");
  await expect(post.locator("img")).toBeVisible();
  await expect(post.locator(".showcase-slide")).toHaveAttribute(
    "href",
    "/phasepaint/#post",
  );
  await expect(post.locator(".showcase-open")).toHaveAttribute(
    "href",
    "/phasepaint/painting/#station",
  );
});
