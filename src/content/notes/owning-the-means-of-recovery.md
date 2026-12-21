---
title: Owning the means of recovery
seoTitle: Digital self-sufficiency as a property of recoverable systems
role: synthesis
status: prospective
lifecycle: current
area: release engineering
published: 2026-12-21T14:40:11+02:00
lastRevised: 2026-12-21T14:40:11+02:00
projects: []
relates:
  - a-sovereign-data-estate
  - the-target-state-is-not-the-plan
  - a-gitops-rollback-needs-time-to-reach-git
  - the-node-remembers-what-git-does-not
draft: false
tags:
  - self-hosting
  - recovery
  - sovereignty
  - supply-chain
  - ai
summary: >-
  Running a system locally establishes little about the ability to reconstruct
  or maintain it independently. Qualify releases against the loss of their
  suppliers, rather than treating self-hosting as sufficient evidence.
explorePrompt: >-
  How would you qualify the ability to keep doing useful work after an external
  supplier disappears? The worked case distinguishes operation of an installed
  computing environment from reconstruction of a replacement and development of
  a changed version. Source revisions and pinned digests identify materials but
  do not retain them. It proposes a narrow, verified release closure held
  outside the system's failure domain, separate custody of recovery credentials
  and isolated tests of the work itself. Choose one useful system in another
  setting and name the work, the supplier-loss scenario, the allowed
  degradation, and the hardware and skills that remain available. Trace the
  dependencies of a fresh installation rather than the running instance, then
  identify what must be retained, how new material is admitted, and how the
  recovered system obtains fresh legitimate access. Challenge the design if
  retaining the whole build closure is too costly, the work depends on a
  correspondent, or an alternative provider is a better recovery path. Produce a
  minimum recovery kit, separate operation, reconstruction and change tests, and
  explicit residual limits.
---

There is occasional discussion about having six months to prepare for a world in
which digital services become considerably less dependable, particularly as a
result of developments in artificial intelligence.

I do not know how to arrive at the figure of six months. I do find it a useful
period in which to consider an engineering question.

Imagine that the infrastructure through which software is distributed, operated
and maintained becomes unavailable. The machines in one's possession continue to
function. What can one actually do with them?

## What the running machine establishes

Suppose a cluster runs on machines I own. Its desired state is in Git, its
applications are open source and its images are pinned. A database has been
backed up successfully. Disconnecting the internet leaves the running system
largely unaffected.

Now suppose a disk fails.

The installer needs to come from somewhere. The controllers need their images.
Git contains references to charts, source repositories, and packages rather than
necessarily containing their contents. The database backup needs both the
restore tool and credentials that must be usable without retrieving them from an
application being restored.

There are three different claims to qualify:

- **Operation.** I can continue performing the required work without the
  supplier, including restarting services and renewing the credentials needed
  for the work.
- **Reconstruction.** I can bring up a replacement from the materials I retain,
  under the same absence of suppliers.
- **Development.** I can repair or change the software, build it, deploy the
  change and verify or reverse it with the tools available to me.

These are claims about particular operations under particular failure
conditions, not permanent attributes of a product. A machine may run software
indefinitely while being impossible to reinstall. Another may be perfectly
rebuildable but still require a remote account to perform its useful work.

For much of the software I run, I am more interested in the second and third
claims than in owning a computer that keeps running until something breaks.

## Possessing the description

A package lockfile, a Git commit or an image digest identifies the objects I
intend to use. It does not establish that I possess those objects, that someone
will continue supplying them, or that I can produce them from the materials
available to me.

Consider the scope of a release. The record commonly describes the version of an
application, its dependencies and the desired state of the environment. A
release qualified for independent reconstruction would also retain:

- The particular installer, application images, charts, package dependencies and
  executable recovery tools, including those used only by backup jobs or during
  bootstrap.
- The source, build inputs and toolchains for the parts that I intend to be able
  to modify.
- Application state, its format and a coherent recovery checkpoint.
- The verification materials needed to establish that the retained bytes are the
  ones accepted for the release.
- The separately protected means of establishing legitimate access to a new
  instance. Restoring a system's state must not reinstate expired authority.

The same distinction applies to a model identifier. If an application loads its
model weights at startup, the weights, tokenizer, runtime and the means of
instantiating that runtime are part of the system, whether or not they appear in
the application repository.

I would call the retained set the _release closure_: the materials needed to
instantiate the particular release, for the operations and platforms it claims
to support. This is intentionally narrower than a mirror of the software
industry. The software that a particular task will never use does not need to be
included merely because it exists.

The closure has to be qualified, not inferred from a successfully resolved
dependency list. A compiler needed for a new build, a certificate chain needed
for fetching from a local registry, or an image used only when restoring a
failed database may be missing from an inventory of currently running pods.

## The recovery system

A modest implementation would retain the release closure outside the failure
domain it is intended to recover. A small ordinary computer, with a second
physical copy of the important material, can serve a Git mirror, a populated
container registry, a local package store, local name resolution and time, and
readable runbooks. It need not become another orchestrated cluster.

The operator should be able to start that system without authenticating to the
failed cluster. Sensitive recovery material needs independent encrypted or
physical custody; it does not belong in the general artifact mirror.

```text
external distribution
         |
 acquisition and verification
         |
    accepted release
         |
 independent recovery store
         |
   +-----+-----------+
   |                 |
 ordinary systems   build and recovery tools
```

Much of the necessary functionality already exists.
[Flux supports air-gapped installation](https://fluxcd.io/flux/installation/configuration/air-gapped/)
from private Git and image registries. Talos has
[an offline image cache](https://www.siderolabs.com/blog/air-gapped-kubernetes-with-talos-linux).
Nix can retain both
[flake inputs](https://nix.dev/manual/nix/2.26/command-ref/new-cli/nix3-flake-archive)
and realized system closures. The interesting change is not the selection of
these components. It is the point at which the operator acquires and qualifies
the material: before accepting a new release, rather than after losing access to
its suppliers.

A pull-through cache is useful during ordinary operation. An actually populated
and verified set of release artifacts is what supports reconstruction. There is
no evidence that the first has become the second until somebody tries to build
from it.

An unavailable upstream and an untrustworthy upstream are different incidents.
Retaining known-good versions limits the former. It may also provide a starting
point from which to reason about the latter, provided that new releases are
verified and reviewed before promotion. Blindly mirroring whatever is currently
available is not an adequate response to either problem. Freezing the system
indefinitely also accumulates security and compatibility debt.

## Whose dependencies?

One scenario worth considering in Europe is a prolonged interruption of
US-operated services while ordinary European infrastructure remains available.
One should also consider the simpler case in which the site has no external
connectivity at all.

Both lead to some awkward distinctions:

- An open-source application may be unusable if the service through which it
  authenticates its users disappears.
- A European-hosted application may depend on American identity, certificate,
  distribution or network services.
- An American-developed database may be installable, maintainable and usable
  entirely on the operator's premises.
- A proprietary binary may work independently for years while remaining
  impossible for the operator to repair.

Jurisdiction, freedom to inspect or modify software, and operational
independence matter for different reasons. None establishes the others. Ask
which actor or service can prevent an operation from taking place, what is
needed to resume it, and whether those means are available under the failure
being considered.

This also changes the rationale for self-hosting. It can be a way of obtaining
an independent recovery path rather than a commitment to operate every service
oneself. A hosted service can earn its cost without being allowed to become the
only means of doing the work.

## Qualifying independence

I would give a small environment three progressively more revealing exercises.
Use a spare machine and an isolated network rather than destroy the working
installation. Declare the suppliers that are considered absent, and deny the
routes to them at the network boundary. An unrestricted test that happens not to
use the internet is weak evidence of a disconnected build.

1. Continue ordinary work, restart a representative service, establish a new
   authenticated session and issue a certificate through the retained local
   means. Record which operations fail rather than treating a cached home page
   as proof of availability.
2. Start with a blank disk and reconstruct a service and its state from the
   release closure and retained recovery material. The old installation must not
   supply an undocumented dependency of the new one.
3. Make a change that was not in the original release, build it, deploy it,
   verify the changed result and recover the previous version. Use an
   independently defined expected result rather than the build tool's own
   success message.

The exercises should name the tested operations, artifact revision, retained
materials, external access allowed, observed result and remaining exclusions.
Repeat them when the relevant release closure changes. An automated recovery
procedure that has not been exercised is a procedure, not a recovery result.

There will be things I cannot reproduce: the industrial capacity to manufacture
computer components, a remote correspondent's availability, a payment network,
or the capabilities of a frontier model on a small local machine. This is not a
plan for technological autarky. The useful question is which work can continue
at a degraded but adequate level after the supplier is no longer available.

That suggests a reasonably tractable use of six months: select the work worth
preserving, retain the materials needed for it, and demonstrate that a fresh
machine can do the work. I would start with the actual failure of one useful
service rather than procure more servers or mirror a larger part of the
internet.

A particularly interesting instance is the
[data estate](/notes/a-sovereign-data-estate/). The data may already belong to
its owner while the ability to perform a business calculation, authorize that
calculation and verify its result belongs to several different providers.
