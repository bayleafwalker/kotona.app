/* global self */
import { loadRiver } from "./runtime.mjs";

// A single request at a time. Return owned bytes, never detach Wasm memory.
let runtime;
self.onmessage = async ({ data: { ms, mode, revision } }) => {
  try {
    runtime ??= loadRiver();
    const { p, current, ink, clocks } = await runtime;
    const time = BigInt(mode === "sky" ? 0 : ms);
    const ratios = clocks.map(({ d, s, o }, i) => [
      mode === "solo" && i !== 2
        ? o % d
        : (current(time, i, 71, 60, p.hz) * s + o) % d,
      d,
    ]);
    const slot =
      mode === "sky"
        ? Math.floor(((ms % 24000) * 1024) / 24000)
        : mode === "split"
          ? 512
          : 0;
    const pixels = p
      .drawPhases(
        ratios,
        slot ? p.palette.map((c) => ink(c, slot) >>> 0) : undefined,
      )
      .slice();
    if (mode === "split") {
      const day = p.drawPhases(ratios);
      for (let row = 0; row < p.height; row++) {
        const start = row * p.width * 4;
        pixels.set(day.subarray(start, start + p.width * 2), start);
      }
    }
    self.postMessage({ pixels, revision, ms }, [pixels.buffer]);
  } catch {
    self.postMessage({ error: true });
  }
};
