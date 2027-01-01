import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { URL } from "node:url";
import { gzipSync } from "node:zlib";

import { receiver } from "../src/lib/exhibits/porstua.js";
import { porstuaScore } from "../src/lib/porstua-score.js";
import exercise from "../src/data/exhibits/porstua.json" with { type: "json" };
import edition from "../src/data/phasepaint.json" with { type: "json" };

test("a lost signal cannot reopen a bridge", () => {
  for (const { minute, expected } of exercise.cases) {
    assert.deepEqual(receiver(exercise.events, minute), expected);
  }
  const muted = exercise.events.filter((e) => e.at < 41 || !e.available);
  assert.equal(receiver(muted, 41).bulletin, "North bridge closed");
  const noUpdate = exercise.events.slice(0, -1);
  assert.equal(receiver(noUpdate, 41).bulletin, "North bridge closed");
  const noPower = exercise.events.filter((e) => e.type !== "backup");
  assert.equal(receiver(noPower, 41).bulletin, null);
});

test("an unanswered invitation expires even when the painting is paused", () => {
  const events = exercise.events.slice(0, 1);
  assert.equal(receiver(events, 19).family, "invited");
  assert.equal(receiver(events, 20).family, "idle");
  events.push({ type: "answer", at: 21 });
  assert.equal(receiver(events, 21).family, "idle");
});

test("the pinned Phaseblood engine accepts the kitchen score", async () => {
  const { bytes } = porstuaScore();
  const url = new URL(
    "../public/phasepaint/" + edition.engine.path,
    import.meta.url,
  );
  const { instance } = await globalThis.WebAssembly.instantiate(
    await readFile(url),
  );
  const engine = instance.exports;
  engine.__wasm_call_ctors?.();
  const base =
    engine.memory.grow(Math.ceil((bytes.length + 2048) / 65536)) * 65536;
  const table = base + Math.ceil(bytes.length / 8) * 8;
  new Uint8Array(engine.memory.buffer, base, bytes.length).set(bytes);
  const valid = () => engine.program_index(base, bytes.length / 4, table, 129);
  assert.equal(valid(), 1);
  new Uint32Array(engine.memory.buffer, base, 1)[0] = 0;
  assert.equal(valid(), 0);
  assert.ok(gzipSync(bytes).length < 1024 * 1024);
});
