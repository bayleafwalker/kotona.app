// The mill is drawn on a 384 × 138 grid. Redraw the landscape for each hour,
// then composite just the water, steam, electricity and snow between changes.
const W = 384,
  H = 138,
  TAU = 2 * Math.PI;
function rand(seed = 1729) {
  let r = seed;
  return () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function ink(c) {
  function box(x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function dot(x, y, fill) {
    box(x, y, 1, 1, fill);
  }
  function disk(x, y, a, b, fill) {
    for (let i = -b; i <= b; i++) {
      const hw = Math.floor(a * Math.sqrt(1 - (i / (b + 0.26)) ** 2));
      box(x - hw, y + i, hw * 2 + 1, 1, fill);
    }
  }
  function line(x1, y1, x2, y2, fill) {
    const steps = Math.max(
      1,
      Math.ceil(Math.abs(x2 - x1)),
      Math.ceil(Math.abs(y2 - y1)),
    );
    for (let i = 0; i <= steps; i++)
      dot(x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, fill);
  }
  function halo(x, y, r, fill) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, fill);
    g.addColorStop(1, fill.slice(0, 7) + "00");
    box(x - r, y - r, 2 * r, 2 * r, g);
  }
  function fade(y0, y1, ...steps) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    steps.forEach((f, i) => g.addColorStop(i / (steps.length - 1), f));
    return g;
  }
  return { box, dot, line, disk, halo, fade };
}

// Palette keys are local hours. The daily cycle only changes the illustration.
const keys = [
  [
    0,
    "#0a1634",
    "#1a3761",
    "#356488",
    "#344b70",
    "#223d62",
    "#172b4e",
    "#0c1932",
    "#819ac0",
    "#495f88",
    "#10243b",
    "#36648a",
  ],
  [
    6,
    "#101a40",
    "#274476",
    "#bd7687",
    "#696492",
    "#464d7b",
    "#203964",
    "#102342",
    "#94a1ce",
    "#536392",
    "#11274a",
    "#447598",
  ],
  [
    9,
    "#557fb9",
    "#e2a495",
    "#ffe29b",
    "#b692a2",
    "#71688d",
    "#404a73",
    "#1c3659",
    "#f6e1d0",
    "#9685ac",
    "#203f5b",
    "#699cbd",
  ],
  [
    12,
    "#4f91cc",
    "#98cef2",
    "#fff2cb",
    "#98bddf",
    "#6187ae",
    "#335581",
    "#1a3753",
    "#f3f6ff",
    "#8aaacc",
    "#214a62",
    "#71b9d1",
  ],
  [
    14,
    "#788bbd",
    "#ffbb97",
    "#ffe1aa",
    "#ad96a9",
    "#7c7599",
    "#454e78",
    "#1e3155",
    "#f8e2d4",
    "#9484a6",
    "#204159",
    "#71a7bc",
  ],
  [
    16,
    "#222858",
    "#a55585",
    "#ffb371",
    "#875a82",
    "#544878",
    "#2e3764",
    "#111f3e",
    "#ced1ed",
    "#777eac",
    "#142b4c",
    "#597c9f",
  ],
  [
    18,
    "#121c48",
    "#34457b",
    "#e3817d",
    "#4e5381",
    "#303e6b",
    "#1d3056",
    "#0e1e3e",
    "#8b9ac8",
    "#53618c",
    "#122543",
    "#397496",
  ],
  [
    21,
    "#0b1536",
    "#1c3762",
    "#3d718e",
    "#314d70",
    "#203b61",
    "#172a4e",
    "#0b1936",
    "#819ac0",
    "#495f88",
    "#10243b",
    "#36648a",
  ],
  [
    24,
    "#0a1634",
    "#1a3761",
    "#356488",
    "#344b70",
    "#223d62",
    "#172b4e",
    "#0c1932",
    "#819ac0",
    "#495f88",
    "#10243b",
    "#36648a",
  ],
];
function palette(hour) {
  const j = keys.findIndex((k) => k[0] > hour),
    a = keys[j - 1],
    b = keys[j];
  const f = (hour - a[0]) / (b[0] - a[0]);
  const values = a.slice(1).map(
    (hex, i) =>
      "rgb(" +
      [1, 3, 5]
        .map((k) => {
          const v = (str) => parseInt(str.slice(k, k + 2), 16);
          return Math.round(v(hex) + (v(b[i + 1]) - v(hex)) * f);
        })
        .join(",") +
      ")",
  );
  const [
    zenith,
    sky,
    horizon,
    hill,
    ridge,
    pine,
    night,
    snow,
    shade,
    deep,
    water,
  ] = values;
  return {
    zenith,
    sky,
    horizon,
    hill,
    ridge,
    pine,
    night,
    snow,
    shade,
    deep,
    water,
  };
}
function wire(x) {
  const u = (x - 264) / 84;
  return x <= 348
    ? 54 - 22 * u + 31 * u * (1 - u)
    : 32 - 0.18 * (x - 348) + Math.sin((x - 348) / 30) * 4;
}
export function buildScene(c, hour, period) {
  const P = palette(hour),
    { box, dot, line, disk, halo, fade } = ink(c);
  const {
    zenith,
    sky,
    horizon,
    hill,
    ridge,
    pine,
    night,
    snow,
    shade,
    deep,
    water,
  } = P;
  const seed = rand(),
    pick = (a, b) => a + Math.floor(seed() * (b - a + 1));
  const open = period.label !== "Night",
    peak = period.label === "Peak";
  const brass = "#f79444",
    beam = "#ffe399";
  box(0, 0, W, 78, fade(0, 63, zenith, sky, horizon));
  if (hour < 8 || hour >= 17) {
    for (let i = 0; i < 85; i++)
      dot(pick(0, W), pick(0, 45), seed() < 0.4 ? "#fff0c590" : "#ccd9ff70");
    const x = hour < 8 ? 112 + hour * 5 : 96 + (hour - 17) * 9,
      y = 13 + Math.round(0.4 * (hour >= 17 ? hour - 22 : hour) ** 2);
    halo(x, y, 20, "#fff4c138");
    for (let dx = -6; dx <= 6; dx++)
      for (let dy = -6; dy <= 6; dy++) {
        if (dx * dx + dy * dy <= 38 && (dx + 3) ** 2 + (dy + 2) ** 2 >= 39)
          dot(x + dx, y + dy, "#ffe7b0");
      }
  } else {
    const x = 92 + (hour - 8) * 12,
      y = 34 - Math.sin(((hour - 8) / 8) * Math.PI) * 17;
    halo(x, y, 40, "#ffe6ae80");
    halo(x, y, 19, "#ffd490a0");
    disk(x, y, 8, 8, "#fff4b6");
  }
  for (let i = 0; i < 23; i++) {
    const x = pick(0, W),
      y = pick(7, 44);
    const col = seed() > 0.5 ? "#fff5ce2a" : "#ffc4c024";
    box(x, y, pick(10, 48), 1, col);
    box(x + 7, y - 1, pick(6, 23), 1, col);
    box(x - 4, y + 2, pick(3, 14), 1, col);
  }
  function fir(x, y, h, base, lit, amount = 0.35) {
    box(x, y - h, 1, h, base);
    for (let i = 0; i < h - 1; i++) {
      const full = 0.225 * i,
        l = Math.max(
          0,
          Math.floor(
            full * (0.6 + 0.5 * Math.sin((i * TAU) / (3 + h / 8))) +
              seed() * 1.5,
          ),
        );
      const yy = y - h + i;
      box(x - l, yy, 2 * l + 1, 1, base);
      if (l > 1 && seed() < amount) {
        box(x - l, yy, Math.max(1, l / 2), 1, lit);
        if (seed() < 0.5) dot(x + l - 1, yy + 1, lit);
      }
    }
  }
  for (let n = 0; n < 3; n++) {
    const col = [hill, ridge, pine][n];
    for (let x = 0; x < W; x++) {
      const y = Math.round(
        46 +
          n * 11 +
          Math.sin(0.034 * x + n) * 6 +
          Math.sin(0.09 * x + 2 * n) * 2 +
          Math.sin(0.018 * x + n * 1.6) * 5,
      );
      box(x, y, 1, 84 - y, col);
      if (seed() > 0.5) fir(x, y + 3, pick(3, 6 + n * 4), col, col, 0);
    }
  }
  box(0, 72, W, 16, fade(72, 88, water, deep));
  for (let i = 0; i < 130; i++)
    box(
      pick(0, W),
      pick(72, 84),
      pick(1, 10),
      1,
      seed() > 0.35 ? "#fff7dd3e" : "#00142d4a",
    );
  for (let x = 0; x < W; x += pick(3, 12)) {
    if (x > 94 && x < 154) continue;
    const h = pick(13, 40) + (x < 30 || x > 350 ? 18 : 0);
    fir(x, 76, h, pine, shade);
  }
  for (let x = 0; x < W; x += pick(6, 13)) {
    if (x > 85 && x < 171) continue;
    const h = pick(12, 35) + (x < 25 || x > 354 ? 19 : 0);
    fir(x, 80, h, night, shade);
  }
  // Constant river below the low weir.
  box(0, 86, W, 52, fade(86, 139, deep, water, deep));
  for (let i = 0; i < 440; i++)
    box(
      pick(0, W),
      pick(88, 137),
      pick(1, 13),
      1,
      seed() < 0.5 ? "#09123234" : "#bee5fa26",
    );
  box(32, 79, 159, 9, night);
  box(38, 78, 146, 2, shade);
  for (let x = 90; x < 163; x++) {
    let h = pick(14, 18);
    box(x, 81, 1, h, seed() > 0.65 ? water : shade);
    box(x, 80, 1, 2, snow);
    box(x, 87 + pick(-3, 4), 1, pick(4, 8), "#e0f9ff88");
    box(x, 97 + pick(-2, 1), 2, pick(1, 3), snow);
  }
  for (let x = 91; x < 162; x += 22) {
    box(x, 78, 4, 19, night);
    box(x, 78, 1, 16, pine);
    box(x, 78, 4, 2, snow);
  }
  function bank(x1, x2, base, curve) {
    for (let x = x1; x < x2; x++) {
      const y = Math.round(
        base + curve(x) + Math.sin(x * 0.18) * 1.8 + seed() * 1.5,
      );
      box(x, 77, 1, y - 77, night);
      box(x, 76, 1, y - 83, shade);
      box(x, 76, 1, y - 87, snow);
      if (seed() < 0.22) box(x, y - 5, 3, pick(1, 3), pine);
      if (seed() < 0.37) box(x, y - 2, 4, 1, "#e0eeff70");
    }
  }
  bank(0, 93, 102, (x) => (-8 * x) / 93);
  bank(160, 384, 100, (x) => Math.sin(0.021 * x) * 7);
  for (let n = 0; n < 30; n++) {
    const x = n < 12 ? pick(0, 75) : pick(300, 384);
    const y = n < 12 ? pick(91, 100) : pick(95, 105);
    const r = pick(3, 9);
    disk(x, y, r, Math.ceil(r * 0.53), night);
    disk(x - 1, y - 2, r - 1, Math.ceil(r * 0.28), shade);
    box(x - r + 2, y - 3, r + 1, 1, snow);
  }
  function windowAt(x, y, w, h, on) {
    box(x - 1, y - 1, w + 2, h + 2, night);
    box(
      x,
      y,
      w,
      h,
      on ? fade(y, y + h, brass, beam, brass) : fade(y, y + h, sky, deep),
    );
    box(x + Math.floor(w / 2), y, 1, h, on ? "#933e24" : night);
    box(x, y + Math.floor(h * 0.38), w, 1, on ? "#993c1e" : night);
    box(x - 1, y + h, w + 2, 1, shade);
    if (on) halo(x + w / 2, y + h / 2, w * 1.5, "#ff9b353e");
  }
  function house(x, y, w, h, r, roof, lit, mill = false) {
    // Gable on the left, long elevation to the right.
    box(x, y - h, w, h, night);
    box(x + 1, y - h, w - 2, h - 2, roof);
    box(x + 2 * r, y - h, w - 2 * r - 1, h - 2, mill ? "#733237" : "#56313a");
    for (let i = x + 1; i < x + w; i += 3) box(i, y - h, 1, h - 2, "#230f2559");
    for (let i = 0; i < r; i++) {
      box(x + i, y - h - 1 - i, 2 * (r - i), 1, roof);
      box(x + 2 * r - i, y - h - 1 - i, w - 2 * r + 3, 1, shade);
      box(x + 2 * r - i, y - h - 1 - i, w - 2 * r + 2, 1, snow);
      box(x + i - 3, y - h - i - 1, 4, 1, night);
      box(x + i - 3, y - h - i - 2, 3, 1, snow);
      box(x + 2 * r - i - 1, y - h - 1 - i, 2, 1, night);
    }
    box(x + 2 * r, y - h - 1, w - 2 * r + 3, 2, shade);
    box(x + 2 * r, y - h + 1, w - 2 * r + 2, 2, night);
    box(x + r - 2, y - h - r + 5, 5, 4, night);
    box(x + r - 1, y - h - r + 6, 3, 2, lit ? beam : sky);
    box(x + r - 3, y - 14, 7, 12, night);
    box(x + r - 2, y - 13, 5, 11, "#422432");
    box(x + r - 2, y - 12, 5, 4, lit ? beam : sky);
    for (let xx = x + 2 * r + 4; xx < x + w - 7; xx += 11)
      windowAt(
        xx,
        y - h + 5,
        8,
        h - 9,
        lit && (peak || mill || xx < x + w - 18),
      );
    if (r > 12) {
      windowAt(x + 3, y - h + 5, 6, h - 9, lit);
      windowAt(x + 2 * r - 8, y - h + 5, 6, h - 9, lit);
    }
    for (let i = 0; i < 3; i++)
      box(x + r - 5 - i, y - 1 + i, 11 + 2 * i, 1, i % 2 ? pine : shade);
    const ch = x + w - 18;
    box(ch, y - h - r - 6, 5, 10, night);
    box(ch + 1, y - h - r - 6, 3, 9, "#8c4650");
    box(ch - 1, y - h - r - 6, 7, 2, shade);
    box(ch - 1, y - h - r - 7, 7, 1, snow);
  }
  house(28, 85, 58, 21, 13, "#8f3736", true, true);
  house(190, 84, 86, 22, 17, "#954232", open);
  house(294, 87, 41, 17, 11, "#6e3642", peak);
  for (let i = 0; i < 4; i++) {
    const x = [5, 18, 174, 374][i];
    fir(x, i < 2 ? 98 : 94, [84, 55, 52, 75][i], night, shade, 0.54);
  }
  // Outdoor bath and lit steps.
  const hot = open ? "#68ddd1" : "#376582";
  for (const [x, y, a] of [
    [221, 91, 21],
    [268, 94, 15],
  ]) {
    disk(x, y + 3, a + 2, 5, night);
    disk(x, y, a + 2, 5, "#693632");
    disk(x, y, a + 1, 5, brass);
    disk(x, y, a, 4, hot);
    for (let i = 0; i < 12; i++)
      box(x + pick(-a + 4, a - 4), y + pick(-2, 2), pick(1, 4), 1, "#fffbd18f");
    if (open) halo(x, y, 16, "#b2ffdf52");
  }
  for (let x of [36, 81, 189, 253, 286, 320]) {
    box(x, 81, 1, 10, night);
    box(x - 2, 80, 5, 5, night);
    box(x - 1, 81, 3, 3, open || x < 190 ? beam : shade);
    if (open || x < 190) halo(x, 82, 10, "#ffc55280");
  }
  // Utility poles, and the sole moving power-flow indicator.
  for (const [x, y, bottom] of [
    [264, 54, 85],
    [348, 32, 98],
  ]) {
    box(x - 1, y - 6, 3, bottom - y + 6, night);
    box(x - 1, y - 4, 1, bottom - y + 4, pine);
    box(x - 7, y, 15, 2, night);
    box(x - 7, y - 1, 15, 1, snow);
    for (const dx of [-5, 5]) box(x + dx, y - 3, 1, 3, night);
    line(x - 6, y + 2, x, y + 7, night);
    line(x + 6, y + 2, x, y + 7, night);
  }
  for (let x = 264; x < W; x++) box(x, wire(x), 1, 2, night);
  // Small reflections and banks at the viewer's feet.
  for (let [x, y] of [
    [61, 101],
    [80, 100],
    [189, 98],
    [231, 98],
    [256, 101],
    [293, 104],
    [317, 109],
  ]) {
    if (x > 189 && !open) continue;
    for (let i = 0; i < 14; i++)
      box(x + pick(-5, 5), y + pick(0, 24), pick(2, 7), 1, "#ffc36465");
  }
  for (let x = 0; x < W; x++) {
    const y = Math.floor(
      147 -
        29 * Math.pow(Math.abs(x - 172) / 215, 3) +
        Math.sin(x * 0.15) * 2 +
        seed() * 3,
    );
    box(x, y, 1, 29, night);
    box(x, y - 2, 1, 4, shade);
    box(x, y - 3, 1, 2, snow);
  }
  fir(368, 146, 42, night, shade);
  fir(381, 145, 54, night, shade);
  fir(11, 147, 31, night, shade);
  fir(0, 148, 42, night, shade);
}

export function animateScene(c, t, period) {
  const { hydroKw, loadKw } = period;
  const buying = loadKw > hydroKw;
  const { dot, box, disk, halo } = ink(c);
  const seed = rand(1234);
  // Same water speed in all three periods.
  for (let i = 0; i < 60; i++) {
    const x = 95 + Math.floor(seed() * 65),
      y = 82 + Math.floor((seed() * 13 + 12 * t) % 13);
    if ((x - 91) % 22 > 3) box(x, y, 1, 2, "#f2feff77");
    box(
      x + (i % 5) - 2,
      97 + Math.round(Math.sin(3 * t + i) * 2),
      3 + (i % 3),
      1,
      "#e6f8ff89",
    );
  }
  for (let i = 0; i < 68; i++) {
    const x = 18 + seed() * 331,
      y = 106 + seed() * 25;
    box(x + Math.sin(1.7 * t + i) * 3, y, 1 + seed() * 5, 1, "#dff6ff3e");
  }
  for (const [x, y] of [
    [70, 45],
    [260, 38],
    [218, 88],
    [267, 91],
  ]) {
    if (period.label === "Night" && x > 80) continue;
    for (let i = 0; i < 14; i++) {
      const u = (t * 0.21 + i * 0.141) % 1;
      const xx =
        x + Math.sin(u * 6 + i * 0.7) * 3 + u * (8 + 3 * Math.sin(t * 0.6 + i));
      c.globalAlpha = (1 - u) * 0.13;
      disk(
        xx,
        y - 16 * u,
        Math.floor(3 + u * 5),
        Math.floor(2 + u * 3),
        "#f5f2e7",
      );
    }
    c.globalAlpha = 1;
  }
  // Teal or amber arrows travel from the surplus side to the deficit.
  const col = buying ? "#ffcd70" : "#73ffe3";
  const v = buying ? -1 : 1;
  for (let x = 265; x < 383; x++)
    dot(x, wire(x), buying ? "#855338" : "#36767c");
  if (loadKw !== hydroKw)
    for (let i = 0; i < 5; i++) {
      const x = Math.round(267 + ((i * 24 + 120 + v * ((t * 14) % 120)) % 120));
      const y = Math.round(wire(x));
      halo(x, y, 7, buying ? "#ffae5580" : "#7affd580");
      for (let j = 0; j <= 3; j++) {
        box(x - j * v, y - j, 2, 1, col);
        box(x - j * v, y + j, 2, 1, col);
      }
      box(x + (v > 0 ? -6 : 0), y, 8, 1, col);
    }
  for (let i = 0; i < 78; i++) {
    const x = seed() * W,
      y = seed() * H;
    dot(
      (x + W + Math.sin(t * 0.67 + i) * 3) % W,
      (y + (2 + (i % 4)) * t) % H,
      i % 4 ? "#f9f8ff8a" : "#fffaf0",
    );
  }
}
