import { test, expect } from "@playwright/test";
import { URL } from "node:url";

const project = "/projects/phasepaint/";
const note = "/notes/what-keeps-moving-when-the-slide-changes/";
const talk = "/phasepaint/";
const picture = (canvas) => canvas.evaluate((c) => c.toDataURL());
async function posterPixels(img) {
  img.loading = "eager";
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  canvas.getContext("2d").drawImage(img, 0, 0);
  return canvas.toDataURL();
}
const count = (canvas) =>
  canvas.evaluate((c) => {
    const ctx = c.getContext("2d");
    let full = 0;
    for (let n = 0; n < 60; n++) {
      const [r, g, b] = ctx.getImageData(
        19 + 9 * (n % 10),
        38 + 9 * Math.floor(n / 10),
        1,
        1,
      ).data;
      if (r === 255 && g === 239 && b === 182) full++;
    }
    return full;
  });

for (const width of [320, 980, 1440]) {
  test(`the project offers five routes through Phasepaint at ${width}px`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 800 });
    await page.goto(project);
    await expect(page.locator("h1")).toHaveText("Phasepaint");
    await expect(page.locator(".content-summary")).toHaveText(
      "Pictures you can keep directing after they're drawn.",
    );
    const browse = page.getByRole("navigation", { name: "Explore Phasepaint" });
    const labels = ["Experience", "Create", "Embed", "Understand", "Research"];
    await expect(browse.locator("strong")).toHaveText(labels);
    await expect(page.locator(".prose h2")).toHaveText(labels);
    for (const title of labels) {
      const id = title.toLowerCase();
      await browse.locator('a[href="#' + id + '"]').click();
      await expect(page.locator(".prose h2#" + id)).toBeInViewport();
    }
    const text = await page.locator(".prose").innerText();
    for (const name of [
      "Phasepaint Studio",
      "Phasepaint Present",
      "Phasepaint Player",
      "Phasepaint SDK",
      "Phaseblood",
      "Lifeblood",
    ])
      expect(text).toContain(name);
    await expect(
      page
        .locator('.prose a[href="https://github.com/bayleafwalker/rillpaint"]')
        .first(),
    ).toHaveText("Rillpaint");
    const releases = "https://github.com/bayleafwalker/phasepaint/releases";
    await expect(
      page.getByRole("link", { name: /Download the talk and editor/ }),
    ).toHaveAttribute(
      "href",
      releases + "/download/present-harbour-2027-01-01/Phasepaint-Present.zip",
    );
    await expect(
      page.getByText("Harbour.phasepaint.json", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Drawing desk and laboratory" }),
    ).toHaveAttribute("href", releases + "/tag/editions-2027-01-01");
    await page.locator(".project-record summary").click();
    await expect(page.locator(".project-record .link-row")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}

test("public controls and captions use the application names", async ({
  page,
}) => {
  await page.goto(talk);
  await expect(page).toHaveTitle(/Phasepaint Present/);
  await page.locator("#inside").click();
  await expect(page.locator("#panel")).toContainText("Phasepaint Player");
  expect(await page.locator("#panel").innerText()).not.toMatch(
    /\b(?:Blood|Lifeblood|Phaseblood)\b/i,
  );
  await page.locator(".snapshot summary").click();
  await expect(page.locator(".snapshot")).toContainText("Lifeblood");
  await expect(page.locator(".snapshot")).toContainText("Phaseblood");
  const captions = await page
    .locator("#book")
    .evaluate((book) => JSON.parse(book.textContent).slides.map((s) => s.body));
  for (const body of captions)
    expect(body).not.toMatch(/\b(?:Blood|Lifeblood|Phaseblood)\b/i);
  await page.goto(talk + "painting/");
  await expect(page).toHaveTitle(/Phasepaint Player/);
});

test("the article, slide and standalone painting open the same recorded frame", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(note);
  const study = page.locator("phasepaint-figure");
  const frame = study.locator("canvas");
  await study.scrollIntoViewIfNeeded();
  await expect(frame).toBeVisible();
  expect(await count(frame)).toEqual(57);
  await study.getByRole("slider").fill("101");
  await expect(study.locator(".reading")).toHaveText("10.1 s · 49 waiting");
  expect(await count(frame)).toEqual(49);
  const here = await picture(frame);
  await expect(study.locator(".visit")).toHaveAttribute(
    "href",
    talk + "#post/p0.101h.0.0",
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await study.locator(".visit").click();
  const canvas = page.locator('canvas[data-work="station"]');
  await expect(canvas).toBeVisible();
  expect(await picture(canvas)).toEqual(here);
  await expect(page.locator(".reading")).toHaveText("10.1 s · 49 waiting");
  await page.locator("#painting").click();
  await expect(page).toHaveURL(
    /\/phasepaint\/painting\/#station\/p0\.101h\.0\.0\/post$/,
  );
  await expect(canvas).toBeVisible();
  expect(await picture(canvas)).toEqual(here);
  await page.locator("#return").click();
  await expect(page.locator("#count")).toHaveText("4 / 7");
  expect(await picture(canvas)).toEqual(here);
});

test("the project can hold the ferry and pass the remaining motion to the talk", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(project);
  const study = page.locator("#last-ferry");
  await study.scrollIntoViewIfNeeded();
  const frame = study.locator("canvas");
  await expect(frame).toBeVisible();
  await study.getByRole("button", { name: "Hold ferry" }).click();
  const link = study.locator(".visit");
  await expect(link).toHaveAttribute("href", /#ferry\/0\.\d+h\.\d+\.\d+$/);
  const position = (await link.getAttribute("href")).split(".")[1].slice(0, -1);
  const before = await picture(frame);
  await expect
    .poll(async () => (await picture(frame)) === before)
    .toEqual(false);
  await link.click();
  await expect(page.locator('canvas[data-work="ferry"]')).toBeVisible();
  await expect(page.locator(".drive")).toHaveText("Run ferry");
  await expect(page.getByRole("slider")).toHaveValue(position);
  await page.locator("#next").click();
  await expect(page.locator("h1")).toHaveText("Where does the light go?");
  await expect(page.getByRole("slider")).toHaveValue(position);
});

test("the project and diagram share the exact first pickup and a reader's new view", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  const media = [];
  page.on("request", (r) => {
    if (/\.(wasm|qfp\.gz)$/.test(r.url()))
      media.push(new URL(r.url()).pathname);
  });
  await page.goto(project);
  const figure = page.locator("#evening-post");
  await figure.scrollIntoViewIfNeeded();
  const frame = figure.locator("canvas");
  await expect(frame).toBeVisible();
  expect(media.some((s) => s.startsWith("/which-letter/counter-"))).toBe(true);
  const engines = media.filter((s) => s.endsWith(".wasm"));
  expect(engines.length).toBeGreaterThan(0);
  expect(engines.every((s) => s.startsWith("/phasepaint/assets/life-"))).toBe(
    true,
  );
  const first = await picture(frame);
  const poster = await figure.locator("img").evaluate(posterPixels);
  expect(first).toBe(poster);
  const slider = figure.getByRole("slider", { name: "Upper belt position" });
  await expect(slider).toHaveValue("14");
  await slider.fill("168");
  await expect(figure.locator(".reading")).toHaveText("Pick 8 of 8");
  const aligned = await picture(frame);
  expect(aligned).not.toBe(first);
  await expect(figure.locator(".visit")).toHaveAttribute(
    "href",
    "/which-letter/#first/p0.168h.14h",
  );
  await figure.locator(".visit").click();
  const canvas = page.locator('canvas[data-work="counter"]');
  await expect(canvas).toBeVisible();
  expect(await picture(canvas)).toBe(aligned);
  await expect(page.locator(".reading")).toHaveText([
    "Pick 8 of 8",
    "B8 first",
  ]);
  await page.getByLabel("upper belt position").fill("14");
  await expect(page.locator(".reading")).toHaveText(["B1 first", "B8 first"]);
  expect(await picture(canvas)).toBe(first);
  await expect(page.locator("#next")).toBeInViewport();
  await page.locator("#chapters").click();
  await page.getByRole("button", { name: "Inside the talk" }).click();
  await page.locator(".snapshot summary").click();
  await expect(page.locator(".snapshot")).toContainText(
    "ordinary-b1, priority-b8",
  );
  await page.getByRole("button", { name: "Handout" }).click();
  await expect(page.locator("#handout article")).toHaveCount(4);
  expect(await picture(page.locator("#handout canvas").nth(1))).toBe(first);
  expect(await picture(page.locator("#handout canvas").last())).toBe(aligned);
});

test("an explicit play moves only the upper belt and the last position replays", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(project + "#evening-post");
  const figure = page.locator("#evening-post");
  const input = figure.getByRole("slider");
  await expect(input).toHaveValue("14");
  await input.fill("175");
  await figure.getByRole("button", { name: "Replay upper belt" }).click();
  await expect(figure.locator(".visit")).toHaveAttribute(
    "href",
    /^\/which-letter\/#first\/0\.\d+\.14h$/,
  );
  await expect
    .poll(async () => Number(await input.inputValue()))
    .toBeGreaterThan(0);
  await figure.getByRole("button", { name: "Pause upper belt" }).click();
  await expect(figure.locator(".visit")).toHaveAttribute(
    "href",
    /^\/which-letter\/#first\/0\.\d+h\.14h$/,
  );
  await expect(
    figure.getByRole("button", { name: "Play upper belt" }),
  ).toBeVisible();
});

test("the poster and link survive a missing compact drawing", async ({
  page,
}) => {
  await page.route("**/which-letter/counter-*.qfp.gz", (route) =>
    route.abort(),
  );
  await page.goto(project + "#evening-post");
  const figure = page.locator("#evening-post");
  await expect(figure.locator(".problem")).toBeVisible();
  await expect(figure.locator("img")).toBeVisible();
  await expect(figure.locator(".strip")).toBeHidden();
  await expect(figure.locator(".visit")).toHaveAttribute(
    "href",
    "/which-letter/#first",
  );
});

test("direct links load one program, and visiting every slide reuses the same engine", async ({
  page,
}) => {
  const binaries = [];
  page.on("request", (r) => {
    if (/\.(wasm|qfp\.gz)$/.test(r.url())) binaries.push(r.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(talk + "#split");
  await expect(page.locator('canvas[data-work="sorter"]')).toBeVisible();
  expect(binaries).toHaveLength(2);
  expect(binaries.some((b) => b.includes("/sorter-"))).toBe(true);
  await page.getByRole("slider").fill("21");
  await expect(page.locator(".reading")).toHaveText(
    "Tick 19,820 · event 1,591",
  );
  await page.locator("#next").click();
  await expect(page.locator(".reading")).toHaveText(["Delivered", "Set aside"]);
  await page.getByRole("slider").last().fill("20");
  // Pose 20 holds the final attempt before the split. The first lane has
  // already delivered and the second still shows the start of sorting.
  await expect(page.locator(".reading")).toHaveText([
    "Delivered",
    "Sorting · tick 19,640",
  ]);
  await page.locator("h1").click();
  await page.keyboard.press("Home");
  await expect(page.locator('canvas[data-work="ferry"]')).toBeVisible();
  for (let i = 2; i <= 7; i++) {
    await page.locator("#next").click();
    await expect(page.locator("#count")).toHaveText(i + " / 7");
  }
  expect(binaries.filter((u) => u.endsWith(".wasm"))).toHaveLength(1);
  expect(binaries.filter((u) => u.endsWith(".qfp.gz"))).toHaveLength(3);
  await page.locator("#inside").click();
  await page.getByRole("button", { name: "Handout", exact: true }).click();
  await expect(page.locator("#handout article canvas")).toHaveCount(7);
});

test("the frame inspector follows the held ferry and the recorded queue", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(talk + "#clocks/0.288h.0.0");
  const frame = page.locator(".snapshot");
  const inspect = async () => {
    await page.getByRole("button", { name: "Show slides" }).click();
    await page.getByRole("button", { name: "Inside the talk" }).click();
    await frame.locator("summary").click();
  };
  await expect(page.locator("canvas")).toBeVisible();
  await inspect();
  await expect(frame.locator("dd").first()).toHaveText("288 / 1152");
  await expect(frame.locator("small").first()).toHaveText("Pose 8 of 32");
  await expect(frame).toContainText("east-turn");
  await expect(page.locator("#panelBody")).toContainText(
    "Phaseblood · WebAssembly",
  );
  await page.keyboard.press("Escape");
  await page.locator("#next").click();
  await expect(page.locator('canvas[data-work="station"]')).toBeVisible();
  await expect(page.locator(".reading")).toHaveText("10.0 s · 57 waiting");
  await page.getByRole("slider").fill("101");
  await inspect();
  await expect(frame.locator("dd").first()).toHaveText("49 / 61");
  await expect(frame.locator("small").first()).toHaveText("Pose 49 of 61");
  await expect(frame).not.toContainText("east-turn");
});

test("a missing engine leaves the article readable and the static picture linked", async ({
  page,
}) => {
  await page.route("**/phasepaint/assets/life-*.wasm", (route) =>
    route.abort(),
  );
  await page.goto(project);
  const study = page.locator("#last-ferry");
  await study.scrollIntoViewIfNeeded();
  await expect(study.locator(".problem")).toBeVisible();
  await expect(study.locator("img")).toBeVisible();
  await expect(study.locator(".strip")).toBeHidden();
  await expect(study.locator(".visit")).toHaveAttribute(
    "href",
    talk + "#ferry",
  );
});

test("the optional editor binds a second recording to the same rack", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const packs = [];
  page.on("request", (r) => {
    if (/\.(qfp\.gz|wasm|queue\.json)$/.test(r.url())) packs.push(r.url());
  });
  await page.goto(talk + "#post");
  const canvas = page.locator('canvas[data-work="station"]');
  await expect(canvas).toBeVisible();
  expect(packs).toHaveLength(2);
  await page.locator("#inside").click();
  await page.getByRole("button", { name: "Make a copy" }).click();
  await page.locator("summary").click();
  await page.getByRole("button", { name: "Try one attempt" }).click();
  await expect(page.locator("summary")).toHaveText(
    "Queue recording · 0 at 10 s",
  );
  await page.getByRole("button", { name: "Add as next slide" }).click();
  await expect(page.locator("#count")).toHaveText("5 / 8");
  expect(await count(canvas)).toEqual(0);
  await page.locator("#prev").click();
  await expect(page.locator("#count")).toHaveText("4 / 8");
  expect(await count(canvas)).toEqual(57);
  expect(packs).toHaveLength(3);
  expect(packs[2]).toMatch(/once-\w+\.queue\.json$/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the orange letter remains visible and the explanation is readable", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(project + "#evening-post");
    const figure = page.locator("#evening-post");
    await expect(figure.locator("img")).toBeVisible();
    const poster = await figure.locator("img").evaluate(posterPixels);
    await figure.locator(".visit").click();
    const cover = page.locator("#poster");
    await expect(cover).toBeVisible();
    expect(await cover.evaluate(posterPixels)).toBe(poster);
    await expect(page.locator("main :is(h1,h2):visible")).toHaveCount(4);
    await expect(page.locator(".transcript p").last()).toContainText(
      "171 samples",
    );
    await expect(page.locator("button:visible")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  });
  test("the poster and transcript still work", async ({ page }) => {
    await page.goto(note);
    const study = page.locator("phasepaint-figure");
    await expect(study.locator("img")).toBeVisible();
    await expect(study.locator(".strip")).toBeHidden();
    await study.locator(".visit").click();
    await expect(page.locator(".mat img:visible")).toHaveCount(1);
    await expect(page.locator("main h2")).toHaveCount(7);
  });
});
