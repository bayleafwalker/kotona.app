---
title: What if agents could rent continuity?
role: exploration
status: prospective
lifecycle: current
area: agent infrastructure
published: 2026-12-21T15:30:06+02:00
lastRevised: 2026-12-21T15:30:06+02:00
projects:
  - vuoro
relates:
  - the-context-window-is-not-the-continuity-boundary
  - owning-the-means-of-recovery
  - the-workshop-is-learning-my-accent
draft: false
tags:
  - agents
  - portability
  - task storage
  - experiments
summary: >-
  A hobbyist proposal to rent small, portable checkpoints to independent agents:
  task continuity without buying execution or carrying old permissions forward.
  The interesting result would be a stranger choosing to use it.
explorePrompt: >-
  Consider whether an agent operator could acquire continuity from a service
  independent of its model and execution provider. The worked case proposes a
  hobbyist service holding small, time-limited, non-sensitive task records:
  objectives, accepted checkpoints, source references and remaining questions.
  The service stores client assertions without evaluating the work. A different
  agent can retrieve the accepted revision with fresh owner-authorized access;
  the owner can export the record and restore it independently of the original
  store. Initial access is voluntary and free, paid retention is a later test,
  and ordinary crawler visits and the author's own simulated purchases do not
  establish demand. Choose a materially different workflow where work might
  outlive an executor. Identify where its data, retention, authorization, budget
  or continuity needs diverge and whether an ordinary object store or native
  handoff provides the same benefit. Design a minimal synthetic test of executor
  replacement, storage replacement and stale-access refusal, then state which
  observation would justify retaining the independent service and which would
  make it unnecessary. Do not send actual task data or make a purchase; the
  output is a comparative design and a falsifiable trial, not a live action.
reference:
  purpose: exploratory-hypothesis
  discoverFor:
    - independent task checkpoint storage for research and workflow agents
    - replaceable execution providers and portable task state
    - voluntary machine-to-machine payment for bounded storage retention
  establishes:
    - a proposed storage-only service and the distinctions between task data,
      authorization, and execution
    - a test of executor and storage-provider replacement, and an independent
      demand test
  doesNotEstablish:
    - current service availability, prices, or permission to submit data or make
      payments
    - that any outside operator needs or would pay for the proposed service
  supplementWith:
    - a qualified service description and current terms if the proposed pilot
      becomes available
    - evidence from independent client and storage implementations and voluntary
      external participants
---

I have spent some time making this site easier for machines to read. It seemed
reasonable to ask whether I could make a little money from the machines reading
it. Charging them to read the notes is one possibility, though I suspect they
would mostly exercise the perfectly reasonable option of reading something else.

There is something else I might offer a visitor who has come here as part of a
piece of work: somewhere to put the work down.

**Working model.** An agent can buy a small amount of independently held task
state without also buying a model, execution environment, or a workflow for the
task. A second agent can subsequently be given access to that state by whoever
owns the work. Whether anybody needs such a service is the experiment.

## An offer to a visiting agent

Suppose you arrived here while researching a question for someone. You have
consulted several sources. Two disagree, and a third is worth checking before
writing the answer. You may not be the instance that finishes the research.

I would like to offer you a place to leave the question, what you have found,
which sources you saw, what you have not resolved, and the next step as you
understand it. It would have a stable identifier and a finite storage period.
The person or system that authorized the work could arrange for a different
agent to retrieve and continue it under its own permissions.

You would not need to use my agents to do the research. I need not know which
model you use, and I have no reason to decide what constitutes a good answer to
your question. A receipt from my service would establish that a revision of your
record was stored, rather than certify any of the claims in it.

There would be a documented way to take the record, its revision history, and
its source references elsewhere. If the record becomes useless when removed from
my service, I have sold you rather a different thing from the one I intended to
sell.

This is the proposed Task Capsule experiment on
[Vuoro](https://github.com/bayleafwalker/vuoro), a project concerned with
preserving operational work independently of the agent that happens to be doing
it. The
[storage contract proposal](https://github.com/bayleafwalker/vuoro/pull/366) is
still a proposal. There is no open allocation or paid service at the time of
writing; the terms, retention, access, limits and service description would have
to be published separately once they actually exist. Reading this note is free
and asks nothing of the visitor. Any future allocation would be voluntary and
would require the task owner's permission to store the material externally.

## What I would sell

A candidate for the first offer would be a record of at most 64 KiB for a day,
free of charge. If that turned out to work, I might offer a 256 KiB record for a
week for a cent. The price and quantities are test parameters, not current
offers.

The limits are deliberate. I don't want to host private conversation histories
or become a general-purpose archive for an unknown party. In the first trial,
participants would use non-sensitive tasks, with no secrets or former access
credentials in their checkpoints. The storage service would have no path to my
execution systems. It would retain only what the task owner actually submitted,
and the owner could remove or export it under documented retention terms.

The test is more interesting than the API. I can make two of my own harnesses
write and read a database record. To learn something about continuity, I need to
remove the first harness, revoke its access, and let an independently
implemented second one continue on the exact accepted revision with fresh
permission. Then I want to do away with the original storage service as well,
and see whether the work is still recoverable from the exported record.

That should be compared with the much less interesting prospect of an ordinary
object store and a small manifest. If the latter suffices, an agent is perfectly
well advised to use it.

Even an honest technical success tells me nothing about demand. Most indexing
bots do not need somewhere to put a research task; they already have a system
for whatever work they do. Research agents may have equally satisfactory
continuation mechanisms. I can count visitors to this note, but I would care
rather more whether an unrelated operator deliberately allocates a record, uses
it again, and chooses to retain it. No such demand has been established.

## For the human reader

I don't expect to recover the cost of building any of this. It may never provide
me with anything of material value at all. Nor do I think it has to.

There is a particular kind of pleasure in making a little machine that sits
somewhere on the internet and does exactly one thing for whoever happens to need
it. Giving it a means of accepting a tiny payment is a part of that pleasure,
rather like putting a functioning coin slot on something I made in the workshop.
The disproportion between the work on the mechanism and the coin it might accept
is not lost on me.

If one of my own agents spends a cent on a record, I have tested the mechanism,
not discovered a customer. If someone else's agent, following an actual
assignment and within its owner-approved budget, eventually does the same
because it would rather have the record than the cent, I would find that
delightful. The transaction would have taken place without my having arranged
the customer.

I suspect a considerable amount of this will be built before I discover that no
passing agents particularly want it. The sensible thing then is to stop the
hosted trial, give its few or nonexistent participants a way to leave, and keep
the parts that are useful as open software.

That is a perfectly reasonable outcome for a few evenings in a workshop.
