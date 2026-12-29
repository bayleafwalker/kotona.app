import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { URL } from "node:url";
import { annualSaving, millions } from "../../src/lib/exhibits/fab-orders.js";

const fixture = JSON.parse(
  readFileSync(
    new URL("../../src/data/exhibits/fab-orders.json", import.meta.url),
    "utf8",
  ),
);
const url = "/notes/making-ordinary-ram/";

test("orders, utilisation and readiness show each checked annual result", async ({
  page,
}) => {
  await page.goto(url);
  const root = page.locator("[data-fab-orders]");
  await expect(root.getByRole("combobox")).toHaveCount(4);
  await expect(root.locator("[data-saving]")).toHaveText(
    "Running the larger line saves $1,795m a year.",
  );
  for (const { input, expected } of fixture.cases) {
    for (const [name, value] of Object.entries(input)) {
      await root
        .locator('select[name="' + name + '"]')
        .selectOption(String(value));
    }
    for (const key of ["revenue", "variable", "ceiling"]) {
      await expect(root.locator('[data-metric="' + key + '"]')).toHaveText(
        millions(expected[key]),
      );
    }
    await expect(root.locator("[data-saving]")).toHaveText(
      annualSaving(expected.difference),
    );
  }
  const response = await page.request.get("/exhibits/fab-orders/fixtures.json");
  expect(await response.json()).toEqual(fixture);
});

test("factory choices and figures fit on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(url);
  const root = page.locator("[data-fab-orders]");
  await root.getByLabel("Net price per chip").selectOption("390");
  await root.getByLabel("Annual readiness cost").selectOption("41");
  await expect(root.locator("[data-saving]")).toHaveText(
    "The two options cost the same this year.",
  );
  expect(await root.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

test("without scripting, the baseline and its terms are visible", async ({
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
    const root = page.locator("[data-fab-orders]");
    await expect(root.locator("noscript p")).toContainText(
      "585 million extra chips",
    );
    await expect(root.getByRole("combobox")).toHaveCount(0);
    await expect(root.locator("[data-saving]")).toHaveText(
      "Running the larger line saves $1,795m a year.",
    );
  } finally {
    await context.close();
  }
});
