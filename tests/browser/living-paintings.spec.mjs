import { expect, test } from "@playwright/test";

// Full UHD RGBA from the independent native host at samples zero and 617.
for (const [slug, start, later] of [
  [
    "after-the-rain",
    "472af3e7ab22a0bae81ac760b4546059314968196d756f755c6a66a0187d4a90",
    "906ecc1883895f1d998268775182c3cebf81cdf8cb7680de524b4cf78b621fd6",
  ],
  [
    "the-cobalt-hour",
    "8da41f1caf67c47d5101cfbd12916ae9b320a85204c6c93c98c15c9f690dfa85",
    "26855bea30164aaa105dfc0541bf688a22985b98de51fa79930511b5cafcd901",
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
      await page.locator("#play").click();
      await page.waitForFunction(
        () => Number(document.querySelector("input").value) > 2,
      );
    },
  );
}
