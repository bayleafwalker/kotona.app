/* global WebAssembly, URL, Blob, Response, DecompressionStream, CompressionStream, fetch, crypto, document, setTimeout, cancelAnimationFrame, performance, requestAnimationFrame, ImageData */
async function asset({ name, hash }) {
  const response = await fetch(new URL(name, import.meta.url));
  if (!response.ok) throw Error("Painting unavailable");
  const data = new Uint8Array(await response.arrayBuffer());
  const actual = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
    (x) => x.toString(16).padStart(2, "0"),
  ).join("");
  if (actual !== hash) throw Error("Painting revision mismatch");
  return data;
}

// The same Blood index, event evaluator and ordered span renderer as Wayland.
// Copy the verified program into a private instance. Copy RGBA and event names out.
function sample(t) {
  if (Number.isSafeInteger(t)) t = BigInt(t);
  if (typeof t !== "bigint" || t < 0n || t > 0xffffffffffffffffn)
    throw RangeError("Expected unsigned 64-bit sample");
  return t;
}

function integer(value, slot) {
  if (typeof value === "bigint") return value;
  if (Number.isSafeInteger(value)) return BigInt(value);
  throw TypeError(`Clock ${slot} requires BigInt or safe integer components`);
}

function encode(ratios, clocks) {
  if (!Array.isArray(ratios) || ratios.length !== clocks)
    throw RangeError(`Expected ${clocks} phase pairs in clock order`);
  const words = new Uint32Array(2 * clocks);
  for (let i = 0; i < clocks; i++) {
    const pair = ratios[i];
    if (!Array.isArray(pair) || pair.length !== 2)
      throw TypeError(`Clock ${i} requires [numerator, denominator]`);
    let n = integer(pair[0], i),
      d = integer(pair[1], i);
    if (d <= 0n) throw RangeError(`Clock ${i} denominator must be positive`);
    n %= d;
    if (n < 0n) n += d;
    if (d > 0xffffffffn) {
      let a = n,
        b = d;
      while (b) [a, b] = [b, a % b];
      n /= a;
      d /= a;
      if (d > 0xffffffffn)
        throw RangeError(`Clock ${i} denominator exceeds u32 after reduction`);
    }
    words[2 * i] = Number(n);
    words[2 * i + 1] = Number(d);
  }
  return words;
}

export async function openProgram(wasmBytes, decoded) {
  if (
    !(decoded instanceof Uint8Array) ||
    decoded.length < 32 ||
    decoded.length % 4 ||
    decoded.length > 33554432
  )
    throw Error("Invalid LFB1 byte length");
  const { instance } = await WebAssembly.instantiate(wasmBytes);
  const e = instance.exports;
  e.__wasm_call_ctors?.();
  const words = decoded.length / 4;
  // Reserve aligned space for the index, one event mask and up to 64 pairs.
  const aligned = Math.ceil(decoded.length / 8) * 8;
  const base =
    e.memory.grow(Math.ceil((aligned + 129 * 8 + 8 + 64 * 8) / 65536)) * 65536;
  const table = base + aligned;
  new Uint8Array(e.memory.buffer, base, decoded.length).set(decoded);
  if (!e.program_index(base, words, table, 129))
    throw Error("Invalid LFB1 program");
  const data = new Uint32Array(e.memory.buffer, base, words);
  const [, width, height, hz, clocks, , eventCount] = data;
  const names = Array.from({ length: eventCount }, (_, i) => {
    const at = 8 + 3 * clocks + 54 * i + 5;
    return String.fromCharCode(...data.subarray(at + 1, at + 1 + data[at]));
  });
  const mask = table + 129 * 8,
    inputs = mask + 8;
  const area = width * height;
  const pixels = e.memory.grow(Math.ceil(area / 16384)) * 65536;
  const rgba = new Uint8ClampedArray(area * 4);
  const bytes = new Uint8ClampedArray(e.memory.buffer, pixels, area * 4);
  const phases = new Uint32Array(e.memory.buffer, inputs, 2 * clocks);
  const result = new BigUint64Array(e.memory.buffer, mask, 1);
  // Layer offsets are validated by the Blood index. Slot zero is the
  // background. A palette may replace ink for one draw, including on LFD1.
  const header = new Uint32Array(e.memory.buffer, base, words);
  const offsets = new BigUint64Array(e.memory.buffer, table, header[5]);
  const addresses = [7, ...Array.from(offsets, Number)];
  const palette = Object.freeze(addresses.map((i) => header[i]));
  // Describe the verified order, including empty layers. Never expose the live table.
  const layers = Object.freeze(
    addresses.slice(1).map((at) =>
      Object.freeze({
        clock: header[at + 1] === 64 ? null : header[at + 1],
        poses: header[at + 2],
      }),
    ),
  );
  const schedule = Object.freeze(
    Array.from({ length: clocks }, (_, i) =>
      Object.freeze(Array.from(header.subarray(8 + i * 3, 11 + i * 3))),
    ),
  );
  const apply = (inks) => {
    for (let i = 0; i < addresses.length; i++) header[addresses[i]] = inks[i];
  };
  const active = (bits) => names.filter((_, i) => bits & (1n << BigInt(i)));
  return Object.freeze({
    width,
    height,
    hz,
    clockCount: clocks,
    palette,
    layers,
    schedule,
    copyProgram() {
      return new Uint8Array(e.memory.buffer, base, decoded.length).slice();
    },
    draw(t) {
      if (!e.program_draw(base, words, table, 129, pixels, area, sample(t)))
        throw Error("Drawing failed");
      rgba.set(bytes);
      return rgba;
    },
    events(t) {
      return active(e.program_events(base, words, sample(t)));
    },
    drawPhases(ratios, inks) {
      phases.set(encode(ratios, clocks));
      if (inks !== undefined) {
        if (!Array.isArray(inks) || inks.length !== palette.length)
          throw Error("Expected one opaque ink per palette entry");
        inks = Array.from(inks);
        if (
          inks.some(
            (c) => !Number.isInteger(c) || c < 0xff000000 || c > 0xffffffff,
          )
        )
          throw Error("Invalid opaque ink");
      }
      try {
        if (inks) apply(inks);
        if (
          !e.program_draw_phases(
            base,
            words,
            table,
            129,
            pixels,
            area,
            inputs,
            phases.length,
          )
        )
          throw Error("Invalid phase vector");
        rgba.set(bytes);
        return rgba;
      } finally {
        if (inks) apply(palette);
      }
    },
    stackAtPhases(ratios, x, y) {
      if (
        !Number.isInteger(x) ||
        !Number.isInteger(y) ||
        x < 0 ||
        y < 0 ||
        x >= width ||
        y >= height
      )
        throw RangeError("Point outside painting");
      phases.set(encode(ratios, clocks));
      if (
        !e.program_stack(
          base,
          words,
          table,
          129,
          inputs,
          phases.length,
          x,
          y,
          mask,
          1,
        )
      )
        throw Error("Invalid stack request");
      return result[0];
    },
    eventsAtPhases(ratios) {
      phases.set(encode(ratios, clocks));
      if (!e.program_events_phases(base, words, inputs, phases.length, mask, 1))
        throw Error("Invalid phase vector");
      return active(result[0]);
    },
  });
}

// Sparse, local pose edits over a Blood-validated program. The original
// bytes remain available for undo, exact preview and unmodified exports.
export function currentEdit(program, owners, identity) {
  const words = new Uint32Array(program.copyProgram().buffer);
  const [, w, h, , count, layers, events, fill] = words;
  const area = w * h,
    stride = 1720,
    original = 128;
  const require = (condition, message) => {
    if (!condition) throw Error(message);
  };
  require(!events &&
    count &&
    count <= 5 &&
    owners.length === area, "Expected a mapped Current painting");
  const periods = Array.from({ length: count }, (_, i) => words[8 + 3 * i]);
  periods.forEach((p, i) =>
    require(p >= 2 &&
      p <= 384 &&
      words[9 + 3 * i] === 1 &&
      !words[10 + 3 * i], "Unsupported clock profile"),
  );
  const plate = new Uint32Array(area).fill(fill),
    active = new Uint8Array(area);
  const moving = [];
  let at = 8 + 3 * count;
  for (let layer = 0; layer < layers; layer++) {
    const ink = words[at],
      clock = words[at + 1],
      poses = words[at + 2];
    const indexes = words.subarray(at + 3, at + 4 + poses);
    require(clock === 64
      ? !moving.length && poses === 1
      : poses === periods[clock], "Unexpected layer order or pose count");
    if (clock !== 64) moving.push({ at, clock, poses, indexes });
    for (let j = indexes[0]; j < indexes[poses]; j += 2) {
      const first = words[j],
        pixel = Math.floor(first / stride) * w + (first % stride);
      const end = pixel + words[j + 1] - first;
      if (clock === 64) plate.fill(ink, pixel, end);
      else
        for (let k = pixel; k < end; k++) {
          require(owners[k] === clock, "Motion outside its ownership map");
          active[k] = 1;
        }
    }
    at = indexes[poses];
  }
  require(moving.length, "No currents found");
  const blank = () => new Uint8Array(area).fill(original);
  function save(map) {
    require(map instanceof Uint8Array &&
      map.length === area, "Invalid brush size");
    const spans = [];
    for (let i = 0; i < area; ) {
      const code = map[i];
      if (code === original) {
        i++;
        continue;
      }
      const start = i;
      while (i < area && map[i] === code) {
        require(active[i], "Edit outside moving ink");
        i++;
      }
      spans.push([start, i - start, code]);
    }
    return { version: "phasepaint.current-edit/1", identity, spans };
  }
  function load(edit) {
    require(edit?.version === "phasepaint.current-edit/1" &&
      edit.identity ===
        identity, "These edits belong to a different painting or map");
    require(Array.isArray(edit.spans) &&
      edit.spans.length <= area, "Invalid edits");
    const map = blank();
    let end = 0;
    for (const span of edit.spans) {
      require(Array.isArray(span) &&
        span.length === 3 &&
        span.every(Number.isInteger), "Invalid stroke");
      const [start, n, code] = span;
      require(start >= end &&
        n > 0 &&
        start + n <= area &&
        code >= 0 &&
        code <= 255 &&
        code !== original, "Invalid stroke bounds or pose");
      end = start + n;
      map.fill(code, start, end);
    }
    save(map);
    return map;
  }
  function groups(map) {
    const ids = new Map();
    for (let i = 0; i < area; i++)
      if (map[i] !== original) {
        if (!ids.has(map[i])) ids.set(map[i], []);
        ids.get(map[i]).push(i);
      }
    return ids;
  }
  function preview(tick, ids, pixels) {
    pixels.set(new Uint32Array(program.draw(tick).buffer));
    for (const [code, indices] of ids) {
      const shift = code - original;
      const source =
        code === 0
          ? plate
          : new Uint32Array(
              program.drawPhases(periods.map((p) => [(tick % p) + shift, p]))
                .buffer,
            );
      for (const i of indices) pixels[i] = source[i];
    }
  }
  function rewrite(map) {
    // Layer index offsets are absolute word positions. Preserve all static
    // spans and every clock, including ink order used by lighting controls.
    save(map);
    const limit = 33554432 / 4;
    let out = new Uint32Array(Math.min(limit, words.length + 4096));
    let used = moving[0].at;
    out.set(words.subarray(0, used));
    function reserve(n) {
      require(used + n <=
        limit, "Program too large. Simplify the brush boundary.");
      if (used + n > out.length) {
        const larger = new Uint32Array(
          Math.min(limit, Math.max(used + n, out.length * 2)),
        );
        larger.set(out);
        out = larger;
      }
    }
    for (const { at, poses, indexes } of moving) {
      // A pixel shown at source t is needed at destination t minus the
      // brush offset. A hold emits no ink, exposing the static plate.
      const bins = Array.from({ length: poses }, () => []);
      for (let t = 0; t < poses; t++)
        for (let j = indexes[t]; j < indexes[t + 1]; j += 2) {
          const first = words[j],
            width = words[j + 1] - first;
          const base = Math.floor(first / stride) * w + (first % stride);
          for (let x = 0; x < width; ) {
            const left = x,
              code = map[base + x++];
            while (x < width && map[base + x] === code) x++;
            if (code !== 0)
              bins[(((t + original - code) % poses) + poses) % poses].push(
                (first + left) * 2048 + x - left,
              );
          }
        }
      reserve(poses + 4);
      out.set(words.subarray(at, at + 3), used);
      const offsets = used + 3;
      used += poses + 4;
      for (let t = 0; t < poses; t++) {
        out[offsets + t] = used;
        const bin = bins[t].sort((a, b) => a - b);
        for (const v of bin) {
          const x = Math.floor(v / 2048),
            end = x + (v % 2048);
          if (used > out[offsets + t] && out[used - 1] === x && x % stride)
            out[used - 1] = end;
          else {
            reserve(2);
            out[used++] = x;
            out[used++] = end;
          }
        }
      }
      out[offsets + poses] = used;
    }
    return new Uint8Array(out.buffer, 0, used * 4);
  }
  // LFD1 keeps the original word offsets. Right-align compact runs inside
  // each pose. On export Blood expands and checks the whole program again.
  function transport(plain) {
    const packed = plain.slice();
    const src = new Uint32Array(
      plain.buffer,
      plain.byteOffset,
      plain.length / 4,
    );
    packed[2] = 68;
    let pos = 0;
    function put(n) {
      while (n >= 128) {
        packed[pos++] = (n & 127) | 128;
        n >>>= 7;
      }
      packed[pos++] = n;
    }
    let at = 8 + 3 * count;
    for (let i = 0; i < layers; i++) {
      const poses = src[at + 2],
        indexes = src.subarray(at + 3, at + poses + 4);
      for (let t = 0; t < poses; t++) {
        const start = indexes[t] * 4,
          end = indexes[t + 1] * 4;
        let previous = 0;
        pos = start;
        for (let j = indexes[t]; j < indexes[t + 1]; j += 2) {
          const first = src[j],
            n = src[j + 1] - first;
          const left = Math.floor(first / stride) * w + (first % stride);
          put(left - previous + 1);
          put(n);
          previous = left + n;
        }
        const offset = end - (pos - start);
        packed.copyWithin(offset, start, pos);
        packed.fill(0, start, offset);
      }
      at = indexes[poses];
    }
    return packed;
  }
  return {
    w,
    h,
    periods,
    active,
    owners,
    blank,
    save,
    load,
    groups,
    preview,
    rewrite,
    transport,
  };
}

// A timing brush changes contrast only across different offsets on one
// clock or where a hold reveals the plate. Distinct clocks already range
// over every relative offset, so advancing either preserves their support.
export function checkSeams(program, edited, edit, map, ink) {
  const { w, periods, owners } = edit;
  edit.save(map);
  const edges = [],
    sites = new Map();
  const index = (i) => {
    if (!sites.has(i)) sites.set(i, sites.size);
    return sites.get(i);
  };
  let touched = 0;
  function visit(a, b) {
    if (map[a] === 128 && map[b] === 128) return;
    touched++;
    if (map[a] && map[b] && (map[a] === map[b] || owners[a] !== owners[b]))
      return;
    edges.push([a, b, index(a), index(b)]);
    if (edges.length > 16384)
      throw Error(
        "More than 16,384 candidate edges. Check a smaller stroke group.",
      );
  }
  for (let i = 0; i < map.length; i++) {
    if (i % w < w - 1) visit(i, i + 1);
    if (i + w < map.length) visit(i, i + w);
  }
  const result = {
    touched,
    checked: edges.length,
    grades: 1024,
    increased: 0,
    worst: null,
  };
  if (!edges.length) return result;
  const colors = [...new Set(program.palette)],
    keys = new Map(colors.map((c, i) => [c, i]));
  if (
    program.palette.some((c, i) => edited.palette[i] !== c) ||
    edited.palette.length !== program.palette.length
  )
    throw Error("Seam review requires unchanged ink order");
  const rows = Math.max(...periods);
  function collect(p) {
    const raster = new Uint8Array(sites.size * rows);
    for (let n = 0; n < rows; n++) {
      const frame = new Uint32Array(p.draw(n).buffer);
      for (const [i, k] of sites) raster[k * rows + n] = keys.get(frame[i]);
    }
    return raster;
  }
  const before = collect(program),
    after = collect(edited);
  const distances = new Map();
  function distance(pair) {
    if (distances.has(pair)) return distances.get(pair);
    const values = new Uint32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const a = ink(colors[pair >> 8], i),
        b = ink(colors[pair & 255], i);
      values[i] =
        ((a & 255) - (b & 255)) ** 2 +
        (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 +
        (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2;
    }
    distances.set(pair, values);
    return values;
  }
  const max = new Uint32Array(1024),
    pose = new Uint32Array(1024);
  let budget = 500000;
  function peaks(raster, a, b, ac, bc) {
    const seen = new Set();
    max.fill(0);
    pose.fill(0);
    function add(i, j) {
      const pair = raster[a * rows + i] * 256 + raster[b * rows + j];
      if (seen.has(pair)) return;
      if (--budget < 0)
        throw Error(
          "Too many colour combinations. Check a smaller stroke group.",
        );
      seen.add(pair);
      const curve = distance(pair);
      for (let k = 0; k < 1024; k++)
        if (curve[k] > max[k]) {
          max[k] = curve[k];
          pose[k] = i * 512 + j;
        }
    }
    if (ac === bc) {
      for (let i = 0; i < periods[ac]; i++) add(i, i);
    } else {
      const unique = (pixel, clock) => {
        const palette = new Map();
        for (let i = 0; i < periods[clock]; i++)
          palette.set(raster[pixel * rows + i], i);
        return [...palette.values()];
      };
      const right = unique(b, bc);
      for (const i of unique(a, ac)) for (const j of right) add(i, j);
    }
  }
  const old = max.slice();
  for (const [a, b, u, v] of edges) {
    const ac = owners[a],
      bc = owners[b];
    peaks(before, u, v, ac, bc);
    old.set(max);
    peaks(after, u, v, ac, bc);
    let raised = false;
    for (let slot = 0; slot < 1024; slot++) {
      if (max[slot] <= old[slot]) continue;
      raised = true;
      const previous = Math.sqrt(old[slot] / 3),
        peak = Math.sqrt(max[slot] / 3),
        increase = peak - previous;
      if (increase <= (result.worst?.increase ?? 0)) continue;
      const phases = periods.map((d) => [0, d]);
      phases[ac][0] = pose[slot] >> 9;
      phases[bc][0] = pose[slot] % 512;
      result.worst = { a, b, slot, phases, previous, peak, increase };
    }
    if (raised) result.increased++;
  }
  return result;
}

const assets = {
  identity: "ded5146d165d549645eba5b62a4904516d37ceeffcc4004701106c5b00fbcbbd",
  swatches: [3255249, 16693318, 10312390, 6606462, 16015974],
  witnesses: [
    {
      a: 56497,
      b: 56498,
      slot: 18,
      source: 29.647934160747187,
      peak: 88.10599676904329,
      phases: [
        [143, 144],
        [147, 148],
        [85, 138],
        [25, 139],
        [141, 142],
      ],
      streams: [3, 4],
    },
    {
      a: 50349,
      b: 50350,
      slot: 17,
      source: 47.37791327893902,
      peak: 103.02265123101165,
      phases: [
        [59, 144],
        [5, 148],
        [137, 138],
        [138, 139],
        [141, 142],
      ],
      streams: [1, 2],
    },
    {
      a: 26772,
      b: 26773,
      slot: 959,
      source: 23.014488190413157,
      peak: 70.59981114233474,
      phases: [
        [143, 144],
        [147, 148],
        [137, 138],
        [4, 139],
        [84, 142],
      ],
      streams: [4, 5],
    },
    {
      a: 57429,
      b: 57430,
      slot: 0,
      source: 50.07993610219566,
      peak: 87.10338684574785,
      phases: [
        [143, 144],
        [103, 148],
        [1, 138],
        [138, 139],
        [141, 142],
      ],
      streams: [2, 3],
    },
  ],
  files: [
    {
      name: "water-c25d07cccedabe07.lfd",
      hash: "c25d07cccedabe071a0c0500850f42c1c53a427cf66b45e1142cca65d420e5db",
    },
    {
      name: "life-32abdaeb5049468b.wasm",
      hash: "32abdaeb5049468b9ec4a8d9f99253e2684672ffc3a84c37e68e1c49c4a21309",
    },
    {
      name: "owners-a865acdf1e21c794.bin",
      hash: "a865acdf1e21c794ee5443c1af527cc1b5277896b66b13a6a6ab44da646000fe",
    },
    {
      name: "current-276a4250e022cd8f.wasm",
      hash: "276a4250e022cd8fee40f963f5b33ff59546f802059a6832f9022af3a91d4792",
    },
  ],
};
const $ = (id) => document.getElementById(id);
const status = (text) => ($("status").textContent = text);
const toggle = (button, on) => button.setAttribute("aria-pressed", String(on));
const pressed = (button) => button.getAttribute("aria-pressed") === "true";
async function transform(data, stream) {
  return new Uint8Array(
    await new Response(
      new Blob([data]).stream().pipeThrough(stream),
    ).arrayBuffer(),
  );
}
function download(name, data, type) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([data], { type }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
async function startDesk() {
  const [pack, life, owners, driver] = await Promise.all(
    assets.files.map(asset),
  );
  const program = await openProgram(
    life,
    await transform(pack, new DecompressionStream("gzip")),
  );
  const edit = currentEdit(program, owners, assets.identity);
  const { w, h, periods } = edit;
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d");
  canvas.width = w;
  canvas.height = h;
  const image = ctx.createImageData(w, h),
    pixels = new Uint32Array(image.data.buffer);
  const history = [],
    future = [];
  let map = edit.blank(),
    ids = new Map(),
    mode = "shift",
    target = -1,
    tick = 0,
    timer = 0;
  let xy = [Math.floor(w / 2), Math.floor(h / 2)],
    pointer = null,
    last = null,
    dirty = false;
  const radius = () => Number($("radius").value);
  $("time").max = Math.max(...periods) * 2;
  $("facts").textContent =
    w +
    " × " +
    h +
    " at " +
    program.hz +
    " samples per second. Scroll through two turns of the longest current or play continuously.";
  function draw() {
    edit.preview(tick, pressed($("original")) ? new Map() : ids, pixels);
    ctx.putImageData(image, 0, 0);
    if (pressed($("ownership"))) {
      ctx.globalAlpha = 0.44;
      const colors = assets.swatches.map(
        (n) => "#" + n.toString(16).padStart(6, "0"),
      );
      for (let i = 0; i < owners.length; i++) {
        if (target >= 0 && owners[i] !== target) continue;
        ctx.fillStyle = colors[owners[i]];
        ctx.fillRect(i % w, Math.floor(i / w), 1, 1);
      }
      ctx.globalAlpha = 1;
    }
    if (pressed($("mask")))
      for (const [code, list] of ids) {
        ctx.fillStyle =
          code === 0 ? "#ffad78c9" : code < 128 ? "#b59ffec9" : "#7cf2dfc9";
        for (const i of list) ctx.fillRect(i % w, Math.floor(i / w), 1, 1);
      }
    $("time").value = tick % (Number($("time").max) + 1);
    $("frame").value = tick + " / " + (tick / program.hz).toFixed(2) + " s";
  }
  function stop() {
    cancelAnimationFrame(timer);
    timer = 0;
    $("play").textContent = "Play";
  }
  $("play").onclick = () => {
    if (timer) {
      stop();
      return;
    }
    const start = performance.now(),
      from = tick;
    $("play").textContent = "Pause";
    function update(now) {
      const next =
        from + Math.floor((Math.max(0, now - start) * program.hz) / 1000);
      if (next !== tick) {
        tick = next;
        draw();
      }
      timer = requestAnimationFrame(update);
    }
    timer = requestAnimationFrame(update);
  };
  $("time").oninput = (e) => {
    stop();
    tick = Number(e.target.value);
    draw();
  };
  $("next").onclick = () => {
    stop();
    tick++;
    draw();
  };
  $("prev").onclick = () => {
    stop();
    tick = Math.max(0, tick - 1);
    draw();
  };
  for (const name of ["original", "mask", "ownership"])
    $(name).onclick = () => {
      toggle($(name), !pressed($(name)));
      if (name === "original")
        for (const id of ["mask", "ownership"]) toggle($(id), false);
      draw();
    };
  function selectTool(name) {
    mode = name;
    for (const id of ["shift", "hold", "erase"]) toggle($(id), id === mode);
  }
  for (const id of ["shift", "hold", "erase"])
    $(id).onclick = () => selectTool(id);
  function cursor() {
    Object.assign($("cursor").style, {
      left: ((xy[0] + 0.5) / w) * 100 + "%",
      top: ((xy[1] + 0.5) / h) * 100 + "%",
      width: ((radius() * 2 + 1) / w) * 100 + "%",
      height: ((radius() * 2 + 1) / h) * 100 + "%",
    });
  }
  $("offset").oninput = () => {
    const n = Number($("offset").value);
    $("amount").value = n === 0 ? "Reset" : (n > 0 ? "+" : "") + n;
    selectTool("shift");
  };
  $("radius").oninput = () => {
    $("size").value = radius() + " px";
    cursor();
  };
  $("offset").oninput();
  $("radius").oninput();
  function selectClock(i) {
    target = i;
    Array.from($("clocks").children).forEach((el, k) =>
      toggle(el, i === k - 1),
    );
    $("target").textContent =
      i === -1
        ? "All moving pixels accept strokes."
        : "Current " +
          (i + 1) +
          " takes " +
          (periods[i] / program.hz).toFixed(2) +
          " s per turn. Strokes stay inside it.";
    draw();
  }
  for (let i = -1; i < periods.length; i++) {
    const button = document.createElement("button");
    button.textContent = i < 0 ? "All" : String(i + 1);
    if (i >= 0)
      button.style.setProperty(
        "--swatch",
        "#" + assets.swatches[i].toString(16).padStart(6, "0"),
      );
    button.onclick = () => selectClock(i);
    $("clocks").append(button);
  }
  let revision = 0;
  function showPair(changed, ink, a, b, slot, phases) {
    const x = a % w,
      y = Math.floor(a / w);
    for (const [p, id] of [
      [program, "prior"],
      [changed, "after"],
    ]) {
      const source = document.createElement("canvas");
      source.width = w;
      source.height = h;
      source.getContext("2d").putImageData(
        new ImageData(
          p.drawPhases(
            phases,
            p.palette.map((c) => ink(c, slot) >>> 0),
          ),
          w,
          h,
        ),
        0,
        0,
      );
      const z = $(id).getContext("2d");
      z.imageSmoothingEnabled = false;
      z.fillStyle = "#101820";
      z.fillRect(0, 0, 170, 170);
      z.drawImage(source, x - 8, y - 8, 17, 17, 0, 0, 170, 170);
      z.strokeStyle = "#ffcb73";
      z.strokeRect(79.5, 79.5, b === a + 1 ? 21 : 11, b === a + 1 ? 11 : 21);
    }
    $("locate").onclick = () => {
      xy = [x, y];
      $("cursor").hidden = false;
      cursor();
      canvas.focus();
    };
    $("witness").hidden = false;
  }
  if (assets.witnesses) {
    $("audit").hidden = false;
    const { ink } = (await WebAssembly.instantiate(driver)).instance.exports;
    for (const {
      a,
      b,
      slot,
      source,
      peak,
      phases,
      streams,
    } of assets.witnesses) {
      const button = document.createElement("button");
      button.textContent = streams.join(" ↔ ");
      button.onclick = async () => {
        stop();
        const version = ++revision;
        try {
          const changed = await openProgram(life, edit.rewrite(map));
          if (version !== revision) return;
          const rgba = changed.drawPhases(
            phases,
            changed.palette.map((c) => ink(c, slot) >>> 0),
          );
          const now = Math.sqrt(
            [0, 1, 2].reduce(
              (s, c) => s + (rgba[4 * a + c] - rgba[4 * b + c]) ** 2,
              0,
            ) / 3,
          );
          $("seams").textContent =
            "Camera peak " +
            source.toFixed(2) +
            " · original " +
            peak.toFixed(2) +
            " · edit " +
            now.toFixed(2) +
            " at (" +
            (a % w) +
            ", " +
            Math.floor(a / w) +
            ") " +
            (b === a + 1 ? "right" : "down") +
            ", light " +
            slot +
            "/1024. Poses " +
            phases.map((v) => v[0]).join(", ") +
            ".";
          showPair(changed, ink, a, b, slot, phases);
        } catch (error) {
          $("seams").textContent = error.message;
        }
      };
      $("reports").append(button);
    }
  }
  $("review").onclick = async () => {
    stop();
    const version = revision;
    $("witness").hidden = true;
    $("review").disabled = true;
    try {
      const changed = await openProgram(life, edit.rewrite(map));
      const { ink } = (await WebAssembly.instantiate(driver)).instance.exports;
      if (version !== revision) return;
      const { touched, checked, increased, worst } = checkSeams(
        program,
        changed,
        edit,
        map,
        ink,
      );
      const intro =
        touched +
        " neighbouring pairs touched · " +
        checked +
        " need a new comparison · " +
        increased +
        " exceed their previous peak.";
      $("seams").textContent = intro;
      if (!worst) return;
      const { a, b, slot, phases, previous, peak } = worst;
      const x = a % w,
        y = Math.floor(a / w);
      $("seams").textContent =
        intro +
        " Largest rise at (" +
        x +
        ", " +
        y +
        ") " +
        (b === a + 1 ? "right" : "down") +
        ", light " +
        slot +
        "/1024. Peak " +
        previous.toFixed(2) +
        " → " +
        peak.toFixed(2) +
        " RGB levels. Poses " +
        phases.map((v) => v[0]).join(", ") +
        ".";
      showPair(changed, ink, a, b, slot, phases);
    } catch (error) {
      $("seams").textContent = error.message;
    } finally {
      $("review").disabled = false;
    }
  };
  function refresh() {
    revision++;
    $("witness").hidden = true;
    $("seams").textContent =
      "Compare stroke edges at all 1,024 light settings.";
    ids = edit.groups(map);
    const total = Array.from(ids.values()).reduce((v, a) => v + a.length, 0);
    $("count").textContent =
      total + " pixels edited, " + (ids.get(0)?.length ?? 0) + " held.";
    $("undo").disabled = !history.length;
    $("redo").disabled = !future.length;
    draw();
  }
  function remember() {
    history.push(map.slice());
    if (history.length > 32) history.shift();
    future.length = 0;
    dirty = true;
  }
  function stamp(x, y) {
    const code =
        mode === "erase"
          ? 128
          : mode === "hold"
            ? 0
            : 128 + Number($("offset").value),
      r = radius();
    for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j++)
      for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i++) {
        const k = j * w + i;
        if (
          (j - y) ** 2 + (i - x) ** 2 > r * r ||
          !edit.active[k] ||
          (target !== -1 && owners[k] !== target) ||
          code === map[k]
        )
          continue;
        if (!dirty) remember();
        map[k] = code;
      }
  }
  function move(e) {
    const box = canvas.getBoundingClientRect();
    xy = [
      Math.max(
        0,
        Math.min(w - 1, Math.floor(((e.clientX - box.left) * w) / box.width)),
      ),
      Math.max(
        0,
        Math.min(h - 1, Math.floor(((e.clientY - box.top) * h) / box.height)),
      ),
    ];
    $("cursor").hidden = false;
    cursor();
    if (pointer !== e.pointerId) return;
    const [x, y] = xy,
      [u, v] = last ?? xy;
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let s = 1; s <= steps; s++)
      stamp(
        Math.round(u + ((x - u) * s) / steps),
        Math.round(v + ((y - v) * s) / steps),
      );
    last = xy;
    refresh();
  }
  canvas.onpointerdown = (e) => {
    if (pointer !== null || e.button !== 0) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    dirty = false;
    last = null;
    toggle($("original"), false);
    move(e);
  };
  canvas.onpointermove = move;
  canvas.onpointerup = (e) => {
    if (pointer === e.pointerId) move(e);
  };
  canvas.onlostpointercapture = () => {
    pointer = null;
    last = null;
  };
  canvas.onpointerleave = () => {
    $("cursor").hidden = true;
  };
  canvas.onkeydown = (e) => {
    const vectors = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
    };
    if (e.key === "Enter") {
      dirty = false;
      toggle($("original"), false);
      stamp(...xy);
      refresh();
    } else if (vectors[e.key]) {
      e.preventDefault();
      xy = xy.map((v, i) =>
        Math.min((i ? h : w) - 1, Math.max(0, v + vectors[e.key][i])),
      );
      $("cursor").hidden = false;
      cursor();
    }
  };
  function travel(a, b) {
    if (!a.length) return;
    b.push(map);
    map = a.pop();
    refresh();
  }
  $("undo").onclick = () => travel(history, future);
  $("redo").onclick = () => travel(future, history);
  $("reset").onclick = () => {
    remember();
    map = edit.blank();
    refresh();
  };
  $("save").onclick = () =>
    download(
      "currents.json",
      JSON.stringify(edit.save(map)),
      "application/json",
    );
  $("load").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 32 * w * h + 512) throw Error("Edit file too large");
      const next = edit.load(JSON.parse(await file.text()));
      remember();
      map = next;
      toggle($("original"), false);
      refresh();
      status("Edits restored.");
    } catch (error) {
      status("Unable to open edits. " + error.message);
    }
  };
  $("export").onclick = async () => {
    stop();
    document.querySelector("main").inert = document.querySelector(
      "header",
    ).inert = true;
    status("Checking the new painting in Blood…");
    try {
      const data = edit.rewrite(map),
        compact = edit.transport(data);
      const check = await openProgram(life, compact);
      const decoded = check.copyProgram();
      if (
        decoded.length !== data.length ||
        !decoded.every((v, i) => v === data[i])
      )
        throw Error("Packed span mismatch");
      for (const t of [0, tick, Math.max(...periods), 1000007]) {
        const test = new Uint32Array(w * h);
        edit.preview(t, ids, test);
        const actual = new Uint32Array(check.draw(t).buffer);
        if (!actual.every((v, i) => v === test[i]))
          throw Error("Preview mismatch at " + t);
      }
      const result = ids.size
        ? await transform(compact, new CompressionStream("gzip"))
        : pack;
      download("demo.qfp.gz", result, "application/gzip");
      status(
        "Exported " +
          result.length.toLocaleString() +
          " bytes. Save edits separately to revise the painting.",
      );
    } catch (error) {
      status("Unable to export. " + error.message);
    } finally {
      document.querySelector("main").inert = document.querySelector(
        "header",
      ).inert = false;
    }
  };
  selectClock(-1);
  refresh();
  document.querySelector("main").hidden = false;
  status("Paint a detail, then play to check its timing.");
}
startDesk().catch((e) => status("Cannot open this painting. " + e.message));
