/* global fetch, OffscreenCanvas, createImageBitmap, URL */
import { openMedia } from "../paintings/uhd/media/index.mjs";
import { openProgram } from "../paintings/uhd/program.mjs";

async function asset(name) {
  const response = await fetch(new URL(name, import.meta.url));
  if (!response.ok) throw Error(name);
  return response;
}
async function load(small) {
  const life = await (await asset("../paintings/uhd/life.wasm")).arrayBuffer();
  async function program(name, ground) {
    const media = await openMedia(
      new Uint8Array(await (await asset(name + ".pp")).arrayBuffer()),
    );
    return openProgram(life, media.bytes, ground);
  }
  if (small) {
    const portrait = await program("portrait");
    return ({ tick }) => portrait.draw(tick).slice();
  }
  const image = await createImageBitmap(
    await (await asset("lane.webp")).blob(),
  );
  const ctx = new OffscreenCanvas(1536, 1024).getContext("2d", {
    willReadFrequently: true,
  });
  ctx.drawImage(image, 0, 0);
  image.close();
  const [top, road, shade] = await Promise.all([
    program("canopy", ctx.getImageData(0, 0, 1536, 512).data),
    program("puddles", ctx.getImageData(0, 512, 1536, 512).data),
    program("umbrella"),
  ]);
  const periods = [168, 144, 960, 960, 960, 960];
  return ({ times }) => {
    const phases = periods.map((period, i) => [times[i] % period, period]);
    const pixels = new Uint8ClampedArray(1536 * 1024 * 4);
    pixels.set(top.drawPhases(phases));
    pixels.set(road.drawPhases(phases), 1536 * 512 * 4);
    const u = shade.draw(times[6]);
    // The umbrella plate reserves magenta for untouched pixels.
    for (let y = 65; y < 413; y++) {
      let i = 4 * (y * 510 + 65),
        p = 4 * ((y + 240) * 1536 + 890);
      for (let x = 65; x < 502; x++, i += 4, p += 4) {
        if (u[i] === 255 && u[i + 1] === 0 && u[i + 2] === 255) continue;
        pixels[p] = u[i];
        pixels[p + 1] = u[i + 1];
        pixels[p + 2] = u[i + 2];
      }
    }
    return pixels;
  };
}
let ready;
globalThis.onmessage = async ({ data }) => {
  try {
    ready ??= load(data.small);
    const pixels = (await ready)(data);
    globalThis.postMessage({ pixels }, [pixels.buffer]);
  } catch {
    globalThis.postMessage({ error: true });
  }
};
