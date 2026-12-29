/* global fetch, Blob, URL */
// The network boundary. Only the host chooses media URLs and executable resources.
import { open } from "./core.mjs";
export async function get(url, signal, max = 36 * 1024 * 1024) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw Error("Asset request failed " + res.status);
  const parts = [];
  let total = 0;
  for await (const part of res.body) {
    total += part.length;
    if (total > max) throw RangeError("Oversized asset");
    parts.push(part);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
const cache = new Map();
export async function load(url, { signal, limits } = {}) {
  function asset(name) {
    if (!cache.has(name))
      cache.set(name, get(new URL(name, import.meta.url), signal));
    return cache.get(name);
  }
  const data = await get(
    url,
    signal,
    Math.min(limits?.maxBytes ?? Infinity, 36 * 1024 * 1024),
  );
  return open(data, { life: () => asset("life.wasm") });
}
