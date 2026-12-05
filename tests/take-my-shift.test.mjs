import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { URL } from "node:url";

import {
  assessDecision,
  formatShiftHandoff,
} from "../src/lib/exhibits/take-my-shift.js";

const fixture = JSON.parse(
  readFileSync(
    new URL("../src/data/exhibits/take-my-shift.json", import.meta.url),
    "utf8",
  ),
);

for (const entry of fixture.cases) {
  test(`shift fixture: ${entry.id}`, () => {
    assert.deepEqual(
      assessDecision(fixture.input, entry.check, entry.decision),
      entry.expected,
    );
  });
}

test("the independently specified wrong-revision case rejects borrowing a green receipt", () => {
  const input = JSON.parse(JSON.stringify(fixture.input));
  input.checks.find((check) => check.id === "ci").record.revision =
    input.candidate;
  const entry = fixture.cases[0];
  assert.throws(
    () =>
      assert.deepEqual(
        assessDecision(input, entry.check, entry.decision),
        entry.expected,
      ),
    { name: "AssertionError" },
  );
});

test("complete matching evidence can support a release; a failing result cannot", () => {
  const input = JSON.parse(JSON.stringify(fixture.input));
  input.records.push(
    ...["ci", "transition", "smoke", "approval"].map((kind) => ({
      id: kind,
      kind,
      revision: input.candidate,
      result: "pass",
    })),
  );
  assert.equal(assessDecision(input, "handoff", "release").supported, true);
  input.records.find((record) => record.kind === "transition").result = "fail";
  assert.deepEqual(assessDecision(input, "handoff", "release").missing, [
    "transition",
  ]);
});

test("unknown observation and decision identifiers are rejected", () => {
  assert.throws(
    () => assessDecision(fixture.input, "unknown", "hold"),
    /Unknown shift check/,
  );
  assert.throws(
    () => assessDecision(fixture.input, "ci", "ship-it"),
    /Unknown shift decision/,
  );
});

test("a narrower claim exports open release checks and the historical limit", () => {
  const handoff = formatShiftHandoff(fixture, "ci", "source-only");
  assert.match(
    handoff,
    /Synthetic exercise; no production system was contacted/,
  );
  assert.match(handoff, /Evidence assessment: supported/);
  assert.match(
    handoff,
    /Open release checks:\n- CI for the candidate revision\n- Upgrade from the serving state\n- Pilot smoke check\n- Recorded deployment approval/,
  );
  assert.match(handoff, /Excluded receipts: ci-receipt/);
  assert.match(
    handoff,
    /Merge revision: 59509c59679efc72ff8f0a066d93749daf729ab0/,
  );
  assert.match(handoff, /Historical limit: The source preparation PR merged/);
});
