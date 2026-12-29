/* global location, navigator, window, document, WebAssembly, URL, Blob, Response, DecompressionStream, performance, requestAnimationFrame, cancelAnimationFrame, setTimeout, matchMedia, fetch, crypto */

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

async function openProgram(wasmBytes, decoded) {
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
    eventsAtPhases(ratios) {
      phases.set(encode(ratios, clocks));
      if (!e.program_events_phases(base, words, inputs, phases.length, mask, 1))
        throw Error("Invalid phase vector");
      return active(result[0]);
    },
  });
}

const $ = (id) => document.getElementById(id);

const warn = (message) => {
  $("warning").hidden = !message;
  $("warning").textContent = message;
};
async function open() {
  const [pack, life, driver] = await Promise.all(
    [
      [
        "painting-7b73d3c37e5c5459.lfd",
        "7b73d3c37e5c5459799a202c63743e7690b1a99fef914db125491744ced04fa5",
      ],
      [
        "life-b5edf1ea6727109d.wasm",
        "b5edf1ea6727109d742f1483c7891cdecf383373302d6b1e1e2f62bad01da98b",
      ],
      [
        "flow-78ab208f3d4b8f17.wasm",
        "78ab208f3d4b8f172ccb08ab91d28774b1fd3bf28ede3f59cd8309ad6b300b1b",
      ],
    ].map(async ([name, digest]) => {
      const response = await fetch(name);
      if (!response.ok) throw Error("Could not load " + name);
      const value = new Uint8Array(await response.arrayBuffer());
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", value));
      if (
        Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("") !==
        digest
      )
        throw Error("Damaged file. Reload the painting.");
      return value;
    }),
  );
  const raw = new Uint8Array(
    await new Response(
      new Blob([pack]).stream().pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer(),
  );
  const p = await openProgram(life, raw);
  const { sample: current, ink } = (await WebAssembly.instantiate(driver))
    .instance.exports;
  const words = new Uint32Array(raw.buffer);
  const { width: w, height: h, hz } = p,
    canvas = $("water");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { alpha: false }),
    out = ctx.createImageData(w, h);
  const clocks = Array.from({ length: p.clockCount }, (_, i) => {
    const at = 8 + 3 * i;
    const card = document.createElement("div"),
      label = document.createElement("small"),
      bar = document.createElement("meter");
    card.append(label, bar);
    $("phases").append(card);
    return {
      d: BigInt(words[at]),
      s: BigInt(words[at + 1]),
      o: BigInt(words[at + 2]),
      label,
      bar,
    };
  });
  const day = 86400000,
    max = day * 100000 - 1,
    valid = (value, limit) =>
      Number.isSafeInteger(value) && value >= 0 && value <= limit;
  const identity =
    "6c8302330d43f20d77b878b2ccc4239c926b2426d404da5b781393bea64193b4";
  let ms = 0,
    light = 0,
    seed = 71,
    amount = 60,
    split = 50,
    compare = false,
    running = false,
    anchor = 0,
    last = "",
    timer = 0;
  const digits = (n, k = 2) => String(n).padStart(k, "0");
  function draw(force = false) {
    const t = BigInt(ms),
      base = (t * BigInt(hz)) / 1000n;
    const ratios = clocks.map(({ d, s, o }, i) => [
      (current(t, i, seed, amount, hz) * s + o) % d,
      d,
    ]);
    const slot = light
      ? Math.floor(((ms % (light * 1000)) * 1024) / (light * 1000))
      : 0;
    const key =
      slot +
      ":" +
      ratios.map(([a]) => a).join("/") +
      (compare ? ":" + base : "");
    if (!force && key === last) return;
    last = key;
    out.data.set(
      p.drawPhases(
        ratios,
        light ? p.palette.map((c) => ink(c, slot) >>> 0) : undefined,
      ),
    );
    if (compare) {
      const other = p.draw(base),
        cut = Math.round((split * w) / 100);
      for (let y = 0; y < h; y++)
        out.data.set(other.subarray(y * w * 4, (y * w + cut) * 4), y * w * 4);
      if (cut > 0 && cut < w)
        for (let y = 0; y < h; y++)
          out.data.set([255, 218, 139, 255], (y * w + cut) * 4);
    }
    ctx.putImageData(out, 0, 0);
    $("time").value =
      "Day " +
      (Math.floor(ms / day) + 1) +
      " · " +
      [(ms / 3600000) % 24, (ms / 60000) % 60, (ms / 1000) % 60]
        .map((n) => digits(Math.floor(n)))
        .join(":") +
      "." +
      digits(ms % 1000, 3);
    $("day").value = ms % day;
    ratios.forEach(([n, d], i) => {
      clocks[i].bar.value = Number(n) / Number(d);
      clocks[i].label.textContent = "Stream " + (i + 1) + " · " + n + "/" + d;
    });
  }
  function frame() {
    ms = Math.min(max, Math.floor(performance.now() - anchor));
    draw();
    if (ms === max) return play(false);
    timer = requestAnimationFrame(frame);
  }
  function play(on) {
    cancelAnimationFrame(timer);
    running = on;
    $("pause").textContent = on ? "Pause" : "Play";
    if (on) {
      anchor = performance.now() - ms;
      timer = requestAnimationFrame(frame);
    } else draw(true);
  }
  function seek(t) {
    ms = Math.min(max, t);
    anchor = performance.now() - ms;
    draw(true);
  }
  function show() {
    $("light").value = light;
    $("amount").value = amount;
    $("seed").value = seed;
    $("strength").value = amount + "%";
    $("split").hidden = !compare;
    $("part").value = split;
    $("compare").setAttribute("aria-pressed", String(compare));
    $("compare").textContent = compare ? "Hide comparison" : "Compare clocks";
    draw(true);
  }
  $("pause").onclick = () => play(!running);
  $("day").oninput = () => {
    const t = Number($("day").value);
    play(false);
    seek(Math.floor(ms / day) * day + t);
  };
  $("start").onclick = () => seek(0);
  $("hour").onclick = () => seek(ms + 3600000);
  $("tomorrow").onclick = () => seek(ms + day);
  $("later").onclick = () => seek(ms + 45 * day);
  $("light").onchange = () => {
    light = Number($("light").value);
    show();
  };
  $("amount").oninput = () => {
    amount = Number($("amount").value);
    show();
  };
  $("seed").onchange = () => {
    const n = $("seed").valueAsNumber;
    if (valid(n, 4294967295)) {
      seed = n;
      warn("");
    } else warn("Seed must be an integer from 0 to 4294967295.");
    show();
  };
  $("part").oninput = () => {
    split = Number($("part").value);
    draw(true);
  };
  $("compare").onclick = () => {
    compare = !compare;
    show();
  };
  $("full").onclick = async () => {
    try {
      await $("stage").requestFullscreen();
    } catch {
      warn("Fullscreen is unavailable in this browser.");
    }
  };
  function view() {
    return { version: 1, identity, ms, light, seed, amount, compare, split };
  }
  function restore(v) {
    if (
      v.version !== 1 ||
      ![0, 120, 3600, 86400].includes(v.light) ||
      v.identity !== identity ||
      !valid(v.ms, max) ||
      !valid(v.seed, 4294967295) ||
      !valid(v.amount, 100) ||
      !valid(v.split, 100) ||
      typeof v.compare !== "boolean"
    )
      throw Error();
    ({ ms, light, seed, amount, compare, split } = v);
    show();
    warn("");
  }
  if (location.protocol !== "file:" && navigator.clipboard) {
    $("share").hidden = false;
    $("share").onclick = async () => {
      play(false);
      const link = new URL(location.href);
      link.hash = encodeURIComponent(JSON.stringify(view()));
      try {
        await navigator.clipboard.writeText(link.href);
        warn("View link copied.");
      } catch {
        warn("Copy unavailable. Use Save view instead.");
      }
    };
  }
  $("save").onclick = () => {
    play(false);
    const file = new Blob([JSON.stringify(view())], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "current.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
  $("restore").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    play(false);
    try {
      if (f.size > 2048) throw Error();
      restore(JSON.parse(await f.text()));
    } catch {
      warn("This view is invalid or belongs to a different painting.");
    }
  };
  const durations = clocks
    .filter((c) => c.s === 1n)
    .map((c) => Number(c.d) / hz);
  const span =
    durations.length === clocks.length
      ? " · Local loops " +
        Math.min(...durations).toFixed(2) +
        "–" +
        Math.max(...durations).toFixed(2) +
        " s"
      : "";
  $("facts").textContent =
    w +
    " × " +
    h +
    " · " +
    hz +
    " Hz · " +
    pack.length.toLocaleString("en") +
    " bytes" +
    span +
    " · Blood / WebAssembly";
  warn("");
  document.querySelector("main").hidden = false;
  function follow() {
    play(false);
    try {
      if (location.hash.length > 2048) throw Error();
      restore(JSON.parse(decodeURIComponent(location.hash.slice(1))));
    } catch {
      warn("Invalid view link for this painting.");
    }
  }
  window.addEventListener("hashchange", follow);
  show();
  if (location.hash) return follow();
  play(!matchMedia("(prefers-reduced-motion: reduce)").matches);
}
open().catch((error) => warn(error.message));
