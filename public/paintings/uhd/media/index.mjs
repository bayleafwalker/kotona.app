/* global TextEncoder, TextDecoder, Blob, DecompressionStream */
// PP01 media discovery. No DOM, network, player or executable package sections.
const MiB = 1024 * 1024;
const bounds = {
  maxBytes: 36 * MiB,
  maxDecodedBytes: 35 * MiB,
  maxWidth: 3440000,
  maxHeight: 1440000,
};
const check = (ok, message) => {
  if (!ok) throw new RangeError(message);
};
const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const read = (b, i) => view(b).getUint32(i, true);
const write = (b, i, v) => view(b).setUint32(i, v, true);
const tag = (b, i = 0) => String.fromCharCode(...b.subarray(i, i + 4));
const text = new TextEncoder();
const table = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let n = 0; n < 8; n++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
  return i;
});
function crc(bytes) {
  let n = -1;
  for (let i = 0; i < bytes.length; i++)
    n = table[(n ^ bytes[i]) & 255] ^ (n >>> 8);
  return ~n >>> 0;
}

function copy(source, limit) {
  if (source instanceof ArrayBuffer) source = new Uint8Array(source);
  check(
    source instanceof Uint8Array &&
      source.length >= 4 &&
      source.length <= limit,
    "Invalid media byte length",
  );
  return new Uint8Array(source);
}

async function inflate(bytes, max) {
  if (bytes[0] !== 31 || bytes[1] !== 139) {
    check(bytes.length <= max, "Decoded size exceeds limit");
    return bytes;
  }
  check(bytes.length >= 18, "Truncated gzip");
  const size = read(bytes, bytes.length - 4);
  check(size >= 4 && size <= max, "Invalid gzip decoded size");
  const out = new Uint8Array(size);
  let used = 0;
  const reader = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      check(value.length <= size - used, "Excess gzip output");
      out.set(value, used);
      used += value.length;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  check(
    used === size && crc(out) === read(bytes, bytes.length - 8),
    "Invalid gzip trailer",
  );
  return out;
}

// Inspect QFP2 block lengths and the six leading QFP1 words without allocating
// a full scanout. The decoder still validates all commands before drawing.
function indexedHeader(bytes, max) {
  const v = view(bytes),
    count = read(bytes, 4);
  check(count >= 1 && count <= 2048, "Invalid QFP2 block count");
  let pos = 8,
    used = 0;
  const header = [];
  for (let i = 0; i < count; i++) {
    check(pos + 8 <= bytes.length, "Missing QFP2 block");
    const kind = v.getUint32(pos, true),
      n = v.getUint32(pos + 4, true);
    pos += 8;
    check(
      kind <= 6 && n > 0 && used + n <= Math.min(max, 32 * MiB) / 4,
      "Invalid QFP2 expansion",
    );
    const end =
      pos +
      (kind === 1 ? 1024 + n : kind === 2 ? n * 2 : kind === 6 ? 8 : n * 4);
    check(end <= bytes.length, "Truncated QFP2 block");
    if (kind === 3 || kind === 4)
      check(n % kind === 0 && n / kind <= 2048, "Invalid QFP2 table");
    if (kind === 6)
      check(
        n > 384 &&
          v.getUint32(pos, true) + n <= used &&
          v.getUint32(pos + 4, true) < 384,
        "Invalid QFP2 reference",
      );
    for (let j = 0; j < n && header.length < 6; j++) {
      if (kind === 1)
        header.push(v.getUint32(pos + 4 * bytes[pos + 1024 + j], true));
      else if (kind === 2) header.push(v.getUint16(pos + 2 * j, true));
      else {
        const col =
          kind === 3 || kind === 4
            ? (j % kind) * (n / kind) + Math.floor(j / kind)
            : j;
        const base =
          kind === 5 && j
            ? header[used + j - 1]
            : kind === 3 && j === 3
              ? header[used]
              : 0;
        header.push((v.getUint32(pos + 4 * col, true) + base) >>> 0);
      }
    }
    pos = end;
    used += n;
  }
  check(pos === bytes.length && used >= 6 + 1720 * 720, "Invalid QFP2 length");
  return header;
}

const spatial = [
  { renderer: "mail", width: 68800, height: 28800, hz: 240 },
  { renderer: "field", width: 3440000, height: 1440000, hz: 12 },
];
export function spatialMedia(renderer) {
  const id = spatial.findIndex((p) => p.renderer === renderer);
  check(id >= 0, "Unknown spatial renderer");
  return Uint8Array.of(...text.encode("SP01"), id + 1, 0, 0, 0);
}

function describe(bytes, max) {
  const format = tag(bytes);
  if (format === "SP01") {
    const entry = bytes.length === 8 && spatial[read(bytes, 4) - 1];
    check(entry, "Unknown spatial renderer");
    return { format, profile: "spatial", clockCount: 0, ...entry };
  }
  check(bytes.length >= 32, "Truncated media header");
  if (format === "LFB1" || format === "LFD1") {
    const [, width, height, hz, clockCount, layers, events] = Array.from(
      { length: 7 },
      (_, i) => read(bytes, 4 * i),
    );
    check(
      bytes.length <= 32 * MiB &&
        bytes.length % 4 === 0 &&
        width >= 1 &&
        width <= 1720 &&
        height >= 1 &&
        height <= 720 &&
        hz >= 1 &&
        hz <= 1000 &&
        clockCount <= 64 &&
        layers >= 1 &&
        layers <= 64 &&
        events <= 64 &&
        (8 + 3 * clockCount + 54 * events + 5 * layers) * 4 <= bytes.length,
      "Invalid layers header",
    );
    return {
      format,
      profile: "layers",
      width,
      height,
      hz,
      clockCount,
      renderer: null,
    };
  }
  check(format === "QFP1" || format === "QFP2", "Unknown media format");
  if (format === "QFP1")
    check(
      bytes.length >= 4 * (6 + 1720 * 720) &&
        bytes.length <= 32 * MiB &&
        bytes.length % 4 === 0,
      "Invalid QFP1 length",
    );
  const [magic, width, height, period, tracks, sprites] =
    format === "QFP2"
      ? indexedHeader(bytes, max)
      : Array.from({ length: 6 }, (_, i) => read(bytes, 4 * i));
  check(
    magic === 0x31504651 &&
      width === 1720 &&
      height === 720 &&
      period === 384 &&
      tracks <= 64 &&
      sprites <= 128,
    "Invalid indexed header",
  );
  return {
    format,
    profile: "indexed",
    width,
    height,
    hz: 12,
    clockCount: 0,
    tracks,
    renderer: null,
  };
}

function metadata(value, count) {
  check(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).every((k) => k === "title" || k === "clocks"),
    "Unknown metadata",
  );
  const {
    title = "",
    clocks = Array.from({ length: count }, (_, i) => "clock-" + i),
  } = value;
  check(
    typeof title === "string" &&
      title.length <= 256 &&
      Array.from(title).every(
        (c) => c.charCodeAt(0) >= 32 && c.charCodeAt(0) !== 127,
      ),
    "Invalid title",
  );
  check(
    Array.isArray(clocks) &&
      clocks.length === count &&
      new Set(clocks).size === count,
    "Invalid clock bindings",
  );
  for (const name of clocks)
    check(
      typeof name === "string" && /^[a-z][a-z0-9-]{0,47}$/.test(name),
      "Invalid clock name",
    );
  return { title, clocks: Object.freeze([...clocks]) };
}

export const directoryBytes = 48;
export function readDirectory(input, totalBytes) {
  const bytes = copy(input, directoryBytes);
  check(
    bytes.length === directoryBytes &&
      tag(bytes) === "PP01" &&
      totalBytes <= bounds.maxBytes &&
      read(bytes, 4) === totalBytes &&
      read(bytes, 8) === 2 &&
      read(bytes, 12) === 0,
    "Invalid PP01 header",
  );
  let start = directoryBytes;
  const parts = ["META", "DATA"].map((name, i) => {
    const at = 16 + i * 16,
      size = read(bytes, at + 8);
    check(
      tag(bytes, at) === name &&
        read(bytes, at + 4) === start &&
        size > 0 &&
        size <= totalBytes - start &&
        (i !== 0 || size <= 8192),
      "Invalid PP01 directory",
    );
    const entry = Object.freeze({
      name,
      offset: start,
      length: size,
      crc32: read(bytes, at + 12),
    });
    start += size;
    return entry;
  });
  check(start === totalBytes, "Trailing PP01 data");
  return Object.freeze(parts);
}
function sections(bytes) {
  return readDirectory(bytes.subarray(0, directoryBytes), bytes.length).map(
    ({ offset, length, crc32 }) => {
      const part = bytes.subarray(offset, offset + length);
      check(crc(part) === crc32, "PP01 checksum mismatch");
      return part;
    },
  );
}

export async function openMedia(input, limits = {}) {
  const policy = { ...bounds, ...limits };
  for (const [key, n] of Object.entries(policy))
    check(
      Object.hasOwn(bounds, key) &&
        Number.isSafeInteger(n) &&
        n > 0 &&
        n <= bounds[key],
      "Invalid media limit " + key,
    );
  const wire = copy(input, policy.maxBytes);
  const packaged = tag(wire) === "PP01";
  const [meta, data] = packaged ? sections(wire) : [null, wire];
  const bytes = await inflate(data, policy.maxDecodedBytes);
  const info = describe(bytes, policy.maxDecodedBytes);
  check(info.profile === "layers", "Expected a layered painting");
  check(
    info.width <= policy.maxWidth && info.height <= policy.maxHeight,
    "World exceeds limits",
  );
  const names = metadata(
    meta
      ? JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(meta))
      : {},
    info.clockCount,
  );
  return Object.freeze({ ...info, ...names, bytes, packaged });
}

export async function packMedia(input, options = {}) {
  const data = copy(input, bounds.maxBytes);
  check(tag(data) !== "PP01", "Nested packages are unsupported");
  const { clockCount, format, clocks, title } = await openMedia(data);
  if (format === "PN01") {
    check(
      !Object.keys(options).length,
      "Panorama already declares title and clocks",
    );
    options = { title, clocks };
  }
  const meta = text.encode(JSON.stringify(metadata(options, clockCount)));
  const size = directoryBytes + meta.length + data.length;
  check(size <= bounds.maxBytes, "Package exceeds wire limit");
  const out = new Uint8Array(size);
  out.set(text.encode("PP01"));
  write(out, 4, size);
  write(out, 8, 2);
  let start = directoryBytes;
  for (const [at, key, part] of [
    [16, "META", meta],
    [32, "DATA", data],
  ]) {
    out.set(text.encode(key), at);
    write(out, at + 4, start);
    write(out, at + 8, part.length);
    write(out, at + 12, crc(part));
    out.set(part, start);
    start += part.length;
  }
  return out;
}
