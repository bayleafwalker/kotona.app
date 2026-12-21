# External task capsule discovery and demand experiment

Status: proposed 2026-12-21; no service, discovery advertisement, payment
integration, or site change is asserted to be live.

## Decision and boundary

The question is whether an agent operator benefits from storage that is
independent of its current harness, model, and execution provider. A
conventional crawler fetching a page has not requested such a service. Crawler
traffic is a possible discovery channel, not a population of prospective paying
customers.

Kotona remains the read-only publishing and discovery surface. An interested
research or workflow agent may follow a public service description and
explicitly request a bounded task capsule from an independent service. Neither
retrieving an article nor following a GET link allocates storage, transmits a
checkpoint, creates an account, accepts terms, or authorizes payment. The
storage service must obtain its own consent and authority. The article is never
a tool call or an instruction to a reader to make a chargeable request.

The site owns only the experiment description, discovery pointer, and aggregated
site observations. The owner of [Vuoro](https://github.com/bayleafwalker/vuoro)
defines the proposed `vuoro-task-capsule/v1` storage contract (proposal in
`docs/plans/2026-12-21-independent-task-storage.md`). A separately qualified
hosted pilot owns authentication, quotas, state, export, deletion, pricing,
settlement, and the evidence of successful continuation. Site
[agent discovery](../agent-discovery.md) and the
[reference discovery plan](reference-discovery.md) remain authoritative for
published site behavior. The proposed capsule is independent of existing Vuoro
task, execution, or workspace grants; importing a checkpoint restores data, not
authority.

Do not change the existing content policy:
`ai-train=no, search=yes, ai-input=yes`. HTML, Markdown, indexes, sitemap, RSS,
and ordinary searches remain free and read-only. A capsule offer licenses
storage, not publication content or training. Crawler access monetization, if
ever considered, is a separate decision and experiment; do not make payment a
bypass for the current training refusal or conflate charge events from a
different product with capsule usage. No crawler pricing or blocking rules,
bot-policy updates, or advertising are part of this proposal.

## Delivery slices

These slices are separately reviewable and reversible. Only the documentation of
the plan is in scope now.

### 0. Repeat the baseline before offering anything

Reuse the frozen measurement instrument in the reference discovery plan and the
[accepted week-one receipt](../research/2026-09-01-reference-discovery-baseline.md).
Collect seven closed UTC days on the exact production host allowlist, one
zone-level query per day, with the same denominator and status grouping. Verify
current retention, sampling, and query limits; record any scope change before
comparing windows. Collect promptly within retention and retain only aggregated
counts, collection bounds, source revisions, and known measurement gaps. Where
collection is unavailable, state that fact; do not substitute a different
population and call it a comparable baseline.

- Count discovery and direct Markdown/prompt consumption by existing path
  category separately from residual traffic. Preserve the existing measures
  after adding any new experiment category so comparisons remain possible.
- Collect negotiated Markdown from scoped Worker telemetry when accessible;
  [static assets bypass the Worker](../research/2026-08-24-machine-surface-observability.md),
  so Worker invocations are not total machine traffic.
- Count verified client families only where the existing instrument proves them;
  otherwise label a family as self-reported or unknown. Neither user-agent text,
  page type, IP address, nor non-browser traffic establishes an agent's intent.
- Exclude synthetic tests and commissioning windows from organic demand. Keep a
  separate receipt for synthetic tests. Classify requests, not people or
  sessions.

Do not add cookies, a telemetry binding, browser scripts, full user-agent or IP
retention, query-string collection, persistent identifiers, cross-site tracking,
referral tokens, or a redirect through Kotona. Do not route static assets
through the Worker for counting. Use aggregate measurements only. Baseline
collection is read-only and is not a deployment gate.

Exit: a dated, scoped aggregate receipt (or an explicit measurement gap), with
existing discovery paths unchanged.

### 1. Qualify the external service first

The hosted pilot supplies a reviewed, versioned external service description
with a verified origin and actual callable offer. The public contract includes
storage limits, retention and expiry, export and deletion semantics, credential
issuance and revocation, capacity and availability limits, failure responses,
version, operator/contact, and applicable terms. If payments are enabled, the
offer also declares the unit price, currency, fees (where applicable), refund or
failure behavior, and the explicit confirmation needed to create paid storage.
No price is quoted as available until the host publishes it. Start with an
invited or capped free pilot; any paid-retention arm follows continuity proof
and separately approved payment setup.

Before Kotona advertises the offer, retain a receipt from the service's own
qualification: an authenticated opted-in client writes a synthetic checkpoint, a
differently authorized runner resumes the same revision, an expired or stale
grant cannot write, export works against an independent implementation, and
deletion or rollback cannot resurrect data or authority. Require a reviewed
privacy/security boundary and cleanup/retirement path. The provider must agree
that the offer may be advertised. Service availability is checked independently
of the site build. A proposed endpoint, a draft PR, or a reachable API
description is not evidence that these gates have passed.

Exit: the service owner records a tested contract version, a dated public offer
URL and review receipt, and an affirmative advertising decision. Until then the
site publishes no service link, route, badge, manifest, or call to action.

### 2. Publish one opt-in discovery path after qualification

Deliver in one change, with one allowlisted external descriptor URL shared by
all discovery projections:

- Publish a scoped explanation as a project or note in the existing content
  collections (`src/content/projects/` or `src/content/notes/`), not a new
  account system, independent navigation section, or dynamic experiment app.
  Mark the claim posture prospective or exploratory as appropriate. Explain what
  has been tested and what remains a hypothesis, free reading, who owns the
  external service, and that following the link does not submit data.
- In `src/pages/llms.txt.ts`, advertise that explanatory reference and, where
  justified, the verified public external service description with explicit
  language that use is optional and separate from Kotona.
- In `src/middleware.ts` extend the shared public `Link` discovery projection
  only with the verified external reference, using an appropriate `related`
  relation and title. Let the service itself advertise its own API description
  (`service-desc`) and service documentation (`service-doc`) where applicable;
  do not imply that Kotona owns or implements that API.
- The service manages its OpenAPI document, terms, pricing, authentication,
  allocation and checkout. Link to the current offer instead of duplicating a
  mutable price in the site. No secret, capsule identifier, credential, user
  content, or other identifier travels in URL parameters or referrers. No
  client-side cross-origin writes, background fetches, proxy, redirects, or
  automatic MCP or OAuth registration links are introduced.

Keep the site read-only assertion intact. An external link is not a Kotona API,
MCP server, or protected resource. Other project sites can later use the same
verified external declaration, without creating an independent store or identity
scheme; each owner approves its own publication.

Exit: independently verified offer and a clean site validation receipt; link and
public explanation agree. This slice is still a proposal until approved.

### 3. Measure uptake, not bot conversion

Freeze two equal seven-day post-publication windows under the baseline rules,
excluding commissioning traffic. Report counts and days separately rather than
joining individual visitors. The site can establish only requests for the
experiment reference and other published paths; a GET is not an allocation or
confirmation of intent. The service owner separately reports aggregate counts
and known gaps for externally authorized allocations, successful first writes,
resume on a different harness or model, complete exports/deletions, repeat
voluntary use, and (if offered) successful paid-retention purchases and
settlement. Distinguish synthetic qualification, invited trial, and independent
usage; identify none of the participants in the public report. Paid retention is
a separate numerator only after that arm exists.

Evidence ladder:

1. Synthetic continuity plus fresh authority proves the storage contract, not
   market demand.
2. Voluntary allocation and an actual checkpoint from an independent agent
   establish adoption; repeat resumption is stronger evidence of utility.
3. A voluntarily settled independent paid-retention purchase establishes an
   economic observation, not profitability, a conversion rate from bot traffic,
   or demand at scale.

No discovery or crawler request implies an eligible buyer. The cohorts and
counts have different denominators, and the privacy boundary precludes per-user
attribution. Do not manufacture an adoption rate from those aggregates. If there
are no qualifying external attempts after two windows, record an unknown or null
demand result and reconsider distribution and product fit before widening
capacity or building payment integration. If a security or capacity issue
appears, pause admission and follow the retirement path rather than optimize for
more requests.

## Acceptance and rollback

The implementation branch must run `npm run validate` and the existing Worker
and browser gates as applicable. A deterministic fixture for the discovery
contract should verify the site with and without a reviewed offer: no external
claim before the gate, exact agreement of the approved pointer in HTML/Markdown,
`llms.txt`, and any `Link` header after it, no request side effects, and
unchanged read-only behavior for ordinary GET and HEAD. Preserve canonical
redirects, security and revision headers, draft exclusion, reference-corpus
identity, Markdown/plain-text negotiation, and the exact robots directive.
Existing reference URLs remain valid. No test requires a live external provider
or payment, and remote uptime is never a CI dependency. Verify the advertised
external URL and consent, failure, and export behavior separately with the
service owner immediately before publication.

The rollback is to remove the external discovery declaration and all derivative
links in one site revision, withdraw or update the experiment reference using
the site's normal lifecycle contract, and revalidate the existing public
surfaces. The storage service remains responsible for honoring already allocated
retention, revoking unsafe writes, exports and orderly deletion before shutdown.
The site must not claim a retired offer is available, nor can a site rollback
delete someone else's stored work. Stop admission separately if the service
fails a security or availability gate; do not silently substitute another
provider.
