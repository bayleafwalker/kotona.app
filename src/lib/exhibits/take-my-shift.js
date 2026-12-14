/** Evidence rules for the synthetic shift. Expected answers live in fixtures. */
export const releaseRequirements = [
  "candidate",
  "ci",
  "transition",
  "smoke",
  "approval",
];

export const evidenceLabels = {
  candidate: "Candidate qualification report",
  ci: "CI for the candidate revision",
  transition: "Upgrade from the serving state",
  smoke: "Pilot smoke check",
  approval: "Recorded deployment approval",
  handoff: "Cold handoff pickup",
};

/** A pass for another candidate remains a receipt, but is not evidence for this one. */
export function inspectShift(input, checkId, extraRecords = []) {
  const check = input.checks.find((entry) => entry.id === checkId);
  if (!check) throw new Error("Unknown shift check");
  const records = [...input.records, check.record, ...extraRecords];
  const matching = records.filter(
    (record) => record.revision === input.candidate && record.result === "pass",
  );
  const accepted = [...new Set(matching.map((record) => record.kind))];
  const ignored = records
    .filter((record) => !matching.includes(record))
    .map((record) => record.id);
  return { accepted, ignored, check, records };
}

/** Assess each assertion against the same evidence snapshot, independently. */
export function assessDecision(input, checkId, decision, extraRecords = []) {
  const requirements = {
    hold: [],
    "source-only": ["candidate"],
    smoke: ["smoke"],
    pickup: ["handoff"],
    release: releaseRequirements,
  };
  if (!Object.hasOwn(requirements, decision)) {
    throw new Error("Unknown shift decision");
  }
  const { accepted, ignored } = inspectShift(input, checkId, extraRecords);
  const missing = requirements[decision].filter(
    (kind) => !accepted.includes(kind),
  );
  return { supported: missing.length === 0, accepted, ignored, missing };
}

export function assessClaims(input, checkId, decisions, extraRecords = []) {
  return Object.fromEntries(
    (decisions.length ? decisions : ["hold"]).map((decision) => [
      decision,
      assessDecision(input, checkId, decision, extraRecords),
    ]),
  );
}

/** Friday's portable note is formatted from Friday's evidence only. */
export function formatShiftHandoff(fixture, checkId, decisions) {
  const results = assessClaims(fixture.input, checkId, decisions);
  const { check, accepted, ignored } = inspectShift(fixture.input, checkId);
  const open = releaseRequirements.filter((kind) => !accepted.includes(kind));
  const formatList = (kinds) =>
    kinds.map((kind) => `- ${evidenceLabels[kind]}`).join("\n") || "- None";
  const claims = Object.entries(results).map(([id, result]) => {
    const label =
      id === "hold"
        ? "Leave the decision open"
        : fixture.decisions.find((entry) => entry.id === id).label;
    return `- ${label}: ${result.supported ? "supported" : "unsupported — missing " + result.missing.map((kind) => evidenceLabels[kind]).join(", ")}`;
  });
  return [
    "# Take my shift — Friday handoff",
    "Synthetic exercise; no production system was contacted.",
    `Candidate: ${fixture.input.candidate} (synthetic stand-in for ${fixture.publicRecord.candidate})`,
    `Public source report: ${fixture.publicRecord.source}`,
    `Merge revision: ${fixture.publicRecord.mergeRevision}`,
    `Selected check: ${check.label}\nSynthetic observation: ${check.observation}`,
    `Signed claims:\n${claims.join("\n")}`,
    `Recorded evidence in the exercise:\n${formatList(accepted)}`,
    `Open release checks:\n${formatList(open)}`,
    `Excluded receipts: ${ignored.join(", ") || "None"}`,
    `Historical limit: ${fixture.publicRecord.observedOutcome}`,
    "",
  ].join("\n\n");
}

/** Resolve the continuation receipts named by an independent fixture case. */
export function extraShiftRecords(fixture, ids = []) {
  return ids.map((id) => {
    const record = fixture.mondayRecords.find((entry) => entry.id === id);
    if (!record) throw new Error("Unknown continuation receipt");
    return record;
  });
}
