---
title: Turning household analytics into an operating platform
summary: >-
  Homelab Analytics keeps household reporting, planning, simulation, policy,
  trust, and agent-facing retrieval in one semantic model. Its battery report
  shows which closed-month figures were measured, estimated or withheld.
published: 2026-04-08
lastRevised: 2026-12-27
lastVerified: 2026-12-27
draft: false
project: homelab-analytics
kind: engineering
status: Source-reviewed platform with household outcomes still unverified
featured: true
repoUrls:
  - https://github.com/bayleafwalker/homelab-analytics
externalUrl: https://bayleafwalker.github.io/homelab-analytics/
evidence:
  capability: >-
    Source implements operating views, five scenario types, persisted policies,
    approval-aware Home Assistant actions, and a narrow agent retrieval and
    proposal surface around one semantic model.
  latest: >-
    A read-only Kotiakku evidence evaluator checks the inputs. The worker
    publishes retrospective battery assessments and keeps revisions. A month
    with insufficient evidence shows its gaps and withholds savings. The public
    evidence for this workflow uses synthetic households.
  proofLinks:
    - label: Source repository
      href: https://github.com/bayleafwalker/homelab-analytics
    - label: Interactive system map
      href: https://bayleafwalker.github.io/homelab-analytics/
    - label: HLA source snapshot reviewed 2026-12-27
      href: https://github.com/bayleafwalker/homelab-analytics/commit/3a46379662a091236fcca2f0cacb835c06d0577a
    - label: Kotiakku evidence evaluator and synthetic tests
      href: https://github.com/bayleafwalker/homelab-analytics/blob/3a46379662a091236fcca2f0cacb835c06d0577a/tests/test_kotiakku_evidence.py
    - label: Household outcome acceptance and remaining evidence
      href: https://github.com/bayleafwalker/homelab-analytics/blob/3a46379662a091236fcca2f0cacb835c06d0577a/docs/plans/household-outcome-evidence-decision-plan.md
    - label: Closed-month assessment tests
      href: https://github.com/bayleafwalker/homelab-analytics/blob/3a46379662a091236fcca2f0cacb835c06d0577a/tests/test_battery_plan_assessment.py
    - label: Prometheus ingestion and rendering
      href: https://github.com/bayleafwalker/homelab-analytics/blob/3a46379662a091236fcca2f0cacb835c06d0577a/packages/adapters/prometheus_adapter.py
    - label: Kotiakku monthly evidence source
      href: https://github.com/bayleafwalker/ha-elisa-kotiakku/commit/83b91adf3ba7d2a7d8b4af87ff094a183c0624f7
  integrations:
    - Home Assistant
    - PostgreSQL
    - DuckDB
    - MCP
  knownLimitation: >-
    Home Assistant is the full reference integration. The Prometheus pack covers
    metrics ingestion and rendering. Its source alone cannot establish how that
    pack behaves in a household deployment.
  nextProof: >-
    Publish assessments for at least two authorized closed months with their
    measurements, estimates, monthly costs, tariff basis and gaps.
tags:
  - architecture
  - home-assistant
  - data-platforms
terms:
  - term: Homelab Analytics
    definition:
      The household data and decision platform that owns long-lived semantics,
      scenarios, policies, and approvals.
reference:
  purpose: current-project-orientation
  discoverFor:
    - keeping household reporting, planning, and policy in one semantic model
    - giving agents a narrow retrieval and proposal surface over household data
  establishes:
    - that public source defines operating views, scenarios, policies,
      approval-aware actions, and agent retrieval around one semantic model
    - that a device platform can be a device-facing partner rather than the
      system of record
  doesNotEstablish:
    - current household data coverage, installed versions, or measured savings
    - a published recommendation, actual decision, or realized household result
    - the operational performance of a second integration
  supplementWith:
    - the receiving system's own data ownership and approval boundaries
---

## Overview

A household has enough cross-cutting facts — income, debt, utilities, contracts,
assets, device state, and infrastructure cost — that modelling them properly
matters. A spreadsheet handles one slice at a time. Home Assistant handles
devices well, but entity state is a poor semantic core for long-horizon planning
and cross-domain decisions.

Homelab Analytics keeps that reasoning in an explicit household model. The
bronze, silver, and gold data boundaries are borrowed from larger data systems
because provenance, repeatability, and semantic ownership still matter at
household scale. The project stopped being merely an analytics stack when the
useful questions changed from "what happened?" to "what should happen, what if
the assumptions change, and may the system act on the answer?"

## Interactive system map

[Explore the interactive household operating platform map](https://bayleafwalker.github.io/homelab-analytics/)
to trace domain data through bronze, silver, and gold boundaries, then continue
through publications, scenarios, policy evaluation, approval, Home Assistant
actuation, and measured feedback.

## System shape

The codebase remains a modular monolith with one deployment story and four
internal stability strata: kernel, semantic engine, capability packs, and
delivery surfaces. Finance, utilities, homelab, and cross-domain overview packs
publish reusable operating views instead of binding every answer to one UI.

Postgres is the canonical operational and published-reporting store for shared
deployments. DuckDB remains the worker and local analytical engine, while SQLite
is a bootstrap fallback. Keeping those roles explicit is less elegant than
calling every database interchangeable, but it is also true.

Home Assistant is the edge runtime, device hub, family-facing interface, and
actuation layer. The platform owns the longer-lived semantics, scenarios,
policies, approvals, and cross-domain joins. Outputs return to Home Assistant as
synthetic entities and approved actions; device control does not migrate into a
private automation framework for the sake of architectural purity.

## Source review (2026-12-27)

The December review used public HLA commit `3a463796`. The companion integration
was last reviewed on 17 October at `83b91adf`.

The batteries have already been bought. The Kotiakku report now asks what the
available evidence supports for each closed month. It checks mapped Home
Assistant history for five-minute coverage, freshness, units and conflicting
readings. A published assessment separates measured values, estimates and the
monthly cost, and records the tariff basis. If the evidence is insufficient, the
report shows the gaps and withholds savings and net benefit. If a later check
cannot read the source for an already published month, the report keeps the
previous assessment and warns that it could not be refreshed.

The worker can pick up newly closed months automatically. A profile that lists
specific months in `decision_months` processes only those months. The worker
publishes assessment events with `is_decision: false` and keeps revisions when a
result changes. A household can still use the decision ledger for an open
question such as an electricity contract. The battery assessment needs no
decision entry.

The public tests exercise this path with synthetic data. The project's outcome
plan calls for published assessments of at least two authorized closed months.
Actual household coverage and savings remain unverified in this review.

## Implemented source slices

The repository records Stage 2 operating views as the `v0.1.0` release. The
following describes source capabilities, without asserting that a household is
currently running them. Planning surfaces cover budgets, loans, affordability,
recurring commitments, and household cost. Five scenario types cover loan,
income, expense, utility-tariff, and homelab cost-benefit questions with saved
assumptions and staleness tracking.

The reporting layer now includes finance, assets, energy, infrastructure, and
home-automation marts. Source pages expose freshness and remediation paths, and
lineage and confidence are visible parts of the product rather than metadata
kept for a future governance phase.

Later roadmap stages have landed out of numerical order. The Home Assistant
bridge can ingest state, publish synthetic entities, evaluate policy, and route
approval-aware actions. Policies have a persisted Postgres registry. The first
agent-facing slice provides a semantic publication index, narrow MCP tools, and
a shared proposal queue: an agent can retrieve published meaning and draft an
action, but approval remains the only route to execution.

The repository has therefore moved beyond the older description of Stages 3–5 as
mostly provisional. It is still incomplete, but it is incomplete software with
operating surfaces, not an eleven-stage architecture document waiting for an
implementation.

## Open edges

The roadmap is now less linear than the stage numbers imply. A small amount of
canonical-model and publication cleanup remains while policy, trust, and agent
surfaces already exist. The documentation needs to keep distinguishing a shipped
slice from a completed stage or it will overstate both.

Home Assistant remains the full reference integration. Prometheus also has an
ingestion adapter for cluster metrics and a renderer for metrics exports.
Qualification in a second production-like environment remains a separate proof.

The agent surface is intentionally narrow. It retrieves publication-backed facts
and creates auditable proposals; it is not a general household oracle or an
autonomous operator. Better explanations, broader semantic coverage, and a
useful assistant experience can grow from that base without weakening the
approval boundary.
