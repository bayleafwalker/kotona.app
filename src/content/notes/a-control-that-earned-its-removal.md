---
title: A control that earned its removal
seoTitle: Retiring a deployed control without breaking what still runs
role: project-history
status: exploration
lifecycle: current
area: release engineering
published: 2026-12-29
lastRevised: 2026-12-29
projects:
  - vuoro
relates:
  - what-the-subprocess-was-doing-for-free
  - the-node-remembers-what-git-does-not
  - derived-status-is-earned
  - a-merged-pr-is-not-an-architectural-decision
  - governance-for-a-team-of-one
draft: false
terms:
  - term: actionq
    definition:
      Historical. The PostgreSQL-backed queue that owned actions, sessions,
      claims, and outcomes; its daemon and server were removed in August 2026.
tags:
  - decommissioning
  - retirement
  - gitops
  - rollback
  - deployment-pins
summary: >-
  Retiring a queue daemon took a gate at every layer: a tombstone package, a
  deletion order, a deployment pin that may never move forward, and a check that
  fails if it returns. One cluster step finished in Git but left an orphaned
  workload running.
explorePrompt: >-
  Use this note as a worked instantiation, not a procedure to copy. The
  transferable question: when a deployed control is retired on purpose, what has
  to be true at each layer — source, package, host, cluster — before the removal
  counts as done, and what keeps it from quietly coming back? In the worked
  case, a queue daemon with roughly 4,480 daemon-only lines was removed after
  evidence showed no standing demand. Removal was safe because the running host
  was pinned to a commit outside the main branch, so source deletion could not
  reach it; the pin then became a one-way rule, since any later revision lacked
  the entry point the old unit needed. A tombstone release kept the old command
  name so upgrades overwrote stale launchers, and a static check failed if the
  daemon wiring reappeared. One cluster step finished in Git but left the
  workload running without an owner. Apply the question to a control you
  maintain. Identify which layers a merge does not reconcile, which callers an
  import graph cannot see, and which rollback paths stop being valid after
  deletion. Challenge the case where your deployment is not pinned, or where
  many teams consume the control. Produce an ordered removal plan with a gate
  and a falsifying check per layer.
---

In August 2026 I deleted the execution plane of actionq: the daemon that polled
the queue, claimed actions and launched agent sessions on my development host,
its harness adapters, routing and usage limits, and a small HTTP server deployed
in the cluster. The daemon-only code measured 4,480 lines. The source deletion
merged on 20 August as one pull request
([change](https://github.com/bayleafwalker/actionq/commit/9dccf4e084da88f3f0c52bb9d845b64bed89d202)).

The deletion itself was the easy part. What took the work was making sure the
removal reached every place the control actually ran, could not be undone by
accident, and did not take its surviving neighbours with it. Most of that held.
One step did not, and it did not report that it had failed.

## Why it was allowed to go

The case for removal was a usage record, not a preference. The deletion plan
recorded seventeen actions across the queue's entire history, all created by
hand, with no dispatch planner on any host. An earlier fence experiment had
already shown that the daemon could be stopped without anything noticing; at the
time of the plan it was running only because it had been resumed by decision
([plan](https://github.com/bayleafwalker/actionq/blob/6aec1a992a3bd88f6b875b826379f5d6169eda09/docs/plans/2026-08-20-execution-plane-deletion-order.md)).

The plan also kept what the code had produced. The harness adapters went, but
their qualification records stayed in the repository's evidence directory. In
the plan's words, "the record is the durable asset, not the adapter."

## What looked deletable and was not

The deletion plan began with a static import closure over the package and then
added the subprocess and out-of-process boundaries that closure cannot see. By
imports alone, four modules looked safe to delete when they were not, or not
without a separate gate:

| Module                | Why the import graph was wrong                                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `cli.py`              | The daemon shelled out to `actionctl`, and its launcher ran a compatibility check through it. Zero import edges.                    |
| `actionq/migrations/` | Nothing imports the package; it holds the twelve SQL files the schema code applies as package data.                                 |
| `vuoro.py`            | Unreachable from every console script, yet another service imports it out of process. The plan's most important keeper.             |
| `server.py`           | Backed a declared cluster deployment pinned by image digest, so deleting the source would not stop it. Needed its own cluster gate. |

A later disposition list, also derived from imports, proposed deleting modules
that every surviving entry point still reached. The plan's September update
rejected it: most of those modules belonged to the last tranche, which is
"extraction, not deletion" and partly a schema change against a deployed
database.

## Why deleting on main could not break the running host

The development host did not run the code on `main`. It had its own checkout,
and a daily refresh reinstalled the tool from that checkout only if it sat at
one exact required revision with a clean tree. That revision lived on a feature
branch and had never been an ancestor of `main`. Adopting anything from `main`
needed two separate reviewed acts: moving the host's checkout and bumping the
pin in the host configuration.

So the plan could say plainly that deleting on `main` could not break the
running daemon. What it could break was the ability to bump the pin later, which
is why the deletion still had an order.

The host runbook turns that into the rule I would keep from this whole episode:
the pin must never move forward. After the deletion, every newer revision lacks
the daemon's entry point. Pointing the old unit at one would "install a package
with no `actionq-daemon` entry point under a unit that expects one"
([handoff](https://github.com/bayleafwalker/actionq/blob/3569b3733f7e716d2c764d558dc7fce9bd61262d/HANDOFF.md)).
The pin was retired with the unit, and a static retirement check now fails if
the pin variable, the daemon wiring, its packages or queue-only assets return.
At the time, the same check also failed if the surviving `actionctl` client
silently disappeared from the general tool refresh, so retirement could not
overshoot either. The host runbook is a private record.

## A tombstone, not an absence

The standalone `actionq-dispatcher` package had its own installed launcher.
Instead of disappearing, it shipped a final version. Version 0.2.0 kept the
`dispatcher-once` command name and replaced its body with one deterministic,
nonzero retirement message, so that an upgrade overwrites stale entry-point
shims before anyone removes the package
([release plan](https://github.com/bayleafwalker/actionq-dispatch/blob/510822a8ed1ee24e5eafdfd92aaf8a76f3f425e4/docs/retirement-release.md)).

Most of its acceptance gates were about what the tombstone does not do:

- source, wheel and installed-command smokes show no executable resolution,
  process creation, configuration read or queue access;
- every historical option combination reaches the same retirement message;
- wheel metadata reports version 0.2.0, inactive status and exactly one
  tombstone script; and
- an independent reviewer confirms the actionq deletion merged and that no
  supported actionq artifact still publishes the daemon.

The rollback note is short and one-directional: revert the retirement commit
before publication, and do not reinstall the previous dispatcher version after
actionq 0.1.26, "because that recreates a launcher whose required execution
plane no longer exists." The release was published on 20 August
([release](https://github.com/bayleafwalker/actionq-dispatch/releases/tag/actionq-dispatcher-v0.2.0)).

## Merging is not reconciliation

The host runbook orders the cutover as five operator steps: merge the source
deletion, merge and reconcile the first cluster phase and prove the namespace is
owned by the surviving database Kustomization, only then merge the second phase,
stop the daemon interactively, and finally deploy the host configuration. It
also says not to treat merging a Git branch as evidence that a running system
has reconciled. Applying the second cluster phase before the first could have
pruned the whole namespace.

There is an awkward detail in the stop step. On a GitOps-managed NixOS host,
`systemctl disable` fails because the unit's enablement link lives in the
read-only store. The deploy that removes the unit is the disable. Stopping first
only ensures that no claim is in flight across the deploy.

Rollback keeps the same layering. Rolling back the host restores the unit but
not the cluster server. Reverting the source deletion deploys nothing to the
pinned checkout and restores neither host nor cluster resources. Each layer has
its own way back, and none of them implies another.

By 26 August the host reported no unit files for the dispatch service or its
refresh timer. By 1 September the host configuration asserted that the dispatch
service was absent, so reintroducing it would make the configuration fail to
evaluate.

## The step that did not report

The cluster server was where the ordering did not hold. On 20 August the plan
worried that deleting the server's deployment directory, with `prune: true`,
would delete the workload as a side effect of a source cleanup.

The opposite happened. When the gates were measured on 1 September, the
directory and its Kustomization were gone, but the Deployment was still running.
Pruning removes what a live Kustomization owns. Removing the Kustomization
removed the owner, and the objects were abandoned. Nothing reported this,
because there was no longer a source of truth to compare against.

It was deleted that day after three checks: a cluster-wide sweep found only the
Deployment, its Service and one ConfigMap; the one plausible consumer reached
the database directly rather than this service; and the pod had logged 11,520
requests in 24 hours, every one a kubelet health probe. The manifests were
captured as evidence first.

Git had sequenced this correctly. The database Kustomization's own comment said
the database resources had been moved out so they would survive the server's
retirement, and that the move must reconcile before the server was removed.
Every step happened except the last one, and the last one could not report that
it had not happened.

## What this does and does not show

**Working model.** A deployed control earns its removal when there is evidence
it is not needed, and the removal is done when each layer it occupied has its
own gate and a check that fails if it returns. A merge is one of those layers.
It is not evidence that the others followed.

The model comes from one retirement, by one operator, of a control with almost
no traffic. Low demand made the decision easy and the blast radius small. A
control with many consumers would need consumer discovery that this case solved
with a sweep and a probe log. The pin argument depends on the deployed host
running an off-main revision; a host that tracks the main branch would have had
no such buffer, and source deletion would probably have needed to wait for the
runtime gates.

The gates also missed something. The plan's cluster check asked whether a
Kustomization was still reconciling, and that check passed while the workload
was still serving. The next test is whether a retirement check should list the
objects a removed owner left behind, not just whether the owner is gone.
