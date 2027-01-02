import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { URL } from "node:url";

import ts from "typescript";

import {
  applySecurityHeaders,
  contentSecurityPolicy,
} from "../src/lib/security-headers.js";

test("production CSP uses a nonce and permits only the analytics origins", () => {
  const policy = contentSecurityPolicy("fixture-nonce");

  assert.match(policy, /script-src 'self' 'nonce-fixture-nonce'/);
  assert.match(policy, /https:\/\/static\.cloudflareinsights\.com/);
  assert.match(policy, /connect-src 'self' https:\/\/cloudflareinsights\.com/);
  assert.match(policy, /frame-ancestors 'none'/);
  assert.match(policy, /object-src 'none'/);
  assert.doesNotMatch(policy, /'unsafe-inline'/);
  assert.doesNotMatch(policy, /'unsafe-eval'/);
});

test("security headers are reproducibly applied in code", () => {
  const headers = new globalThis.Headers();
  applySecurityHeaders(headers, "fixture-nonce");

  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.equal(headers.get("x-frame-options"), "DENY");
  assert.equal(
    headers.get("referrer-policy"),
    "strict-origin-when-cross-origin",
  );
  assert.match(headers.get("strict-transport-security"), /includeSubDomains/);
  assert.match(headers.get("permissions-policy"), /camera=\(\)/);
});

test("static asset headers match the non-CSP middleware policy", async () => {
  const source = await readFile(
    new URL("../public/_headers", import.meta.url),
    "utf8",
  );
  const blocks = source.trimEnd().split("\n\n");
  assert.equal(blocks.length, 10);
  const [
    global,
    painting,
    brush,
    rain,
    fire,
    talk,
    diagram,
    guide,
    lake,
    eaves,
  ] = blocks;
  const [rule, ...lines] = global.split("\n");
  assert.deepEqual(painting.split("\n"), [
    "/paintings/river-hours/",
    "  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    ...["painting", "life", "flow"].flatMap((name) => [
      `/paintings/river-hours/${name}-*`,
      "  Cache-Control: public, max-age=31536000, immutable",
    ]),
  ]);
  assert.deepEqual(brush.split("\n"), [
    "/paintings/current-brush/",
    painting.split("\n")[1],
  ]);
  assert.deepEqual(rain.split("\n"), [
    "/paintings/after-the-rain/",
    painting.split("\n")[1],
  ]);
  assert.deepEqual(fire.split("\n"), [
    "/paintings/the-cobalt-hour/",
    painting.split("\n")[1],
  ]);
  assert.deepEqual(talk.split("\n"), [
    "/phasepaint/*",
    "  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    "/phasepaint/assets/*",
    "  Cache-Control: public, max-age=31536000, immutable",
  ]);
  assert.deepEqual(diagram.split("\n"), [
    "/which-letter/*",
    talk.split("\n")[1],
    "/which-letter/counter-*",
    talk.split("\n")[3],
    "/which-letter/life-*",
    talk.split("\n")[3],
  ]);
  assert.deepEqual(guide.split("\n"), [
    "/how-phasepaint-works/*",
    painting.split("\n")[1],
    "  Cache-Control: public, max-age=0, must-revalidate",
  ]);
  assert.deepEqual(lake.split("\n"), [
    "/lakeside/lake-worker.mjs",
    "  Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; base-uri 'none'",
  ]);
  assert.deepEqual(eaves.split("\n"), [
    "/eaves/player.mjs",
    lake.split("\n")[1],
  ]);
  assert.equal(rule, "/*");
  const staticHeaders = new globalThis.Headers(
    lines.map((line) => {
      const colon = line.indexOf(":");
      assert.ok(colon > 0, "expected a header declaration");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
  const middlewareHeaders = new globalThis.Headers();
  applySecurityHeaders(middlewareHeaders, "fixture-nonce");
  // A static resource cannot share a per-request document nonce.
  middlewareHeaders.delete("content-security-policy");
  assert.deepEqual([...staticHeaders], [...middlewareHeaders]);
});

test("production ingress is limited to the declared custom domains", async () => {
  const source = await readFile(
    new URL("../wrangler.jsonc", import.meta.url),
    "utf8",
  );
  const { config, error } = ts.parseConfigFileTextToJson(
    "wrangler.jsonc",
    source,
  );
  assert.equal(error, undefined);
  assert.equal(config.workers_dev, false);
  assert.equal(config.preview_urls, false);
  assert.deepEqual(config.routes, [
    { pattern: "kotona.app", custom_domain: true },
    { pattern: "www.kotona.app", custom_domain: true },
  ]);
});
