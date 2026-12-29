/* global document, fetch, Response, URL, DecompressionStream, TextDecoder, IntersectionObserver */
const W = 3840,
  H = 2160;
function mount(root) {
  const [scene, time] = root.querySelectorAll("select");
  const [pixels, boxes] = root.querySelectorAll("canvas");
  const [first, second] = root.querySelectorAll("strong");
  const note = root.querySelector("figcaption");
  const zoom = root.querySelector("button");
  const cache = new Map();
  let data,
    request = 0,
    detail = false,
    cx = W / 2,
    cy = H / 2;
  const pct = (n) => ((100 * n) / (W * H)).toFixed(2) + "%";
  function draw() {
    if (!data) return;
    const { mask, meta } = data;
    const size = detail ? 1 : 8;
    const left = Math.min(W - 480, Math.max(0, Math.round(cx) - 240));
    const top = Math.min(H - 270, Math.max(0, Math.round(cy) - 135));
    const x = detail ? left : 0,
      y = detail ? top : 0;
    const a = pixels.getContext("2d"),
      b = boxes.getContext("2d");
    const image = a.createImageData(480, 270);
    for (let j = 0; j < 270; j++)
      for (let i = 0; i < 480; i++) {
        let total = 0;
        for (let v = 0; v < size; v++) {
          const start = (y + j * size + v) * W + x + i * size;
          for (let u = 0; u < size; u++)
            total += (mask[(start + u) >> 3] >> ((start + u) & 7)) & 1;
        }
        const f = total ? 0.34 + 0.66 * Math.sqrt(total / (size * size)) : 0;
        const pos = (j * 480 + i) * 4;
        image.data[pos] = 12 + 219 * f;
        image.data[pos + 1] = 28 + 220 * f;
        image.data[pos + 2] = 31 + 175 * f;
        image.data[pos + 3] = 255;
      }
    a.putImageData(image, 0, 0);
    b.fillStyle = "#0c1c1f";
    b.fillRect(0, 0, 480, 270);
    b.fillStyle = "#d49956";
    b.strokeStyle = "#4a3727";
    for (const [u, v, w, h] of meta.rects) {
      const rect = [(u - x) / size, (v - y) / size, w / size, h / size];
      b.fillRect(...rect);
      b.strokeRect(...rect);
    }
    first.textContent = pct(meta.changed);
    second.textContent = pct(meta.marked);
    zoom.textContent = detail ? "Whole frame" : "Zoom to centre";
    note.textContent =
      "Across the full frame, " +
      meta.changed.toLocaleString("en-US") +
      " pixels changed and the player marked " +
      meta.marked.toLocaleString("en-US") +
      " for update. " +
      (detail
        ? "Each dot represents one pixel."
        : "Each square covers 8 × 8 pixels. Brighter squares contain more changes. Select a spot in either view to magnify it.");
  }
  async function load() {
    const rev = ++request;
    const id = scene.value + "-" + time.value;
    root.setAttribute("aria-busy", "true");
    try {
      if (!cache.has(id)) {
        const res = await fetch(
          new URL("./maps/" + id + ".bin", import.meta.url),
        );
        if (!res.ok) throw Error("Unavailable");
        const bytes = new Uint8Array(
          await new Response(
            res.body.pipeThrough(new DecompressionStream("gzip")),
          ).arrayBuffer(),
        );
        const end = bytes.indexOf(10);
        if (end < 0 || bytes.length - end - 1 !== (W * H) / 8)
          throw Error("Bad map");
        const meta = JSON.parse(
          new TextDecoder().decode(bytes.subarray(0, end)),
        );
        if (meta.sample !== Number(time.value) && rev === request)
          throw Error("Wrong sample");
        cache.set(id, { meta, mask: bytes.subarray(end + 1) });
      }
      if (rev !== request) return;
      data = cache.get(id);
      detail = false;
      draw();
    } catch {
      if (rev !== request) return;
      data = null;
      first.textContent = second.textContent = "—";
      for (const c of [pixels, boxes])
        c.getContext("2d").clearRect(0, 0, 480, 270);
      note.textContent =
        "Map unavailable. The table gives the results for the whole minute.";
    } finally {
      if (rev === request) root.removeAttribute("aria-busy");
    }
  }
  for (const canvas of [pixels, boxes]) {
    canvas.onclick = (e) => {
      if (!detail) {
        const rect = canvas.getBoundingClientRect();
        cx = (W * (e.clientX - rect.left)) / rect.width;
        cy = (H * (e.clientY - rect.top)) / rect.height;
      }
      detail = !detail;
      draw();
    };
  }
  zoom.onclick = () => {
    cx = W / 2;
    cy = H / 2;
    detail = !detail;
    draw();
  };
  scene.onchange = time.onchange = load;
  root.hidden = false;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      load();
    }
  });
  observer.observe(root);
}
if ("DecompressionStream" in globalThis && "IntersectionObserver" in globalThis)
  document.querySelectorAll(".print-footprint").forEach(mount);
