/* global WebAssembly */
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

export async function openProgram(wasmBytes, decoded, ground) {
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
  if (ground !== undefined) {
    if (
      !(ground instanceof Uint8Array || ground instanceof Uint8ClampedArray) ||
      ground.length !== area * 4
    )
      throw RangeError("Invalid ground size");
    for (let i = 3; i < ground.length; i += 4)
      if (ground[i] !== 255) throw RangeError("Expected opaque ground");
    if (!e.program_over) throw Error("Ground requires program_over");
  }
  const pixels =
    e.memory.grow(Math.ceil((area * (ground ? 2 : 1)) / 16384)) * 65536;
  const under = pixels + area * 4;
  if (ground) new Uint8Array(e.memory.buffer, under, area * 4).set(ground);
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
    eventNames: Object.freeze(names),
    trace(x, y, start, count) {
      const first = sample(start);
      if (
        !Number.isInteger(x) ||
        !Number.isInteger(y) ||
        x < 0 ||
        y < 0 ||
        x >= width ||
        y >= height
      )
        throw RangeError("Point outside painting");
      if (
        !Number.isInteger(count) ||
        count < 1 ||
        count > 1000000 ||
        first + BigInt(count) - 1n > 0xffffffffffffffffn
      )
        throw RangeError("Invalid trace range");
      // Reuse the private pixel page. Returned frames are held in a separate array.
      const trace = new BigUint64Array(2 * count);
      for (let i = 0; i < count; i += 4096) {
        const n = Math.min(4096, count - i);
        if (
          !e.program_trace(
            base,
            words,
            table,
            129,
            x,
            y,
            first + BigInt(i),
            pixels,
            4 * n,
          )
        )
          throw Error("Trace failed");
        trace.set(new BigUint64Array(e.memory.buffer, pixels, 2 * n), 2 * i);
      }
      return trace;
    },
    copyProgram() {
      return new Uint8Array(e.memory.buffer, base, decoded.length).slice();
    },
    draw(t) {
      if (
        !(ground
          ? e.program_over(
              base,
              words,
              table,
              129,
              pixels,
              area,
              under,
              area,
              sample(t),
              inputs,
              0,
            )
          : e.program_draw(base, words, table, 129, pixels, area, sample(t)))
      )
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
          !(ground
            ? e.program_over(
                base,
                words,
                table,
                129,
                pixels,
                area,
                under,
                area,
                0n,
                inputs,
                phases.length,
              )
            : e.program_draw_phases(
                base,
                words,
                table,
                129,
                pixels,
                area,
                inputs,
                phases.length,
              ))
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
