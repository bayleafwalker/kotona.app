/*
Reproduce from the repository root with Node 24, npm ci and FFmpeg.
The two MP4s are local comparisons. Use an empty output directory.
  node scripts/measure-paintings.mjs
  node scripts/measure-paintings.mjs --uhd | ffmpeg -f rawvideo -pixel_format rgba -video_size 3840x2160 -framerate 60 -i - -vf scale=3840:2160 -an -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -movflags +faststart fire-uhd.mp4
  node scripts/measure-paintings.mjs --hd | ffmpeg -f rawvideo -pixel_format rgba -video_size 3840x2160 -framerate 30 -i - -vf scale=1920:1080 -an -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -movflags +faststart fire-hd.mp4
  ffprobe -v error -select_streams v:0 -show_entries packet=pts_time,size -of csv=p=0 fire-hd.mp4 | awk -F, '$1 < 5 {bytes += $2} END {print bytes}'
HD uses even samples. Full measurements use every sample including 3599 → 0.
The map files contain a gzip member with one JSON header line followed by
one bit per source pixel in row order, least significant bit first.
The repeat run used FFmpeg 9.1. Encoder builds and threading can affect sizes.
Source credits and terms are in public/paintings/{after-the-rain,the-cobalt-hour}/CREDIT.txt.
*/
// Run from the site root with Node 24. No network or original footage required.
import assert from "node:assert/strict";
import console from "node:console";
import { Buffer } from "node:buffer";
import { once } from "node:events";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import process from "node:process";
import { gzipSync } from "node:zlib";
import sharp from "sharp";
import { open } from "../public/paintings/uhd/core.mjs";
import { crc, edition } from "../public/paintings/uhd/edition.mjs";

const W = 3840,
  H = 2160,
  w = 1280,
  h = 720,
  N = 3600;
const life = read("public/paintings/uhd/life.wasm");
async function setup(slug) {
  const dir = "public/paintings/" + slug + "/";
  const print = edition(read(dir + "edition.pt"));
  let ground,
    bytes = 128;
  if (print.ground) {
    const png = read(dir + "ground.png");
    bytes += png.length;
    assert.equal(crc(png), print.png);
    ground = await sharp(png).ensureAlpha().raw().toBuffer();
    assert.equal(crc(ground), print.rgba);
  }
  const tiles = [];
  for (const [i, t] of print.tiles.entries()) {
    const x = (i % 3) * w,
      y = Math.floor(i / 3) * h;
    const under = ground && Buffer.alloc(w * h * 4);
    if (under)
      for (let j = 0; j < h; j++)
        ground.copy(
          under,
          j * w * 4,
          (W * (y + j) + x) * 4,
          (W * (y + j) + x + w) * 4,
        );
    const pkg = read(dir + i + ".pp");
    bytes += pkg.length;
    assert.equal(crc(pkg), t.packed);
    const scene = await open(pkg, { life, ground: under });
    assert.equal(scene.info.cost.programBytes, t.size);
    assert.deepEqual(
      [scene.info.width, scene.info.height, scene.info.hz],
      [w, h, 60],
    );
    tiles.push({ x, y, r: await scene.createRenderer() });
    scene.close();
  }
  return { tiles, bytes, decoded: print.decoded };
}

async function measure(slug) {
  const { tiles, bytes, decoded } = await setup(slug);
  const changed = new Uint32Array(N),
    marked = new Uint32Array(N),
    draws = new Uint8Array(N);
  const examples = [617, 0].map((sample) => ({
    sample,
    mask: Buffer.alloc((W * H) / 8),
    rects: [],
  }));
  for (const { x, y, r } of tiles) {
    let before = new Uint32Array(w * h),
      after = new Uint32Array(w * h);
    const draw = (sample, dst) =>
      r.draw({ sample }, new Uint8Array(dst.buffer));
    draw(N - 1, before);
    for (let n = 0; n < N; n++) {
      draw(n, after);
      const box = r.damage(n ? n - 1 : N - 1, n);
      const example = n === 617 ? examples[0] : n === 0 ? examples[1] : null;
      if (box) {
        draws[n]++;
        marked[n] += box.width * box.height;
        example?.rects.push([x + box.x, y + box.y, box.width, box.height]);
      }
      let count = 0;
      for (let j = 0; j < w * h; j++) {
        if (before[j] === after[j]) continue;
        count++;
        const u = j % w,
          v = Math.floor(j / w);
        if (
          !box ||
          u < box.x ||
          v < box.y ||
          u >= box.x + box.width ||
          v >= box.y + box.height
        )
          throw Error("Missed pixel " + [slug, n, x + u, y + v]);
        if (example) {
          const p = (y + v) * W + x + u;
          example.mask[p >> 3] |= 1 << (p & 7);
        }
      }
      changed[n] += count;
      const tmp = before;
      before = after;
      after = tmp;
    }
    draw(N, after);
    draw(0, before);
    assert(Buffer.from(before.buffer).equals(Buffer.from(after.buffer)));
    r.close();
  }
  const sum = (a) => a.reduce((s, n) => s + n, 0);
  const stats = {
    slug,
    bytes,
    decoded,
    transitions: N,
    changed: sum(changed),
    marked: sum(marked),
    draws: sum(draws),
    changedPercent: (sum(changed) * 100) / (N * W * H),
    markedPercent: (sum(marked) * 100) / (N * W * H),
    tiles: sum(draws) / N,
  };
  const dir = "public/paintings/uhd/maps/";
  mkdirSync(dir, { recursive: true });
  for (const { sample, mask, rects } of examples) {
    const meta = Buffer.from(
      JSON.stringify({
        sample,
        changed: changed[sample],
        marked: marked[sample],
        rects,
      }) + "\n",
    );
    write(
      dir + slug + "-" + sample + ".bin",
      gzipSync(Buffer.concat([meta, mask]), { mtime: 0, level: 9 }),
    );
  }
  console.log(JSON.stringify(stats));
}

async function video(n, step) {
  const { tiles } = await setup("the-cobalt-hour");
  const frame = Buffer.alloc(W * H * 4);
  for (let sample = 0; sample < n; sample += step) {
    for (const { x, y, r } of tiles) {
      const src = r.draw({ sample });
      for (let j = 0; j < h; j++)
        frame.set(
          src.subarray(j * w * 4, (j + 1) * w * 4),
          ((y + j) * W + x) * 4,
        );
    }
    if (!process.stdout.write(frame)) await once(process.stdout, "drain");
  }
}

const mode = process.argv[2];
if (mode === "--uhd") await video(600, 1);
else if (mode === "--hd") await video(3600, 2);
else
  for (const slug of ["after-the-rain", "the-cobalt-hour"])
    if (!mode || slug === mode) await measure(slug);
