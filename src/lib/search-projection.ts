import type { CollectionEntry } from "astro:content";
import { buildReferenceIndex } from "../lib/reference-index";
import { buildSearchTerms } from "../lib/search-terms";
import { buildRevision } from "../build";
import { siteConfig } from "../site";

export function searchProjection(
  entries: (CollectionEntry<"notes"> | CollectionEntry<"projects">)[],
) {
  // The in-page ranker scores the same fields the public catalog publishes, from
  // the same projection, plus each document's distinctive body terms. Whole
  // bodies stay out of the page -- a machine client retrieves those from the
  // `.md` resources, and shipping the corpus to every reader would cost far more
  // than the ranking it buys -- but a term a document is *about* has to be
  // rankable even when no metadata field happens to name it.
  const searchTerms = buildSearchTerms(entries);
  return buildReferenceIndex(entries, {
    baseUrl: new URL(siteConfig.siteUrl),
    revision: buildRevision,
  }).documents.map((document) => ({
    id: document.id,
    type: document.type,
    path: new URL(document.url).pathname,
    title: document.title,
    summary: document.summary,
    area: document.classification.area,
    role: document.classification.role,
    claimPosture: document.classification.claimPosture,
    lifecycle: document.classification.lifecycle,
    tags: document.classification.tags,
    supersededBy: document.supersededBy?.map((successor) => successor.id),
    discoverFor: document.reference?.discoverFor,
    establishes: document.reference?.establishes,
    terms: searchTerms.get(new URL(document.url).pathname),
  }));
}
