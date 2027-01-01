import { expect, test } from "@playwright/test";

const guide = "/how-phasepaint-works/";

test("inspect the mill at two seconds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(guide + "#slide-6");
  await expect(page.locator("#stage")).toBeVisible();
  await expect(page.locator("#number")).toHaveText("06 / 09");
  await page.locator("#clockToggle").click();
  await page.locator("#dial0").fill("288");
  await page.locator("#dial1").fill("288");
  await page.locator("#about").click();
  const frame = page.locator("#inspect");
  await expect(frame).toContainText("pose 16 of 64");
  await expect(frame).toContainText("pose 8 of 12");
  await expect(frame).toContainText("second-quarter");
  await page.locator("#closeAbout").click();
  await page.locator("#next").click();
  await expect(page.locator("#number")).toHaveText("07 / 09");
  await page.locator("#dial0").fill("360");
  await page.locator("#about").click();
  await expect(frame).toContainText("Active events hold");
});

test("the guide loads every slide on a narrow screen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(guide);
  await expect(page.locator("#stage")).toBeVisible();
  for (let i = 1; i <= 9; i++) {
    await expect(page.locator("#number")).toHaveText(`0${i} / 09`);
    const html = page.locator("html");
    const width = await html.evaluate((el) => el.scrollWidth);
    expect(width).toBeLessThanOrEqual(360);
    await page.locator("#next").click();
  }
  await expect(page.locator("#number")).toHaveText("01 / 09");
});

test.describe("reading view", () => {
  test.use({ javaScriptEnabled: false });

  test("the guide is readable without scripts", async ({ page }) => {
    await page.goto(guide);
    await page.locator("#fallback summary").click();
    await expect(page.locator("#fallback h3")).toHaveCount(9);
  });
});
