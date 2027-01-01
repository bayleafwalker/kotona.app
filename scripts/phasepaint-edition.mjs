// Run only after reviewing and copying a public Phasepaint release. This
// command works entirely on the local site tree. It never fetches a build.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import process from "node:process";
import { URL, fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";

const folder = new URL("../public/phasepaint/", import.meta.url);
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
export const metadata = new URL("../src/data/phasepaint.json", import.meta.url);

export async function inspect(revision, root = folder) {
  assert.match(revision, /^[0-9a-f]{40}$/, "Use a full public commit ID");
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const names = [];
  for (const item of entries) {
    if (item.isDirectory()) continue;
    assert.ok(item.isFile(), "Only regular files may be served");
    names.push(
      relative(fileURLToPath(root), join(item.parentPath, item.name))
        .split(sep)
        .join("/"),
    );
  }
  const bytes = await readFile(new URL("edition.json", root));
  const { version, engine, works, files, entry } = JSON.parse(bytes);
  assert.equal(version, 1);
  assert.deepEqual(
    names.sort(),
    [...Object.keys(files), "edition.json"].sort(),
    "Unexpected, missing or stale asset",
  );
  const contents = new Map();
  for (const [name, info] of Object.entries(files)) {
    assert.match(name, /^(?:assets\/|painting\/)?[a-zA-Z0-9.-]+$/);
    const data = await readFile(new URL(name, root));
    assert.equal(data.length, info.bytes, name);
    assert.equal(sha256(data), info.sha256, name);
    contents.set(name, data);
  }
  for (const path of [
    "index.html",
    "painting/index.html",
    "license.txt",
    ...Object.values(entry),
  ])
    assert.ok(contents.has(path), path);
  for (const program of [engine, ...works.map((w) => w.program)]) {
    assert.equal(program.sha, files[program.path].sha256);
    assert.equal(program.size, files[program.path].bytes);
  }
  const mod = new globalThis.WebAssembly.Module(contents.get(engine.path));
  const functions = globalThis.WebAssembly.Module.exports(mod)
    .filter((x) => x.kind === "function")
    .map((x) => x.name);
  for (const name of [
    "phase",
    "slot",
    "program_index",
    "program_draw_phases",
    "program_events_phases",
  ])
    assert.ok(functions.includes(name), name);
  assert.deepEqual(
    works.map((w) => w.id),
    ["ferry", "station", "sorter"],
  );
  for (const work of works) {
    assert.ok(contents.has(work.poster));
    const program = gunzipSync(contents.get(work.program.path), {
      maxOutputLength: 32 * 1024 * 1024,
    });
    assert.equal(program.length, work.program.raw);
    assert.equal(program.toString("ascii", 0, 4), "LFB1");
    assert.equal(program.readUInt32LE(4), work.width);
    assert.equal(program.readUInt32LE(8), work.height);
    assert.equal(program.readUInt32LE(12), work.hz);
    assert.equal(program.readUInt32LE(16), work.tracks.length);
  }
  return {
    revision,
    sha256: sha256(bytes),
    worker: entry.figure,
    engine,
    works: works.filter((w) => w.id !== "sorter"),
  };
}

if (import.meta.main) {
  const pin = await inspect(process.argv[2]);
  await writeFile(metadata, JSON.stringify(pin, null, 2) + "\n");
}
