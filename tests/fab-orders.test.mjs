import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { URL } from "node:url";
import { compareOrders, annualSaving } from "../src/lib/exhibits/fab-orders.js";

const fixture = JSON.parse(
  readFileSync(
    new URL("../src/data/exhibits/fab-orders.json", import.meta.url),
    "utf8",
  ),
);

for (const { id, input, expected } of fixture.cases) {
  test("Annual fab comparison for " + id, () => {
    assert.deepEqual(compareOrders(input), expected);
  });
}

test("negative control rejects paying for wafers and ignoring sales", () => {
  const { caseIndex, wrongDifference } = fixture.negativeControl;
  const { input, expected } = fixture.cases[caseIndex];
  const wrong = compareOrders({ ...input, salesMillions: 0 });
  assert.equal(wrong.difference, wrongDifference);
  assert.ok(wrong.difference > 0 && expected.difference < 0);
});

test("Every offered combination agrees with the two separate annual accounts", () => {
  for (const priceCents of [250, 390, 550]) {
    for (const salesMillions of [60, 100, 585]) {
      for (const mode of ["full", "match"]) {
        for (const readinessMillions of [0, 41, 900]) {
          const small = (2014 + readinessMillions) * 600 - 144 * 6 * priceCents;
          const volume = mode === "full" ? 729 : 144 + salesMillions;
          const large =
            3000 * 600 + volume * 1100 - (144 + salesMillions) * 6 * priceCents;
          const result = compareOrders({
            priceCents,
            salesMillions,
            readinessMillions,
            mode,
          });
          assert.ok(Object.values(result).every(Number.isSafeInteger));
          assert.equal(result.difference * 100, large - small);
        }
      }
    }
  }
});

test("Unknown combinations are rejected and savings round only for display", () => {
  const { input } = fixture.cases[0];
  for (const change of [
    { mode: "rush" },
    { salesMillions: 586 },
    { readinessMillions: -1 },
    { priceCents: NaN },
  ]) {
    assert.throws(() => compareOrders({ ...input, ...change }), RangeError);
  }
  assert.equal(
    annualSaving(-100),
    "Running the larger line saves $16.7m a year.",
  );
});
