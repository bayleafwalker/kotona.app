# kotona.app

Small Astro site for operated projects and reusable system notes.

The scope is intentionally narrow. This is not a portfolio product surface or a
content machine. It is a small, read-only site for compressed project context,
system rules, and reference designs.

## Stack

- Astro with TypeScript
- MDX-enabled content collections
- Cloudflare Worker deployment via Wrangler
- Minimal custom CSS
- RSS and sitemap generation

[Hosting a Phasepaint edition](docs/phasepaint.md) covers the static talk,
article figures, verification and update procedure.

## Local development

This repo targets Node 24 LTS.

```bash
npm ci
npm run dev
```

To preview the deployed Worker behavior locally:

```bash
npm run preview
```

## Validation

Run the same checks locally that CI runs:

```bash
npm run format
npm run lint
npm test
npm run audit:dependencies
npm run check:content-freshness
npm run check:content-shape
npm run check:explore-prompts
npm run check:agent-skills
npm run check:exhibits
npm run check
npm run build
npm run check:audit-exposure
npm run test:worker
npm run test:retrieval
```

Or run the combined validation flow:

```bash
npm run validate
```

Browser coverage is a separate gate, because it needs a provisioned browser:

```bash
npx playwright install chromium   # once per machine
npm run test:browser
```

On NixOS, point Playwright at a packaged Chromium when the downloaded fallback
cannot load host libraries:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chrome npm run test:browser
```

It covers the seam between what the ranking decides and what Explore presents,
the systems atlas's navigation and interface details, and the projection of
checked results into each exhibit. CI provisions Chromium and runs it on every
push and pull request; `npm run validate` still leaves it out, because that
provisioning is per-machine locally. Run it after changing Explore, either map,
shared navigation, `src/lib/reference-ranking.js`, or an exhibit.

Live external-link fetching is intentionally separate from publication CI. A
weekly and manually dispatched `external links` workflow reports third-party
link health without blocking a valid build or deployment. Run it locally when
investigating that report or changing cited sources:

```bash
npm run check:links
```

Timeouts, DNS failures, `403`/`429`, and `5xx` responses are warnings. Confirm a
definitive `404` or `410` in a second scheduled or manual run before changing a
citation.

On a network that sinkholes the Cloudflare Web Analytics beacon, use
`LINK_CHECK_LOCAL_NETWORK_POLICY=1 npm run check:links`.

## Content authoring

Site metadata and public links live in `src/site.ts`.

Project pages live in `src/content/projects/`. Project and system notes live in
`src/content/notes/`.

To add a note:

1. Create a Markdown file in `src/content/notes/`.
2. Fill in the frontmatter.
3. Write from the concrete problem outward, using diagrams only when they make a
   relationship easier to understand.

Frontmatter is schema-validated during `npm run check` and `npm run build`. Note
`projects` and `relates` values are collection IDs and are validated as
references during those checks.

Every note declares a role (`operating`, `synthesis`, `exploration`,
`project-history`, or `exhibit`), a claim posture (`guiding`, `prospective`,
`exploration`, or `archival`), and a publication lifecycle (`current`,
`superseded`, `archived`, or `disproven`). Non-current notes require a dated
reason. Superseded notes also require a successor reference, and project state
that invalidated a note can be linked explicitly.

Role selects the writing register and expected evidence; claim posture and
lifecycle do not. See `docs/writing-style.md` for the role-specific structures
and `docs/templates/post-template.md` for the authoring contract.

### Homepage selection

The opening selection is rebuilt from published current notes and published
projects. Notes enter by `lastRevised`; projects enter by `lastVerified`, unless
a later material revision has its own `revisionSummary`. The date is labelled
`Published`, `Revised`, or `Checked`, preserving what changed and the project's
stated evidence scope. A material revision's summary explains that change on the
homepage, document and log, and travels in the reference index and Markdown.
Equal change dates prefer newer original publications, then title and stable
identity. Drafts and non-current notes are excluded in development as well as
production.

When publishing or substantively revising several notes on one day, record the
actual instants in `published` and `lastRevised` with an explicit offset, for
example `2026-11-13T18:00:00+02:00`. A new note uses the same instant in both
fields; the latest change leads. Date-only entries and exact ties retain the
fallback above. Do not invent retrospective times to choose a lead. Displayed
dates use `Europe/Helsinki`, including during UTC builds; ordering retains the
full instant. Project dates keep their existing date-only freshness contract.

Record a substantive document change in `lastRevised` and an actual project
review in `lastVerified`; do not advance either date for a rebuild, formatting
change, or homepage placement. An editorial revision does not renew an earlier
evidence check. The page needs no second list of recent work. Durable reading
routes and the invitation into the Decimal Iron exhibit are separate from this
dated selection.

The profile, interactive showcase, and Vuoro site share one `relatedSites`
definition in `src/site.ts`. The header's native `Elsewhere` disclosure and the
footer use that definition; `/about/` describes this notebook and links to the
separate professional profile. Both the content selection and navigation render
without client-side JavaScript. Browser checks include phone and desktop
screenshots retained in the CI run's `browser-review` artifact for seven days.

### Systems atlas

`/map/` connects the systems described by the notebook: projects, tools,
interfaces, services, environments, and working concepts. Stable regions,
authored question routes, and selectable relationships lead into the existing
project records and notes. A textual explorer carries the same content on phones
and without JavaScript. Retired work is an explicit historical layer.

The public definition lives in `src/data/systems-atlas.ts`; its resolver and
validation live in `src/lib/systems-atlas.ts`. Sources reference existing note
and project IDs. The build rejects missing or draft references and invalid
relationships. Project evidence dates come from those source records, while
editorial lifecycle and conceptual placement belong to the atlas definition.
Adding a line does not renew a source review or establish a running integration.

`/atlas.json` publishes the same resolved model. It has its own version and
leaves the document-oriented `/knowledge.json` contract unchanged. Homepage and
Explore previews, plus contextual links from source documents, use this model.
See [the atlas architecture](docs/architecture/systems-atlas.md) for authoring,
validation, and rollback.

### Exhibits attached to notes

An exhibit declares `exhibit.id`, `implementation`, `fixtures`, `presentation`,
and `tests` in frontmatter. `role: exhibit` requires that binding; an existing
note can retain its role when the exhibit supports its argument. Bind one
discovered `tests/*.test.mjs` file and one `tests/browser/*.spec.mjs` file. Keep
independent expected values and a negative control in the fixture checks. The
browser must use the checked implementation or a reproducible, pinned trace from
it. A test that merely compares a copied display model with itself does not
establish the claim.

`npm run check:exhibits` rejects missing source files, invalid paths, duplicate
IDs, and incomplete bindings. `npm run generate:exhibits` runs before
development and production builds and copies the exact public fixture bytes plus
SHA-256 source bindings to `/exhibits/<id>/`. Notes link those artifacts below
the body. The manifest identifies source revision and local modifications; it is
not a test-pass or live-deployment receipt. CI separately executes unit and
browser checks. An external implementation also declares `upstream.repository`,
its full immutable commit `revision`, and a source fixture path.

Decimal Iron's site fixture is an exported replay. CI checks out its pinned
public revision and regenerates the trace through the real Python engine;
semantic differences fail. To repeat that gate locally from that checkout:

```bash
python -m decimal_iron replay --check /path/to/kotona.app/src/data/exhibits/decimal-iron-replay.json
```

Keep real operational inventories in their owning private repository. Site
builds never reach across that publication boundary. Exhibits use the existing
note graph and discovery surfaces; no navigation section is added.

Every project declares a compact evidence record: current capability, concrete
proof links, supported integrations, the strongest known limitation, and the
next meaningful proof. Optional `seoTitle` and `socialTitle` fields can clarify
an editorial title outside the site without changing the visible heading.

Project-scoped `terms` add accessible definitions to the first occurrence of
internal terminology in card and project summaries. Keep each definition to one
responsibility-focused sentence.

Published notes and projects receive generated 1200×630 PNG social cards during
development and production builds. A note with an authored `hero` image uses
that image instead. Generated files live under `public/og/generated/` and are
deliberately ignored because the content metadata is their source of truth.

Published project pages must also keep `lastVerified` current. The freshness
check requires publication on or before both revision and evidence-review dates,
refuses future dates, and limits evidence age to 90 days. Revision and review
may occur in either order; only `lastVerified` determines evidence age.

## Publication boundary

This GitHub repository is public. Only material already cleared for publication
belongs here; treat `git push` as publication even when a file is excluded from
Astro's production output. Branches, commit history, and draft pull requests are
public repository surfaces.

Non-public editorial or work material that is safe for private GitHub custody
belongs in the separate private `kotona-notes-private` repository. Employer-
specific, personal, source-restricted, operationally sensitive, or otherwise
information-private material belongs in the private Forgejo or Obsidian tier.
The public site must not depend on either tier through paths, submodules,
symlinks, build inputs, or generated references.

Promotion from a private tier is an explicit editorial copy after a separate
publishability review. There is no automatic synchronization, and a private note
marked as a possible public candidate is not authorized for publication.
Sanitization alone does not establish publishability.

Draft behavior:

- drafts render in development
- direct draft URLs return 404 in production
- drafts are excluded from production indexes, RSS, `llms.txt`, and the sitemap
- drafts are still visible in public Git history and must already be safe to
  publish

## Information architecture

- `/` reader-facing introduction, a curated starting set, projects, and recent
  notes
- `/projects/` project index
- `/projects/[slug]/` durable project context and current state
- `/notes/` reverse chronological notes index
- `/notes/[slug]/` note detail pages
- `/tags/` subject index
- `/tags/[tag]/` projects and notes sharing a tag
- `/explore/` relationship graph, grouped index, and ranked search over the
  published corpus
- `/map/` systems atlas
- `/workshop/` guided route through selected notes, evidence and experiments
- `/about/` short context page
- `/privacy/` operational disclosure for analytics, request logs, and email
- `/version.json` deployed source revision and commit URL
- `/log/` chronological site and project-state changelog
- `/rss.xml` RSS feed for published notes
- `/sitemap-index.xml` XML sitemap
- `/404/` custom not found page

Machine reference surfaces, all ordinary cacheable GETs:

- `/llms.txt` compact machine-readable site map
- `/reference-index.json` flattened catalog of documents, declared scope, and
  representations
- `/knowledge.json` graph topology and declared relationships
- `/notes/<slug>.md` and `/projects/<slug>.md` stable Markdown with an
  allowlisted metadata prelude; HTML pages advertise them as `Link` alternates
  and negotiate to the same bytes
- `/notes/<slug>.prompt.txt` the optional exploration template, only where a
  published note has one
- `/.well-known/agent-skills/` the site-guide skill and its index

The old `/case-studies/` paths are compatibility redirects. Projects and notes
are the canonical content surfaces.

The deterministic retrieval evaluation discovers those surfaces from `llms.txt`,
reads them through public Markdown negotiation, and verifies that current
authority, historical context, and absent evidence remain retrievable. Its cases
and operating limits are documented in `docs/retrieval-evaluation.md`.

The machine-first reference-discovery direction is maintained in
`docs/architecture/reference-discovery.md`; its independently reversible
delivery backlog is `docs/plans/reference-discovery.md`. Slices 0 through 4 are
implemented and described by the route list above; the bounded context packet
remains deferred behind its stated evidence gate.

## Deployment

This repo deploys to Cloudflare Workers using the Astro Cloudflare adapter and
`wrangler.jsonc` as the deployment source of truth.

Useful commands:

- `npm run build` builds the Worker and static assets into `dist/`
- `npm run preview` builds and starts the Cloudflare-backed Astro preview
- `npm run deploy` builds and deploys the Worker through Wrangler
- `npm run cf-typegen` regenerates `worker-configuration.d.ts` after binding
  changes

Production deploys are handled by `.github/workflows/deploy.yml` after the `ci`
workflow succeeds on `main`.

Set these GitHub repository secrets before expecting deploys to run:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

The canonical production hostname `kotona.app` and its `www.kotona.app` alias
are declared as Worker custom domains in `wrangler.jsonc`. Wrangler reconciles
their DNS records and certificates during deployment. The Worker permanently
redirects every `www.kotona.app` request to the same path and query on
`kotona.app` with HTTP 308.

The deployment configuration disables the alternate `workers.dev` and version
preview URLs. The two declared custom domains are the intended public entry
points; local review uses Astro preview.

Security headers are set in Astro middleware, including a nonce-based Content
Security Policy that permits the Cloudflare Web Analytics beacon without
allowing arbitrary inline scripts. Static assets bypass the middleware and
receive the same non-CSP security headers through `public/_headers`. The unit
and Worker smoke tests check that the two policies agree; the per-request CSP
nonce remains a document-rendering concern.

Production builds receive the triggering commit SHA from the deploy workflow.
The revision is exposed in the footer, `/version.json`, `llms.txt`, and the
`X-Kotona-Revision` response header.

CI lives in `.github/workflows/ci.yml` and runs install, dependency audit,
format check, lint, unit tests, project freshness, generated content shape,
explore-prompt corpus checks, agent-skills digest drift, exhibit bindings, Astro
content and role checks, the production build, a local Worker integration smoke
test, the retrieval evaluation, and the browser presentation gate. The retrieval
evaluation requires no external model or network access.

External link checking is deliberately not part of CI. It runs in the separate
weekly and manually dispatched `external links` workflow, because remote
reachability is a maintenance signal rather than a publication invariant.
