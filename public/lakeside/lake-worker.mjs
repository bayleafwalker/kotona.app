// Use the same verified loader and Lifeblood program as the pinned Stage
// edition. Only this worker needs permission to compile WebAssembly.
import { c as library } from "../phasepaint/assets/part-BD5NEN2S.js";
import lake from "./blue-hour.json" with { type: "json" };

const engine = {
  path: "../phasepaint/assets/life-b5edf1ea6727109d.wasm",
  size: 11970,
  sha: "b5edf1ea6727109d742f1483c7891cdecf383373302d6b1e1e2f62bad01da98b",
};
const source = library({ engine, works: [lake] }, import.meta.url);
globalThis.onmessage = async ({ data: { ticks, rain } }) => {
  try {
    const p = await source.open("lake");
    const ink = [...p.palette];
    // Exchange stars for rain. Black is neutral under screen compositing.
    ink[rain ? 4 : ink.length - 1] = 0xff000000;
    const pixels = p.drawPhases(p.phasesAt(ticks), ink).slice();
    globalThis.postMessage({ pixels }, [pixels.buffer]);
  } catch {
    globalThis.postMessage({ error: true });
  }
};
