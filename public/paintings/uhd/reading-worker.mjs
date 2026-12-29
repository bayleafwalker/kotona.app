/* global self, Blob, URL, OffscreenCanvas, createImageBitmap */
import { get } from "./host.mjs";
import { openMedia } from "./media/index.mjs";
import { openProgram } from "./program.mjs";

async function load(slug) {
  if (!["after-the-rain", "the-cobalt-hour"].includes(slug))
    throw Error("Unknown print");
  const asset = (name) =>
    get(
      new URL("../" + slug + "/reading/" + name, import.meta.url),
      undefined,
      1024 * 1024,
    );
  const life = await get(new URL("life.wasm", import.meta.url));
  let ground;
  if (slug === "after-the-rain") {
    const png = await asset("ground.png");
    const bitmap = await createImageBitmap(
      new Blob([png], { type: "image/png" }),
      { colorSpaceConversion: "none" },
    );
    try {
      if (bitmap.width !== 960 || bitmap.height !== 540)
        throw Error("Wrong ground");
      ground = new OffscreenCanvas(960, 540).getContext("2d", {
        willReadFrequently: true,
      });
      ground.drawImage(bitmap, 0, 0);
    } finally {
      bitmap.close();
    }
  }
  return Promise.all(
    Array.from({ length: 9 }, async (_, i) => {
      const media = await openMedia(await asset(i + ".lfd"), {
        maxDecodedBytes: 8 * 1024 * 1024,
        maxWidth: 320,
        maxHeight: 180,
      });
      if (media.width !== 320 || media.height !== 180 || media.hz !== 60)
        throw Error("Wrong tile");
      const under = ground?.getImageData(
        (i % 3) * 320,
        Math.floor(i / 3) * 180,
        320,
        180,
      ).data;
      return openProgram(life, media.bytes, under);
    }),
  );
}

let ready;
self.onmessage = async ({ data: { slug, sample, buffer } }) => {
  try {
    ready ??= load(slug);
    const tiles = await ready;
    const frame = new Uint32Array(buffer);
    for (const [i, tile] of tiles.entries()) {
      const pixels = tile.draw(sample);
      const src = new Uint32Array(pixels.buffer, pixels.byteOffset, 320 * 180);
      const start = Math.floor(i / 3) * 180 * 960 + (i % 3) * 320;
      for (let y = 0; y < 180; y++)
        frame.set(src.subarray(y * 320, y * 320 + 320), start + y * 960);
    }
    self.postMessage({ buffer, sample }, [buffer]);
  } catch {
    self.postMessage({ error: true });
  }
};
