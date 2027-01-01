import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { fileURLToPath, URL } from "node:url";
import { readContentMetadata } from "../scripts/lib/content-metadata.mjs";
import { getShowcases, snapshotStops } from "../src/lib/showcases.ts";
import { parseShowcaseView } from "../src/lib/showcase-view.ts";
import edition from "../src/data/phasepaint.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const notes = readContentMetadata(root, "notes", { draftByDefault: false }).map(
  ({ id, data, draft }) => ({
    id,
    data: {
      ...data,
      draft,
      projects: (data.projects ?? []).map((id) => ({ id })),
    },
  }),
);

test("showcase posters exist and every current exhibit has one home in its note", () => {
  const shows = getShowcases(notes);
  assert.equal(new Set(shows.map(({ id }) => id)).size, shows.length);
  for (const { id, poster, noteId } of shows) {
    if (poster) assert.ok(existsSync(root + "public" + poster), id);
    if (noteId)
      assert.ok(
        notes.some(
          (note) =>
            note.id === noteId &&
            note.data.lifecycle === "current" &&
            !note.data.draft,
        ),
        id,
      );
  }
  for (const { id, data } of notes) {
    if (data.exhibit && data.lifecycle === "current" && !data.draft) {
      const match = shows.find((show) => show.id === data.exhibit.id);
      assert.equal(match.kind, "experiment");
      assert.equal(match.href, "/notes/" + id + "/#exhibit");
    }
  }
  for (const [stop] of snapshotStops) {
    assert.ok(
      shows.some(
        (show) =>
          show.id === stop && show.kind === "experiment" && !show.poster,
      ),
    );
  }
});

test("drafts and retired exhibits stay out of both gallery and reading tour", () => {
  for (const change of [{ draft: true }, { lifecycle: "superseded" }]) {
    const shows = getShowcases(
      notes.map((note) =>
        note.data.exhibit?.id === "spa-week"
          ? { ...note, data: { ...note.data, ...change } }
          : note,
      ),
    );
    for (const id of ["spa-week", "day-at-the-mill", "snapshot"]) {
      assert.ok(!shows.some((show) => show.id === id));
    }
  }
});

test("a Stage view can hold one track independently of the whole painting", () => {
  const station = edition.works.find(({ id }) => id === "station");
  const ferry = edition.works.find(({ id }) => id === "ferry");
  assert.deepEqual(parseShowcaseView("p0.101h.0.0", station.tracks), {
    paused: true,
    ink: 0,
    vector: [
      [101, false],
      [0, true],
      [0, true],
    ],
  });
  assert.deepEqual(parseShowcaseView("1.288h.239.0h", ferry.tracks, true), {
    paused: false,
    ink: 1,
    vector: [
      [288, false],
      [239, true],
      [0, false],
    ],
  });
  for (const input of [
    null,
    "",
    "0.1.1",
    "0.2.3.4.5",
    "1.1.2.3",
    "0.-1.0.0",
    "p0.111.0.0",
    "0.1x.0.0",
    "0.00.0.0",
    "p0.0.576.1",
    "0.".repeat(300),
  ]) {
    assert.equal(parseShowcaseView(input, station.tracks), null, String(input));
  }
});
