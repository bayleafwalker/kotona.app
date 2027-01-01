/* global document, matchMedia, Worker, URL, IntersectionObserver, ImageData, requestAnimationFrame, cancelAnimationFrame, performance, navigator, window */
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
function mount(box) {
  const slug = box.dataset.print;
  const canvas = box.querySelector("canvas");
  const button = box.querySelector("button");
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  let playing =
    document.documentElement.dataset.motion !== "still" &&
    !reduce.matches &&
    !navigator.connection?.saveData;
  let visible = false,
    worker,
    raf,
    epoch,
    previous = -1,
    position = 0;
  let buffer = new ArrayBuffer(960 * 540 * 4);
  const active = () => playing && visible && !document.hidden;
  function failed() {
    playing = false;
    worker?.terminate();
    cancelAnimationFrame(raf);
    canvas.hidden = true;
    button.hidden = true;
  }
  function frame(now) {
    if (!active() || !buffer) return;
    const sample =
      (position + Math.floor(Math.max(0, now - epoch) * 0.03) * 2) % 3600;
    if (sample === previous) {
      raf = requestAnimationFrame(frame);
      return;
    }
    if (!worker) {
      try {
        worker = new Worker(new URL("./reading-worker.mjs", import.meta.url), {
          type: "module",
        });
      } catch {
        failed();
        return;
      }
      worker.onerror = failed;
      worker.onmessage = ({ data }) => {
        if (data.error) {
          failed();
          return;
        }
        buffer = data.buffer;
        if (!active()) return;
        if (previous < 0) epoch = performance.now();
        previous = data.sample;
        ctx.putImageData(
          new ImageData(new Uint8ClampedArray(buffer), 960, 540),
          0,
          0,
        );
        canvas.dataset.sample = String(previous);
        canvas.hidden = false;
        raf = requestAnimationFrame(frame);
      };
    }
    worker.postMessage({ slug, sample, buffer }, [buffer]);
    buffer = null;
  }
  function sync() {
    cancelAnimationFrame(raf);
    button.textContent = playing ? "Pause" : "Play";
    button.setAttribute(
      "aria-label",
      button.textContent + " " + box.dataset.title,
    );
    if (!active()) return;
    position = Math.max(0, previous);
    epoch = performance.now();
    if (buffer) raf = requestAnimationFrame(frame);
  }
  button.hidden = false;
  button.onclick = () => {
    playing = !playing;
    sync();
  };
  reduce.addEventListener("change", () => {
    if (reduce.matches) {
      playing = false;
      sync();
    }
  });
  document.addEventListener("kotona-motion", (event) => {
    if (event.detail === "still") {
      playing = false;
      sync();
    }
  });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      playing = false;
      worker?.terminate();
      cancelAnimationFrame(raf);
    }
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(box);
  sync();
}
if ("Worker" in window && "IntersectionObserver" in window)
  document.querySelectorAll(".reading-print").forEach(mount);
