import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { URL, pathToFileURL } from "node:url";

import { inspect, metadata } from "../scripts/phasepaint-edition.mjs";

const pin = JSON.parse(await readFile(metadata));
const root = new URL("../public/phasepaint/", import.meta.url);

test("the slides and both embedded paintings use the reviewed public edition", async () => {
  assert.deepEqual(await inspect(pin.revision), pin);
  const bytes = await readFile(new URL(pin.engine.path, root));
  assert.deepEqual(
    bytes,
    await readFile(
      new URL(
        "../public/paintings/river-hours/life-b5edf1ea6727109d.wasm",
        import.meta.url,
      ),
    ),
  );
  const station = pin.works.find((w) => w.id === "station");
  assert.deepEqual(station.tracks[0].values.slice(100, 102), [57, 49]);
  assert.equal(station.tracks[0].rate, 10);
});

test("reject an old asset or a one-byte change to the shared player", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "phasepaint edition-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const temp = pathToFileURL(dir + "/");
  await cp(root, temp, { recursive: true });
  assert.deepEqual(await inspect(pin.revision, temp), pin);
  const old = new URL("assets/stale.wasm", temp);
  await writeFile(old, "stale");
  await assert.rejects(inspect(pin.revision, temp), /stale asset/);
  await rm(old);
  const path = new URL(pin.engine.path, temp);
  const damaged = await readFile(path);
  damaged[0] ^= 1;
  await writeFile(path, damaged);
  await assert.rejects(inspect(pin.revision, temp), /life-.*wasm/);
});
