import { expect, test } from "@playwright/test";

const url = "/notes/porstua-a-phone-for-the-kitchen/#exhibit";
const pixels = (canvas) => canvas.evaluate((el) => el.toDataURL());

test("a call, a dark screen and a dated bulletin", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url);
  const scene = page.locator("figure.porstua");
  const plate = scene.locator("canvas");
  const state = scene.getByRole("status");
  const next = scene.locator(".advance");
  await expect(plate).toBeVisible();
  const first = await pixels(plate);
  await expect.poll(() => pixels(plate)).not.toBe(first);
  await scene.getByRole("button", { name: "Pause painting" }).click();
  await expect(scene.getByLabel("Play painting")).toBeVisible();
  await expect(state).toContainText("17:00 · Coffee?");
  await scene.screenshot({ path: info.outputPath("coffee.png") });
  globalThis.console.log(
    "Porstua-coffee " +
      (await scene.screenshot({ type: "jpeg", quality: 72 })).toString(
        "base64",
      ),
  );
  await next.click();
  await expect(state).toContainText("17:04 · Two kitchens");
  await expect(plate).toBeVisible();
  const meter = await plate.evaluate((el) =>
    Array.from(el.getContext("2d").getImageData(146, 194, 1, 1).data),
  );
  expect(meter[0]).toBe(255);
  await next.click();
  await expect(state).toContainText("17:14 · No power");
  await expect(scene.locator(".display")).toBeHidden();
  await expect(plate).toBeHidden();
  await next.click();
  await expect(state).toContainText("17:16 · Exercise · Radio");
  await expect(scene.locator(".bulletin")).toHaveText("North bridge closed");
  await next.click();
  await expect(state).toContainText("17:36 · Exercise · No signal");
  await expect(scene.locator(".bulletin")).toHaveText("North bridge closed");
  await expect(scene.locator(".detail")).toHaveText("Received 17:16");
  await scene.screenshot({ path: info.outputPath("last-received.png") });
  globalThis.console.log(
    "Porstua-last-received " +
      (await scene.screenshot({ type: "jpeg", quality: 72 })).toString(
        "base64",
      ),
  );
  await next.click();
  await expect(scene.locator(".bulletin")).toHaveText("North bridge reopened");
  await expect(state).toContainText("Received 17:41");
  await next.click();
  await expect(state).toContainText("17:00 · Coffee?");
});

test("phone keys work with reduced motion and a missing player", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  let calls = 0;
  await page.route("**/porstua/work.json", (route) => {
    calls++;
    return route.abort();
  });
  await page.goto(url);
  const scene = page.locator("figure.porstua");
  const key = (name) => scene.getByRole("button", { name, exact: true });
  await key("Join").press("Enter");
  await expect(scene.getByRole("status")).toContainText("Two kitchens");
  expect(calls).toBe(0);
  await key("Play painting").click();
  await expect(scene.locator(".fallback")).toBeVisible();
  await key("Power").click();
  await expect(scene.locator(".display")).toBeHidden();
  await key("Radio").click();
  await expect(scene.locator(".bulletin")).toBeVisible();
  await expect(scene.locator("img")).toBeVisible();
  expect(await scene.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await scene.screenshot({ path: info.outputPath("phone.png") });
  globalThis.console.log(
    "Porstua-phone " +
      (await scene.screenshot({ type: "jpeg", quality: 72 })).toString(
        "base64",
      ),
  );
  await key("Coffee").click();
  await expect(scene.getByRole("status")).toContainText("Coffee?");
});

test("without scripting the concept and written exercise survive", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto(url);
    const scene = page.locator("figure.porstua");
    await expect(scene.locator("img")).toBeVisible();
    await expect(scene.getByRole("button")).toHaveCount(0);
    await expect(scene).toContainText("Fictional exercise");
    await expect(page.locator("article")).toContainText(
      "I need a new bulletin",
    );
  } finally {
    await page.close();
  }
});
