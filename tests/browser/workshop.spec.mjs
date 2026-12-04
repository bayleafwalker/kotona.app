import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 320, height: 640 },
  { width: 1280, height: 800 },
]) {
  test(`the open workshop leads to evidence and the handoff at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("link", { name: "Open workshop" }).click();
    await expect(page).toHaveURL(/\/workshop\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "The workshop.",
    );
    const cases = page.locator(".case-card");
    await expect(cases).toHaveCount(3);
    await expect(cases.nth(0)).toContainText("84%");
    await expect(cases.nth(1)).toContainText("139 / 139");
    await expect(cases.nth(2)).toContainText("48 s");
    await expect(
      page.getByRole("link", { name: /Find the wider idea/ }),
    ).toHaveAttribute("href", "/map/#node-listening-rooms");
    await expect(
      page.getByRole("link", { name: /Measure the diagnosis/ }),
    ).toHaveAttribute(
      "href",
      "/notes/measure-the-diagnosis-not-only-the-transcript/",
    );

    const dimensions = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);

    await page.getByRole("link", { name: /Open the handoff/ }).click();
    await expect(page).toHaveURL(/\/notes\/take-my-shift\/#exhibit$/);
    await expect(page.locator("#exhibit")).toBeVisible();
  });
}
