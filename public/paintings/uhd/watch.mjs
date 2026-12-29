/* global document, matchMedia, ImageData, requestAnimationFrame, cancelAnimationFrame, performance, IntersectionObserver, Image */
import { load } from "./host.mjs";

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
    if (tile.ground) {
      const rgba = new Uint32Array(data.buffer, data.byteOffset, 1280 * 720);
      for (let j = 0; j < rgba.length; j++)
        if (rgba[j] === 0xff030201) rgba[j] = tile.ground[j];
    }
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
full.onclick = () =>
  canvas.requestFullscreen().catch(() => {
    status.textContent = "Fullscreen unavailable.";
  });
try {
  if (canvas.hasAttribute("data-ground")) {
    const ground = new Image();
    ground.src = "ground.png";
    await ground.decode();
    if (ground.naturalWidth !== 3840 || ground.naturalHeight !== 2160)
      throw Error("Incorrect ground dimensions");
    ctx.drawImage(ground, 0, 0);
  }
  // Limit peak decompression memory. One drawing turn presents all nine tiles.
  for (let i = 0; i < 9; i++) {
    const scene = await load(i + ".pp");
    const { profile, width, height, hz } = scene.info;
    if (profile !== "layers" || width !== 1280 || height !== 720 || hz !== 60)
      throw Error("Incorrect plate " + i);
    const ground = canvas.hasAttribute("data-ground")
      ? new Uint32Array(
          ctx.getImageData((i % 3) * 1280, Math.floor(i / 3) * 720, 1280, 720)
            .data.buffer,
        )
      : null;
    tiles.push({ renderer: await scene.createRenderer(), ground });
    scene.close();
  }
  paint(0);
  status.textContent = "";
  play.disabled = scrub.disabled = false;
  playing = !motion.matches;
  sync();
} catch (e) {
  for (const { renderer } of tiles) renderer.close();
  status.textContent = "Showing the still image. " + e.message;
}
