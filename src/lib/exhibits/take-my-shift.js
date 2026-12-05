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

/** Inspect one observation. A pass for a different candidate counts for nothing. */
export function inspectShift(input, checkId) {
  const check = input.checks.find((entry) => entry.id === checkId);
  if (!check) throw new Error("Unknown shift check");
  const records = [...input.records, check.record];
  const matching = records.filter(
    (record) => record.revision === input.candidate && record.result === "pass",
  );
  const accepted = [...new Set(matching.map((record) => record.kind))];
  const ignored = records
    .filter((record) => !matching.includes(record))
    .map((record) => record.id);
  return { accepted, ignored, check };
}

/** Check the claim the reader would leave for the next operator. */
export function assessDecision(input, checkId, decision) {
  const requirements = {
    hold: [],
    "source-only": ["candidate"],
    release: releaseRequirements,
  };
  if (!Object.hasOwn(requirements, decision)) {
    throw new Error("Unknown shift decision");
  }
  const { accepted, ignored } = inspectShift(input, checkId);
  const missing = requirements[decision].filter(
    (kind) => !accepted.includes(kind),
  );
  return { supported: missing.length === 0, accepted, ignored, missing };
}

/** A portable record of the reader's decision, with open release checks intact. */
export function formatShiftHandoff(fixture, checkId, decision) {
  const result = assessDecision(fixture.input, checkId, decision);
  const { check } = inspectShift(fixture.input, checkId);
  const open = releaseRequirements.filter(
    (kind) => !result.accepted.includes(kind),
  );
  const formatList = (kinds) =>
    kinds.map((kind) => `- ${evidenceLabels[kind]}`).join("\n") || "- None";
  const decisionLabel = fixture.decisions.find(
    (entry) => entry.id === decision,
  ).label;
  return [
    "# Take my shift — exercise handoff",
    "Synthetic exercise; no production system was contacted.",
    `Public source report: ${fixture.publicRecord.source}`,
    `Merge revision: ${fixture.publicRecord.mergeRevision}`,
    `Selected check: ${check.label}\nSynthetic observation: ${check.observation}`,
    `Decision: ${decisionLabel}\nEvidence assessment: ${result.supported ? "supported" : "unsupported"}`,
    `Recorded evidence in the exercise:\n${formatList(result.accepted)}`,
    `Open release checks:\n${formatList(open)}`,
    `Excluded receipts: ${result.ignored.join(", ") || "None"}`,
    `Historical limit: ${fixture.publicRecord.observedOutcome}`,
    "",
  ].join("\n\n");
}
