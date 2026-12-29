// Fixed 3×3 UHD edition. Aggregate decoded assets are charged once, before
// any tile is opened. CRCs detect accidental mixing, not malicious authors.
export const bytes = 128,
  ceiling = 192 * 1024 * 1024;
const table = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let n = 0; n < 8; n++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
  return i;
});
export function crc(data) {
  let x = -1;
  for (let i = 0; i < data.length; i++)
    x = table[(x ^ data[i]) & 255] ^ (x >>> 8);
  return (x ^ -1) >>> 0;
}
export function edition(wire, budget = ceiling) {
  if (!(wire instanceof Uint8Array) || wire.byteLength !== bytes)
    throw Error("Invalid PT01 size");
  const view = new DataView(wire.buffer, wire.byteOffset, bytes);
  const w = (i) => view.getUint32(i * 4, true);
  if (
    w(0) !== 0x31305450 ||
    w(1) > 1 ||
    (!w(1) && (w(2) || w(3))) ||
    crc(wire.subarray(0, 124)) !== w(31)
  )
    throw Error("Invalid PT01 header");
  let decoded = w(1) * 3840 * 2160 * 4;
  const tiles = Array.from({ length: 9 }, (_, i) => {
    const size = w(4 + 3 * i);
    if (size < 32 || size > 33554432 || size % 4)
      throw Error("Invalid plate size");
    decoded += size;
    return Object.freeze({ size, raw: w(5 + 3 * i), packed: w(6 + 3 * i) });
  });
  if (!Number.isSafeInteger(budget) || decoded > Math.min(ceiling, budget))
    throw Error("Decoded edition exceeds budget");
  return Object.freeze({
    decoded,
    ground: !!w(1),
    rgba: w(2),
    png: w(3),
    tiles: Object.freeze(tiles),
  });
}
export function manifest(raw, packed, ground, png) {
  if (
    raw.length !== 9 ||
    packed.length !== 9 ||
    !!ground !== !!png ||
    (ground && ground.length !== 3840 * 2160 * 4)
  )
    throw Error("Incomplete print");
  const data = new Uint8Array(bytes),
    d = new DataView(data.buffer);
  const set = (i, v) => d.setUint32(4 * i, v, true);
  set(0, 0x31305450);
  if (ground) {
    set(1, 1);
    set(2, crc(ground));
    set(3, crc(png));
  }
  for (let i = 0; i < 9; i++) {
    set(4 + 3 * i, raw[i].length);
    set(5 + 3 * i, crc(raw[i]));
    set(6 + 3 * i, crc(packed[i]));
  }
  set(31, crc(data.subarray(0, 124)));
  edition(data);
  return data;
}
