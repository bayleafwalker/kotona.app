import { expect, test } from "@playwright/test";

test("the topic map indexes every publication and gallery item and marks earlier work", async ({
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

  const examples = await map
    .locator(".wk-related p")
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
  expect(examples.length).toBeGreaterThan(0);
  for (const pair of examples) expect(validPairs).toContainEqual(pair.sort());

  const current = new Map(
    nodes
      .filter((node) => node.lifecycle === "current")
      .map((node) => [node.id, node.cluster]),
  );
  const expected = {};
  for (const { source, target, type } of edges) {
    if (type !== "relates" && type !== "project-membership") continue;
    const a = current.get(source),
      b = current.get(target);
    if (!a || !b || a === b) continue;
    const pair = [a, b].sort().join(" ");
    expected[pair] = (expected[pair] ?? 0) + 1;
  }
  const lines = await map
    .locator("line[data-pair]")
    .evaluateAll((lines) =>
      lines.map((line) => [
        line.dataset.pair.split(" ").sort().join(" "),
        Number(line.dataset.links),
      ]),
    );
  expect(lines).toHaveLength(Object.keys(expected).length);
  expect(Object.fromEntries(lines)).toEqual(expected);
  const shows = await map
    .locator("[data-showcase]")
    .evaluateAll((items) => items.map((item) => item.dataset.showcase));
  await page.goto("/showcases/");
  const gallery = await page
    .locator("main [data-kind][id], main .showcase-list a[id]")
    .evaluateAll((items) => items.map((item) => item.id));
  expect(shows.sort()).toEqual(gallery.sort());
});

test("a topic opens from the keyboard, survives a reload and goes back on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/map/#place-harbour");
  await expect(page.locator('[data-topic="agents-assurance"]')).toHaveAttribute(
    "aria-current",
    "location",
  );
  await page.locator('[data-topic="physical-systems"]').press("Enter");
  await expect(page).toHaveURL(/#topic-physical-systems$/);
  await expect(
    page.locator('#topic-physical-systems [data-showcase="day-at-the-mill"]'),
  ).toBeInViewport();
  await page.reload();
  await expect(page.locator("[data-guide]:visible")).toHaveAttribute(
    "id",
    "topic-physical-systems",
  );
  await expect(page.locator("#workshop-map [data-topic]")).toHaveCount(6);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.goBack();
  await expect(page.locator("[data-guide]:visible")).toHaveAttribute(
    "id",
    "topic-agents-assurance",
  );
  await expect(
    page.locator('#topic-agents-assurance a[data-work="vuoro"]'),
  ).toBeVisible();
});

test("topic labels and totals agree across the map and its previews", async ({
  page,
}) => {
  await page.goto("/map/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Topic map");
  const diagram = page.getByRole("navigation", { name: "Browse by topic" });
  const names = [
    "Art & publishing",
    "Agents & assurance",
    "Work & institutions",
    "Operations & recovery",
    "Data & contracts",
    "Energy & hardware",
  ];
  await expect(diagram.locator("[data-topic] span")).toHaveText(names);
  const totals = await diagram.locator("small").allTextContents();
  for (const [index, panel] of (
    await page.locator("[data-guide]").all()
  ).entries()) {
    const n = await panel.locator("[data-work],[data-showcase]").count();
    expect(totals[index]).toBe(n + " " + (n === 1 ? "entry" : "entries"));
  }
  for (const path of ["/", "/showcases/"]) {
    await page.goto(path);
    await expect(diagram.locator("[data-topic] span")).toHaveText(names);
    await expect(diagram.locator("small")).toHaveText(totals);
  }
  await diagram.getByRole("link", { name: /Data & contracts/ }).click();
  await expect(page.locator("[data-guide]:visible h2")).toHaveText(
    "Data & contracts",
  );
  await expect(
    page.locator(
      'line[data-active="true"]:not([data-pair~="architecture-contracts"])',
    ),
  ).toHaveCount(0);
  await expect(page.locator('line[data-active="true"]').first()).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all topic lists and the text systems index remain reachable", async ({
    page,
  }) => {
    await page.goto("/map/");
    await expect(page.locator("[data-guide]:visible")).toHaveCount(6);
    await page.locator('[data-topic="knowledge-editorial"]').click();
    await expect(page.locator("#topic-knowledge-editorial")).toBeInViewport();
    await page
      .locator("#topic-knowledge-editorial summary")
      .filter({ hasText: "More notes" })
      .press("Enter");
    await expect(
      page.locator(
        '#topic-knowledge-editorial a[data-work="how-long-is-a-painting"]',
      ),
    ).toBeVisible();
    await expect(page.locator("#systems-index")).toBeVisible();
  });
});
