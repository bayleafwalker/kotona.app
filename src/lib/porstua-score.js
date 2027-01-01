// Author an additive Phasepaint plate at half the display's resolution.
// LFB1 stores ordered, disjoint runs per pose in a 1720-wide address space.
// Black is neutral when the player output is screened over the photograph.
export function porstuaScore() {
  const width = 423;
  const height = 236;
  const hz = 12;
  const names = ["Conversation", "Lake", "Steam", "Stars", "Voices"];
  const periods = [2, 41, 52, 83, 29];
  const layers = [];
  const tau = 2 * Math.PI;

  function paint(clock, ink, draw) {
    const poses = [];
    for (let frame = 0; frame < periods[clock]; frame++) {
      const dots = new Set();
      function line(x, y, length = 1) {
        const row = Math.round(y);
        const start = Math.round(x);
        if (row < 0 || row >= height) return;
        for (let i = start; i < start + length; i++) {
          if (i >= 0 && i < width) dots.add(1720 * row + i);
        }
      }
      draw(line, (tau * frame) / periods[clock], frame);
      const runs = [];
      for (const dot of [...dots].sort((a, b) => a - b)) {
        if (runs.at(-1) === dot) runs[runs.length - 1]++;
        else runs.push(dot, dot + 1);
      }
      poses.push(runs);
    }
    layers.push({ clock, ink, poses });
  }

  // Break the pier lantern and the house lights into separate ripples.
  paint(1, 0xff275381, (line, phase) => {
    for (const x of [198, 288, 312, 352, 375]) {
      for (let i = 0; i < 10; i++) {
        const angle = x + i * 7.3 + phase;
        const y = 157 + 4 * i + Math.cos(angle);
        const wave = (4 + i * 0.6) * Math.sin(angle);
        if (x === 198 || y < 186) line(x + wave, y, 4 + (i % 5));
      }
    }
  });
  paint(1, 0xff481e0e, (line, phase) => {
    for (let i = 0; i < 60; i++) {
      const x = 56 + ((i * 59) % 121);
      const y = 127 + ((i * 47) % 83);
      if (x < 140 && y > 146) continue;
      line(x + Math.sin(phase + i) * 5, y, 3 + (i % 7));
    }
  });

  // Two curling threads break into flecks above the cup.
  for (const strand of [0, 1]) {
    paint(2, strand ? 0xff393742 : 0xff282830, (line, phase) => {
      for (let h = 0; h < 70; h++) {
        const bend = Math.sin(h / 10 - phase + strand) * (3 + h / 8);
        const x = 96 + strand * 5 + bend + 2 * Math.cos(phase + h / 4);
        if (Math.cos(h / 5 - phase * 2 + strand) > h / 45 - 1)
          line(x, 151 - h, h < 36 ? 3 : 2);
      }
    });
  }
  paint(3, 0xff957967, (line, phase) => {
    const stars = [
      [62, 10],
      [124, 11],
      [162, 20],
      [220, 14],
    ];
    for (const [x, y] of stars) {
      if (Math.sin(x + phase) > 0) {
        line(x - 1, y, 3);
        line(x, y - 1);
        line(x, y + 1);
      }
    }
  });

  // A decorative level meter. The final held pose masks it until Answer.
  paint(4, 0xff92d8ff, (line, phase) => {
    for (let i = 0; i < 28; i++) {
      const signal = Math.sin(phase * 3 + i * 0.8) + Math.cos(phase + i / 2);
      const half = Math.floor(1 + 8 * Math.abs(signal));
      for (let h = -half; h <= half; h++) line(146 + i * 5, 194 + h, 3);
    }
  });
  paint(0, 0xff000000, (line, phase, frame) => {
    if (frame) return;
    for (let y = 176; y <= 212; y++) line(145, y, 141);
  });

  const words = [
    0x3142464c,
    width,
    height,
    hz,
    periods.length,
    layers.length,
    0,
    0xff000000,
  ];
  for (const period of periods) words.push(period, 1, 0);
  for (const { ink, clock, poses } of layers) {
    words.push(ink, clock, poses.length);
    const base = words.length;
    words.push(...Array(poses.length + 1).fill(0));
    words[base] = words.length;
    for (const [i, runs] of poses.entries()) {
      words.push(...runs);
      words[base + 1 + i] = words.length;
    }
  }
  const bytes = new Uint8Array(words.length * 4);
  const view = new DataView(bytes.buffer);
  words.forEach((value, i) => view.setUint32(i * 4, value, true));
  const tracks = periods.map((period, i) => ({
    name: names[i],
    max: period - 1,
    rate: hz,
  }));
  const start = { vector: tracks.map((_, i) => [0, i !== 0]) };
  return { id: "porstua", width, height, hz, tracks, start, bytes };
}
