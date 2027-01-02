import { expect, test } from "@playwright/test";

const pixels = (canvas) => canvas.evaluate((c) => c.toDataURL());

test("a stopped lake resumes on request, supports weather and remembers a pause", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let requests = 0;
  page.on("request", (r) => {
    if (r.url().includes("blue-hour.qfp.gz")) requests++;
  });
  await page.goto("/");
  const scene = page.locator("[data-lake]");
  const canvas = scene.locator("canvas");
  await expect(scene.getByRole("button", { name: "Play scene" })).toBeVisible();
  expect(requests).toEqual(0);
  await scene.getByRole("button", { name: "Play scene" }).click();
  await expect(canvas).toBeVisible();
  const first = await pixels(canvas);
  await expect.poll(() => pixels(canvas)).not.toBe(first);
  await scene.locator("summary").click();
  for (const name of ["Water", "Stars & smoke", "Fireflies"])
    await scene.getByLabel(name).uncheck();
  await scene.getByRole("button", { name: "Pause scene" }).click();
  const held = await pixels(canvas);
  await scene.getByLabel("Rain").check();
  await expect.poll(() => pixels(canvas)).not.toBe(held);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/notes/how-long-is-a-painting/");
  await expect(page.getByRole("button", { name: "Play scene" })).toBeVisible();
  await expect(page.locator("[data-lake] canvas")).toBeHidden();
  expect(requests).toEqual(1);
});

test("the scene keeps its poster and links if the worker fails", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.route("**/lake-worker.mjs", (r) => r.abort());
  await page.goto("/");
  const scene = page.locator("[data-lake]");
  await expect(scene.getByRole("status")).toHaveText("Still image");
  await expect(scene.locator("img")).toBeVisible();
  await scene.getByRole("link", { name: "Open Blue hour" }).click();
  await expect(page.locator("h1")).toHaveText("Blue hour");
});

test("archive views preserve project, state and search on reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/notes/");
  const form = page.locator(".archive-filters");
  const rows = page.locator("[data-month] .entry-card:visible");
  const historical = page.locator(
    '.entry-card:not([data-lifecycle="current"])',
  );
  const current = await rows.count();
  expect(current).toBeGreaterThan(0);
  await expect(historical.first()).toBeHidden();
  await form.getByRole("button", { name: "Historical" }).click();
  await expect(rows).toHaveCount(await historical.count());
  await expect(page.locator(".archive-history").first()).toBeVisible();
  await form.getByRole("button", { name: "Interactive" }).click();
  await expect(rows).toHaveCount(await page.locator(".archive-try").count());
  await form.getByRole("button", { name: "All notes" }).click();
  await expect(rows).toHaveCount(current + (await historical.count()));
  await form.locator("[name=project]").selectOption("phasepaint");
  await form.getByRole("searchbox").fill("painting");
  await page.reload();
  await expect(form.locator("[name=project]")).toHaveValue("phasepaint");
  await expect(form.getByRole("searchbox")).toHaveValue("painting");
  await expect(rows.first()).toBeVisible();
  for (const row of await rows.all())
    await expect(row).toHaveAttribute("data-projects", /phasepaint/);
  await form.getByRole("searchbox").fill("zzw9zz-no-such-topic");
  await expect(rows).toHaveCount(0);
  await expect(form.getByRole("status")).toContainText("No notes");
  await form.getByRole("button", { name: "Reset filters" }).click();
  await expect(rows).toHaveCount(current);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test("search opens on demand and keeps a query when switching to Explore", async ({
  page,
}) => {
  let requested = false;
  page.on("request", (r) => {
    if (r.url().endsWith("/search.json")) requested = true;
  });
  await page.goto("/about/");
  expect(requested).toBe(false);
  await page.keyboard.press("/");
  const finder = page.getByRole("dialog");
  const field = finder.getByRole("searchbox");
  await expect(field).toBeFocused();
  await field.fill("Blue hour");
  await expect(
    finder.getByRole("link", { name: /Blue hour/i }),
  ).toHaveAttribute("href", "/showcases/#blue-hour");
  await field.fill("binding planning documents to tracked work items");
  await expect(finder.locator("li a").first()).toHaveAttribute(
    "href",
    "/notes/the-ref-nobody-adds/",
  );
  await finder.locator(".finder-link").click();
  await expect(page.getByRole("searchbox")).toHaveValue(
    "binding planning documents to tracked work items",
  );
  await expect(
    page.locator("[data-knowledge-results-list] li a").first(),
  ).toHaveAttribute("href", "/notes/the-ref-nobody-adds/");
  await page.getByRole("link", { name: "Search and explore" }).click();
  await expect(finder).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(finder).toBeHidden();
});

test("night and paper apply across the catalogue and the new guide is listed", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("[data-theme-toggle]").click();
  await page.goto("/showcases/?kind=talk");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "paper");
  await expect(
    page.locator("#how-phasepaint-works .showcase-open"),
  ).toHaveAttribute("href", "/how-phasepaint-works/");
  await expect(page.locator("#last-crossing")).toBeVisible();
});

test("the lake and technical identifiers stay inside narrow screens", async ({
  page,
}) => {
  for (const [width, path] of [
    [768, "/showcases/blue-hour/"],
    [320, "/notes/the-node-remembers-what-git-does-not/"],
    [320, "/notes/the-queue-was-never-the-hard-part/"],
    [320, "/notes/agent-systems-what-is-ready-to-rely-on/"],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBeLessThanOrEqual(width);
  }
});

test("search accepts shifted slash on a Finnish layout and leaves typing alone", async ({
  page,
}) => {
  await page.goto("/about/");
  const finder = page.locator("#finder");
  const slash = {
    key: "/",
    code: "Digit7",
    shiftKey: true,
    bubbles: true,
    cancelable: true,
  };
  await page.locator("body").dispatchEvent("keydown", { ...slash, key: "?" });
  await expect(finder).toBeHidden();
  await page.locator("body").dispatchEvent("keydown", slash);
  await expect(finder.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await page.goto("/explore/");
  const input = page.locator("input[name=knowledge-search]");
  await input.focus();
  await input.dispatchEvent("keydown", slash);
  await expect(finder).toBeHidden();
  await expect(input).toBeFocused();
});
