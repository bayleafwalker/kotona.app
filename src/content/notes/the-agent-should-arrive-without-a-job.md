---
title: The agent should arrive without a job
seoTitle: "General-purpose agent systems: specialization by assignment"
role: synthesis
status: exploration
lifecycle: current
area: agent architecture
published: 2026-12-04T18:18:21+02:00
lastRevised: 2026-12-04T18:18:21+02:00
projects: []
relates:
  - why-production-access-changes-the-shape-of-agent-tooling
  - the-agent-is-not-the-application
  - the-context-window-is-not-the-continuity-boundary
  - a-repository-should-not-contain-everything-its-agents-know
  - a-model-portfolio-is-not-a-workflow
  - where-agent-tooling-fits
draft: false
tags:
  - agents
  - generality
  - context-management
  - capabilities
  - evaluation
summary:
  A general-purpose agent should acquire specialization from an assignment, not
  require a new implementation for each occupation. Two tests of operational
  generality are taking on an unfamiliar purpose and transferring work to
  another qualified agent.
explorePrompt: >-
  Examine how a general-purpose agent system acquires a materially different job
  without a new executor implementation. In the worked example, a museum
  catalogue reconciliation binds reusable expertise and task-specific facts,
  permitted actions and independent acceptance criteria to an otherwise
  unchanged execution substrate. The proposed measure is the marginal human and
  system effort required to take on a new purpose at an acceptable quality, not
  the number of predefined roles. A second test changes the qualified executor
  partway through the work and measures recovery of evidence, outstanding
  obligations and understanding without relying on private session history.
  Choose another domain and a pair of comparable assignments that differ
  materially from that example. Separate reusable preparation from case-specific
  effort; hold the general machinery fixed, specify permitted actions and
  independent acceptance, and design a substitution trial with a safe resumption
  point. Identify where your domain, competency requirements, authority model or
  irreversible effects contradict the proposed separation. Produce a compact
  qualification protocol with observable outcomes, costs, negative controls and
  limits, not a new agent architecture or a claim that every executor is
  interchangeable.
reference:
  purpose: exploratory-hypothesis
  discoverFor:
    - specialization by assignment rather than permanent agent roles
    - evaluation of the cost of acquiring a new purpose
  establishes:
    - a distinction between the generality of a model and that of the system
      built around it
    - two proposed qualification tests for acquiring and transferring
      specialization
  doesNotEstablish:
    - that any current model or agent system can perform arbitrary work
    - measured costs or success rates across domains or providers
  supplementWith:
    - evidence from unfamiliar assignments and independently accepted results
    - the receiving environment's qualification, authority and recovery
      constraints
---

Imagine an institution acquiring a thousand general-purpose agents and spending
the following year teaching each of them a different permanent occupation.

One becomes an accountant. Another becomes a software developer. A third learns
to catalogue archaeological finds. Someone establishes a department responsible
for maintaining their increasingly elaborate job descriptions.

We have apparently invented a means of manufacturing generalists, only to
recreate part of the organizational structure necessitated by their absence.

There is an alternative: specialize the work rather than the worker.

## The blank slate

Tabula rasa is perhaps the wrong description of what we want from artificial
intelligence, but a useful description of what we might want from its
surrounding machinery.

An agent should arrive with knowledge, reasoning capabilities, general
procedures and the ability to learn. It should not need to arrive with a
predetermined occupation.

The blank slate is not the intelligence. It is the assignment.

| Responsibility   | Permanently specialized agent | Purpose-neutral agent system     |
| ---------------- | ----------------------------- | -------------------------------- |
| Domain knowledge | Configured into the agent     | Acquired from applicable context |
| Procedure        | Embedded in its configuration | Discoverable, reusable skills    |
| Capabilities     | Associated with its role      | Provisioned for the assignment   |
| Purpose          | Persistent occupation         | Given at assignment time         |
| Success          | Defined by its workflow       | Defined by the work              |
| Continuity       | Depends on the worker's state | Preserved in the work record     |

Both approaches can produce a competent specialist. The distinction is where
specialization resides, how long it persists, and whether it can be transferred.
A reusable procedure or a well-designed specialist tool is compatible with
either approach. It is the need to rebuild the agent around each new occupation
that interests me.

## An old ambition

In their
[1975 Turing Award lecture, published in 1976](https://home.csulb.edu/~cwallis/382/readings/482/Newell%26Simonpssh.1976.html),
Allen Newell and Herbert Simon described the General Problem Solver as an early
attempt to separate general problem-solving mechanisms from the requirements of
particular task domains. The program itself dates to approximately 1957.

Subsequent work approached the problem from different directions:

- Stuart Russell and Peter Norvig's
  [Artificial Intelligence: A Modern Approach (1995)](https://people.eecs.berkeley.edu/~russell/aima1e/chapter02.pdf)
  describes the task environment in terms of percepts, actions, goals and
  environment (PAGE in the first edition; later editions use PEAS). An
  especially relevant footnote observes that goals need not be represented
  within the agent; they describe the criteria by which it is judged.
- Marcus Hutter's [AIXI (2000)](https://arxiv.org/abs/cs/0004001) formalizes a
  universal rational agent operating in an unknown environment. The resulting
  model is uncomputable. It is a theoretical treatment of general agency, not an
  implementation recipe for operational work.
- François Chollet's
  [On the Measure of Intelligence (2019)](https://arxiv.org/abs/1911.01547)
  argues that measuring existing skills is insufficient: intelligence is more
  meaningfully understood through the efficiency with which skills are acquired,
  accounting for prior knowledge, experience and the difficulty of
  generalization.

Chollet also challenges the literal blank-slate conception of intelligence.
General intelligence need not begin without priors, knowledge or structure. Nor
should our agent systems.

These are different contributions to the study of intelligence and agency. None
directly settles how to build an operational application that can take on a new
purpose without reengineering its executor. That is the narrower architectural
question here.

## Give the agent a museum

A small museum discovers that its inventory has diverged from its original
accession records. Some objects have acquired new identifiers; others are
described differently across the paper and electronic catalogues.

The assignment is to reconcile the catalogue.

Rather than building a museum catalogue agent, we could give a general-purpose
agent:

- Access to the inventory, historical records and relevant institutional
  knowledge.
- The cataloguing conventions, reconciliation procedures and examples of their
  application.
- Tools for examining records, comparing candidate matches and producing
  proposed corrections.
- Permission to read the originals and write a candidate, not to overwrite the
  authoritative catalogue.
- Acceptance criteria: each proposed match is traceable to evidence, identifiers
  remain unique, ambiguous matches stay unresolved, and a reviewer can assess
  the candidate without relying on the agent's explanation.

Some of this material will be specific to the museum. Some will be applicable to
other museums. Some will be applicable to almost any reconciliation exercise.

The general machinery for acquiring context, reasoning, executing permitted
actions and recording evidence need not change with the subject matter.

```text
museum cataloguing     financial reconciliation     release validation
         |                       |                        |
         +-----------------------+------------------------+
                                 |
                                 v
              purpose, context, procedures, capabilities
                scoped authority and acceptance criteria
                                 |
                    general execution substrate
                                 |
                    candidate and work record
                                 |
                     independent assessment
```

The agent may still need to learn considerably during execution. Discovering
that an apparent duplicate is an object and its separately catalogued fragment
is part of the assignment, not something the platform should require an engineer
to anticipate in a new agent implementation.

The same museum's next assignment might be to prepare an exhibition. The
collection knowledge remains useful, but the procedure, deliverable, permitted
actions and definition of success change. The agent did not need to become a
permanent cataloguer in order to complete the previous work.

## Specialization as a transferable dependency

Parts of this approach are already practical. Anthropic's
[Agent Skills work (2025)](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)
describes portable folders of instructions, scripts and resources that
general-purpose agents can discover and load. Its
[Managed Agents architecture (2026)](https://www.anthropic.com/research/managed-agents)
separates the session record, harness and execution environment behind stable
interfaces so their implementations can be replaced independently. Neither by
itself establishes that a work assignment survives arbitrary changes of provider
or domain.

There is a modest version of the idea that needs little platform engineering: a
directory of Markdown documents and skills, a Git repository, a stable set of
tools, and a way to evaluate observed results. The museum's reusable knowledge
should remain available for the next assignment even if its original executor is
gone.

The important separations are between reusable domain expertise, the facts and
constraints of this particular assignment, the authority to act now, and the
record of work actually performed.

[Why production access changes the shape of agent tooling](/notes/why-production-access-changes-the-shape-of-agent-tooling/)
applies that distinction to a cluster operator.
[A repository should not contain everything its agents know](/notes/a-repository-should-not-contain-everything-its-agents-know/)
addresses how shared material becomes a versioned dependency of a run. Neither
requires every job to use the same tools or every piece of expertise to be
represented in prose.

## The cost of acquiring a purpose

Suppose a company advertises a general-purpose agent platform supporting a
thousand occupations, each of which requires a team of engineers to create a
bespoke workflow, curate its prompts, configure its tools and anticipate its
exceptions.

Where does the generality reside? Perhaps in the engineering team.

Packaging institutional expertise is valuable. We should nevertheless
distinguish the investment in reusable expertise from the human preparation
needed every time we introduce a new purpose.

A measure of agent-system maturity could be the marginal cost of introducing a
new purpose: the preparation, adaptation, execution and independent assessment
needed to reach an acceptable result, rather than the number of occupations
listed in a product catalogue.

How much human preparation is needed? Which procedures can the agent acquire
from documentation or examples? What new adapters are actually necessary? Does
the acquired knowledge survive, and can it reduce the preparation cost of a
second assignment?

This is not a measure of model intelligence alone. A better model may improve
the result, but so may better documentation, tools, institutional knowledge or
means of verifying work. A system can become considerably more general without a
corresponding change in the underlying model.

An organization could even compare two general-purpose systems using the same
model. One might require a developer to implement a purpose-specific workflow;
the other might make the relevant documentation and capabilities available to a
fresh executor. Both could complete the work. The preparation cost would tell us
something that the completed deliverable alone does not.

## Two proposed tests of generality

There are two complementary experiments worth conducting.

| Test                    | Hold constant                                | Change                         | What it would demonstrate                                           |
| ----------------------- | -------------------------------------------- | ------------------------------ | ------------------------------------------------------------------- |
| Introduce a new purpose | General execution machinery                  | Assignment and domain material | Whether the system can acquire specialization without being rebuilt |
| Replace the worker      | Assignment, evidence and acceptance criteria | Qualified executor             | Whether acquired specialization and work state are transferable     |

For the first, take a fresh instance of a general-purpose harness, with its
ordinary configuration frozen. Give it several assignments in previously
unconfigured domains, with a comparable amount of relevant material and access.
Measure the human work required to prepare the assignments and any
assignment-specific additions to the machinery. Use independently reviewed
outcomes, not the agents' claims of success.

A reusable skill can legitimately contain a procedure. If it contains the
complete answer to the particular evaluation case, however, that case tells us
little about the system's ability to acquire a purpose and act on it. Include
new cases that the author of the skill did not solve in advance.

For the second, stop the museum reconciliation after some work has been
performed and start another qualified agent. Test model substitution and a
change of harness separately, with uninterrupted continuation as the baseline.
Give each successor the assignment, the inputs, recorded evidence, candidate
corrections, unresolved discrepancies and whatever authority it can currently
exercise. Do not assume private reasoning or a replay of the previous
conversation is available.

Can the successor recover enough understanding to assess the proposed
corrections and finish the remaining work against the original criteria? It
should be free to challenge its predecessor's decisions. It need not reproduce
the same reasoning, and it should not repeat already-established effects merely
to find out whether they occurred.

[The context window is not the continuity boundary](/notes/the-context-window-is-not-the-continuity-boundary/)
describes the mechanics of that handoff. The meaningful extra question is how
much of the specialization a new worker must rediscover, how much was retained
in usable form, and how costly the interruption is compared with continuing the
original attempt.

These are proposed qualification experiments, not results. A useful report would
identify the tested assignments, preparation and recovery cost, changes to the
base machinery, accepted outcomes and failures. Failed or declined assignments
belong in the record just as much as completed ones.

## Generality is not omnipotence

None of this implies that every agent should be capable of every assignment, or
that giving an agent a purpose should automatically confer the authority to
pursue it.

We will continue to have specialist models and tools, work requiring highly
specific expertise, and persistent services that need their own identity or
ongoing responsibility. Replacing one executor with another is meaningful only
when the successor meets the assignment's qualification requirements. Some
operations can be transferred only at a safe resumption or reconciliation
boundary.

Purpose neutrality is not value neutrality. It is the absence of a permanently
attached occupation, not the absence of constraints.

The proposition is to make specialization available when and where it is needed,
preserve what has been learned, and entrust the continuing work to another
capable executor.

An agent should be general by construction, specialized by assignment, and
replaceable during execution. Its purpose is a property of the work entrusted to
it, not of the agent itself.

If this approach works, the enduring asset of an organization is not a
collection of agents with different job descriptions. It is the transferable
knowledge, procedures, capabilities and criteria through which the organization
knows how to undertake work.

The next useful proof is not another specialist that performs its assigned job
well. It is a generalist taking on a materially different job without needing
its own implementation.
