import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath, URL } from "node:url";
import { gzipSync } from "node:zlib";
import sharp from "sharp";
import { porstuaScore } from "../src/lib/porstua-score.js";

const dir = new URL("../public/porstua/", import.meta.url);
await mkdir(dir, { recursive: true });
const photo = new URL("../src/assets/porstua.png", import.meta.url);
await sharp(fileURLToPath(photo))
  .webp({ quality: 87 })
  .toFile(fileURLToPath(new URL("receiver.webp", dir)));

const { bytes, ...work } = porstuaScore();
const compressed = gzipSync(bytes, { level: 9 });
const program = {
  path: "/porstua/kitchen.qfp.gz",
  sha: createHash("sha256").update(compressed).digest("hex"),
  size: compressed.length,
  raw: bytes.length,
};
await writeFile(new URL("kitchen.qfp.gz", dir), compressed);
await writeFile(
  new URL("work.json", dir),
  JSON.stringify({ ...work, program }),
);
