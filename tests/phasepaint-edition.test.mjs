import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { URL, pathToFileURL } from "node:url";

import { inspect, metadata } from "../scripts/phasepaint-edition.mjs";

const pin = JSON.parse(await readFile(metadata));
const root = new URL("../public/phasepaint/", import.meta.url);

test("the windmill guide, ferry talk and embedded paintings share the reviewed engine", async () => {
  assert.deepEqual(await inspect(pin.revision), pin);
  const bytes = await readFile(new URL(pin.engine.path, root));
  assert.deepEqual(
    bytes,
    await readFile(new URL("../how-phasepaint-works/life.wasm", root)),
    "The windmill guide should carry the same engine as the ferry",
  );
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

test("the frame inspector requires the engine's pose selector", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "phasepaint selector-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const temp = pathToFileURL(dir + "/");
  await cp(root, temp, { recursive: true });
  const path = new URL(pin.engine.path, temp);
  const bytes = await readFile(path);
  const offset = bytes.indexOf("slot");
  assert.ok(offset > 0);
  bytes.write("skip", offset);
  await writeFile(path, bytes);
  // Keep the manifest consistent so the check reaches the Wasm interface.
  const manifest = new URL("edition.json", temp);
  const data = JSON.parse(await readFile(manifest));
  const sha = createHash("sha256").update(bytes).digest("hex");
  data.engine.sha = sha;
  data.files[pin.engine.path].sha256 = sha;
  await writeFile(manifest, JSON.stringify(data));
  await assert.rejects(inspect(pin.revision, temp), /slot/);
});
