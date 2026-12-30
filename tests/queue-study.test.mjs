import assert from "node:assert/strict";
import test from "node:test";
import fixture from "../src/data/exhibits/queue-study.json" with { type: "json" };
import {
  SAMPLE_MS,
  TICKS_PER_SECOND,
  WORKERS,
  simulate,
} from "../src/lib/exhibits/queue-study.js";

// Independent schedule. With five equal-duration workers, the sixth job
// cannot start before the first ends, the seventh before the second, etc.
// Merge two ordered lists of eligible jobs. Equal service and delay lengths
// guarantee that retry eligibility is in the same order as dispatch.
function referenceSchedule({ rate, bad, limit }) {
  const arrivals = Array.from({ length: rate * 10 }, (_, index) => {
    const born = (index * 3600) / rate;
    return { born, ready: born, attempt: 1, invalid: bad && index % 10 === 9 };
  });
  const retries = [];
  const slots = [];
  while (arrivals.length || retries.length) {
    const job =
      !retries.length || arrivals[0]?.ready <= retries[0].ready
        ? arrivals.shift()
        : retries.shift();
    const start = Math.max(job.ready, slots.at(-5)?.end ?? 0);
    const end = start + 180;
    const retry = job.invalid && job.attempt < limit;
    if (retry) {
      retries.push({ ...job, ready: end + 1800, attempt: job.attempt + 1 });
    }
    slots.push({ ...job, start, end, retry });
  }
  return slots;
}

// Count intersecting service, queue and delay intervals at a single tick.
// There is no mutable counter state shared across samples.
function referenceSample(slots, tick) {
  const recent = (time) => tick - 360 < time && time <= tick;
  const row = [0, 0, 0, 0, 0, 0, 0, 0];
  for (const { ready, born, start, end, attempt, invalid, retry } of slots) {
    if (ready > tick) break;
    if (attempt === 1) row[0]++;
    if (recent(ready)) row[7] |= attempt === 1 ? 1 : 16;
    if (recent(start)) row[7] |= 2;
    if (recent(end)) row[7] |= retry ? 16 : invalid ? 8 : 4;
    if (tick < start) {
      if (row[1] === 0) row[6] = Math.round((tick - born) / 3.6);
      row[1]++;
    } else if (tick < end) row[2]++;
    else if (!invalid) row[4]++;
    else if (!retry) row[5]++;
    else if (tick < end + 1800) row[3]++;
  }
  return row;
}

function assertCheckpoint({ id, expected }, run) {
  assert.deepEqual(run.samples[100], expected.at10, `${id}: ten-second sample`);
  assert.equal(run.tried, expected.tried, `${id}: attempts`);
  assert.equal(run.finish, expected.finish, `${id}: final completion tick`);
}

test("the fixture covers the entire 3 × 2 × 3 control space once", () => {
  assert.equal(TICKS_PER_SECOND, 3600);
  assert.equal(SAMPLE_MS, 100);
  assert.equal(WORKERS, 5);
  assert.equal(fixture.cases.length, 18);
  assert.equal(new Set(fixture.cases.map(({ id }) => id)).size, 18);
  for (const rate of [60, 90, 120]) {
    for (const bad of [0, 1]) {
      for (const limit of [1, 2, 3]) {
        assert.ok(
          fixture.cases.some(
            ({ query }) =>
              query.rate === rate && query.bad === bad && query.limit === limit,
          ),
        );
      }
    }
  }
});

for (const entry of fixture.cases) {
  test(`${entry.id} matches the checkpoint and all 171 independently scheduled samples`, () => {
    const run = simulate(entry.query);
    assertCheckpoint(entry, run);
    const slots = referenceSchedule(entry.query);
    assert.equal(run.tried, slots.length);
    assert.equal(run.finish, slots.at(-1).end);
    assert.equal(run.samples.length, 171);
    for (const [index, row] of run.samples.entries()) {
      assert.deepEqual(
        row,
        referenceSample(slots, index * 360),
        `sample ${index}`,
      );
      const [arrived, waiting, busy, delayed, done, dead] = row;
      assert.equal(arrived, waiting + busy + delayed + done + dead);
      assert.ok(busy <= 5 && (!waiting || busy === 5));
    }
    const total = entry.query.rate * 10;
    const failed = entry.query.bad ? total / 10 : 0;
    assert.deepEqual(run.samples.at(-1), [
      total,
      0,
      0,
      0,
      total - failed,
      failed,
      0,
      0,
    ]);
  });
}

test("message 10 waits for a worker after its second retry delay expires", () => {
  assert.deepEqual(simulate(fixture.defaultQuery).history, [
    [360, "Arrived"],
    [360, "Attempt 1 starts"],
    [540, "Failed → retry delay"],
    [2340, "Rejoined FIFO"],
    [2340, "Attempt 2 starts"],
    [2520, "Failed → retry delay"],
    [4320, "Rejoined FIFO"],
    [4340, "Attempt 3 starts"],
    [4520, "Failed → dead letter"],
  ]);
});

test("skip-retries keeps the final counts but fails the ten-second check", () => {
  const entry = fixture.cases.find(({ id }) => id === "retries");
  const baseline = simulate(entry.query);
  const broken = simulate({ ...entry.query, limit: 1 });
  assert.deepEqual(broken.samples.at(-1), baseline.samples.at(-1));
  assert.throws(() => assertCheckpoint(entry, broken), {
    name: "AssertionError",
    message: /^retries: ten-second sample/,
  });
  assertCheckpoint(entry, simulate(entry.query));
});

test("other rates, failure rules and attempt limits are out of scope", () => {
  for (const invalid of [
    { rate: 91 },
    { rate: "90" },
    { bad: true },
    { bad: 2 },
    { limit: 0 },
    { limit: 4 },
  ]) {
    assert.throws(
      () => simulate({ ...fixture.defaultQuery, ...invalid }),
      RangeError,
    );
  }
});
