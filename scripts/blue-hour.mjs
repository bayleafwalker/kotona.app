// Compile small independent masks directly into the LFB1 spans read by the
// existing Lifeblood player. Black is neutral under screen compositing.
import fs from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";

const W = 720,
  H = 240,
  hz = 12,
  clocks = [36, 78, 100, 16],
  layers = [];
let seed = 11801;
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const group = (n, f) => Array.from({ length: n }, (_, i) => f(i));
function layer(ink, clock, poses, draw) {
  const n = Number.parseInt(ink, 16),
    color = (0xff000000 | ((n & 255) << 16) | (n & 65280) | (n >>> 16)) >>> 0;
  const frames = group(poses, (i) => {
    const spans = [];
    draw(
      (x, y, len = 1) => {
        x = Math.round(x);
        y = Math.round(y);
        len = Math.round(len);
        if (y < 0 || y >= H || x >= W || x + len <= 0 || len <= 0) return;
        spans.push([
          y * 1720 + Math.max(0, x),
          y * 1720 + Math.min(x + len, W),
        ]);
      },
      i / poses,
      i,
    );
    spans.sort((a, b) => a[0] - b[0]);
    const out = [];
    for (let [a, b] of spans) {
      if (a <= out.at(-1)) out[out.length - 1] = Math.max(out.at(-1), b);
      else out.push(a, b);
    }
    return out;
  });
  layers.push({ color, clock, frames });
}
const tau = 2 * Math.PI;
layer("000000", 64, 1, (line) => {
  for (let y = 0; y < H; y++) line(0, y, W);
});
// Open water and reflected light have different spatial distributions.
const water = group(94, () => [
  120 + 335 * rand(),
  161 + 76 * rand(),
  1 + rand() * 7,
  rand(),
]);
layer("162340", 0, 18, (line, t) => {
  for (const [x, y, w, p] of water) {
    if (x > 378 && y < 193) continue;
    const s = tau * (p + t);
    line(x + 6 * Math.sin(s), y, w * Math.max(0, Math.cos(s)));
  }
});
const lights = [392, 425, 536, 553, 599, 628];
const shine = group(83, (i) => [
  lights[i % 6] + 9 * (rand() - 0.5),
  193 + 42 * rand(),
  1 + rand() * 6,
  rand(),
]);
layer("d06324", 0, 18, (line, t) => {
  for (const [x, y, w, p] of shine) {
    const s = tau * (t + p);
    line(x + 5 * Math.sin(s) - 2, y, Math.cos(s) * w);
  }
});
const stars = group(52, () => [55 + 440 * rand(), 6 + 105 * rand(), rand()]);
layer("7982a6", 1, 26, (line, t) => {
  for (const [x, y, p] of stars) {
    const v = Math.sin((p + t) * tau);
    if (v > 0.2 && y < 75) line(x, y);
    if (v > 0.95 && y < 55 && p < 0.34) {
      line(x - 1, y, 3);
      line(x, y - 1);
      line(x, y + 1);
    }
  }
});
layer("302b27", 1, 26, (line, t) => {
  for (let i = 0; i < 30; i++) {
    const a = (i / 30 + t) % 1;
    const x =
      564 -
      21 * a ** 1.7 +
      3 * Math.sin(tau * (1.9 * a + t)) +
      2.4 * Math.cos(41 * i);
    if (a < 0.68 || i % 3 === 0) line(x, 71 - a * 40, 1 + 3 * (1 - a));
  }
});
layer("ffad55", 2, 50, (line, t) => {
  for (let j = 0; j < 12; j++) {
    const s = t * tau + j * 3.1;
    if (Math.sin(s) > 0.13)
      line(
        490 + ((j * 37) % 199) + Math.cos(s * 2) * 4,
        136 + ((j * 19) % 35) + 3 * Math.sin(s * 3),
      );
  }
});
const drops = group(125, () => [rand() * W, rand() * H]);
layer("25344c", 3, 16, (line, t) => {
  for (const [x, y] of drops) {
    const d = (y + t * H) % H,
      u = (x - 0.08 * d + W) % W;
    if (d < 155 || u > 443) {
      line(u, d);
      line(u, d + 1);
      line(u, d + 2);
    } else if (d < 157) line(u - 1, 162 + 30 * (x % 2), 4);
  }
});
const words = [
  0x3142464c,
  W,
  H,
  hz,
  clocks.length,
  layers.length,
  0,
  0xff000000,
  ...clocks.flatMap((d) => [d, 1, 0]),
];
for (const { color, clock, frames } of layers) {
  let at = words.length + 4 + frames.length;
  words.push(
    color,
    clock,
    frames.length,
    at,
    ...frames.map((f) => (at += f.length)),
  );
  for (const frame of frames) words.push(...frame);
}
const bytes = new Uint8Array(new Uint32Array(words).buffer);

const pack = gzipSync(bytes, { level: 9 });
fs.writeFileSync("public/lakeside/blue-hour.qfp.gz", pack);
const sha = createHash("sha256").update(pack).digest("hex");
fs.writeFileSync(
  "public/lakeside/blue-hour.json",
  JSON.stringify(
    {
      id: "lake",
      width: W,
      height: H,
      hz,
      tracks: clocks.map((d) => ({ max: d - 1, rate: hz })),
      program: {
        path: "blue-hour.qfp.gz",
        size: pack.length,
        sha,
        raw: bytes.length,
      },
    },
    null,
    2,
  ) + "\n",
);
