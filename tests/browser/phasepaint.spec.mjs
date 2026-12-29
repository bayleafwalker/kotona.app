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
