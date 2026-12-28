---
title: The runtime is the replaceable part
role: synthesis
status: guiding
lifecycle: current
area: agent infrastructure
published: 2026-12-26
lastRevised: 2026-12-26
projects:
  - vuoro
relates:
  - the-queue-was-never-the-hard-part
  - why-production-access-changes-the-shape-of-agent-tooling
draft: false
explorePrompt: >-
  Pick a service your team relies on and imagine that its account, logs and
  database disappeared overnight. Choose a decision someone might dispute a
  month later. What could you still establish, and from whose records? In the
  worked example, an agent can lose a task claim while retaining permission to
  publish code. That led the author to keep acceptance records outside the
  runner and enforce publication rights at the repository. Look for a reason to
  disagree in your own setting. Perhaps the service is itself the legal system
  of record, or copying its data would violate a retention rule. Trace one
  disputed decision from submission through its consequences. Identify the
  smallest record worth retaining, who can stop an obsolete action, and one
  responsibility you would confidently leave with the service.
tags:
  - agents
  - infrastructure
  - workflow
summary: >-
  I’m dropping plans to build a general-purpose agent runner. I want to be able
  to remove the runtime and still explain why we accepted a patch and who could
  publish it.
---

I went looking for a better dashboard for the coding agents I run. By the end of
the
[December review](https://github.com/bayleafwalker/agentops/blob/7c443a1e5cdad885b31fa3e1c3d83c226c5f1ea2/docs/decisions/2026-12-26-execution-alternatives.md),
I’d crossed the dashboard, a general-purpose queue and runner management off my
development plans for Sovite, the part of Vuoro that decides where work may run.
I hadn’t picked a replacement for any of them.

The review covered documentation only. **No migration was tested.** I don’t know
yet whether operating someone else’s runner would save me time.

What changed my mind was how little I needed to buy into any one product to
learn from it. I could see how Kelos placed agents in Kubernetes pods and how
Trigger.dev let an operator inspect a run. Paperclip came closer to something
I’d thought I needed to build myself. Its task API checks both a claim token and
a number that changes when ownership moves on. An agent that has lost its claim
can’t use the old one to mark the task done.

Suppose the same agent still has permission to push to the main branch.

Git has no reason to ask what happened to the ticket. I could get a perfectly
correct rejection from the task tracker and still ship the wrong patch.

I want the old agent’s patch kept. It might contain the one failing test its
successor missed. I want to know which attempt produced it, and I want a
reviewer to be able to use it without reopening the work or displacing the
revision already accepted. At publication, the repository must enforce who can
land the change and which revision was approved. That’s where I’m willing to
spend the engineering time.

The same choice comes up before an agent starts. A run on a prepaid subscription
can cost me nothing extra and use the last of the allowance I’d reserved for a
review before the window resets. If the work has to stay private and the local
model is down, a public model with spare capacity is still out of bounds. The
work waits or fails visibly.

My test for the design is to imagine deleting every pod, every run log and the
provider’s database. A month later, someone finds a regression. Can I still pull
up the patch we accepted, the checks we relied on and the reason we chose it
over the other one?

If the answer is a link to a dashboard that disappeared with the runner, I still
own that runner.
