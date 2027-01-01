import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { URL } from "node:url";
import { gunzipSync } from "node:zlib";

const root = new URL("../public/how-phasepaint-works/", import.meta.url);
const read = (file) => readFileSync(new URL(file, root));

test("the guide ships nine complete Phasepaint programs", () => {
  const { files, seconds } = JSON.parse(read("manifest.json"));
  assert.equal(seconds, 135);
  const names = Object.keys(files);
  const expected = [...names, "manifest.json"].sort();
  assert.deepEqual(readdirSync(root).sort(), expected);
  for (const [name, asset] of Object.entries(files)) {
    const bytes = read(name);
    assert.equal(bytes.length, asset.length, name);
    const digest = createHash("sha256").update(bytes).digest("hex");
    assert.equal(digest, asset.sha256, name);
  }
  for (let i = 1; i <= 9; i++) {
    const data = gunzipSync(read(`slide-${i}.qfp.gz`));
    assert.equal(data.toString("ascii", 0, 4), "LFB1");
    assert.equal(data.readUInt32LE(4), 1280);
    assert.equal(data.readUInt32LE(8), 720);
  }
});
