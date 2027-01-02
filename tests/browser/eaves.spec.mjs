import { test, expect } from "@playwright/test";
test("the portrait loads only its own painting and carries the pause preference into the lane", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (r) => {
    if (r.url().includes("/eaves/")) requests.push(r.url().split("/").pop());
  });
  await page.goto("/about/");
  const scene = page.locator("[data-eaves]");
  await expect(scene.locator("canvas")).toBeVisible({ timeout: 15000 });
  expect(requests).toContain("portrait.pp");
  expect(requests).not.toContain("canopy.pp");
  expect((await scene.locator(".run").boundingBox()).y).toBeGreaterThanOrEqual(
    (await scene.locator(".art").boundingBox()).y +
      (await scene.locator(".art").boundingBox()).height -
      1,
  );
  await scene.locator(".run").click();
  await scene.locator(".open").click();
  await expect(page).toHaveURL(/\/showcases\/under-the-eaves\/$/);
  await expect(scene.locator(".run")).toHaveText("Play");
  expect(requests).not.toContain("canopy.pp");
  await scene.locator(".gust").click();
  await expect(scene.locator("canvas")).toBeVisible({ timeout: 15000 });
  await expect(scene.getByRole("checkbox")).toHaveCount(7);
  await scene.getByLabel("Rain").uncheck();
  await scene.locator(".gust").click();
  await expect(scene.getByLabel("Rain")).not.toBeChecked();
  await page.locator('a[href="/notes/how-many-winds/"]').first().click();
  await expect(page.locator("h1")).toHaveText(
    "How many winds does a street need?",
  );
});
test("the portrait remains a still link under reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/about/");
  await expect(page.locator("[data-eaves] img")).toBeVisible();
  await expect(page.locator("[data-eaves] canvas")).toBeHidden();
  await expect(page.locator("[data-eaves] .open")).toHaveAttribute(
    "href",
    "/showcases/under-the-eaves/",
  );
});
test("the note plays the street without controls and links to the interactive painting", async ({
  page,
}) => {
  await page.goto("/notes/how-many-winds/");
  const scene = page.locator("[data-eaves]");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene.locator("button, input")).toHaveCount(0);
  const canvas = scene.locator("canvas");
  await expect(canvas).toBeVisible({ timeout: 15000 });
  const frame = () => canvas.evaluate((c) => c.toDataURL());
  const start = await frame();
  await expect.poll(async () => (await frame()) !== start).toBe(true);
  await page
    .getByRole("link", { name: "Open Under the Eaves", exact: true })
    .click();
  await expect(page.locator(".gust")).toBeVisible();
});
