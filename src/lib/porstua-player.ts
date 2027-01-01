import edition from "../data/phasepaint.json";

type Scene = {
  stamp: string;
  story: string;
  next: string;
  off: boolean;
  joined: boolean;
  heading: string;
  detail: string;
  bulletin: string | null;
  onAir: boolean;
  power: string;
};

export function tune(root: HTMLElement) {
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const radio = find(".receiver");
  const scenes: Scene[] = JSON.parse(radio.dataset.scenes!);
  const keys = find(".keys");
  const buttons = keys.querySelectorAll("button");
  const advance = find(".advance");
  const dial = find(".dial");
  const still = find(".fallback");
  const canvas = root.querySelector("canvas")!;
  const ctx = canvas.getContext("2d", { alpha: false });
  const playing = () => document.documentElement.dataset.motion === "play";
  let worker: Worker | undefined;
  let visible = false;
  let failed = false;
  let busy = false;
  let index = 0;
  let timer = 0;
  let revision = 0;
  let elapsed = 0;
  let start: number | undefined;
  const clock = () =>
    elapsed + (start === undefined ? 0 : performance.now() - start);
  const domestic = () => !scenes[index].off && !scenes[index].bulletin;

  function fallback() {
    failed = true;
    clearTimeout(timer);
    worker?.terminate();
    canvas.hidden = dial.hidden = true;
    still.hidden = false;
  }

  // Load the checked Phasepaint edition only for the visible kitchen.
  // The host supplies a monotonic painting clock and a held call state.
  async function draw() {
    clearTimeout(timer);
    if (!ctx || busy || failed || !visible || document.hidden || !domestic())
      return;
    if (!playing() && !worker) return;
    busy = true;
    try {
      let book;
      if (!worker) {
        const response = await fetch("/porstua/work.json");
        if (!response.ok) return fallback();
        const work = await response.json();
        book = { engine: edition.engine, works: [work] };
        worker = new Worker("/phasepaint/" + edition.worker, {
          type: "module",
        });
        worker.onerror = fallback;
      }
      const request = revision;
      worker.onmessage = ({ data }) => {
        busy = false;
        if (data.error) return fallback();
        if (revision !== request) return void draw();
        if (!domestic() || !visible || document.hidden) return;
        ctx!.putImageData(
          new ImageData(data.rgba, canvas.width, canvas.height),
          0,
          0,
        );
        canvas.hidden = false;
        if (playing()) timer = window.setTimeout(draw, 83);
      };
      worker.postMessage({
        book,
        at: clock(),
        position: scenes[index].joined ? 1 : 0,
        play: false,
      });
    } catch {
      fallback();
    }
  }

  function sync() {
    revision++;
    elapsed = clock();
    start =
      visible && !document.hidden && playing() && domestic()
        ? performance.now()
        : undefined;
    dial.hidden = failed || !domestic();
    dial.textContent = playing() ? "Ⅱ" : "▶";
    const label = playing() ? "Pause painting" : "Play painting";
    dial.setAttribute("aria-label", label);
    dial.title = label;
    void draw();
  }

  function select(step: number) {
    index = step;
    const scene = scenes[index];
    radio.dataset.power = scene.power;
    radio.dataset.reception = String(scene.onAir);
    buttons.forEach((key, i) =>
      key.setAttribute("aria-pressed", String(i === Math.min(3, index))),
    );
    canvas.hidden = true;
    find(".display").hidden = scene.off;
    find(".channel").textContent = scene.heading;
    find(".detail").textContent = scene.detail;
    find(".bulletin").textContent = scene.bulletin ?? "";
    find(".bulletin").hidden = !scene.bulletin;
    const receipt = scene.bulletin
      ? " · " + scene.bulletin + " · " + scene.detail
      : "";
    find(".moment").textContent = scene.stamp + " · " + scene.heading + receipt;
    find(".story").textContent = scene.story;
    advance.textContent = scene.next;
    sync();
  }

  buttons.forEach((key, i) => {
    key.onclick = () => select(i);
  });
  advance.onclick = () => select((index + 1) % scenes.length);
  advance.hidden = keys.hidden = false;
  if (!ctx || !window.Worker || !window.IntersectionObserver) fallback();
  select(0);
  if (failed) return;
  still.hidden = true;
  dial.onclick = () =>
    document.dispatchEvent(
      new CustomEvent("kotona-motion", {
        detail: playing() ? "still" : "play",
      }),
    );
  document.addEventListener("kotona-motion", sync);
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(root);
}
