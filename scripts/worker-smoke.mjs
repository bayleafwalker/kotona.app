import { Buffer } from "node:buffer";
import { spawn } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import process from "node:process";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath, URL } from "node:url";

import { rankReferences } from "../src/lib/reference-ranking.js";

const rootDirectory = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);
const astroPackagePath = require.resolve("astro/package.json");
const astroPackage = JSON.parse(await readFile(astroPackagePath, "utf8"));
const astroBin = path.resolve(
  path.dirname(astroPackagePath),
  astroPackage.bin.astro,
);

const workerLogLimit = 40_000;
let worker;
let workerExit;
let stopPromise;
let workerLogs = "";
let workerSpawnError;

function output(value) {
  process.stdout.write(`[worker-smoke] ${value}\n`);
}

function appendWorkerLog(chunk) {
  workerLogs = `${workerLogs}${chunk}`.slice(-workerLogLimit);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, label) {
  assert(
    actual === expected,
    `${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
  );
}

function assertIncludes(value, expected, label) {
  assert(
    value.includes(expected),
    `${label}: expected ${JSON.stringify(value)} to include ${JSON.stringify(expected)}`,
  );
}

function normalizedText(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function assertContentType(response, expected) {
  const actual = response.headers.get("content-type") ?? "";
  assert(
    actual.toLowerCase().startsWith(expected.toLowerCase()),
    `${response.url} content type: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
  );
}

function assertVaryAccept(response) {
  const vary = (response.headers.get("vary") ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase());
  assert(vary.includes("accept"), `${response.url} does not vary on Accept`);
}

function canonicalFromHtml(html) {
  return html.match(
    /<link\s+rel=["']canonical["']\s+href=["']([^"']+)["'][^>]*>/i,
  )?.[1];
}

function structuredDataFromHtml(html) {
  const source = html.match(
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i,
  )?.[1];
  assert(source, "Page does not include JSON-LD structured data");
  return JSON.parse(source);
}

function locationPath(response, baseUrl) {
  const location = response.headers.get("location");
  assert(location, `${response.url} redirect did not include Location`);
  const target = new URL(location, baseUrl);
  return `${target.pathname}${target.search}`;
}

async function availablePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert(
    address && typeof address === "object",
    "Could not allocate a local port",
  );
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
  return address.port;
}

function startWorker(port) {
  const detached = process.platform !== "win32";
  worker = spawn(
    process.execPath,
    [
      astroBin,
      "preview",
      "--ignore-lock",
      "--host",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: rootDirectory,
      detached,
      env: {
        ...process.env,
        ASTRO_PREVIEW_BACKGROUND: "0",
        CI: process.env.CI ?? "1",
        NO_COLOR: "1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  worker.stdout.on("data", appendWorkerLog);
  worker.stderr.on("data", appendWorkerLog);
  workerExit = new Promise((resolve) => {
    worker.once("error", (error) => {
      workerSpawnError = error;
      appendWorkerLog(`Astro preview spawn error: ${error.stack ?? error}\n`);
      resolve({ code: null, signal: null });
    });
    worker.once("exit", (code, signal) => resolve({ code, signal }));
  });
  return detached;
}

function signalWorker(signal, detached) {
  if (!worker?.pid) {
    return;
  }

  try {
    if (detached) {
      process.kill(-worker.pid, signal);
    } else {
      worker.kill(signal);
    }
  } catch (error) {
    if (error?.code !== "ESRCH") {
      throw error;
    }
  }
}

function stopWorker(detached) {
  if (stopPromise) {
    return stopPromise;
  }

  stopPromise = (async () => {
    signalWorker("SIGTERM", detached);
    const stopped = await Promise.race([
      workerExit.then(() => true),
      delay(5_000).then(() => false),
    ]);

    if (!stopped) {
      signalWorker("SIGKILL", detached);
      await workerExit;
    }
  })();

  return stopPromise;
}

async function waitForReady(baseUrl) {
  const deadline = Date.now() + 30_000;
  let lastError;

  while (Date.now() < deadline) {
    if (workerSpawnError) {
      throw workerSpawnError;
    }

    if (worker.exitCode !== null) {
      const result = await workerExit;
      throw new Error(
        `Astro preview exited before readiness (code=${result.code}, signal=${result.signal})`,
      );
    }

    try {
      const response = await globalThis.fetch(baseUrl, {
        redirect: "manual",
        signal: globalThis.AbortSignal.timeout(1_000),
      });
      if (response.status < 500) {
        return;
      }
      lastError = new Error(`Readiness returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    await delay(100);
  }

  throw new Error(
    `Astro preview was not ready within 30s: ${lastError?.message}`,
  );
}

async function runChecks(baseUrl) {
  const request = async (
    pathname,
    { method = "GET", accept, redirect = "manual" } = {},
  ) => {
    const headers = accept ? { Accept: accept } : undefined;
    const response = await globalThis.fetch(new URL(pathname, baseUrl), {
      method,
      headers,
      redirect,
      signal: globalThis.AbortSignal.timeout(10_000),
    });
    const body = await response.text();
    return { response, body };
  };

  const check = async (name, callback) => {
    try {
      await callback();
      output(`PASS ${name}`);
    } catch (error) {
      throw new Error(`${name}: ${error.message}`, { cause: error });
    }
  };

  await check("native and middleware redirects", async () => {
    const redirects = [
      ["GET", "/case-studies", "/projects/"],
      ["GET", "/case-studies/", "/projects/"],
      ["GET", "/case-studies/gitops-cluster", "/projects/gitops-cluster/"],
      ["HEAD", "/case-studies/gitops-cluster/", "/projects/gitops-cluster/"],
      [
        "GET",
        "/case-studies/gitops-cluster/?ref=smoke",
        "/projects/gitops-cluster/?ref=smoke",
      ],
      ["GET", "/writing/?ref=smoke", "/notes/?ref=smoke"],
    ];

    for (const [method, pathname, expectedLocation] of redirects) {
      const { response, body } = await request(pathname, { method });
      assertEqual(response.status, 301, `${method} ${pathname} status`);
      assertEqual(
        locationPath(response, baseUrl),
        expectedLocation,
        `${method} ${pathname} location`,
      );
      if (method === "HEAD") {
        assertEqual(body, "", `${method} ${pathname} body`);
      }
    }
  });

  await check("canonical trailing-slash policy", async () => {
    const noSlash = await request("/about");
    assertEqual(noSlash.response.status, 301, "/about status");
    assertEqual(
      locationPath(noSlash.response, baseUrl),
      "/about/",
      "/about location",
    );

    const canonical = await request("/about/?utm_source=smoke");
    assertEqual(canonical.response.status, 200, "/about/ status");
    assertContentType(canonical.response, "text/html");
    assertEqual(
      canonicalFromHtml(canonical.body),
      "https://kotona.app/about/",
      "/about/ canonical",
    );
  });

  await check("security headers and CSP nonces", async () => {
    const page = await request("/notes/schema-on-split/");
    const policy = page.response.headers.get("content-security-policy") ?? "";
    const nonce = policy.match(/'nonce-([^']+)'/)?.[1];

    assert(nonce, "CSP does not include a nonce");
    assertIncludes(
      policy,
      "https://static.cloudflareinsights.com",
      "CSP analytics script origin",
    );
    assertIncludes(policy, "frame-ancestors 'none'", "CSP frame policy");
    assert(
      !policy.includes("'unsafe-inline'"),
      "Production CSP allows unsafe inline content",
    );
    assertEqual(
      page.response.headers.get("strict-transport-security"),
      "max-age=63072000; includeSubDomains; preload",
      "HSTS",
    );
    assertEqual(
      page.response.headers.get("x-content-type-options"),
      "nosniff",
      "content type protection",
    );
    assertEqual(
      page.response.headers.get("referrer-policy"),
      "strict-origin-when-cross-origin",
      "referrer policy",
    );
    assert(
      /^[0-9a-f]{40}$/.test(
        page.response.headers.get("x-kotona-revision") ?? "",
      ),
      "Response does not expose a source revision",
    );

    const scriptNonces = [
      ...page.body.matchAll(/<script\b[^>]*\bnonce=["']([^"']+)["']/gi),
    ].map((match) => match[1]);
    assert(scriptNonces.length >= 2, "Expected JSON-LD and analytics nonces");
    assert(
      scriptNonces.every((scriptNonce) => scriptNonce === nonce),
      "A script nonce does not match the response CSP",
    );

    // The policy has no 'unsafe-inline', so an inline script without the nonce
    // and any inline style attribute are silently refused by the browser.
    // Check pages that carry component scripts and a working-model paragraph
    // rather than trusting the build to avoid them.
    for (const path of [
      "/notes/schema-on-split/",
      "/notes/intelligence-has-a-lifecycle/",
      "/explore/",
      "/map/",
    ]) {
      const { body } = await request(path);
      const refusedScripts = [...body.matchAll(/<script\b([^>]*)>/gi)]
        .map((match) => match[1])
        .filter(
          (attributes) =>
            !/\bsrc=/i.test(attributes) &&
            !/\bnonce=/i.test(attributes) &&
            !/\btype=["']application\/(?:ld\+)?json["']/i.test(attributes),
        );
      assertEqual(
        refusedScripts.length,
        0,
        `${path} inline scripts without a CSP nonce`,
      );
      assert(
        !/<[a-z][^>]*\sstyle=/i.test(body),
        `${path} has an inline style attribute the CSP will refuse`,
      );
    }
  });

  await check("static asset security headers", async () => {
    const page = await request("/notes/schema-on-split/");
    for (const pathname of ["/favicon.svg", "/sitemap-index.xml"]) {
      const { response } = await request(pathname);
      assertEqual(response.status, 200, `${pathname} status`);
      for (const header of [
        "strict-transport-security",
        "x-content-type-options",
        "x-frame-options",
        "referrer-policy",
        "permissions-policy",
      ]) {
        const expected = page.response.headers.get(header);
        assert(expected, `Document missing ${header}`);
        assertEqual(
          response.headers.get(header),
          expected,
          `${pathname} ${header}`,
        );
      }
    }
  });

  await check("evidence, metadata titles, and content structure", async () => {
    const project = await request("/projects/household-operating-platform/");
    assertEqual(
      [...project.body.matchAll(/<h1\b/gi)].length,
      1,
      "project H1 count",
    );
    assert(
      /Checked [A-Z][a-z]{2} \d{1,2}, \d{4}/.test(normalizedText(project.body)),
      "project metadata does not contain whitespace after Checked",
    );
    assertIncludes(project.body, 'id="evidence-title"', "project evidence");
    assertIncludes(
      project.body,
      'role="tooltip"',
      "project terminology tooltip",
    );
    assertIncludes(
      project.body,
      "The household data and decision platform",
      "project terminology definition",
    );
    assertIncludes(
      project.body,
      'href="/tags/architecture/"',
      "project tag link",
    );
    assertIncludes(
      project.body,
      'content="https://kotona.app/og/generated/projects-household-operating-platform.png"',
      "project social card",
    );
    assertIncludes(
      project.body,
      "read-only Kotiakku evidence evaluator",
      "latest proof",
    );
    const projectMarkdown = await request(
      "/projects/household-operating-platform/",
      { accept: "text/markdown" },
    );
    assertIncludes(projectMarkdown.body, "## Evidence", "Markdown evidence");
    assertIncludes(
      projectMarkdown.body,
      "Known limitation",
      "Markdown evidence limitation",
    );
    assertIncludes(
      projectMarkdown.body,
      "[Source repository](https://github.com/bayleafwalker/homelab-analytics)",
      "Markdown proof link",
    );

    const projectData = structuredDataFromHtml(project.body);
    const projectTypes = projectData["@graph"].map((item) => item["@type"]);
    assert(
      projectTypes.includes("Article"),
      "Project Article schema is missing",
    );
    assert(
      projectTypes.includes("BreadcrumbList"),
      "Project BreadcrumbList schema is missing",
    );
    const projectArticle = projectData["@graph"].find(
      (item) => item["@type"] === "Article",
    );
    assertEqual(
      projectArticle.author.url,
      "https://kotona.app/about/",
      "Article author URL",
    );

    const note = await request("/notes/the-ref-nobody-adds/");
    assertEqual([...note.body.matchAll(/<h1\b/gi)].length, 1, "note H1 count");
    assertIncludes(
      note.body,
      "<title>Why agent workflows ignore documentation references | kotona.app</title>",
      "SEO title",
    );
    assertIncludes(note.body, ">The ref nobody adds</h1>", "editorial heading");
    assertIncludes(
      note.body,
      'content="Agents cannot use documents they are never shown | kotona.app"',
      "social title",
    );
    assertIncludes(note.body, "Lifecycle: Current", "current note lifecycle");
    assertIncludes(
      normalizedText(note.body),
      "Claim posture: Guiding Format: Operating Lifecycle: Current",
      "note state label spacing",
    );
    assertIncludes(
      note.body,
      'content="https://kotona.app/og/generated/notes-the-ref-nobody-adds.png"',
      "note social card",
    );

    const illustratedNote = await request("/notes/size-the-spa-to-the-river/");
    assertIncludes(
      illustratedNote.body,
      'content="https://kotona.app/images/notes/size-the-spa-to-the-river/hero-winter-rotenburo.webp"',
      "authored social image override",
    );

    const tagIndex = await request("/tags/");
    assertIncludes(tagIndex.body, 'href="/tags/agents/"', "tag index link");
    const tagPage = await request("/tags/agents/");
    assertIncludes(tagPage.body, "<h1", "tag page heading");
    assertIncludes(
      tagPage.body,
      'href="/notes/judge-agents-by-the-next-prompt/"',
      "tagged note",
    );

    const archivedNote = await request(
      "/notes/a-gitops-rollback-needs-time-to-reach-git/",
      { accept: "text/markdown" },
    );
    assertIncludes(
      archivedNote.body,
      "Lifecycle: Archived",
      "archived note lifecycle",
    );
    assertIncludes(
      archivedNote.body,
      "Preserved as a historical incident lesson",
      "archived note reason",
    );

    const about = await request("/about/");
    assertIncludes(
      normalizedText(about.body),
      "see The workshop is learning my accent",
      "About editorial link spacing",
    );
    const aboutTypes = structuredDataFromHtml(about.body)["@graph"].map(
      (item) => item["@type"],
    );
    assert(aboutTypes.includes("ProfilePage"), "ProfilePage schema is missing");

    const home = await request("/");
    const homeTypes = structuredDataFromHtml(home.body)["@graph"].map(
      (item) => item["@type"],
    );
    assert(homeTypes.includes("WebSite"), "WebSite schema is missing");
    assertIncludes(
      home.body,
      'href="/notes/the-workshop-is-learning-my-accent/"',
      "editorial model link",
    );

    const explore = await request("/explore/");
    assertEqual(explore.response.status, 200, "explore status");
    assertIncludes(explore.body, "Grouped index", "explore grouped fallback");
    assertIncludes(explore.body, "knowledge-map", "explore SVG map");
    assert(
      !explore.body.includes(
        "a-mapping-document-becomes-engineering-when-it-can-fail",
      ),
      "explore page contains a draft node",
    );

    const knowledge = await request("/knowledge.json");
    assertContentType(knowledge.response, "application/json");
    const graph = JSON.parse(knowledge.body);
    assertEqual(graph.version, 1, "knowledge graph version");
    assertEqual(
      new Set(graph.nodes.map((node) => node.id)).size,
      graph.nodes.length,
      "knowledge node uniqueness",
    );
    assert(
      graph.nodes.every(
        (node) => Number.isInteger(node.x) && Number.isInteger(node.y),
      ),
      "knowledge graph contains non-deterministic coordinates",
    );
  });

  await check("systems atlas and its public graph agree", async () => {
    const map = await request("/map/");
    assertEqual(map.response.status, 200, "systems atlas status");
    assertIncludes(map.body, "data-systems-atlas", "systems atlas root");
    assertIncludes(map.body, 'id="systems-index"', "systems atlas text index");

    const response = await request("/atlas.json");
    assertEqual(response.response.status, 200, "systems atlas data status");
    assertContentType(response.response, "application/json");
    const atlas = JSON.parse(response.body);
    assertEqual(atlas.version, 1, "systems atlas data version");
    assert(atlas.nodes.length > 0, "systems atlas contains no systems");
    assert(atlas.edges.length > 0, "systems atlas contains no relationships");
    for (const node of atlas.nodes) {
      assertIncludes(
        map.body,
        `id="node-${node.id}"`,
        `${node.id} text record`,
      );
      for (const source of node.sources) {
        assertIncludes(
          map.body,
          `href="${source.href}"`,
          `${node.id} source link`,
        );
      }
    }
    for (const edge of atlas.edges) {
      assertIncludes(
        map.body,
        `id="edge-${edge.id}"`,
        `${edge.id} text record`,
      );
    }

    const discovery = await request("/llms.txt");
    assertIncludes(discovery.body, "/map/", "systems atlas discovery");
    assertIncludes(
      discovery.body,
      "/atlas.json",
      "systems atlas data discovery",
    );
  });

  await check("note terms render as a definition block", async () => {
    // the-queue-was-never-the-hard-part carries Vuoro, sprintctl and actionq,
    // none of which its summary mentions -- so this is exactly the case the
    // summary-only annotation could not reach.
    const html = await request("/notes/the-queue-was-never-the-hard-part/");
    assertIncludes(html.body, 'class="term-list"', "term list in HTML");
    assertIncludes(html.body, "<dt>actionq</dt>", "term name in HTML");
    assertIncludes(
      html.body,
      "The PostgreSQL-backed queue that owned actions",
      "term definition in HTML",
    );

    // A note without terms must not render an empty block.
    const withoutTerms = await request("/notes/the-aftertaste-of-resolution/");
    assert(
      !withoutTerms.body.includes('class="term-list"'),
      "term list rendered on a note with no terms",
    );
  });

  await check("prompt separation across representations", async () => {
    const assurancePath =
      "/notes/where-the-assurance-questions-are-already-answered/";
    const html = await request(assurancePath);
    assertIncludes(
      html.body,
      "<h2>Optional exploration template</h2>",
      "explore-prompt heading in HTML",
    );
    assertIncludes(
      html.body,
      "Use this note as a worked instantiation",
      "explore-prompt text in HTML",
    );
    assertIncludes(
      html.body,
      'class="explore-prompt-copy"',
      "explore-prompt copy button in HTML",
    );

    // The neutral reference representation carries no portable task language.
    const markdown = await request(assurancePath, { accept: "text/markdown" });
    assertContentType(markdown.response, "text/markdown");
    for (const forbidden of [
      "Optional exploration template",
      "Use this note as a worked instantiation",
      "not a reconstruction of how the note was written",
      "Copy prompt",
    ]) {
      assert(
        !markdown.body.includes(forbidden),
        `Markdown must not carry ${JSON.stringify(forbidden)}`,
      );
    }
    assertIncludes(
      markdown.body,
      "The same correction applies to several terms I developed locally.",
      "reference Markdown still carries the body",
    );
    assertIncludes(
      markdown.body,
      'lifecycle: "current"',
      "reference Markdown carries its allowlisted prelude",
    );

    // The prompt remains retrievable, but never without its lifecycle.
    const disprovenSlug = "measure-the-diagnosis-not-only-the-transcript";
    const prompt = await request(`/notes/${disprovenSlug}.prompt.txt`);
    assertEqual(prompt.response.status, 200, "prompt resource status");
    assertContentType(prompt.response, "text/plain");
    assertIncludes(
      prompt.body,
      "Lifecycle: disproven",
      "prompt resource lifecycle context",
    );
    assertIncludes(
      prompt.body,
      `Source: https://kotona.app/notes/${disprovenSlug}/`,
      "prompt resource source context",
    );
    assertIncludes(
      prompt.body,
      "is not evidence that the document is current",
      "prompt resource authority boundary",
    );
    assertIncludes(
      prompt.body,
      "use this note as a worked instantiation",
      "prompt resource carries the prompt",
    );
  });

  await check("compact human reference actions", async () => {
    // The row must point at the same resource the machine contract advertises,
    // because copy and download fetch that URL rather than rebuilding bytes.
    const notePath = "/notes/the-ref-nobody-adds/";
    const html = await request(notePath);
    assertIncludes(
      html.body,
      'class="reference-actions"',
      "reference actions row in note HTML",
    );
    assertIncludes(
      html.body,
      'href="/notes/the-ref-nobody-adds.md" download="the-ref-nobody-adds.md"',
      "download control is an ordinary link to the Markdown resource",
    );
    assertIncludes(
      html.response.headers.get("link") ?? "",
      "</notes/the-ref-nobody-adds.md>",
      "advertised Markdown alternate matches the row",
    );

    const projectHtml = await request("/projects/vuoro/");
    assertIncludes(
      projectHtml.body,
      'href="/projects/vuoro.md" download="vuoro.md"',
      "reference actions row on project HTML",
    );

    // The row is chrome pointing at this very representation.
    const markdown = await request("/notes/the-ref-nobody-adds.md");
    for (const forbidden of ["reference-actions", "Reference: Markdown"]) {
      assert(
        !markdown.body.includes(forbidden),
        `Markdown must not carry ${JSON.stringify(forbidden)}`,
      );
    }
  });

  await check("Markdown fidelity of structured blocks", async () => {
    const path = "/notes/measure-the-diagnosis-not-only-the-transcript.md";
    const markdown = (await request(path)).body;

    // Slice 0 regression: a term and its inline definition were concatenated.
    assert(
      !/OutctlA tool/.test(markdown),
      "term and definition must keep a lexical boundary",
    );
    assertIncludes(
      markdown,
      "Outctl cut model-visible Kubernetes output",
      "summary text must survive intact",
    );
    assertIncludes(
      markdown,
      "- **Outctl** -- A tool that captures",
      "definition list must stay paired",
    );
    assertIncludes(markdown, "```text", "code fences must survive");
    assertIncludes(
      markdown,
      "> **Update, 16 August 2026",
      "lifecycle blockquote must survive",
    );
    assert(
      /\n- \[The platform can retrieve/.test(markdown),
      "list items must stay separate",
    );
  });

  await check("Markdown GET and HEAD negotiation", async () => {
    const markdown = await request("/notes/schema-on-split/", {
      accept: "text/markdown",
    });
    assertEqual(markdown.response.status, 200, "Markdown GET status");
    assertContentType(markdown.response, "text/markdown");
    assertVaryAccept(markdown.response);
    assertIncludes(markdown.body, "# Schema on split", "Markdown title");
    assertIncludes(
      markdown.body,
      "| Layer | Contract | Failure mode |",
      "Markdown table",
    );
    assertIncludes(markdown.body, "```text", "Markdown fenced code");
    assert(!/<html\b/i.test(markdown.body), "Markdown contains HTML chrome");
    assert(
      Number(markdown.response.headers.get("x-markdown-tokens")) > 0,
      "Markdown token count is missing",
    );
    assert(
      !markdown.response.headers.has("etag"),
      "Markdown retained an upstream ETag",
    );
    const contentLength = markdown.response.headers.get("content-length");
    if (contentLength !== null) {
      assertEqual(
        Number(contentLength),
        Buffer.byteLength(markdown.body),
        "Markdown Content-Length",
      );
    }

    const head = await request("/notes/schema-on-split/", {
      method: "HEAD",
      accept: "text/markdown",
    });
    assertEqual(head.response.status, 200, "Markdown HEAD status");
    assertContentType(head.response, "text/markdown");
    assertVaryAccept(head.response);
    assertEqual(head.body, "", "Markdown HEAD body");

    const rejected = await request("/notes/schema-on-split/", {
      accept: "text/markdown;q=0, text/html;q=1",
    });
    assertEqual(rejected.response.status, 200, "q=0 status");
    assertContentType(rejected.response, "text/html");
    assertVaryAccept(rejected.response);

    const ordered = await request(
      "/notes/the-missing-layer-is-binding-not-intelligence/",
      { accept: "text/markdown" },
    );
    assertIncludes(
      ordered.body,
      "1. `actionq run` starts from a named work item",
      "Markdown ordered-list start",
    );
    assertIncludes(
      ordered.body,
      "9. The claim is closed, resumed, or deferred",
      "Markdown ordered-list end",
    );
  });

  await check("404 status and metadata", async () => {
    for (const pathname of ["/not-here/", "/notes/not-here/"]) {
      const missing = await request(pathname);
      assertEqual(missing.response.status, 404, `${pathname} status`);
      assertContentType(missing.response, "text/html");
      assert(
        /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(
          missing.body,
        ),
        `${pathname} is missing noindex`,
      );
      assert(
        !/<link\s+rel=["']canonical["']/i.test(missing.body),
        `${pathname} has a canonical URL`,
      );
      assert(
        !/<meta\s+property=["']og:url["']/i.test(missing.body),
        `${pathname} has an Open Graph URL`,
      );
    }

    const markdown = await request("/notes/not-here/", {
      accept: "text/markdown",
    });
    assertEqual(markdown.response.status, 404, "Markdown 404 status");
    assertContentType(markdown.response, "text/markdown");
    assertIncludes(markdown.body, "# That page is not here.", "Markdown 404");

    const head = await request("/notes/not-here/", {
      method: "HEAD",
      accept: "text/markdown",
    });
    assertEqual(head.response.status, 404, "Markdown 404 HEAD status");
    assertContentType(head.response, "text/markdown");
    assertEqual(head.body, "", "Markdown 404 HEAD body");
  });

  await check("sitemap inventory and canonical pages", async () => {
    const sitemapIndex = await request("/sitemap-index.xml", {
      accept: "text/markdown",
    });
    assertEqual(sitemapIndex.response.status, 200, "sitemap index status");
    assertContentType(sitemapIndex.response, "application/xml");
    assertIncludes(
      sitemapIndex.body,
      "https://kotona.app/sitemap-0.xml",
      "sitemap index",
    );

    const sitemap = await request("/sitemap-0.xml", {
      accept: "text/markdown",
    });
    assertEqual(sitemap.response.status, 200, "sitemap status");
    assertContentType(sitemap.response, "application/xml");
    assertIncludes(
      sitemap.body,
      "https://kotona.app/notes/schema-on-split/",
      "sitemap note",
    );
    assertIncludes(
      sitemap.body,
      "https://kotona.app/projects/gitops-cluster/",
      "sitemap project",
    );
    assertIncludes(
      sitemap.body,
      "https://kotona.app/tags/agents/",
      "sitemap tag",
    );
    assert(
      !sitemap.body.includes("case-studies"),
      "sitemap contains a redirect",
    );
    assert(!sitemap.body.includes("/404"), "sitemap contains the 404 page");

    const locations = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (match) => match[1],
    );
    assert(
      locations.length >= 20,
      "sitemap unexpectedly contains fewer than 20 pages",
    );
    assertEqual(
      new Set(locations).size,
      locations.length,
      "sitemap unique URL count",
    );

    await Promise.all(
      locations.map(async (location) => {
        const publicUrl = new URL(location);
        assertEqual(publicUrl.origin, "https://kotona.app", "sitemap origin");
        const page = await request(publicUrl.pathname);
        assertEqual(page.response.status, 200, `${publicUrl.pathname} status`);
        assertContentType(page.response, "text/html");
        assertEqual(
          canonicalFromHtml(page.body),
          location,
          `${publicUrl.pathname} canonical`,
        );
      }),
    );
  });

  await check("feed and discovery endpoints", async () => {
    const feed = await request("/rss.xml", { accept: "text/markdown" });
    assertEqual(feed.response.status, 200, "RSS status");
    assertContentType(feed.response, "application/xml");
    assert(/<rss\b/i.test(feed.body), "RSS root element is missing");
    assert(/<item>/i.test(feed.body), "RSS contains no items");

    const feedHead = await request("/rss.xml", {
      method: "HEAD",
      accept: "text/markdown",
    });
    assertEqual(feedHead.response.status, 200, "RSS HEAD status");
    assertContentType(feedHead.response, "application/xml");
    assertEqual(feedHead.body, "", "RSS HEAD body");

    const llms = await request("/llms.txt");
    assertEqual(llms.response.status, 200, "llms.txt status");
    assertContentType(llms.response, "text/markdown");
    assertIncludes(llms.body, "# kotona.app", "llms.txt heading");
    assertIncludes(
      llms.body,
      "(archived; project-history; archival)",
      "llms.txt lifecycle",
    );
    assertIncludes(llms.body, "## Vocabulary", "llms.txt vocabulary section");
    assertIncludes(
      llms.body,
      "- Vuoro: The portable work, evidence and acceptance contracts composed from separately owned workflow tools.",
      "llms.txt vocabulary entry",
    );

    const version = await request("/version.json");
    assertEqual(version.response.status, 200, "version endpoint status");
    assertContentType(version.response, "application/json");
    const versionDocument = JSON.parse(version.body);
    assert(
      /^[0-9a-f]{40}$/.test(versionDocument.revision),
      "version endpoint revision is not a commit SHA",
    );
    assertEqual(
      versionDocument.source,
      `https://github.com/bayleafwalker/kotona.app/commit/${versionDocument.revision}`,
      "version endpoint source",
    );

    const robots = await request("/robots.txt");
    assertEqual(robots.response.status, 200, "robots.txt status");
    assertContentType(robots.response, "text/plain");
    assertIncludes(
      robots.body,
      "https://kotona.app/sitemap-index.xml",
      "robots.txt sitemap",
    );
  });

  await check("Explore ships a working ranked search", async () => {
    const explore = await request("/explore/");
    assertEqual(explore.response.status, 200, "explore status");

    // The grouped index must remain complete without JavaScript.
    assertIncludes(explore.body, "Grouped index", "explore grouped index");
    assertIncludes(
      explore.body,
      "remains useful without JavaScript",
      "explore no-JavaScript guarantee",
    );

    const embedded = explore.body.match(
      /<script[^>]*data-knowledge-search-index[^>]*>([\s\S]*?)<\/script>/i,
    );
    assert(embedded, "explore page does not embed a search index");
    const searchIndex = JSON.parse(
      embedded[1].replaceAll("&quot;", '"').replaceAll("&amp;", "&"),
    );
    const referenceIndex = JSON.parse(
      (await request("/reference-index.json")).body,
    );
    assertEqual(
      searchIndex.length,
      referenceIndex.documents.length,
      "embedded search index document count",
    );
    assert(
      !JSON.stringify(searchIndex).includes("doesNotEstablish"),
      "the browser index must not carry claim-boundary text it does not rank",
    );

    // Rank the bytes the browser actually receives, with the module it
    // actually loads. Curated scope carries vague intent; distinctive body
    // terms carry the named ones, because the page ships those and no more.
    const expectations = [
      [
        "binding planning documents to tracked work items",
        "/notes/the-ref-nobody-adds/",
      ],
      [
        "is a project folder allowed to own state or is it just a view",
        "/notes/a-project-folder-is-a-view-not-an-authority/",
      ],
      [
        "evaluating a tool that reduces how much output an agent sees",
        "/notes/measure-the-diagnosis-not-only-the-transcript/",
      ],
    ];

    for (const [question, expectedPath] of expectations) {
      const ranked = rankReferences(searchIndex, question);
      assertEqual(
        ranked[0]?.document.path,
        expectedPath,
        `explore ranking for ${JSON.stringify(question)}`,
      );
      assert(
        ranked[0].reasons.length > 0,
        `explore ranking for ${JSON.stringify(question)} gives no match reason`,
      );
    }

    // Distinctive body terms are recall underneath the curated ranking, and
    // the probes assert properties rather than whole result lists: a golden
    // snapshot of every rank would fail on any editorial change and teach
    // nothing about which property broke. `tests/explore-probes.json` carries
    // the classes -- body-only terms, technology names, multi-token prose,
    // metadata leaders, common vocabulary, and known limitations.
    const probes = JSON.parse(
      await readFile(
        new URL("../tests/explore-probes.json", import.meta.url),
        "utf8",
      ),
    );

    // The same index with its prose extracts removed: what the page ranked
    // before body terms existed, and the reference for what must not move.
    const curatedOnly = searchIndex.map((document) => {
      const curated = { ...document };
      delete curated.terms;
      return curated;
    });

    for (const probe of probes) {
      const ranked = rankReferences(searchIndex, probe.query);
      const paths = ranked.map((result) => result.document.path);
      const where = `explore probe ${probe.id}`;

      if (probe.expectNoResults) {
        assertEqual(paths.length, 0, `${where} must retrieve nothing`);
      }
      for (const expected of probe.expectPaths ?? []) {
        const rank = paths.indexOf(expected) + 1;
        assert(
          rank > 0 && rank <= (probe.withinTop ?? 5),
          `${where}: ${expected} ranked ${rank || "nowhere"}, wanted within ${probe.withinTop ?? 5}`,
        );
      }
      for (const expected of probe.expectReasons ?? []) {
        const result = ranked.find(
          (entry) => entry.document.path === expected.path,
        );
        assert(
          result?.reasons.some(
            (reason) =>
              reason.field === expected.field &&
              reason.value === expected.value,
          ),
          `${where}: ${expected.path} must match ${expected.field}: ${expected.value}`,
        );
      }
      for (const field of probe.forbidMatchFields ?? []) {
        assert(
          ranked.every(
            (entry) => !entry.reasons.some((reason) => reason.field === field),
          ),
          `${where}: ${field} must not contribute a match`,
        );
      }
      if (probe.onlyMatchReasons) {
        for (const entry of ranked) {
          assert(
            entry.reasons.length > 0 &&
              entry.reasons.every((reason) =>
                probe.onlyMatchReasons.some(
                  (allowed) =>
                    reason.field === allowed.field &&
                    reason.value === allowed.value,
                ),
              ),
            `${where}: ${entry.document.path} has unexpected match reasons ${JSON.stringify(entry.reasons)}`,
          );
        }
      }
      if (probe.minResults !== undefined) {
        assert(
          paths.length >= probe.minResults,
          `${where}: ${paths.length} results, wanted at least ${probe.minResults}`,
        );
      }
      if (probe.maxResults !== undefined) {
        assert(
          paths.length <= probe.maxResults,
          `${where}: ${paths.length} results, wanted at most ${probe.maxResults}`,
        );
      }
      if (probe.maxResultShare !== undefined) {
        const maximum = Math.floor(searchIndex.length * probe.maxResultShare);
        assert(
          paths.length <= maximum,
          `${where}: ${paths.length} results, wanted at most ${maximum} (${probe.maxResultShare * 100}% of ${searchIndex.length} documents)`,
        );
      }
      if (probe.leadersUnchanged) {
        assertEqual(
          paths.slice(0, 3).join(" "),
          rankReferences(curatedOnly, probe.query)
            .slice(0, 3)
            .map((result) => result.document.path)
            .join(" "),
          `${where}: prose extracts moved the curated leaders`,
        );
      }
    }

    // A companion, leader-only invariant over every question the retrieval
    // harness asks. Prose extracts are priced against the whole corpus while
    // curated fields are priced among themselves, precisely so that indexing
    // prose cannot change the leader selected by editorial metadata. Lower
    // ranks remain recall territory and may move as the corpus grows; the
    // September corpus made that visible in the broad
    // `agent-handover-vague-intent` query.
    const intentQuestions = JSON.parse(
      await readFile(
        new URL("../tests/retrieval-cases.json", import.meta.url),
        "utf8",
      ),
    ).map((evaluationCase) => evaluationCase.question);

    for (const question of intentQuestions) {
      const rankedLeader = rankReferences(searchIndex, question)[0]?.document
        .path;
      const curatedLeader = rankReferences(curatedOnly, question)[0]?.document
        .path;
      assertEqual(
        rankedLeader,
        curatedLeader,
        `explore leaders for ${JSON.stringify(question.slice(0, 48))}`,
      );
    }
  });

  await check("reference catalog and its advertisement", async () => {
    const home = await request("/");
    assertIncludes(
      home.response.headers.get("Link") ?? "",
      '</reference-index.json>; rel="index"',
      "homepage advertises the reference catalog",
    );

    const catalog = await request("/reference-index.json");
    assertEqual(catalog.response.status, 200, "reference-index status");
    assertContentType(catalog.response, "application/json");
    const index = JSON.parse(catalog.body);
    assertEqual(index.version, 1, "reference-index version");
    assert(
      /^[0-9a-f]{40}$/.test(index.revision),
      "reference-index revision is not a commit SHA",
    );

    // The catalog carries claim scope, not portable instructions. Prompt text
    // must stay out of it even though prompt availability is published.
    for (const document of index.documents) {
      assert(!document.draft, `${document.id} publishes a draft flag`);
      if (document.prompt) {
        assertEqual(
          Object.keys(document.prompt).join(","),
          "available,url,mediaType",
          `${document.id} prompt projection`,
        );
      }
    }
    assert(
      !catalog.body.includes("Explore this note"),
      "reference-index leaks explore prompt text",
    );

    // Every public document occurs once in the catalog, in the graph, and in
    // llms.txt. Slice 1 must not let the three surfaces disagree.
    const catalogPaths = index.documents.map(
      (document) => new URL(document.url).pathname,
    );
    assertEqual(
      catalogPaths.length,
      new Set(catalogPaths).size,
      "reference-index contains a duplicate document",
    );

    const llms = await request("/llms.txt");
    const llmsPaths = [
      ...llms.body.matchAll(
        /\]\(https?:\/\/[^/]+(\/(?:notes|projects)\/[^)]+)\)/g,
      ),
    ].map((match) => match[1]);
    const graph = JSON.parse((await request("/knowledge.json")).body);
    const graphPaths = new Set(graph.nodes.map((node) => node.href));

    assertEqual(
      catalogPaths.length,
      new Set(llmsPaths).size,
      "reference-index and llms.txt document counts differ",
    );
    for (const path of catalogPaths) {
      assert(llmsPaths.includes(path), `${path} is missing from llms.txt`);
      assert(graphPaths.has(path), `${path} is missing from knowledge.json`);
    }

    // Every declared representation must be exercisable from the catalog
    // alone. The index is the test driver: nothing here hard-codes a route.
    const sample = index.documents.find(
      (document) => document.type === "note" && document.prompt,
    );
    const markdownRepresentations = sample.representations.filter(
      (representation) => representation.mediaType === "text/markdown",
    );
    assertEqual(
      markdownRepresentations
        .map((representation) => representation.access)
        .join(","),
      "direct,content-negotiation",
      "markdown representations",
    );

    const [directRepresentation, negotiatedRepresentation] =
      markdownRepresentations;
    const direct = await request(new URL(directRepresentation.url).pathname);
    assertEqual(direct.response.status, 200, "direct markdown status");
    assertContentType(direct.response, "text/markdown");

    const negotiated = await request(
      new URL(negotiatedRepresentation.url).pathname,
      { accept: negotiatedRepresentation.accept },
    );
    assertEqual(negotiated.response.status, 200, "negotiated markdown status");
    assertContentType(negotiated.response, "text/markdown");
    assertEqual(
      direct.body,
      negotiated.body,
      "direct and negotiated Markdown must be byte-identical",
    );

    // A representation is not a competing canonical document.
    assertIncludes(
      direct.response.headers.get("Link") ?? "",
      `<${sample.url}>; rel="canonical"`,
      "direct Markdown declares its canonical HTML",
    );

    const directHead = await request(
      new URL(directRepresentation.url).pathname,
      {
        method: "HEAD",
      },
    );
    assertEqual(directHead.response.status, 200, "direct markdown HEAD status");
    assertContentType(directHead.response, "text/markdown");
    assertEqual(directHead.body, "", "direct markdown HEAD body");
    assertEqual(
      directHead.response.headers.get("Link"),
      direct.response.headers.get("Link"),
      "HEAD must mirror GET discovery headers",
    );

    const promptResource = await request(new URL(sample.prompt.url).pathname);
    assertEqual(promptResource.response.status, 200, "prompt resource status");
    assertContentType(promptResource.response, sample.prompt.mediaType);
    assertIncludes(
      promptResource.body,
      `Source: ${sample.url}`,
      "prompt resource names its source",
    );

    // The canonical page advertises the same representations the index does.
    const canonical = await request(new URL(sample.url).pathname);
    const advertised = canonical.response.headers.get("Link") ?? "";
    assertIncludes(
      advertised,
      `<${new URL(directRepresentation.url).pathname}>; rel="alternate"; type="text/markdown"`,
      "content page advertises its Markdown alternate",
    );
    assertIncludes(
      advertised,
      `<${new URL(sample.prompt.url).pathname}>; rel="alternate"; type="text/plain"`,
      "content page advertises its prompt alternate",
    );

    // Boundaries stay boring: unknown, prompt-less, and draft resources are
    // one indistinguishable 404.
    const missing = await request("/notes/does-not-exist.md");
    assertEqual(missing.response.status, 404, "unknown Markdown resource");
    const promptless = await request("/projects/vuoro.prompt.txt");
    assertEqual(promptless.response.status, 404, "prompt-less prompt resource");
    assertEqual(
      missing.response.headers.get("Content-Type"),
      promptless.response.headers.get("Content-Type"),
      "404 boundaries must not be distinguishable",
    );

    const scoped = index.documents.filter((document) => document.reference);
    assert(
      scoped.length >= 15,
      `reference scope backfill is incomplete (${scoped.length} documents)`,
    );
    assert(
      index.documents
        .filter((document) => document.type === "project")
        .every((document) => document.reference),
      "a project is missing its reference scope",
    );
  });
}

async function main() {
  for (const relativePath of [
    "dist/server/entry.mjs",
    "dist/client/sitemap-index.xml",
    "dist/client/sitemap-0.xml",
  ]) {
    try {
      await access(path.join(rootDirectory, relativePath));
    } catch {
      throw new Error(`Missing ${relativePath}; run npm run build first`);
    }
  }

  const port = await availablePort();
  const baseUrl = `http://127.0.0.1:${port}/`;
  const detached = startWorker(port);
  let smokeError;

  const stopForSignal = (signal, exitCode) => {
    void stopWorker(detached).finally(() => process.exit(exitCode));
    output(`received ${signal}; stopping Astro preview`);
  };
  process.once("SIGINT", () => stopForSignal("SIGINT", 130));
  process.once("SIGTERM", () => stopForSignal("SIGTERM", 143));

  try {
    output(`starting Astro preview on ${baseUrl}`);
    await waitForReady(baseUrl);
    await runChecks(baseUrl);
  } catch (error) {
    smokeError = error;
  } finally {
    await stopWorker(detached);
  }

  if (/Invalid binding [`'"]?SESSION|\benv\.SESSION\b/i.test(workerLogs)) {
    smokeError ??= new Error(
      "Astro preview reported an unexpected SESSION binding",
    );
  }

  if (smokeError) {
    process.stderr.write(
      `\n[worker-smoke] Astro preview output:\n${workerLogs}\n`,
    );
    throw smokeError;
  }

  output("all production Worker checks passed");
}

await main().catch((error) => {
  process.stderr.write(`[worker-smoke] FAIL ${error.stack ?? error}\n`);
  process.exitCode = 1;
});
