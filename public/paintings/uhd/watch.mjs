/* global document, matchMedia, ImageData, requestAnimationFrame, cancelAnimationFrame, performance, IntersectionObserver, Image, URL, Blob, createImageBitmap */
import { get } from "./host.mjs";
import { open } from "./core.mjs";
import { edition, crc, bytes } from "./edition.mjs";

const $ = (q) => document.querySelector(q);
const canvas = $("canvas"),
  ctx = canvas.getContext("2d", { alpha: false });
const scrub = $("input"),
  play = $("#play"),
  full = $("#full"),
  status = $("p");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const tiles = [];
let sample = 0,
  base = 0,
  raf = 0,
  playing = false,
  visible = false;

function paint(n) {
  for (const [i, tile] of tiles.entries()) {
    const area = tile.image
      ? tile.renderer.damage(sample, n)
      : { x: 0, y: 0, width: 1280, height: 720 };
    if (!area) continue;
    const data = tile.renderer.draw({ sample: n });
    if (
      tile.image?.data.buffer !== data.buffer ||
      tile.image.data.byteOffset !== data.byteOffset
    )
      tile.image = new ImageData(
        new Uint8ClampedArray(data.buffer, data.byteOffset, 1280 * 720 * 4),
        1280,
        720,
      );
    ctx.putImageData(
      tile.image,
      (i % 3) * 1280,
      Math.floor(i / 3) * 720,
      area.x,
      area.y,
      area.width,
      area.height,
    );
  }
  sample = n;
  scrub.value = n;
  $("output").value = "0:" + String(Math.floor(n / 60)).padStart(2, "0");
}
function tick(now) {
  const n = Math.floor(Math.max(0, now - base) * 0.06) % 3600;
  if (n !== sample) paint(n);
  raf = requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(raf);
  play.textContent = playing ? "Pause" : "Play";
  if (!playing || document.hidden || !visible) return;
  base = performance.now() - sample / 0.06;
  raf = requestAnimationFrame(tick);
}
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  sync();
}).observe(canvas);
document.addEventListener("visibilitychange", sync);
canvas.addEventListener("contextrestored", () => {
  for (const tile of tiles) tile.image = null;
  if (tiles.length === 9) paint(sample);
});
motion.onchange = () => {
  if (motion.matches) {
    playing = false;
    sync();
  }
};
play.onclick = () => {
  playing = !playing;
  sync();
};
scrub.oninput = () => {
  playing = false;
  sync();
  paint(+scrub.value);
};
full.hidden = !document.fullscreenEnabled;
full.title =
  "In fullscreen, click the painting or press F to switch between fill and fit";
function framing() {
  if (document.fullscreenElement === canvas)
    canvas.classList.toggle("alternate");
}
canvas.addEventListener("click", framing);
document.addEventListener("keydown", (e) => {
  if (
    !e.repeat &&
    !e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    e.key.toLowerCase() === "f"
  )
    framing();
});
document.addEventListener("fullscreenchange", () =>
  canvas.classList.remove("alternate"),
);
full.onclick = () =>
  canvas.requestFullscreen().catch(() => {
    status.textContent = "Fullscreen unavailable.";
  });
try {
  const print = edition(await get("edition.pt", undefined, bytes));
  if (print.ground !== canvas.hasAttribute("data-ground"))
    throw Error("Different print edition");
  if (print.ground) {
    const png = await get("ground.png", undefined, 32 * 1024 * 1024);
    const head = new DataView(png.buffer);
    if (
      crc(png) !== print.png ||
      head.getUint32(0) !== 0x89504e47 ||
      head.getUint32(12) !== 0x49484452 ||
      head.getUint32(16) !== 3840 ||
      head.getUint32(20) !== 2160
    )
      throw Error("Incorrect ground");
    const bitmap = await createImageBitmap(
      new Blob([png], { type: "image/png" }),
      { colorSpaceConversion: "none" },
    );
    try {
      ctx.drawImage(bitmap, 0, 0);
    } finally {
      bitmap.close();
    }
    if (crc(ctx.getImageData(0, 0, 3840, 2160).data) !== print.rgba)
      throw Error("Ground pixel mismatch");
  }
  const life = await get(
    new URL("life.wasm", import.meta.url),
    undefined,
    1024 * 1024,
  );
  // Limit peak decompression memory. One drawing turn presents all nine tiles.
  for (const [i, entry] of print.tiles.entries()) {
    const data = await get(i + ".pp");
    if (crc(data) !== entry.packed) throw Error("Mixed print at plate " + i);
    const ground = print.ground
      ? ctx.getImageData((i % 3) * 1280, Math.floor(i / 3) * 720, 1280, 720)
          .data
      : undefined;
    const scene = await open(data, {
      life,
      ground,
      limits: { maxDecodedBytes: entry.size },
    });
    try {
      const { profile, width, height, hz, cost } = scene.info;
      if (
        profile !== "layers" ||
        width !== 1280 ||
        height !== 720 ||
        hz !== 60 ||
        cost.programBytes !== entry.size
      )
        throw Error("Incorrect plate " + i);
      tiles.push({ renderer: await scene.createRenderer() });
    } finally {
      scene.close();
    }
  }
  paint(0);
  status.textContent = "";
  play.disabled = scrub.disabled = false;
  playing = !motion.matches;
  sync();
} catch (e) {
  for (const { renderer } of tiles) renderer.close();
  tiles.length = 0;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const poster = new Image();
  poster.onload = () =>
    ctx.drawImage(poster, 0, 0, canvas.width, canvas.height);
  poster.src = "poster.webp";
  status.textContent = "Showing the still image. " + e.message;
}
