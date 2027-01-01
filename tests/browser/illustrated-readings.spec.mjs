import { test, expect } from "@playwright/test";

const millNote = "/notes/size-the-spa-to-the-river/";
const clockNote = "/notes/how-long-is-a-painting/";
const queueNote = "/notes/what-keeps-moving-when-the-slide-changes/";

test("the mill follows the hourly fixture even with motion off", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(millNote + "#mill-study");
  const mill = page.locator("#mill-study");
  await expect(mill.locator("canvas")).toBeVisible();
  await expect(mill.locator(".play")).toBeHidden();
  const slider = mill.getByRole("slider");
  const readouts = mill.locator("dd");
  await expect(readouts).toHaveText(["140 kW", "180 kW", "40 kW"]);
  const picture = () =>
    mill.locator("canvas").evaluate((canvas) => canvas.toDataURL());
  const dusk = await picture();
  await slider.fill("7");
  await expect(mill.locator("output")).toHaveText("07:00");
  await expect(mill.locator(".direction")).toHaveText("Grid export");
  await expect(readouts).toHaveText(["140 kW", "90 kW", "50 kW"]);
  expect(await picture()).not.toBe(dusk);
  await slider.press("ArrowRight");
  await expect(mill.locator("output")).toHaveText("08:00");
  await expect(mill.locator(".direction")).toHaveText("Grid import");
  await expect(readouts).toHaveText(["140 kW", "180 kW", "40 kW"]);
  await mill.getByRole("button", { name: /Peak/ }).click();
  await expect(mill.locator("output")).toHaveText("20:00");
  await expect(readouts).toHaveText(["140 kW", "250 kW", "110 kW"]);
  await expect(mill.locator("strong")).toHaveText([
    "3.64 MWh",
    "6.44 MWh",
    "2.80 MWh",
  ]);
  await slider.fill("16");
  expect(await picture()).toBe(dusk);
  expect(
    await mill.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  await expect(page.locator("[data-spa-week]")).toHaveCount(1);
});

test("stepping the mill by hand stops the day", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(millNote + "#mill-study");
  const mill = page.locator("#mill-study");
  const play = mill.getByRole("button", { name: "Play day" });
  await expect(play).toBeInViewport({ ratio: 1 });
  await play.press("Enter");
  await expect(mill.getByRole("button", { name: "Pause day" })).toBeVisible();
  await expect(mill.locator("output")).toHaveText(/^(17|18|19|2[0-3]):00$/);
  await mill.getByRole("button", { name: /Night/ }).click();
  await expect(mill.locator("output")).toHaveText("00:00");
  await expect(mill.getByRole("button", { name: "Play day" })).toBeVisible();
  await mill.getByRole("button", { name: "Pause scene" }).click();
  await expect(mill.locator(".play")).toBeHidden();
  await page.reload();
  await expect(mill.getByRole("button", { name: "Play scene" })).toBeVisible();
  await expect(mill.locator(".play")).toBeHidden();
});

test("the harbour clock readings agree with the table and support the proposed change", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(clockNote + "#harbour-clocks");
  await expect(page.locator("h1")).toHaveText("How long is a painting?");
  const harbour = page.locator("#harbour-clocks");
  const dials = harbour.locator("svg text");
  await expect(dials).toHaveText(["0 s", "6 s", "1 s"]);
  await harbour.getByRole("button", { name: "1 minute" }).click();
  await expect(dials).toHaveText(["4 s", "8 s", "29 s"]);
  const cycle = harbour.getByRole("button", { name: "First full return" });
  await cycle.click();
  await expect(harbour.getByRole("slider")).toHaveValue("3224");
  await expect(dials).toHaveText(["0 s", "0 s", "0 s"]);
  await harbour.getByRole("checkbox").check();
  await expect(harbour.locator(".result")).toContainText("50 min 16 s");
  await expect(dials).toHaveText(["0 s", "0 s", "5 s"]);
  await cycle.click();
  await expect(harbour.getByRole("slider")).toHaveValue("3016");
  await expect(dials).toHaveText(["0 s", "0 s", "0 s"]);
  expect(
    await harbour.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
});

test("the sorting office restores a held gallery frame in both outgoing links", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(queueNote + "?view=p0.101h.0.0#sorting-office");
  const station = page.locator("#sorting-office");
  await station.scrollIntoViewIfNeeded();
  await expect(station.locator("canvas")).toBeVisible();
  await expect(station.locator(".reading")).toHaveText("10.1 s · 49 waiting");
  await expect(station.locator(".gallery-link")).toHaveAttribute(
    "href",
    "/showcases/?view=p0.101h.0.0#last-collection",
  );
  await expect(station.locator(".visit")).toHaveAttribute(
    "href",
    "/phasepaint/#post/p0.101h.0.0",
  );
});

test.describe("static illustrations", () => {
  test.use({ javaScriptEnabled: false });
  test("the poster and calculations survive without scripts", async ({
    page,
  }) => {
    await page.goto(millNote + "#mill-study");
    const mill = page.locator("#mill-study");
    await expect(mill.locator("img")).toBeVisible();
    await expect(mill.locator("input")).toBeHidden();
    await expect(mill).toContainText("6.44 MWh");
    await page.goto(clockNote + "#harbour-clocks");
    const harbour = page.locator("#harbour-clocks");
    await expect(harbour).toContainText("53 min 44 s");
    await expect(harbour.locator(".controls")).toBeHidden();
  });
});
