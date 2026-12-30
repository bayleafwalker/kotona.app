import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { URL } from "node:url";
import { TICKS_PER_SECOND } from "../../src/lib/exhibits/queue-study.js";

const fixture = JSON.parse(
  readFileSync(
    new URL("../../src/data/exhibits/queue-study.json", import.meta.url),
    "utf8",
  ),
);
const url = "/notes/what-keeps-moving-when-the-slide-changes/";
const counts = (root) =>
  root
    .locator("[data-count]")
    .evaluateAll((nodes) =>
      Object.fromEntries(
        nodes.map((el) => [el.dataset.count, Number(el.textContent)]),
      ),
    );

test("the four cues and all custom runs show the checked ten-second results", async ({
  page,
}) => {
  await page.goto(url);
  const root = page.locator("[data-queue-study]");
  await expect(root.getByRole("combobox")).toHaveCount(3);
  const names = ["Headroom", "Saturation", "Bad data", "Retries"];
  for (const [i, { query, expected }] of fixture.cases.entries()) {
    if (i < names.length) {
      await root.getByRole("button", { name: names[i] }).click();
    } else {
      for (const [name, value] of Object.entries(query)) {
        await root
          .locator('select[name="' + name + '"]')
          .selectOption(String(value));
      }
    }
    await expect(root.getByRole("slider")).toHaveValue("100");
    expect(await counts(root)).toEqual(
      Object.fromEntries(
        fixture.columns.slice(0, 6).map((key, j) => [key, expected.at10[j]]),
      ),
    );
    await expect(root.locator("[data-total]")).toHaveText(
      query.rate * 10 +
        " messages, " +
        expected.tried +
        " attempts, last completion at " +
        (expected.finish / TICKS_PER_SECOND).toFixed(3) +
        " s.",
    );
  }
  const response = await page.request.get(
    "/exhibits/queue-study/fixtures.json",
  );
  expect(await response.json()).toEqual(fixture);
});

test("one attempt changes message 10 and the backlog while the original cue stays visible", async ({
  page,
}) => {
  await page.goto(url);
  const root = page.locator("[data-queue-study]");
  await root.getByText("Follow message #10").click();
  const history = root.locator("[data-history]");
  await expect(history).toContainText("Attempt 3 starts");
  await root.getByLabel("Attempt limit").selectOption("1");
  await expect(history).toContainText("Failed → dead letter");
  await expect(history).not.toContainText("Rejoined FIFO");
  await root.getByText("Compare all cues", { exact: false }).click();
  await expect(
    root
      .getByRole("row", { name: /^Retries/ })
      .getByRole("cell")
      .first(),
  ).toHaveText("57");
  await expect(
    root
      .getByRole("row", { name: /^Custom/ })
      .getByRole("cell")
      .first(),
  ).toHaveText("0");
  await root.getByRole("button", { name: "Drained" }).click();
  expect(await counts(root)).toMatchObject({
    waiting: 0,
    busy: 0,
    delayed: 0,
    done: 810,
    dead: 90,
  });
});

test("the ten-second scene and comparisons remain readable without scripts", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  try {
    const page = await context.newPage();
    await page.goto(url);
    const root = page.locator("[data-queue-study]");
    await expect(root.getByRole("combobox")).toHaveCount(0);
    await expect(root.getByRole("button")).toHaveCount(0);
    await expect(root.locator("noscript p")).toContainText("90 arrivals");
    expect(await counts(root)).toMatchObject({
      waiting: 57,
      busy: 5,
      delayed: 8,
      done: 764,
      dead: 66,
    });
    await root.getByText("Compare all cues", { exact: false }).click();
    await expect(root.getByRole("row")).toHaveCount(5);
  } finally {
    await context.close();
  }
});

test("the six counters stay separate on narrow screens and reduced motion suppresses the moving routes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const root = page.locator("[data-queue-study]");
  await root.getByText("Compare all cues", { exact: false }).click();
  for (const width of [1280, 360, 320]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await root.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    const separated = await root.locator("dl > div").evaluateAll((nodes) => {
      const boxes = nodes.map((node) => node.getBoundingClientRect());
      return (
        boxes.length === 6 &&
        boxes.every((a, i) =>
          boxes
            .slice(i + 1)
            .every(
              (b) =>
                a.bottom <= b.top ||
                b.bottom <= a.top ||
                a.right <= b.left ||
                b.right <= a.left,
            ),
        )
      );
    });
    expect(separated).toBe(true);
  }
  const clock = root.getByRole("slider");
  await root.getByRole("button", { name: "Start" }).click();
  await expect(clock).toHaveValue("0");
  await root.getByRole("button", { name: "Play" }).click();
  await expect(clock).not.toHaveValue("0");
  await expect(root.locator(".narrow .trace.used").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await root.getByRole("button", { name: "Pause" }).click();
  await root.getByRole("button", { name: "At 10 s" }).click();
  await clock.press("ArrowRight");
  await expect(clock).toHaveAttribute("aria-valuetext", "10.1 s");
  await root.getByLabel("Attempt limit").selectOption("2");
  await expect(clock).toHaveValue("101");
});
