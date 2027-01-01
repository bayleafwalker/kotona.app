import { expect, test } from "@playwright/test";

test("the workshop indexes every publication and gallery item and marks earlier work", async ({
  page,
}) => {
  const { nodes, edges } = await (
    await page.request.get("/knowledge.json")
  ).json();
  await page.goto("/map/");
  const map = page.locator("#workshop-map");
  const publications = await map.locator("[data-work]").evaluateAll((links) =>
    links.map((link) => ({
      href: link.getAttribute("href"),
      history: Boolean(link.closest("[data-work-history]")),
    })),
  );
  const byHref = (a, b) => a.href.localeCompare(b.href);
  expect(publications.sort(byHref)).toEqual(
    nodes
      .map((node) => ({
        href: node.href,
        history: node.lifecycle !== "current",
      }))
      .sort(byHref),
  );

  const crossings = await map
    .locator(".wk-crossings p")
    .evaluateAll((pairs) =>
      pairs.map((pair) =>
        Array.from(pair.querySelectorAll("a"), (link) =>
          link.getAttribute("href"),
        ),
      ),
    );
  const links = new Map(nodes.map((node) => [node.id, node.href]));
  const validPairs = edges
    .filter(({ type }) => type === "relates" || type === "project-membership")
    .map(({ source, target }) => [links.get(source), links.get(target)].sort());
  expect(crossings.length).toBeGreaterThan(0);
  for (const pair of crossings) expect(validPairs).toContainEqual(pair.sort());

  const shows = await map
    .locator("[data-showcase]")
    .evaluateAll((items) => items.map((item) => item.dataset.showcase));
  await page.goto("/showcases/");
  const gallery = await page
    .locator("main [data-kind][id], main .showcase-list a[id]")
    .evaluateAll((items) => items.map((item) => item.id));
  expect(shows.sort()).toEqual(gallery.sort());
});

test("an island opens from the keyboard, survives a reload and goes back on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/map/#place-harbour");
  await expect(page.locator('[data-island="harbour"]')).toHaveAttribute(
    "aria-current",
    "location",
  );
  await page.locator('[data-island="mill"]').press("Enter");
  await expect(page).toHaveURL(/#place-mill$/);
  await expect(
    page.locator('#place-mill [data-showcase="day-at-the-mill"]'),
  ).toBeInViewport();
  await page.reload();
  await expect(page.locator("[data-guide]:visible")).toHaveAttribute(
    "id",
    "place-mill",
  );
  await expect(page.locator("#workshop-map [data-island]")).toHaveCount(6);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.goBack();
  await expect(page.locator("[data-guide]:visible")).toHaveAttribute(
    "id",
    "place-harbour",
  );
  await expect(
    page.locator('#place-harbour a[data-work="vuoro"]'),
  ).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all island directories and the text systems index remain reachable", async ({
    page,
  }) => {
    await page.goto("/map/");
    await expect(page.locator("[data-guide]:visible")).toHaveCount(6);
    await page.locator('[data-island="studio"]').click();
    await expect(page.locator("#place-studio")).toBeInViewport();
    await page
      .locator("#place-studio summary")
      .filter({ hasText: "More notes" })
      .press("Enter");
    await expect(
      page.locator('#place-studio a[data-work="how-long-is-a-painting"]'),
    ).toBeVisible();
    await expect(page.locator("#systems-index")).toBeVisible();
  });
});
