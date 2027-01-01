import { expect, test } from "@playwright/test";

const guide = "/how-phasepaint-works/";

test("stop the sails while the water runs", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(guide);
  const demo = page.locator("#sailDemo");
  await page.locator("#next").click();
  await expect(demo).toHaveAccessibleName("Stop the sails");
  await expect(demo).toHaveAccessibleDescription("Watch the water.");
  await expect(demo).toHaveCSS("animation-name", "invite");
  await demo.press("Enter");
  await expect(demo).toHaveAccessibleName("Start the sails");
  await expect(page.locator("#stay")).toHaveText("Resume tour");
  const clocks = page.locator("#clockToggle");
  await expect(clocks).toHaveCSS("animation-name", "invite");
  await clocks.click();
  await expect(page.locator("#track0")).toHaveAccessibleName("Run Sails");
  const sails = page.locator("#dial0");
  const water = page.locator("#dial1");
  const held = await sails.inputValue();
  const flowing = await water.inputValue();
  await expect.poll(() => water.inputValue()).not.toBe(flowing);
  await expect(sails).toHaveValue(held);
  await demo.click();
  await expect.poll(() => sails.inputValue()).not.toBe(held);
  await page.locator("#track0").click();
  await expect(demo).toHaveText("Start the sails");
  await page.locator("#reset").click();
  await expect(demo).toHaveText("Stop the sails");
  await page.locator("#next").click();
  await expect(demo).toBeHidden();
});

test("the mill waits for a motion opt-in on mobile", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(guide + "#slide-2");
  const demo = page.locator("#sailDemo");
  await expect(demo).toHaveText("Play water only");
  await expect(demo).toHaveCSS("animation-name", "none");
  await expect(page.locator("#pause")).toHaveText("Play motion");
  const stage = await page.locator("#stage").boundingBox();
  const button = await demo.boundingBox();
  expect(button.y).toBeGreaterThanOrEqual(stage.y + stage.height);
  await demo.click();
  await expect(page.locator("#waterHint")).toHaveText("Water keeps moving.");
  await expect(page.locator("#pause")).toHaveText("Pause motion");
  const clocks = page.locator("#clockToggle");
  await expect(clocks).toHaveCSS("animation-name", "none");
});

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
