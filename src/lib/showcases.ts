import type { CollectionEntry } from "astro:content";
import edition from "../data/phasepaint.json" with { type: "json" };

export type ShowcaseKind = "painting" | "experiment" | "talk" | "tour" | "tool";

export interface Showcase {
  id: string;
  title: string;
  href: string;
  summary: string;
  kind: ShowcaseKind;
  poster?: string;
  noteId?: string;
  projectId?: string;
  preview?: "station" | "ferry";
}

const phasepaint = "phasepaint";
const queue = "what-keeps-moving-when-the-slide-changes";
const river = "size-the-spa-to-the-river";
const stagePoster = (id: string) =>
  "/phasepaint/" + edition.works.find((work) => work.id === id)!.poster;

const works: Showcase[] = [
  {
    id: "last-collection",
    title: "The Last Collection",
    kind: "painting",
    href: "/phasepaint/painting/#station",
    summary: "Hold the queue in place while the lighthouse turns.",
    poster: stagePoster("station"),
    projectId: phasepaint,
    noteId: queue,
    preview: "station",
  },
  {
    id: "day-at-the-mill",
    title: "A day at the mill",
    kind: "experiment",
    href: "/notes/" + river + "/#mill-study",
    summary: "Slide from night to opening time. Watch the grid reverse.",
    poster: "/lakeside/mill.png",
    noteId: river,
  },
  {
    id: "last-ferry",
    title: "Last Ferry",
    kind: "painting",
    href: "/phasepaint/painting/#ferry",
    summary: "Stop the ferry. Leave the water running.",
    poster: stagePoster("ferry"),
    projectId: phasepaint,
    preview: "ferry",
  },
  {
    id: "passing-light",
    title: "The Passing Light",
    kind: "painting",
    href: "https://bayleafwalker.github.io/phasepaint/",
    summary:
      "Follow the surf, the clouds and a single sweep of the lighthouse.",
    poster: "/lakeside/light.webp",
    projectId: phasepaint,
    noteId: "how-long-is-a-painting",
  },
  {
    id: "how-phasepaint-works",
    title: "How Phasepaint works",
    kind: "talk",
    href: "/how-phasepaint-works/",
    summary: "Take the tidal mill apart, clock by clock, in nine slides.",
    poster: "/how-phasepaint-works/cover.png",
    projectId: phasepaint,
  },
  {
    id: "evening-post",
    title: "Which letter went first?",
    kind: "talk",
    href: "/which-letter/",
    summary: "Follow the orange letter. What did eight counters miss?",
    poster: "/paintings/evening-post.png",
    projectId: phasepaint,
  },
  {
    id: "last-crossing",
    title: "The Last Crossing",
    kind: "talk",
    href: "/phasepaint/",
    summary: "Seven slides, three paintings and a question from the floor.",
    poster: "/phasepaint/assets/sorter-9f0279d188cbeaa6.png",
    projectId: phasepaint,
    noteId: queue,
  },
  {
    id: "blue-hour",
    title: "Blue hour",
    kind: "painting",
    href: "/showcases/blue-hour/",
    summary: "Hold the lake still and let the smoke rise from the chimney.",
    poster: "/lakeside/blue-hour.webp",
    noteId: "how-long-is-a-painting",
  },
  {
    id: "under-the-eaves",
    title: "Under the Eaves",
    kind: "painting",
    href: "/showcases/under-the-eaves/",
    summary: "Catch a gust. Watch the rain turn and two leaves lift together.",
    poster: "/eaves/poster.webp",
    projectId: phasepaint,
    noteId: "how-many-winds",
  },
  {
    id: "after-the-rain",
    title: "After the Rain",
    kind: "painting",
    href: "/paintings/after-the-rain/",
    summary: "Follow two lantern bearers down a flooded forest path.",
    poster: "/paintings/after-the-rain/poster.webp",
    projectId: phasepaint,
    noteId: "where-the-raindrop-lands",
  },
  {
    id: "the-cobalt-hour",
    title: "The Cobalt Hour",
    kind: "painting",
    href: "/paintings/the-cobalt-hour/",
    summary: "Watch four parts of a single fire keep different time.",
    poster: "/paintings/the-cobalt-hour/poster.webp",
    projectId: phasepaint,
    noteId: "where-the-raindrop-lands",
  },
  {
    id: "river-hours",
    title: "River hours",
    kind: "painting",
    href: "/paintings/river-hours/",
    summary: "Let a small waterfall run through a whole day in two minutes.",
    poster: "/paintings/river-hours/first.png",
    projectId: phasepaint,
  },
  {
    id: "night-mail",
    title: "The Night Mail",
    kind: "tour",
    href: "https://bayleafwalker.github.io/phasepaint/experiments/giga/?tour=train",
    summary:
      "Ride with the train, then step off and look into the houses. The tour needs WebGL2.",
    projectId: phasepaint,
    noteId: "who-pays-for-the-view-from-the-train",
  },
  {
    id: "workshop",
    title: "The open workshop",
    kind: "tour",
    href: "/workshop/",
    summary:
      "A retired tool, a game the model won without playing and a very expensive wallpaper.",
  },
  {
    id: "snapshot",
    title: "What did the snapshot miss?",
    kind: "tour",
    href: "/showcases/#snapshot",
    summary:
      "Four perfectly plausible reports. Give each one a little more time.",
  },
  {
    id: "current-brush",
    title: "Current brush",
    kind: "tool",
    href: "/paintings/current-brush/",
    summary: "Draw a stroke across the foam and make a wave arrive earlier.",
    projectId: phasepaint,
  },
  {
    id: "studio",
    title: "Phasepaint Studio",
    kind: "tool",
    href: "https://bayleafwalker.github.io/phasepaint/experiments/living/?scene=last-ferry",
    summary: "Start with Last Ferry and make a painting of your own.",
    projectId: phasepaint,
  },
];

const experiments: Record<string, [string, string]> = {
  porstua: [
    "Porstua",
    "Join two kitchens for coffee. Cut the power and try the radio.",
  ],
  "queue-study": ["Drain the queue", "Where did the 23 fewer dead letters go?"],
  "spa-week": [
    "Run the river spa",
    "Keep the river steady. What changes when the guests arrive?",
  ],
  "decimal-iron-replay": [
    "Try a payment with no reply",
    "Did the payment fail or did the bank lose the reply?",
  ],
  "three-clocks": [
    "Rebuild a purchase",
    "Which version did the report know about?",
  ],
  "take-my-shift": [
    "Take my shift",
    "Spend one check on Friday. Find out what Monday inherits.",
  ],
  "fab-orders": [
    "Place a memory order",
    "How much of a fabrication plant does one order actually buy?",
  ],
};

export const snapshotStops = [
  [
    "decimal-iron-replay",
    "Replay the lost reply. Count postings after the duplicate arrives.",
  ],
  [
    "queue-study",
    "Compare the two counts at ten seconds. Now let both queues drain.",
  ],
  ["spa-week", "Move from the weekly total to opening time."],
  ["three-clocks", "Replay the report before and after the correction."],
] as const;

/** Published works share a single identity across the gallery, search and map.
 * An exhibit lives at the checked implementation in its current note. */
export function getShowcases(
  notes: readonly CollectionEntry<"notes">[],
): Showcase[] {
  const active = notes.filter(
    ({ data }) => !data.draft && data.lifecycle === "current",
  );
  const currentIds = new Set(active.map(({ id }) => id));
  const result = works.filter(
    (work) => !work.noteId || currentIds.has(work.noteId),
  );
  const ids = new Set(result.map(({ id }) => id));
  for (const { id: noteId, data } of active) {
    if (!data.exhibit) continue;
    const { id } = data.exhibit;
    if (ids.has(id)) throw new Error(`Duplicate showcase id: ${id}`);
    ids.add(id);
    const [title, summary] = Object.hasOwn(experiments, id)
      ? experiments[id]
      : [data.title, data.summary ?? "Open this experiment in the note."];
    result.push({
      id,
      title,
      summary,
      href: `/notes/${noteId}/#exhibit`,
      kind: "experiment",
      noteId,
      projectId: data.projects?.[0]?.id,
    });
  }
  return result.filter(
    (item) =>
      item.id !== "snapshot" || snapshotStops.every(([id]) => ids.has(id)),
  );
}
