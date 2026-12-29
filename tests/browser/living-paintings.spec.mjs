import { expect, test } from "@playwright/test";

// Full UHD RGBA from the independent native host at samples zero and 617.
for (const [slug, start, later] of [
  [
    "after-the-rain",
    "bfa9c344b715766f3d96af0b41051393c8b19019c98a2c0d91c6b944a9a531da",
    "ed885ffb86e953f825b47f793602c39c70df280c64d560930f3fae254a5c05b7",
  ],
  [
    "the-cobalt-hour",
    "4672059bed477a8bace0faabcecff49cb07ec6616eab49138b5db63c6a647827",
    "94f2cb0c68f55bb8b701801f9c42c2fe4f34841f70794e31370f4bbc8b53d848",
  ],
]) {
  test(
    slug + " matches native through offline seek and return",
    async ({ page, context }) => {
      test.setTimeout(90000);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/notes/where-the-raindrop-lands/");
      await page
        .locator('a[href="/paintings/' + slug + '/"]')
        .first()
        .click();
      await expect(page.locator("#play")).toBeEnabled({ timeout: 45000 });
      await context.setOffline(true);
      for (const [sample, expected] of [
        [0, start],
        [617, later],
        [0, start],
      ]) {
        const result = await page.evaluate(async (n) => {
          const input = document.querySelector("input");
          input.value = String(n);
          input.dispatchEvent(new window.Event("input"));
          const ctx = document.querySelector("canvas").getContext("2d");
          const digest = await window.crypto.subtle.digest(
            "SHA-256",
            ctx.getImageData(0, 0, 3840, 2160).data,
          );
          return Array.from(new Uint8Array(digest), (byte) =>
            byte.toString(16).padStart(2, "0"),
          ).join("");
        }, sample);
        expect(result).toBe(expected);
      }
      await page.setViewportSize({ width: 3440, height: 1440 });
      await page.locator("#full").click();
      const painting = page.locator("canvas:fullscreen");
      await expect(painting).toHaveCSS("object-fit", "cover");
      await expect(painting).toHaveCSS("background-image", "none");
      await painting.click();
      await expect(painting).toHaveCSS("object-fit", "contain");
      await page.keyboard.press("f");
      await expect(painting).toHaveCSS("object-fit", "cover");
      await page.evaluate(() => document.exitFullscreen());
      await page.locator("#play").click();
      await page.waitForFunction(
        () => Number(document.querySelector("input").value) > 2,
      );
    },
  );
}
