import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

test("the two downloadable editions agree offline at every published sample", async ({
  page,
  context,
}, testInfo) => {
  await page.goto("/notes/what-keeps-moving-when-the-slide-changes/");
  const files = [];
  for (const [name, bytes] of [
    ["Queue-study.html", 24552],
    ["Queue-replay.html", 37189],
  ]) {
    const next = page.waitForEvent("download");
    await page.locator(`[download="${name}"]`).click();
    const download = await next;
    const path = testInfo.outputPath(name);
    await download.saveAs(path);
    expect(readFileSync(path)).toHaveLength(bytes);
    files.push(pathToFileURL(path).href);
  }
  await context.setOffline(true);
  const runs = [];
  for (const file of files) {
    await page.goto(file);
    runs.push(
      await page.evaluate(() => {
        const pairs = [];
        for (let cue = 0; cue < 4; cue++) {
          window.select(cue);
          for (let n = 0; n <= 170; n++) {
            window.paint(n);
            pairs.push(
              ["balance", "matrix"].map(
                (id) => document.getElementById(id).textContent,
              ),
            );
          }
        }
        return pairs;
      }),
    );
  }
  expect(runs[0]).toHaveLength(684);
  expect(runs[1]).toEqual(runs[0]);
  expect(await page.evaluate(() => typeof window.simulate)).toBe("undefined");
});

test("the downloadable outage comparison exposes the two histories of letter 357", async ({
  page,
  context,
}, testInfo) => {
  await page.goto("/notes/what-keeps-moving-when-the-slide-changes/");
  const next = page.waitForEvent("download");
  await page.locator('[download="Letter-357.html"]').click();
  const path = testInfo.outputPath("Letter-357.html");
  await (await next).saveAs(path);
  await context.setOffline(true);
  await page.goto(pathToFileURL(path).href);
  await expect(page.locator("#finding")).toHaveText(
    "176 fewer attempts, 13 fewer successes.",
  );
  await expect(page.locator("#story")).toContainText(
    /#357.*6\.889 s.*5\.506 s/,
  );
  await page.locator("#split").click();
  await expect(page.locator("#time")).toHaveText("0.150 s");
});
