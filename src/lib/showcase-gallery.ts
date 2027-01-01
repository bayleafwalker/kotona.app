import edition from "../data/phasepaint.json";
import { parseShowcaseView, type ShowcaseView } from "./showcase-view";

type Preview = {
  card: HTMLElement;
  pause: (paused: boolean) => void;
  destroy: () => void;
};

type Command = { position?: number; play?: boolean };

function openPreview(
  card: HTMLElement,
  work: (typeof edition.works)[number],
  incoming: ShowcaseView | null,
  failed: () => void,
): Preview {
  const button = card.querySelector<HTMLButtonElement>(".showcase-toggle")!;
  const image = card.querySelector("img")!;
  const canvas = card.querySelector("canvas")!;
  const ctx = canvas.getContext("2d", { alpha: false });
  const controls = card.querySelector<HTMLElement>(".showcase-controls")!;
  const feedback = card.querySelector<HTMLElement>(".showcase-feedback")!;
  const hold = controls.querySelector<HTMLButtonElement>("[data-hold]");
  const step = controls.querySelector<HTMLButtonElement>("[data-step]");
  const slider = controls.querySelector("input");
  const reading = controls.querySelector<HTMLElement>(".showcase-reading");
  const copy = controls.querySelector<HTMLButtonElement>("[data-copy]")!;
  const viewer = card.querySelector<HTMLAnchorElement>(".showcase-open")!;
  const context = card.querySelector<HTMLAnchorElement>(".showcase-context")!;
  const slide = card.querySelector<HTMLAnchorElement>(".showcase-slide")!;
  const contextURL = new URL(context.href);
  const links = [viewer, context, slide].map((link) => ({
    link,
    href: link.getAttribute("href")!,
  }));
  const cue = work.id === "station" ? "post" : "ferry";
  const track = work.tracks[0];
  const book = {
    engine: edition.engine,
    works: [
      incoming
        ? { ...work, start: { vector: incoming.vector, ink: incoming.ink } }
        : work,
    ],
  };
  const cancel = new AbortController();
  const options = { signal: cancel.signal };
  let worker: Worker | undefined;
  let busy = false;
  let command: Command | undefined;
  let visible = false;
  let paused = !!incoming?.paused;
  let running: boolean | undefined;
  let sample: number | undefined;
  let timer = 0;
  let view = "";
  let clock = 0;
  let start: number | undefined;
  const time = () =>
    clock + (start === undefined ? 0 : performance.now() - start);
  const state = () => (paused ? "p" : "") + view;
  function linkFrame() {
    if (!view) return;
    const frame = state();
    viewer.href = "/phasepaint/painting/#" + work.id + "/" + frame + "/" + cue;
    slide.href = "/phasepaint/#" + cue + "/" + frame;
    contextURL.searchParams.set("view", frame);
    context.href = contextURL.pathname + contextURL.search + contextURL.hash;
  }
  function message(text: string) {
    feedback.textContent = text;
    feedback.hidden = !text;
  }
  function fail() {
    if (cancel.signal.aborted) return;
    failed();
    message(
      "The preview couldn’t start. Open the painting or the slide to try it there.",
    );
  }
  function draw() {
    clearTimeout(timer);
    if (cancel.signal.aborted || busy || !visible || document.hidden) return;
    if (!ctx) return fail();
    const at = time();
    busy = true;
    try {
      const first = !worker;
      worker ??= new Worker("/phasepaint/" + edition.worker, {
        type: "module",
      });
      worker.onerror = fail;
      worker.onmessage = ({ data }) => {
        busy = false;
        if (cancel.signal.aborted) return;
        if (data.error) return fail();
        if (command) return draw();
        ctx.putImageData(
          new ImageData(data.rgba, canvas.width, canvas.height),
          0,
          0,
        );
        image.hidden = true;
        canvas.hidden = controls.hidden = false;
        button.removeAttribute("aria-busy");
        view = data.view;
        linkFrame();
        if (hold && running !== data.running)
          hold.textContent = data.running ? "Hold ferry" : "Run ferry";
        running = data.running;
        if (
          slider &&
          step &&
          reading &&
          "values" in track &&
          track.values &&
          sample !== data.sample
        ) {
          sample = data.sample;
          const value =
            (data.sample / track.rate).toFixed(1) +
            " s · " +
            track.values[data.sample] +
            " waiting";
          slider.value = data.sample;
          slider.setAttribute("aria-valuetext", value);
          if (reading.textContent !== value) reading.textContent = value;
          step.textContent =
            data.sample >= track.max ? "Reset queue" : "Step 0.1 s";
        }
        if (start !== undefined && Number.isFinite(data.delay)) {
          timer = window.setTimeout(
            draw,
            Math.max(16, Math.ceil(at + data.delay - time())),
          );
        }
      };
      worker.postMessage({ book: first ? book : undefined, at, ...command });
      command = undefined;
    } catch {
      fail();
    }
  }
  function sync() {
    clock = time();
    start =
      visible && !paused && !document.hidden ? performance.now() : undefined;
    button.toggleAttribute("data-playing", !paused);
    button.setAttribute(
      "aria-label",
      (paused ? "Play " : "Pause ") + work.title,
    );
    linkFrame();
    draw();
  }
  function pause(value: boolean) {
    paused = value;
    sync();
  }
  function seek(position: number) {
    command = { position };
    draw();
  }
  slider?.addEventListener("input", () => seek(Number(slider.value)), options);
  step?.addEventListener(
    "click",
    () => {
      const current = command?.position ?? Number(slider?.value);
      seek(current >= track.max ? 100 : current + 1);
    },
    options,
  );
  hold?.addEventListener(
    "click",
    () => {
      command = { play: !running };
      if (!running) paused = false;
      sync();
    },
    options,
  );
  copy.addEventListener(
    "click",
    async () => {
      const url = new URL("/showcases/", location.origin);
      url.searchParams.set("view", state());
      url.hash = card.id;
      try {
        await navigator.clipboard.writeText(url.href);
        if (!cancel.signal.aborted) message("View link copied.");
      } catch {
        if (cancel.signal.aborted) return;
        message("Copy this view link ");
        const link = document.createElement("a");
        link.href = link.textContent = url.href;
        feedback.append(link);
      }
    },
    options,
  );
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  document.addEventListener("visibilitychange", sync, options);
  message("");
  button.setAttribute("aria-busy", "true");
  observer.observe(canvas.parentElement!);
  return {
    card,
    pause,
    destroy: () => {
      cancel.abort();
      observer.disconnect();
      clearTimeout(timer);
      worker?.terminate();
      canvas.hidden = controls.hidden = true;
      image.hidden = false;
      button.removeAttribute("aria-busy");
      button.removeAttribute("data-playing");
      button.setAttribute("aria-label", "Preview " + work.title);
      for (const { link, href } of links) link.href = href;
      message("");
    },
  };
}

export function mountShowcases(root: HTMLElement) {
  const bar = root.querySelector<HTMLElement>(".showcase-filters")!;
  const filters = [...bar.querySelectorAll("button")];
  const sections = [...root.querySelectorAll<HTMLElement>("[data-kind]")];
  const grid = root.querySelector<HTMLElement>(".showcase-grid")!;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () =>
    document.documentElement.dataset.motion === "still" ||
    (!document.documentElement.dataset.motion && media.matches);
  let live: Preview | undefined;
  function stop() {
    live?.destroy();
    live = undefined;
  }
  function filter(kind: string) {
    for (const button of filters)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.filter === kind),
      );
    for (const section of sections) {
      section.hidden = kind !== "all" && section.dataset.kind !== kind;
    }
    const visible = grid.querySelectorAll("[data-kind]:not([hidden])");
    grid.hidden = visible.length === 0;
    grid.toggleAttribute(
      "data-single",
      visible.length === 1 && !visible[0].hasAttribute("data-preview"),
    );
    if (live?.card.hidden) stop();
  }
  function fromLocation() {
    const key = new URLSearchParams(location.search).get("kind");
    const target = document
      .getElementById(location.hash.slice(1))
      ?.closest<HTMLElement>("[data-kind]");
    filter(
      key &&
        filters.some((b) => b.dataset.filter === key) &&
        (!target || target.dataset.kind === key)
        ? key
        : "all",
    );
  }
  for (const button of filters) {
    button.addEventListener("click", () => {
      const kind = button.dataset.filter!;
      const url = new URL(location.href);
      if (kind === "all") url.searchParams.delete("kind");
      else url.searchParams.set("kind", kind);
      url.searchParams.delete("view");
      url.hash = "";
      history.replaceState(null, "", url);
      filter(kind);
    });
  }
  fromLocation();
  bar.hidden = false;
  window.addEventListener("hashchange", fromLocation);
  if (!("Worker" in window) || !("IntersectionObserver" in window)) return;
  document.addEventListener("kotona-motion", (event) => {
    live?.pause((event as CustomEvent).detail === "still");
  });
  media.addEventListener("change", () => {
    if (still()) live?.pause(true);
  });
  for (const card of root.querySelectorAll<HTMLElement>("[data-preview]")) {
    const button = card.querySelector<HTMLButtonElement>(".showcase-toggle")!;
    const work = edition.works.find(({ id }) => id === card.dataset.preview)!;
    const incoming =
      location.hash === "#" + card.id
        ? parseShowcaseView(
            new URLSearchParams(location.search).get("view"),
            work.tracks,
            !!work.ink,
          )
        : null;
    const start = () => {
      stop();
      live = openPreview(card, work, incoming, stop);
    };
    button.hidden = false;
    button.addEventListener("click", () => {
      if (live?.card === card) live.pause(button.hasAttribute("data-playing"));
      else start();
    });
    if (incoming && !still()) start();
  }
}
