import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import process from "node:process";
import { URL } from "node:url";

import {
  evaluateThreeClocks,
  formatEuro,
} from "../src/lib/exhibits/three-clocks.js";
import {
  assertReplayTrace,
  projectReplay,
} from "../src/lib/exhibits/decimal-iron-replay.js";
import { balanceWeek } from "../src/lib/exhibits/spa-week.js";
import {
  assessClaims,
  extraShiftRecords,
} from "../src/lib/exhibits/take-my-shift.js";
import { compareOrders } from "../src/lib/exhibits/fab-orders.js";

import { simulate } from "../src/lib/exhibits/queue-study.js";

import { receiver } from "../src/lib/exhibits/porstua.js";

const mutations = {
  porstua: "silence-clears",
  "queue-study": "skip-retries",
  "fab-orders": "drop-sales",
  "three-clocks": "wrong-parser",
  "decimal-iron-replay": "hide-beacon",
  "spa-week": "net-the-week",
  "take-my-shift": "borrow-green",
};
const [id, flag, mutation, ...extra] = process.argv.slice(2);

// A negative control succeeds only by reaching its intended disagreement.
// A crash elsewhere must not look like a rejected mutation to a shell caller.
function expectedMutationRejection(error) {
  if (mutation === "hide-beacon") {
    return (
      error.message ===
      "Invalid Decimal Iron replay: recorded value differs at detect-residue:state.beacon_on"
    );
  }
  if (error.code !== "ERR_ASSERTION") return false;
  if (mutation === "silence-clears") {
    return error.message.startsWith("minute 36: receiver state");
  }
  if (mutation === "skip-retries") {
    return error.message.startsWith("retries: state after ten seconds");
  }
  if (mutation === "drop-sales") {
    return error.message.startsWith("sell-the-output: annual reserve saving");
  }
  if (mutation === "borrow-green") {
    return error.message.startsWith(
      "other-revision-is-not-evidence: shift decision",
    );
  }
  const expectedCase =
    mutation === "wrong-parser"
      ? "published-corrected-recomputation: total in EUR cents"
      : "hourly: energy balance in kWh";
  return error.message.startsWith(expectedCase);
}

if (
  !Object.hasOwn(mutations, id ?? "") ||
  extra.length ||
  (flag !== undefined && (flag !== "--mutation" || mutation !== mutations[id]))
) {
  process.stderr.write(
    "Usage: node scripts/reproduce-exhibit.mjs <three-clocks|decimal-iron-replay|spa-week|take-my-shift|fab-orders|queue-study|porstua> [--mutation <wrong-parser|hide-beacon|net-the-week|borrow-green|drop-sales|skip-retries|silence-clears>]\n" +
      "Use the mutation for that exhibit only. Normal checks exit 0; a detected disagreement exits 1; usage errors exit 2; an escaped mutation or execution error exits 3.\n",
  );
  process.exitCode = 2;
} else {
  const report = (message) => process.stdout.write(`${message}\n`);
  if (mutation) report(`Mutation: ${mutation} (in memory; files unchanged)`);
  try {
    const fixture = JSON.parse(
      readFileSync(
        new URL(`../src/data/exhibits/${id}.json`, import.meta.url),
        "utf8",
      ),
    );
    let passMessage;
    if (id === "porstua") {
      for (const { minute, expected } of fixture.cases) {
        const state = receiver(fixture.events, minute);
        if (mutation === "silence-clears" && !state.reception)
          state.bulletin = null;
        assert.deepEqual(state, expected, `minute ${minute}: receiver state`);
        report(`minute ${minute}: ${state.bulletin ?? state.family}`);
      }
      passMessage = "PASS porstua: six moments in a fictional evening";
    } else if (id === "queue-study") {
      for (const { id: name, query, expected } of fixture.cases) {
        const input =
          mutation === "skip-retries" && name === "retries"
            ? { ...query, limit: 1 }
            : query;
        const run = simulate(input);
        assert.deepEqual(
          run.samples[100],
          expected.at10,
          `${name}: state after ten seconds`,
        );
        assert.equal(run.tried, expected.tried, `${name}: attempts`);
        assert.equal(
          run.finish,
          expected.finish,
          `${name}: last completion tick`,
        );
        report(
          `${name}: ${run.samples[100][1]} waiting, ${run.tried} attempts, drained by ${(run.finish / 3600).toFixed(3)} s`,
        );
      }
      passMessage = `PASS queue-study: ${fixture.cases.length} queue scenarios checked`;
    } else if (id === "three-clocks") {
      for (const entry of fixture.cases) {
        const query = { ...entry.query };
        if (
          mutation === "wrong-parser" &&
          entry.id === "published-corrected-recomputation"
        ) {
          query.interpretationId = "original";
        }
        const result = evaluateThreeClocks(fixture.input, query);
        assert.equal(
          result.status,
          entry.expected.status,
          `${entry.id}: status`,
        );
        assert.equal(
          result.totalMinor,
          entry.expected.totalMinor,
          `${entry.id}: total in EUR cents`,
        );
        assert.deepEqual(
          result.rows.map((row) => row.eurMinor),
          entry.expected.rows,
          `${entry.id}: individual EUR cents`,
        );
        if (entry.expected.p101Assertion) {
          assert.equal(
            result.rows[0].assertionId,
            entry.expected.p101Assertion,
          );
        }
        if (entry.expected.unavailableIds) {
          assert.deepEqual(
            result.unavailableIds,
            entry.expected.unavailableIds,
          );
        }
        report(`${entry.id}: ${formatEuro(result.totalMinor)}`);
      }
      passMessage = `PASS three-clocks: ${fixture.cases.length} independent fixture cases`;
    } else if (id === "decimal-iron-replay") {
      if (mutation === "hide-beacon") {
        const scenario = fixture.scenarios.find(
          (entry) => entry.id === "euro-rounding-residue",
        );
        scenario.steps.find(
          (entry) => entry.id === "detect-residue",
        ).state.beacon_on = false;
      }
      assertReplayTrace(fixture);
      const payment = projectReplay(fixture, "lost-acknowledgement");
      const duplicate = projectReplay(
        fixture,
        "lost-acknowledgement",
        "duplicate",
      );
      const residue = projectReplay(fixture, "euro-rounding-residue");
      const reconciled = projectReplay(
        fixture,
        "euro-rounding-residue",
        "reconcile-corrected",
      );
      report(`Upstream Python revision: ${fixture.implementation.revision}`);
      report(
        `After commit: ${payment.transactionCount} transaction; ${payment.acknowledgement}`,
      );
      report(
        `Same-identity retry: ${duplicate.transactionCount} transaction; ${duplicate.acknowledgement}`,
      );
      report(
        `EUR reconciliation: ${residue.scopes[1].difference}; beacon ${residue.beaconOn ? "ON" : "OFF"}`,
      );
      report(
        `Fresh reconciliation: ${reconciled.scopes[1].difference}; beacon ${reconciled.beaconOn ? "ON" : "OFF"}`,
      );
      passMessage = `PASS decimal-iron-replay: ${fixture.scenarios.length} recorded scenarios checked; Python was not executed`;
    } else if (id === "fab-orders") {
      for (const entry of fixture.cases) {
        const input = { ...entry.input };
        if (mutation === "drop-sales" && entry.id === "sell-the-output") {
          input.salesMillions = 0;
        }
        const result = compareOrders(input);
        assert.equal(
          result.difference,
          entry.expected.difference,
          `${entry.id}: annual reserve saving in sixths of a million USD`,
        );
        assert.deepEqual(
          result,
          entry.expected,
          `${entry.id}: annual accounts`,
        );
        report(
          `${entry.id}: reserve saving ${Number((result.difference / 6).toFixed(3))} million USD`,
        );
      }
      passMessage = `PASS fab-orders: ${fixture.cases.length} annual comparisons checked`;
    } else if (id === "take-my-shift") {
      if (mutation === "borrow-green") {
        fixture.input.checks.find(
          (check) => check.id === "ci",
        ).record.revision = fixture.input.candidate;
      }
      for (const entry of fixture.cases) {
        const result = assessClaims(
          fixture.input,
          entry.check,
          entry.decisions,
          extraShiftRecords(fixture, entry.extraRecords),
        );
        assert.deepEqual(result, entry.expected, `${entry.id}: shift decision`);
        report(
          `${entry.id}: ${Object.values(result).every((claim) => claim.supported) ? "supported" : "unsupported"}`,
        );
        for (const [claim, assessment] of Object.entries(result)) {
          report(
            `  ${claim}: ${assessment.supported ? "supported" : "unsupported"}`,
          );
        }
      }
      passMessage = `PASS take-my-shift: ${fixture.cases.length} independent relay scenarios checked`;
    } else {
      for (const mode of ["average", "hourly"]) {
        const result = balanceWeek(
          fixture,
          mutation === "net-the-week" ? "average" : mode,
        );
        assert.deepEqual(
          result,
          fixture.expected[mode],
          `${mode}: energy balance in kWh`,
        );
        report(
          `${mode}: imports ${result.gridImportKwh} kWh; exports ${result.gridExportKwh} kWh; peak import ${result.peakImportKw ?? "not resolved"}${result.peakImportKw === null ? "" : " kW"}`,
        );
      }
      passMessage =
        "PASS spa-week: both resolutions agree with independent expected energy balances";
    }
    if (mutation) {
      process.stderr.write(
        `ERROR ${id}: mutation ${mutation} escaped its check; no intended disagreement was detected\n`,
      );
      process.exitCode = 3;
    } else {
      report(passMessage);
    }
  } catch (error) {
    const disagreement = mutation
      ? expectedMutationRejection(error)
      : error.code === "ERR_ASSERTION" ||
        error.message.startsWith("Invalid Decimal Iron replay:");
    const label = disagreement ? (mutation ? "REJECTED" : "FAIL") : "ERROR";
    process.stderr.write(`${label} ${id}: ${error.message}\n`);
    process.exitCode = disagreement ? 1 : 3;
  }
}
