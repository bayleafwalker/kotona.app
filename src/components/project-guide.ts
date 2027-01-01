import type { CollectionEntry } from "astro:content";
import { tagSlug } from "../lib/tag-slug.js";

type Project = CollectionEntry<"projects">;

/** Use the project's own spelling when its record has a longer title. */
export function projectName({ data }: Project) {
  return (
    data.terms.find(({ term }) => tagSlug(term) === data.project)?.term ??
    data.title
  );
}

// These short introductions describe the work. Dates, state and links always
// come from the record, including the reviewed revision of an external source.
const guides: Record<string, { scope: string; proof: string; action: string }> =
  {
    phasepaint: {
      scope:
        "Give a ferry, the waves and the wind separate clocks. Hold the boat still and carry that moment into a talk.",
      proof: "How Phasepaint works in nine animated slides",
      action: "Take the windmill apart",
    },
    vuoro: {
      scope:
        "When an agent leaves a job halfway through, its successor needs the patch, the checks and the authority to finish it.",
      proof: "Pinned settlement demo and prerequisites",
      action: "Inspect the local demo",
    },
    "household-operating-platform": {
      scope:
        "A household battery report can show what it measured, what it estimated and when it had too little evidence to claim a saving.",
      proof: "Interactive system map",
      action: "Explore the system map",
    },
    "gitops-cluster": {
      scope:
        "Git holds the desired state of a Talos cluster. One migration moved the cluster to a new subnet with its network controller still inside.",
      proof: "Live subnet migration record",
      action: "Follow the migration",
    },
    "contract-first-box": {
      scope:
        "A hot dog stand and an IT consultancy share three service contracts. The scenarios change before anyone writes a service.",
      proof: "Source repository",
      action: "Inspect the contracts",
    },
    "acceptance-lab": {
      scope:
        "An agent read three files to correct a project page. Replay the review and see what the scorer missed when one file changed.",
      proof: "Recorded review, outcome and reproduction",
      action: "Reproduce the review",
    },
  };

export function projectGuide({ id, data }: Project) {
  const guide = guides[id];
  const proof = data.evidence.proofLinks.find(
    (link) => link.label === guide?.proof,
  );
  return {
    scope: guide?.scope ?? data.summary,
    action: proof
      ? { href: proof.href, label: guide.action }
      : data.evidence.proofLinks[0],
  };
}

export const projectNotesUrl = (id: string) =>
  `/notes/?project=${encodeURIComponent(id)}&view=all`;
