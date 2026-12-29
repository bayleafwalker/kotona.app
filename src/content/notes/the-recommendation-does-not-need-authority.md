---
title: "The recommendation does not need authority"
role: exploration
status: exploration
lifecycle: current
area: organizational systems
published: 2026-08-08
lastRevised: 2026-12-05
revisionSummary: >-
  Filled the empty decision record with a real case from my agent-operations
  repository, showing which parts of the recommendation a late measurement
  changed and which ones held.
projects: []
relates: []
tags:
  - ai
  - requirements
  - architecture
  - decision-making
  - organizational-design
summary:
  Senior analysts rarely start with complete information or a blank strategic
  canvas. Their job is to produce a recommendation that holds together when
  other people challenge it; AI can help maintain that reasoning without making
  the decision.
explorePrompt: >-
  Examine the argument that high-level enterprise work has a larger automation
  surface than its current use of AI suggests. The central claim is not that AI
  can autonomously set strategy or command an organization, but that much of the
  work between strategic intent and committed execution is structured coherence:
  requirements synthesis, alternative analysis, dependency discovery, roadmap
  construction, precedent retrieval, impact assessment, and continuous
  reconciliation between decisions and reality. Test whether
  "decision-sufficient understanding" is a strong enough substitute for complete
  organizational knowledge, and whether proof-carrying recommendations can be
  useful without possessing authority. Pay particular attention to the
  counterargument that formalized artifacts do not imply formalizable decisions:
  objectives can conflict, tacit knowledge matters, and polished coherence can
  conceal weak assumptions. Distinguish discovery, coherence, and commitment,
  and challenge the argument where those boundaries are less clean than
  presented. Prefer concrete counterexamples over generic claims that human
  judgment is required.
---

Enterprise AI is usually introduced with small tasks: draft the email, summarize
the meeting, write the test, implement the ticket. Those are sensible places to
start because a person can inspect the result and undo it cheaply.

I suspect the larger opportunity sits one level above them. Senior analysts and
architects spend a great deal of time finding affected systems, comparing
options, tracing dependencies, updating roadmaps, and explaining why a proposal
still makes sense after the facts change. An AI system could do much of that
work without being allowed to approve the proposal.

**Working model.** A recommendation can be partly automated when it carries
enough facts, assumptions, alternatives, and reversal conditions for a reviewer
to challenge it precisely. The person or forum with the right to decide remains
responsible for the commitment.

I do not yet know how far this extends. Tacit knowledge, conflict, and polished
but incomplete analysis may set the limit much earlier than the model suggests.

## What an analyst actually produces

Consider a proposal to retire a legacy platform. The analyst does not begin with
a blank organization or complete information. They have a strategic direction,
an application inventory of uneven quality, several known consumers, old
contracts, a budget, and people who remember exceptions that were never written
down.

The work is practical:

- find the active consumers;
- identify replacement gaps;
- separate mandatory constraints from preferences;
- compare possible sequences;
- show which dependency blocks each sequence;
- retrieve earlier decisions and explain whether they still apply;
- state what is unknown; and
- update the recommendation when implementation reveals something new.

A useful recommendation lets a reviewer point to the exact disagreement. They
can reject a fact, add a missing consumer, change the objective, challenge an
assumption, or accept a different trade-off. A bare conclusion does not provide
that opportunity.

The minimum record has the same fields at any scale. I have no platform
retirement I can publish, so here it is filled from a smaller real decision in
my own agent-operations repository, where an AI agent drafted the analysis and I
held the ruling.

The question was whether one string, `mechanical_bulk`, should keep doing two
jobs. As a _route_ it said who executes a delegated task: which model, which
agent, how many attempts. As an _action class_ it said whether a passing test
gate could mark that task's output as a candidate without a human review record.
The code looked both up with the same key. A tracker item had asked for the
route to be split.

```yaml
decision:
  keep one name for the execution route and the review-skipping permission?
known_consumers:
  - 34 frozen task packets (the fixed specification a worker runs against), all
    on this route
  - 19 run receipts that embed the route name as audit records
  - seven repositories that opt into the route; only one grants the permission
constraints:
  - the validator rejects a review-skipping class that is not also a route
  - editing a frozen packet changes its hash and unlinks its receipts
  - every affected file is protected, so no delegated worker may make the change
options_considered:
  - "A: rename the class only (blocked by the validator)"
  - "B: rename route and class together (breaks history, pays no debt)"
  - "C: optional action_class on the packet, falling back to the route"
  - "D: keep the collision, document it, close the item"
preferred_option: C
reason: >-
  the next route added would silently inherit whatever permission sits under its
  name; under C the grant needs a written ruling, and no history is edited
open_assumptions:
  - route and permission are about to diverge because a second route is coming
would_change_the_answer:
  - the owner rules that route and permission are one axis by design
  - a build-from-spec task needs a different model, agent or attempt budget
  - six months on, every packet's action_class still equals its route
decided_by: "" # empty on purpose: the document said "NOT a ruling"
review_date: "" # none; it named a test that could be run before any change
```

This is not a mathematical proof. It is enough structure to make disagreement
specific and to revisit the answer later.

## What a late fact changed

The
[decision document](https://github.com/bayleafwalker/agentops/blob/ddc8fd014b165de6c2eb3fb4fce2b69c099a9b5b/docs/plans/agentops/2026-08-25-mechanical-bulk-boundary-decision.md)
named its cheapest falsifier: draft one build-from-spec packet against the
existing route and see whether any field other than the precondition changes.
The
[probe](https://github.com/bayleafwalker/agentops/blob/11fbe010ef5745570a95eb8a06e25652b25ddb0d/docs/plans/agentops/2026-08-26-build-from-spec-probe.md)
ran the next day. No field changed, and four build-from-spec tasks had already
run on the existing route without anyone noticing. Adding a second route also
turned out to cost more than first stated: a routing entry plus an allowlist
edit in every repository meant to use it.

So the open assumption failed. No second route was coming, and the third
falsifier ("every packet's action class still equals its route") would hold on
the first day for all 38 packets.

The record made it possible to say exactly what moved:

- The recommendation on the evidence moved from C to D. The urgency argument for
  decoupling was gone.
- Options A and B stayed rejected for the same reasons, and the constraints and
  consumer counts still held.
- The reason for C survived in a narrower form. It was no longer a prediction
  about routes but a principle: permission to skip human review should not be
  inherited from an execution binding. The
  [follow-up brief](https://github.com/bayleafwalker/agentops/blob/e40e73d60be7f87c35065ed021fc21ddcf0754c7/docs/plans/agentops/2026-08-26-open-owner-decisions.md)
  handed that back as a values question: D on the evidence, C if inherited
  authority is unacceptable in principle, "only B is not" defensible.

I ruled C, on principle: authority is durable and stated, execution is
transient. The optional `action_class` field landed, the original tracker item
was closed as written, and a successor item was opened.

The same brief also carried three other "owner decisions". My assessment
afterwards, which the repository keeps at the top of the document:

> zero to one of the four required fresh human judgment... the human was mostly
> being used as a very expensive Enter key.

Three questions had been collapsed into one bucket. Could the answer be derived?
For all four, yes, and three had already been derived before the brief was
written. May the agent perform the action? That is an authorization gate, which
wants a resolved action to ratify rather than a question. Is a new value choice
necessary? At most for this one, and probably not even here: an earlier ruling
already said that a green gate "on this class" disposes a candidate. Doctrine
was attached to the class while the code looked it up by route. The brief argued
C against D on a prediction when the existing ruling's own words settled where
authority attaches.

Two things from this case matter for the model in this note. The record earned
its keep: naming falsifiers in advance made a one-day measurement enough to move
the recommendation without reopening everything else. And commitment is not one
kind of work. Ratifying a derived action and making a new value choice both need
the accountable person, but only the second needs their judgment. An agent that
escalates every question to that person has not preserved authority; it has
spent their attention on confirmations. This is one decision in a single-owner
system, not an architecture board, so I hold that as an observation rather than
a rule.

## Complete knowledge is not the requirement

No architect knows every team, contract, database, workaround, and personal
relationship in a large organization. Decisions are made anyway.

Experienced analysts cope by following the parts that could change the answer.
They ask who uses the platform, which contracts constrain timing, where data is
copied, who can refuse the change, and what breaks if the preferred sequence is
wrong. They stop when the remaining unknowns are unlikely to alter the choice.

An AI system would need the same stopping rule. It does not need a perfect
digital twin. It needs access to records it can trace, a way to find related
systems and decisions, and permission to return:

> No recommendation is justified yet. Every viable option depends on whether
> this consumer can migrate. Resolve that question first.

That answer is more useful than a complete-looking roadmap built on a hidden
guess.

## Strategy narrows the work

Most architecture and transformation work begins after a broad direction has
already been chosen: consolidate platforms, reduce operating cost, improve
resilience, standardize controls, or retire an estate. The direction may be
vague or internally inconsistent, but it still removes many possible answers.

Within that space, an AI system could check ordinary but expensive questions:

- Does the proposed investment support the stated direction?
- Does the roadmap eventually remove the platform it claims to retire?
- Has a temporary bridge gained new consumers?
- Did an implementation change invalidate an assumption in the business case?
- Does a new proposal repeat an option rejected earlier under the same facts?

These checks do not choose the strategy. They keep its downstream documents from
drifting apart unnoticed.

## Three kinds of work

I currently find it useful to separate discovery, maintenance, and commitment.
The borders are not clean, but the distinction exposes where automation has a
credible role.

### Discovery

Discovery asks whether the problem has been framed correctly. A new technology,
business condition, or stakeholder may make all existing options irrelevant.
There may be no stored precedent or method that produces the answer. Agents can
search and compare, but this is where their inherited framing is most dangerous.

### Maintenance

Once a proposal exists, someone has to keep its facts, dependencies, plan, and
results synchronized. Today this often means updating an architecture, business
case, roadmap, backlog, governance paper, delivery report, and executive summary
at different times.

This is the part I expect to automate most readily. The work is repeated,
traceable, and testable: find a changed fact, identify the documents and
decisions that depend on it, and ask whether the conclusion still holds.

### Commitment

Commitment allocates money, accepts risk, assigns work, and makes groups act
despite disagreement. A model does not acquire that standing by writing the best
paper. The accountable person or forum must still decide, and other people must
be able to identify who did so.

Preparation can be automated. Institutional legitimacy cannot be inferred from
analytical quality.

## Where the model may fail

Structured output can make a weak argument look stronger. A missing stakeholder
can disappear beneath a precise dependency graph. A doubtful estimate can turn
into a confident milestone after being copied through several documents. An
agent may retrieve precedent without noticing that the earlier decision depended
on a relationship or political constraint that was never recorded.

Conflicting objectives are harder still. No amount of evidence calculates whose
risk should matter most when the choice is genuinely about values, incentives,
or power.

The proposed system therefore needs to preserve the awkward parts:

- the source for each important fact;
- assumptions that have not been checked;
- dissent and rejected alternatives;
- the person who made the decision;
- observations that would reopen it; and
- the difference between “unknown” and “unlikely to matter.”

If automation makes those details harder to see, it has made the decision
process worse even when the document reads better.

## Precedent is useful and dangerous

Accepted decisions give later work a starting point. A new proposal can reuse an
earlier pattern, distinguish itself from a rejected case, or explain why an old
rule no longer fits.

Agents are good candidates for finding and comparing those records. But a
precedent without its original scope and assumptions becomes dogma. A reusable
decision record needs the conclusion, the reasons, the exceptions, the date, and
what happened afterward.

The goal is not to make every decision consistent with history. It is to make a
departure deliberate.

## What I would test next

The next useful experiment is not an autonomous architecture board. It is a
shadow process for one continuing decision, such as a platform retirement.

The system would maintain the consumer list, assumptions, alternatives,
dependencies, decision record, and review triggers. It would propose updates
when source records change but could not approve or execute them. A human
analyst would compare its recommendation with the ordinary process.

The test should record:

- missed dependencies and false alarms;
- how often a changed fact alters the recommendation;
- which important corrections came only from tacit knowledge;
- whether reviewers can locate the source of each claim; and
- whether maintaining the record costs less than reconstructing it for each
  governance cycle.

Evidence that the system repeatedly misses decisive tacit constraints, or makes
review slower by producing plausible noise, would weaken this model. Evidence
that it keeps the decision current while making disagreement more specific would
strengthen it.

For now, the claim remains narrower than autonomous strategy: AI may be able to
maintain much of the reasoning around a consequential recommendation without
being the actor that commits the organization to it.
