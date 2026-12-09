import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { URL } from "node:url";

import {
  assessClaims,
  assessDecision,
  extraShiftRecords,
  formatShiftHandoff,
  inspectShift,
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
      assessClaims(
        fixture.input,
        entry.check,
        entry.decisions,
        extraShiftRecords(fixture, entry.extraRecords),
      ),
      entry.expected,
    );
  });
}

test("the wrong-revision negative control rejects borrowing a green receipt", () => {
  const input = globalThis.structuredClone(fixture.input);
  input.checks.find((check) => check.id === "ci").record.revision =
    input.candidate;
  const entry = fixture.cases[0];
  assert.throws(
    () =>
      assert.deepEqual(
        assessClaims(input, entry.check, entry.decisions),
        entry.expected,
      ),
    { name: "AssertionError" },
  );
});

test("all Friday claim combinations remain independent, and none can establish release", () => {
  const ids = fixture.decisions.map((decision) => decision.id);
  const supported = {
    ci: ["source-only"],
    live: ["source-only", "smoke"],
    handoff: ["source-only", "pickup"],
  };
  for (const check of Object.keys(supported)) {
    for (let mask = 0; mask < 2 ** ids.length; mask++) {
      const claims = ids.filter((_, index) => mask & (1 << index));
      const result = assessClaims(fixture.input, check, claims);
      assert.deepEqual(Object.keys(result), claims.length ? claims : ["hold"]);
      for (const [id, assessment] of Object.entries(result)) {
        assert.equal(
          assessment.supported,
          id === "hold" || supported[check].includes(id),
          `${check}/${id}`,
        );
      }
    }
  }
});

test("Monday appends records for every Friday path without rewriting the signed note or admitting the excluded receipt", () => {
  const before = globalThis.structuredClone(fixture);
  for (const check of ["ci", "live", "handoff"]) {
    const claims = ["source-only", "release"];
    const friday = assessClaims(fixture.input, check, claims);
    const note = formatShiftHandoff(fixture, check, claims);
    const monday = inspectShift(fixture.input, check, fixture.mondayRecords);
    assert.deepEqual(
      monday.records.slice(0, -4),
      inspectShift(fixture.input, check).records,
    );
    assert.equal(
      assessDecision(fixture.input, check, "release", fixture.mondayRecords)
        .supported,
      true,
    );
    assert.deepEqual(monday.ignored, check === "ci" ? ["ci-receipt"] : []);
    assert.equal(friday.release.supported, false);
    assert.deepEqual(assessClaims(fixture.input, check, claims), friday);
    assert.equal(formatShiftHandoff(fixture, check, claims), note);
  }
  assert.deepEqual(fixture, before);
});

test("a failing or wrong-revision Monday transition cannot establish release", () => {
  for (const change of [{ result: "fail" }, { revision: "candidate-B" }]) {
    const records = fixture.mondayRecords.map((record) =>
      record.kind === "transition" ? { ...record, ...change } : record,
    );
    assert.deepEqual(
      assessDecision(fixture.input, "handoff", "release", records).missing,
      ["transition"],
    );
  }
});

test("unknown observation, decision and continuation receipt identifiers are rejected", () => {
  assert.throws(
    () => assessDecision(fixture.input, "unknown", "hold"),
    /Unknown shift check/,
  );
  assert.throws(
    () => assessDecision(fixture.input, "ci", "ship-it"),
    /Unknown shift decision/,
  );
  assert.throws(
    () => extraShiftRecords(fixture, ["unknown"]),
    /Unknown continuation receipt/,
  );
});

test("Friday note exports independent verdicts, open checks, exclusions and historical limit", () => {
  const handoff = formatShiftHandoff(fixture, "ci", ["source-only", "release"]);
  assert.match(
    handoff,
    /Synthetic exercise; no production system was contacted/,
  );
  assert.match(handoff, /Source qualified: supported/);
  assert.match(handoff, /Live release complete: unsupported/);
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
  assert.match(
    formatShiftHandoff(fixture, "handoff", []),
    /Leave the decision open: supported/,
  );
});
