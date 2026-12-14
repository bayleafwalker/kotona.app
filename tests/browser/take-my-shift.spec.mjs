import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const viewports = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
];

async function openShift(page) {
  await page.goto("/notes/take-my-shift/#exhibit");
  const shift = page.locator("[data-shift]");
  await expect(shift).toHaveAttribute("data-initialized", "true");
  return shift;
}

async function noOverflow(page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
}

async function spend(shift, check) {
  await shift.locator(`[name=shift-check][value=${check}]`).check();
  await shift.getByRole("button", { name: "Spend the half hour" }).click();
  await expect(shift.locator("[data-shift-clock]")).toHaveText("0 checks left");
  for (const option of await shift.locator("[name=shift-check]").all())
    await expect(option).toBeDisabled();
}

async function visibleBelowHeader(locator) {
  await expect(locator).toBeInViewport();
  const bounds = await locator.boundingBox();
  const header = await locator.page().locator(".site-header").boundingBox();
  expect(bounds.y).toBeGreaterThanOrEqual(
    Math.max(0, header.y + header.height),
  );
}

async function sign(shift, ...claims) {
  for (const claim of claims)
    await shift.locator(`[name=shift-decision][value=${claim}]`).check();
  await shift.getByRole("button", { name: "Hand it over" }).click();
  await expect(shift.locator("[data-shift-verdict]")).toBeFocused();
  await visibleBelowHeader(shift.locator("[data-shift-verdict]"));
}

for (const viewport of viewports) {
  test(`cold entry, independent claims and append-only continuation at ${viewport.width}px`, async ({
    page,
    context,
  }, testInfo) => {
    await page.setViewportSize(viewport);
    const shift = await openShift(page);
    await expect(
      shift.getByRole("heading", { name: "Take my shift." }),
    ).toBeInViewport();
    await page.goto("/notes/take-my-shift/");
    await page
      .getByRole("link", { name: /Go to the interactive example/ })
      .click();
    await expect(page).toHaveURL(/#exhibit$/);
    await expect(
      shift.getByRole("heading", { name: "Take my shift." }),
    ).toBeInViewport();
    await expect(shift.locator(".shift-context")).toContainText("sign");
    await expect(shift.locator("[data-evidence]")).toHaveCount(5);
    for (const row of await shift.locator("[data-evidence]").all())
      await expect(row).toBeVisible();
    await expect(shift.locator("[data-evidence=candidate]")).toContainText(
      "Recorded",
    );
    await expect(shift.locator("[data-evidence=ci]")).toContainText("Open");
    await expect(shift.getByLabel("Live release complete")).toBeDisabled();
    await expect(
      shift.getByRole("button", { name: "Hand it over" }),
    ).toBeDisabled();
    await noOverflow(page);
    await page.screenshot({ path: testInfo.outputPath("entry.png") });

    await spend(shift, "ci");
    await expect(shift.locator("[data-evidence=ci]")).toContainText(
      "Excluded: green for candidate-B, not candidate-A.",
    );
    await expect(shift.locator("[data-evidence=ci]")).toContainText("Open");
    await sign(shift, "source-only", "release");
    const results = shift.locator("[data-shift-claims]");
    await expect(results).toContainText("Source qualified: supported");
    await expect(results).toContainText("Live release complete: unsupported");
    const friday = await shift.locator("[data-shift-note]").textContent();
    expect(friday).toContain("Open release checks:");
    expect(friday).toContain("Excluded receipts: ci-receipt");
    await noOverflow(page);
    await page.screenshot({ path: testInfo.outputPath("friday.png") });
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await shift.getByRole("button", { name: "Copy note" }).click();
    await expect(shift.locator("[data-shift-copy-status]")).toHaveText(
      "Friday note copied.",
    );
    expect(
      await page.evaluate(() => globalThis.navigator.clipboard.readText()),
    ).toBe(friday);

    const pending = page.waitForEvent("download");
    await shift.getByRole("button", { name: "Download .md" }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("my-shift.md");
    expect(await readFile(await download.path(), "utf8")).toBe(friday);

    await shift
      .getByRole("button", { name: "What would make release complete true?" })
      .click();
    await expect(shift.locator("[data-shift-monday-title]")).toBeFocused();
    await visibleBelowHeader(shift.locator("[data-shift-monday-title]"));
    await expect(shift.locator("[data-shift-monday-verdict]")).toBeInViewport();
    await expect(shift.locator("[data-shift-monday-records] li")).toHaveCount(
      4,
    );
    await expect(shift.locator("[data-shift-monday-verdict]")).toContainText(
      "supported in this hypothetical Monday record",
    );
    await expect(results).toContainText("Live release complete: unsupported");
    expect(await shift.locator("[data-shift-note]").textContent()).toBe(friday);
    await expect(shift.locator("[data-evidence=ci]")).toContainText("Excluded");
    await noOverflow(page);
    await page.screenshot({ path: testInfo.outputPath("monday.png") });
    await shift.getByRole("button", { name: "Take the shift again" }).click();
    await expect(shift.locator("[data-shift-envelope]")).toBeHidden();
    await expect(shift.locator("[data-shift-continuation]")).toBeHidden();
    await expect(shift.locator("[data-shift-clock]")).toHaveText(
      "1 check left",
    );
    await expect(shift.locator("[data-evidence=ci]")).not.toContainText(
      "Excluded",
    );
    await expect(shift.getByLabel("Live release complete")).not.toBeChecked();

    await spend(shift, "live");
    await expect(shift.locator("[data-evidence=smoke]")).toContainText(
      "Recorded",
    );
    await expect(shift.locator("[data-evidence=transition]")).toContainText(
      "Open",
    );
    await sign(shift, "smoke", "pickup", "release");
    await expect(results).toContainText("Pilot smoke passed: supported");
    await expect(results).toContainText("Survives a cold read: unsupported");
    await expect(results).toContainText("Live release complete: unsupported");
    await shift.getByRole("button", { name: "Take the shift again" }).click();

    await spend(shift, "handoff");
    await expect(shift.locator("[data-shift-pickup]")).toBeVisible();
    await sign(shift, "pickup", "smoke");
    await expect(results).toContainText("Survives a cold read: supported");
    await expect(results).toContainText("Pilot smoke passed: unsupported");
    await shift.getByRole("button", { name: "Take the shift again" }).click();

    await spend(shift, "handoff");
    await sign(shift);
    await expect(results).toContainText("Leave the decision open: supported");
  });
}
