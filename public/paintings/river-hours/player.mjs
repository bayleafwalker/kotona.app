/* global location, navigator, window, document, URL, Blob, performance, requestAnimationFrame, cancelAnimationFrame, setTimeout, matchMedia */

import { loadRiver } from "./runtime.mjs";
const $ = (id) => document.getElementById(id);

const warn = (message) => {
  $("warning").hidden = !message;
  $("warning").textContent = message;
};
async function open() {
  const { pack, p, current, ink, clocks } = await loadRiver();
  const { width: w, height: h, hz } = p,
    canvas = $("water");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { alpha: false }),
    out = ctx.createImageData(w, h);
  for (const clock of clocks) {
    const card = document.createElement("div"),
      label = document.createElement("small"),
      bar = document.createElement("meter");
    card.append(label, bar);
    $("phases").append(card);
    Object.assign(clock, { label, bar });
  }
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
