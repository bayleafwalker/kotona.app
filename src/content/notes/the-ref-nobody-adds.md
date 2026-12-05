---
title: The ref nobody adds
role: operating
seoTitle: Why agent workflows ignore documentation references
socialTitle: Agents cannot use documents they are never shown
status: guiding
lifecycle: current
area: agent workflow
published: 2026-07-13
lastRevised: 2026-12-05
revisionSummary: >-
  Added the after-measurement: doc references rose from 7 across 831 items to
  791 across 1,877, and most inspectable sessions that claimed a referenced item
  ran a command that read the document.
projects:
  - vuoro
relates:
  - the-missing-layer-is-binding-not-intelligence
  - the-coordinator-never-touches-the-repo
tags:
  - agents
  - workflow
  - documentation
summary:
  The sprint database held 831 work items and seven doc refs, six of them the
  same document. The reference command existed the whole time. The missing piece
  was never a tool — it was placement on the path the agent actually walks.
explorePrompt: >-
  Use this note as a worked instantiation, not a result to repeat. The
  transferable question: when a capability exists but nobody uses it, what
  evidence separates a missing tool from a missing convention? The worked case
  measured rather than guessed -- 831 work items across eleven repositories
  carried seven document references, six pointing at the same file, while the
  reference command had shipped long before. The conclusion is that a capability
  off the path a worker actually walks is indistinguishable from one that was
  never built, and that search does not rescue it: search fires when the worker
  already suspects a document exists, and suspicion cannot be provisioned. The
  proposed fix is ordered by expense and contains no new tool -- identity in
  document frontmatter, a shaping step that attaches a reference or records that
  none exists, and references rendered in every surface read on the way into
  work. The convention is also the experiment. Apply the question to an
  underused capability you own. Count its actual use before diagnosing it, name
  the path a worker walks, and say where the pointer would have to sit. Say
  where your constraints diverge -- human users who do search, or a capability
  with no natural placement. Produce a measurement and a convention with its
  falsifying outcome named, not a tool proposal.
reference:
  purpose: operating-guidance
  discoverFor:
    - binding planning documents to tracked work items
    - why a shipped reference primitive never enters the working loop
  establishes:
    - that a reference mechanism can exist, ship, and stay unused, measured here
      as seven document references across 831 items
    - that the cost of the gap appears later as reconciliation work rather than
      as a missing feature
  doesNotEstablish:
    - that any particular tool or schema is the right binding mechanism
    - current reference counts in any repository after the recorded revision
      date
  supplementWith:
    - the receiving project's own tracker data and planning-document locations
---

The feeling was a disconnect: sprint items carry a one-line title, the real
implementation thinking lives in documents somewhere in the repo, and the two
never seem to meet. Feelings about workflow are cheap, so the first move was to
measure. The sprint database holds 831 work items across eleven repos. The
number of document references ever attached to an item is seven. All seven live
in the sprint tool's own repo, and six of them point at the same plan document.

The reference mechanism is not missing. `item ref add --type doc` has existed
the whole time — a table, a command, a list view. So the measurement says
something sharper than "docs are underused": a primitive was built, shipped, and
never entered the loop. Items are titles over empty description fields, while
the planning documents on the far side of the gap are genuinely good — per-task
what, where, how, and done-when. Nothing machine-readable connects them.

The gap has already presented its invoice. One project spent an entire sprint
doing nothing but reconciling documentation status against reality — plan
documents marked "not started" for work that had shipped months earlier. That is
the same disconnect running in reverse: if items never point at docs, docs never
learn what the items did.

The tempting diagnosis is a missing tool, because a missing tool has an exciting
fix. The correct diagnosis is a missing convention. The shaping workflow — the
step where a raw idea becomes a claimable item — never asks for a reference. The
resume surfaces — the context bundle an agent receives when it picks up work —
never render one. A capability that sits outside the walked path is
indistinguishable from a capability that was never built.

This generalizes past sprint tooling. For an agent, information that is not on
the path it actually walks does not exist. Search does not rescue this, though
"the agent can always search the repo" feels like it should. Search fires when
the agent already suspects a document exists. The failure mode is not "searched
and found nothing" — it is "never suspected there was anything to find." A
pointer costs one line in a resume bundle. A suspicion cannot be provisioned at
all.

The fix, in order of expense: put identity and status in document frontmatter,
make the shaping step attach a reference or explicitly record that none exists,
and render references in every surface an agent reads on its way into work. No
new tool appears anywhere in that list, and that is the point — the convention
is also the experiment. If agents start using documents once the pointer sits in
their path, the convention was the whole fix. If they ignore documents handed to
them directly, no bridge tool was going to save the situation, and it is better
to learn that before building one.

Tooling earns its place after the convention proves there is traffic to carry.
Build the road where the desire path already runs, not where the map says
walking ought to occur.

## Status, 2026-09-07

The convention half has shipped: the shaping workflow now asks for a reference
or an explicit no-doc note, and references render on the surfaces an agent walks
— the next-work explanation names ready items that carry none, claiming echoes
them, and the resume bundle lists them per active claim. The after-measurement
has not been run. The plan that set this up names its own revisit condition —
after a few sprints of use, if agents handed the pointer still do not read or
update the documents, more tooling would not have helped; stop — and that test
is still open. When the number is published it needs the same denominator as the
baseline (references per work item, all repositories), plus the half the
baseline could not see: whether attached references were actually read by the
sessions that received them. A rising link count alone would only prove the form
got filled in.

## After-measurement, 2026-12-05

Same denominator as the baseline: document references per work item, across
every repository the tracker holds, counted from the tracker itself. Today's
count covers the 37 repositories checked out on this workstation, 27 of which
hold items. I could not rerun the July query against the July database, because
the backend has since moved. The closest check was to reconstruct the then-state
from today's records, keeping only items and references created before the
same-day backfill began. That reproduces the numerator exactly: seven document
references, all in the sprint tool's repo, six of them the same document. It
does not fully reproduce the denominator. It finds 806 items in eight
repositories against the 831 in eleven the baseline counted, so 25 items and
three repositories present then are not reachable now.

| Measure                               | Baseline, 2026-07-13 | Now, 2026-12-05  |
| ------------------------------------- | -------------------- | ---------------- |
| Work items, all repositories          | 831 (11 repos)       | 1,877 (27 repos) |
| Document references                   | 7                    | 791              |
| References per item                   | 0.008                | 0.42             |
| Items with at least one doc reference | 7                    | 432 (23%)        |
| Repositories with any doc reference   | 1                    | 22               |

Of the 1,071 items created after the convention shipped, 381 (36%) carry a
document reference and another 55 carry an explicit no-doc note. The count is
lumpy: 381 of the 791 references were attached on just two days, a July backfill
and a single October planning run. So a good part of the rise is batch
attachment rather than per-item shaping.

The half the baseline could not see is whether the pointer got used. I counted
the claims of items that already carried a document reference when they were
claimed: 150 claims across 108 items. Each claim records a session identifier.
For 84 of those claims, from 25 sessions, the session transcript is on this
workstation. The other 66 are not, so I can say nothing about them. In 73 of the
84 (87%), the claiming session or an agent it spawned ran a read-type command, a
file read or a `cat`/`sed`/`grep`-style shell call, naming the referenced
document's path. In the other 11 it never did. Commands that only added or
echoed the reference were not counted as reads.

What this does not establish: a session that named the file in a read command
was not necessarily guided by it. The check is per session, not ordered after
the claim, so a session that read the document while shaping the item counts.
One coordinator session accounts for 34 of the 84 inspectable claims. Most
inspectable claims came from one harness. And none of it says whether task
execution got better, which is the thing the plan's revisit condition actually
cares about. The stop condition did not trigger: agents handed the pointer
mostly do open the document. Whether the documents also learned what the items
did, the drift half, is still unmeasured.
