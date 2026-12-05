import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

async function openShift(page) {
  await page.goto("/notes/take-my-shift/");
  const shift = page.locator("[data-shift]");
  await expect(shift).toHaveAttribute("data-initialized", "true");
  return shift;
}

test("a green receipt for the wrong revision is excluded, then the record can be opened", async ({
  page,
}) => {
  const shift = await openShift(page);
  await expect(
    shift.getByRole("button", { name: "Open the historical record" }),
  ).toBeDisabled();
  await shift
    .getByLabel("Find the missing CI evidence", { exact: false })
    .check();
  await shift.getByRole("button", { name: "Spend the half hour" }).click();
  await expect(shift.locator("[data-evidence=ci]")).toContainText("Open");
  await expect(shift.locator("[data-shift-ignored]")).toBeVisible();
  await expect(
    shift.getByLabel("Use the pilot for one live check", { exact: false }),
  ).toBeDisabled();
  await shift.getByLabel("Mark the live release complete").check();
  await shift
    .getByRole("button", { name: "Open the historical record" })
    .click();
  await expect(shift.locator("[data-shift-verdict]")).toHaveText(
    "The packet cannot support that claim.",
  );
  await expect(shift.locator("[data-shift-explanation]")).toContainText(
    "CI for the candidate revision",
  );
  await expect(shift.locator("[data-shift-envelope]")).toContainText(
    "The source preparation PR merged.",
  );
});

test("a second shift can record a narrower supported claim and pickup remains separate", async ({
  page,
}) => {
  const shift = await openShift(page);
  await shift
    .getByLabel("Use the pilot for one live check", { exact: false })
    .check();
  await shift.getByRole("button", { name: "Spend the half hour" }).click();
  await expect(shift.locator("[data-evidence=smoke]")).toContainText(
    "Recorded",
  );
  await expect(shift.locator("[data-evidence=transition]")).toContainText(
    "Open",
  );
  await shift.getByLabel("Record source qualification only").check();
  await shift
    .getByRole("button", { name: "Open the historical record" })
    .click();
  await expect(shift.locator("[data-shift-verdict]")).toHaveText(
    "Supported by the packet.",
  );
  const pending = page.waitForEvent("download");
  await shift.getByRole("button", { name: "Download my handoff" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("my-shift.md");
  expect(await readFile(await download.path(), "utf8")).toContain(
    "Open release checks:",
  );
  await shift.getByRole("button", { name: "Take the shift again" }).click();
  await expect(shift.locator("[data-shift-envelope]")).toBeHidden();
  await expect(shift.locator("[data-shift-decisions]")).toBeHidden();
  await shift
    .getByLabel("Ask someone else to pick up the shift", { exact: false })
    .check();
  await shift.getByRole("button", { name: "Spend the half hour" }).click();
  await expect(shift.locator("[data-shift-pickup]")).toBeVisible();
  await expect(shift.locator("[data-evidence=approval]")).toContainText("Open");
  await shift.getByLabel("Leave the decision open").check();
  await shift
    .getByRole("button", { name: "Open the historical record" })
    .click();
  await expect(shift.locator("[data-shift-verdict]")).toHaveText(
    "Supported by the packet.",
  );
});
