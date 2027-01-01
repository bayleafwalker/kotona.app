import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  cp,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { URL, pathToFileURL } from "node:url";

import { inspect, metadata } from "../scripts/phasepaint-edition.mjs";

const pin = JSON.parse(await readFile(metadata));
const root = new URL("../public/phasepaint/", import.meta.url);

const counter = new URL("../public/which-letter/", import.meta.url);
const evening = JSON.parse(
  await readFile(new URL("../src/data/evening-post.json", import.meta.url)),
);
const digest = (data) => createHash("sha256").update(data).digest("hex");

async function checkPost(dir) {
  const load = (name) => readFile(new URL(name, dir));
  const index = await load("index.html");
  assert.equal(digest(index), evening.index, "slide document");
  const book = JSON.parse(
    index.toString().match(/id="book">(.+?)<\/script>/)[1],
  );
  const { start, ...work } = evening.work;
  assert.deepEqual(book.works, [work]);
  assert.deepEqual(
    book.slides.map((s) => s.id),
    ["watch", "first", "last", "evidence"],
  );
  assert.deepEqual(book.slides[1].vector, start.vector);
  assert.deepEqual(start.vector, [
    [14, false],
    [14, false],
  ]);
  assert.ok(!book.export && !book.templates && !book.engine.data);
  assert.deepEqual(
    (await readdir(dir)).sort(),
    [
      "index.html",
      "stage.css",
      "license.txt",
      "play.js",
      work.program.path,
      book.engine.path,
    ].sort(),
    "six-file edition",
  );
  assert.deepEqual(
    await load(book.engine.path),
    await readFile(new URL(pin.engine.path, root)),
    "same engine",
  );
  assert.deepEqual(
    await load("play.js"),
    await readFile(new URL("assets/portable-319e568206eb7c3b.txt", root)),
    "same portable player",
  );
  assert.deepEqual(
    await load("license.txt"),
    await readFile(new URL("license.txt", root)),
  );
  assert.equal(
    digest(await load("stage.css")),
    "fd86b8bad0e61b4bb6ddf841fa4f053b91ea1d54aab991097cd6a5cbb316b043",
    "published stylesheet",
  );
  const bytes = await load(work.program.path);
  assert.equal(digest(bytes), work.program.sha, "letter drawing");
  const raw = gunzipSync(bytes, { maxOutputLength: work.program.raw });
  assert.equal(raw.length, work.program.raw);
  assert.equal(raw.toString("ascii", 0, 4), "LFD1");
  assert.equal(raw.readUInt32LE(4), work.width);
  assert.equal(raw.readUInt32LE(8), work.height);
  assert.equal(raw.readUInt32LE(16), 2);
}

test("the project figure and the six-file site use the published pickup order and the ferry player", async (t) => {
  assert.equal(evening.revision, "073d6c6157cbdcd64d7f5afc4db0dd3228327c81");
  assert.equal(
    digest(
      await readFile(
        new URL("../public/paintings/evening-post.png", import.meta.url),
      ),
    ),
    evening.poster,
  );
  await checkPost(counter);
  const dir = await mkdtemp(join(tmpdir(), "evening-post-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const temp = pathToFileURL(dir + "/");
  await cp(counter, temp, { recursive: true });
  await writeFile(new URL("extra.js", temp), "");
  await assert.rejects(checkPost(temp), /six-file edition/);
  await rm(new URL("extra.js", temp));
  const drawing = new URL(evening.work.program.path, temp);
  const damaged = await readFile(drawing);
  damaged[0] ^= 1;
  await writeFile(drawing, damaged);
  await assert.rejects(checkPost(temp), /letter drawing/);
});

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
