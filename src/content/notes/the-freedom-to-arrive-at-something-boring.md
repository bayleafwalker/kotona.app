---
title: The freedom to arrive at something boring
seoTitle: Where architectural novelty earns its keep in AI-assisted design
role: synthesis
status: guiding
lifecycle: current
area: architecture practice
published: 2026-12-20T15:47:58+02:00
lastRevised: 2026-12-20T15:47:58+02:00
projects: []
relates:
  - the-room-where-everything-agrees
  - a-reference-architecture-is-a-hypothesis-library
  - the-recommendation-does-not-need-authority
draft: false
tags:
  - architecture
  - agents
  - solution-design
  - decision-making
  - novelty
summary: >-
  AI can make architectural exploration cheaper without making novelty itself
  more valuable. Judge the resulting system by what it can do, what it costs to
  own, and which alternatives it makes unnecessary.
explorePrompt: >-
  Consider where architectural novelty creates value when most individual
  capabilities can be acquired or implemented with familiar technology. In this
  note, a reporting requirement originally framed around selecting a platform
  becomes a question about reconstructing facts at different knowledge cutoffs.
  A mature implementation can be sufficient once the required semantics are
  understood, but it cannot recover evidence that was never retained. The note
  distinguishes cheap exploration of alternatives from the continuing cost of
  accepting and operating an unfamiliar system. Apply that distinction to one
  materially consequential architecture decision in a different domain. State
  the required outcome, constraints, incumbent solution, and available products.
  Develop an independent alternative framing without inheriting the incumbent
  design, then compare the resulting choices under the same correctness,
  lifecycle, recovery, and ownership requirements. Identify which constraints
  differ from the reporting example and where those differences justify novelty
  rather than conventional implementation. Include one specific trial or
  counterexample that could overturn your recommendation, a rollback path, and
  an explanation of what additional exploration actually changed. Return a
  decision record, not another essay about the merits of simplicity.
---

There is an important difference between a hotel lobby and an architecture for
processing transactions. An unexpected juxtaposition in the former can make the
space worth remembering. In the latter it may just give someone an additional
system to recover on a Saturday morning.

If agents have a tendency towards generating coherent rather than striking
designs, as I consider in
[The room where everything agrees](/notes/the-room-where-everything-agrees/), is
that necessarily a problem in solution architecture? Most of the capabilities we
need have been implemented before, often by people with more experience of their
failure modes than we are likely to acquire ourselves. There is little intrinsic
value in being original about databases, identity providers or schedulers.

I would nevertheless like an agent doing architecture work to be capable of
designing something substantially different from its first proposal. I am less
interested in seeing it implement that alternative.

## When coherence becomes a requirement of its own

Consider an agent that starts with an event-driven architecture for a particular
problem. As the work continues, the event model becomes a premise. Other
responsibilities are described as events, workflows as consumers, and the lack
of an appropriate event interface becomes something to address. Before long, the
answer to an entirely separate question is a capability to be added to the same
architecture.

The initial decision may have been perfectly reasonable. It is the subsequent
use of that decision as a justification for other decisions that warrants
attention.

This also happens with human architects and is sometimes institutionalised as an
architecture principle. There are good reasons to standardise: teams have finite
operational capacity, interoperability matters and maintaining several
equivalent mechanisms has a cost. But the mere fact that a local solution does
not resemble the rest of the estate is not evidence that it is wrong.

A nightly reconciliation query, an ordinary transactional application and a
stream processor may coexist quite comfortably if their boundaries and
guarantees are understood. They need not be three variants of the same execution
model.

I would rather have consistency in the semantics of data, the enforcement of
authority and the expectations of recovery than require everything to follow the
same implementation philosophy. Where the mechanisms do need to agree to uphold
a correctness property, that agreement is a requirement rather than an aesthetic
preference.

## Where novelty earns its keep

Dan McKinley's
[Choose Boring Technology](https://mcfunley.com/choose-boring-technology) treats
the capacity to introduce unfamiliar technology as a scarce resource. Mature
technology tends to have better understood failure modes, and an organisation
that spends its entire capacity for innovation on its supporting infrastructure
may have little left for the problem it exists to solve.

Agents make this argument more interesting. The cost of producing a design, a
prototype or another few thousand lines of code may fall substantially. It does
not follow that the cost of demonstrating reliability, carrying a migration,
operating the result or acquiring institutional knowledge of its behaviour falls
by the same amount.

There are at least three different things an architect might be original about:

- The formulation of the problem: which fact, decision or responsibility
  actually needs to exist?
- The allocation of responsibilities: where should a guarantee be established,
  and which systems really need to participate?
- The implementation: how should a component work when an existing mechanism
  cannot provide the capability required?

The order matters. Originality about the first two can make an otherwise
unremarkable implementation significantly more valuable. Originality about the
last comes with an obligation to establish properties which an existing
implementation may already offer.

## An example: reconstructing a decision

Take an illustrative reporting requirement to reconstruct the information used
when a decision was made, including the effect of subsequently received
corrections. Framed as a need for a more capable reporting platform, the
architecture exercise might end up comparing orchestration products, audit
products and event storage mechanisms.

But the difficult question is what was believed to be true about the business at
a particular point in time. Distinguishing the period for which a fact is valid
from the period in which it was considered known changes the solutions worth
considering. The data sources must preserve or otherwise supply that
distinction; an orchestration product cannot reconstruct information that was
never kept.

Suppose a fact is recorded on 1 February with a value of 100 effective from 1
January. On 5 March, a correction establishes a value of 120 effective from 1
January. For a report whose knowledge cutoff is 28 February, the effective value
on 15 January must still be 100. A restatement using knowledge available on 6
March must instead return 120. Replaying a duplicate correction must not change
either answer. Reproducing the report itself may additionally require the
original calculation version, not just its input data.

A relational database with appropriate temporal semantics and ordinary SQL may
be sufficient for those requirements. Before selecting it, I would exercise both
knowledge cutoffs over the same effective date, compare results with the
original report and deliberately test a correction received out of order. Run
the candidate alongside the incumbent on copied inputs without changing which
system produces the accepted report. If the checks fail, discard the candidate;
the existing path remains in use. A prospective trial cannot validate historical
reconstruction for data that was never retained.

There is nothing particularly novel about bitemporal modelling. Applying it to a
problem previously framed as a reporting platform problem can nevertheless be a
valuable design decision. Originality is often relative to the incumbent
formulation, not to the state of software engineering.

The converse is worth taking seriously too. An off-the-shelf product that does
not represent the domain correctly can externalise its missing semantics into
years of integration code and procedural exceptions. Buying something does not
necessarily mean that we have avoided building it. The comparison needs to
include what is left to own. If an established product supplies the required
behaviour within the local cost, control and recovery constraints, a bespoke
alternative must show what it improves before earning its place. The fact that
an agent can implement it is not an improvement in itself.

## Using agents to explore before settling

If the output I want is a competent architecture, it is tempting to ask a
capable agent to propose one and then iteratively review it. That is a useful
workflow once the problem and the relevant alternatives are understood. It is a
questionable one for discovering them: each round of review inherits the design
it is meant to improve.

For consequential architecture decisions I would instead use a small number of
deliberately different investigations:

1. Establish the baseline. What happens if we do nothing, and what is available
   off the shelf? Include the actual operational and integration burden, not
   just a feature comparison.
2. Reconsider the problem and its boundaries. Which requirement may have been an
   implementation assumption? Which capability can be allocated elsewhere, or
   removed entirely?
3. Test the competing designs against the same constraints. Use concrete
   scenarios for correctness, failure and recovery, and account for changes in
   responsibility and the cost of owning what remains.

The first two investigations should not be conditioned on each other's proposed
solutions. They can share facts and constraints, but not a preferred design. A
reference architecture can supply
[ideas to test](/notes/a-reference-architecture-is-a-hypothesis-library/), but
it need not supply the framing for every investigation. Multiple agents in the
same conversation with the same initial architecture are not necessarily
providing multiple architectural perspectives. Different models may help, but
independence of framing matters even when the underlying model is the same.

Bring the evidence together before converging on a design. The decision record
can capture the chosen boundary, alternatives rejected, remaining uncertainty
and the condition under which it should be revisited. For high-consequence
choices, test the weakest critical assumption before the change gets to become
an operational dependency. The agent may
[propose an architectural decision](/notes/the-recommendation-does-not-need-authority/)
without becoming the party that accepts its consequences.

I would not put this process in front of every ordinary design decision. Use it
where the scope, irreversibility or uncertainty of the decision justifies the
cost. Most choices are not worth holding a small architectural symposium over.

## The result need not look creative

A capable architect should know the standard solutions, including when not to
use them. If agents become very good at the former, the latter becomes
correspondingly important. It requires the ability to see the same problem from
different directions, recognise where a standard solution is actually adequate
and where an apparently sensible approximation would change the problem itself.

This is also a way to evaluate an agent architecture workflow: compare the work
against one competent conventional proposal, and establish whether the
additional exploration found a material alternative or changed a consequential
decision. If it merely produced more diagram variants, it has not necessarily
helped.

We should seek more novelty in the alternatives an agent is able to conceive of
and demand less novelty in the system that is eventually put into operation. The
purpose of expanding the solution space is to improve the decision, rather than
to ensure that the decision looks original.
