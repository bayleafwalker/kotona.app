---
title: A small rack for the Kubernetes control plane
role: exploration
status: prospective
lifecycle: current
area: homelab operations
published: 2026-12-24
lastRevised: 2026-12-24
projects:
  - gitops-cluster
relates:
  - owning-the-means-of-recovery
  - the-node-remembers-what-git-does-not
draft: false
tags:
  - kubernetes
  - talos
  - homelab
  - hardware
  - recovery
summary: >-
  A cost-first plan for a serviceable Kubernetes control plane: qualify existing
  compute modules and a shared carrier first, then compare independent removable
  SBC cassettes against actual recovery and cost requirements.
explorePrompt: >-
  How would you design a low-cost recoverable cluster control plane from the
  equipment available to you? The worked case proposes three voting members and
  a cold spare, commodity compute with 8–16 GB RAM, local SSDs, individually
  switched power and removable cassettes. It prefers qualifying an already owned
  Turing Pi and compute modules before buying boards, but treats the carrier,
  its switch and supply as one failure domain. The CM4 storage connectivity
  limits also mean that nominally similar slots cannot be treated as
  interchangeable. Cheap refurbished computers set the purchase-price baseline;
  new modules must justify their premium through density, performance or
  manageability. Apply the problem to a different rack or edge environment.
  Identify equipment already owned, service requirements, correlated failures,
  storage constraints and delivered cost, including accessories. Compare a
  shared carrier, separate computers and retaining the existing hardware.
  Challenge the preference for independent cassettes where the required
  availability does not warrant the extra cost, and reject the shared carrier
  where failure would remove quorum. Produce a small bill of materials, a
  replacement procedure that preserves membership and a test plan distinguishing
  physical service time, API availability and restoration of redundancy.
---

I would like to give the Kubernetes control plane rather less hardware than it
currently tends to acquire. The useful unit would be a small machine that can be
removed from a rack, replaced, and provisioned again without touching the
cabling or configuration of its neighbours.

**Working model.** Three active control-plane machines and one cold spare, using
commodity compute, local SSDs and individually controllable power, should be
sufficient for a modest home cluster. The case for building a dedicated chassis
depends on the cost of the assembled system, not the price of an SBC. I have a
Turing Pi already, with some compute modules, so there is a considerably cheaper
first experiment than designing a chassis from scratch.

This is a plan, not a record of a build. No performance, power consumption or
replacement timings have been measured for the proposed configurations.

## What the machines need to do

I would aim for four fairly modern CPU cores, 8 GB of memory (16 GB where the
price difference is small), a replaceable 128–256 GB SSD, and at least gigabit
Ethernet. DDR4 is a sensible way to use cheap second-hand memory, not a
requirement that excludes newer boards with soldered memory. I would target
€60–100 per equipped node and 5–15 W of ordinary consumption, excluding the
network switch and supply losses. Neither target is an acceptance result.

The machines are intended principally for the API server, controllers, scheduler
and etcd, not for running the general application estate. I would measure the
latency of durable writes to etcd under load before paying for additional CPU
cores. The
[etcd hardware recommendations](https://etcd.io/docs/v3.5/op-guide/hardware/)
are a reasonable starting point. Capacity advertised on the storage package is
less interesting than repeatable write latency; a modest SATA SSD is preferable
to a larger microSD card for this workload.

## Use the carrier I already have

Turing Pi has already built a substantial part of the thing I was contemplating:
a Mini-ITX carrier with four compute module sockets, a managed Ethernet switch
and a separate baseboard management controller (BMC). The
[Turing Pi 2.5 documentation](https://turingpi.com/product/turing-pi-2-5/)
describes that configuration. I need to check my board revision and the memory
and storage configurations of the modules before ordering anything.

I believe I have two Raspberry Pi compute modules and one Turing module. If
these are CM4s and an RK1 on a Turing Pi 2-series board, the CM4s need the
[CM4 adapters](https://turingpi.com/product/cm4-adapter/), listed at $12 each
before freight and applicable tax. The RK1 fits the carrier directly. Both
module types appear in the
[Talos support matrix](https://docs.siderolabs.com/talos/v1.15/getting-started/support-matrix).
This establishes platform support, not a successful installation on my
particular configuration.

There is an awkward detail that changes the storage layout. Despite the presence
of four M.2 connectors, the board's
[I/O mapping](https://docs.turingpi.com/docs/turing-pi2-specs-and-io-ports)
explicitly excludes the CM4 from their NVMe connections. For the documented
Turing Pi 2 layout, node 3 has SATA connections and node 4 has USB 3.0
connections. If the board and module revisions match, I would trial the RK1 on
an NVMe SSD, a CM4 using SATA storage in slot 3, and a CM4 using a suitable USB
3.0 SSD in slot 4. Boot and installation paths, durable writes and power-loss
behaviour need testing separately. A smaller CM4 or a module without usable
storage can still serve in a disposable test cluster without meeting the
production specification.

## The carrier as a failure domain

The carrier is one failure domain. Three voting members on it tolerate one
failed compute module or SSD, but not every single hardware failure. I do not
have credible field failure rates for the carrier or its components, so a
numerical probability would be invented. The consequence can be assessed without
it:

- A failed module or SSD removes one member. The remaining two retain quorum;
  this is the failure the ordinary spare cassette addresses.
- Failure of the shared power supply, board-level regulation, switch or
  sufficiently severe carrier fault can remove or isolate all three members. The
  API becomes unavailable, even if applications on independent workers continue
  to run for a while.
- A BMC management failure is a separate case: it might only prevent remote
  service, rather than take down the running machines. Test this rather than
  assuming either behaviour. The BMC's ability to switch individual nodes does
  not imply independence of their power paths.
- A common electrical fault, overheating or physical damage might also damage
  multiple modules or SSDs. Losing quorum is not necessarily losing the
  persisted data, but neither do multiple local disks constitute a backup
  against that event.

I would rate the residual availability risk of the single-carrier topology high
for the primary control plane and acceptable for a disposable test cluster. The
severity of a shared component fault is a full control-plane outage. Its
frequency is unknown. A spare module reduces recovery time for one class of
faults; a compatible spare carrier and a spare supply reduce repair time for
others, but cannot preserve quorum while a carrier is changed. A snapshot stored
outside the chassis limits the data-loss consequence but does not make the API
available during restoration.

Putting two of three members on one carrier is not a compromise that tolerates
carrier failure: the independent member still loses quorum. I would put at most
one voting member on the Turing Pi if the primary cluster must tolerate loss of
that board, with two other members on independent machines and appropriately
independent network and power paths. The remaining slots can be used for
non-voting test machines or workers. The topology still needs to be assessed for
common upstream switches, UPSs and site-wide failures.

This changes what the cheapest acceptable design means. I can use a compact
carrier for the lab and keep the existing independent machines for the primary
control plane, or qualify the carrier as one member of a distributed design.
Only if I deliberately accept an outage and its tested restoration time would I
place the entire primary quorum on the carrier.

## If the boards are individually replaceable

There are a few credible hardware choices for a later design. Prices are
December 2026 observations or planning thresholds, not delivered quotes.

- A refurbished Fujitsu FUTRO S740 is a cheap x86 machine with a DDR4 SO-DIMM
  slot, passive cooling and M.2 SATA storage. A
  [German refurbished listing](https://www.ebay.de/itm/188286544119) offered the
  4 GB / 8 GB storage configuration for approximately €54 each in quantities of
  four. It needs memory and SSD upgrades; its official memory limit is 8 GB.
- A [Dell Wyse 5070 listing](https://www.ebay.de/itm/196123025551) offered the
  J5005, 8 GB DDR4 and 128 GB SATA SSD configuration for €109. It is larger than
  an SBC but already has an enclosure.
- The [Radxa X4](https://docs.radxa.com/en/x/x4) is closer to the desired new
  machine: an 85 × 56 mm Intel N100 board, 8–16 GB LPDDR5 variants, an M.2 2230
  NVMe slot and 2.5 GbE. It can take a PoE+ accessory. It needs cooling, and the
  actual price after storage and power accessories may defeat the reason for
  choosing it.

I have since seen asking prices of €47 for a used 4 GB Wyse 5070, €110 for an 8
GB Radxa X4, €160 for the 16 GB variant, and €180 for an 8 GB CM4. These are
observed offers rather than independently verified, delivered quotes. The €47
machine needs a RAM upgrade to meet the 8 GB target; its disk, condition and
included power supply still need checking. For four machines, including a spare,
the acquisition prices alone are €188, €440, €640 and €720 respectively, with
different components still missing from each.

For an equipped-node comparison I would use the following illustrative
allowances:

- Wyse: €47 plus €20–55 for a required memory upgrade and, as needed, an SSD and
  supply, or €67–102 per machine (€268–408 for four).
- Radxa X4, 8 GB: €110 plus €35–60 for NVMe, cooling and node-side power
  accessories, or €145–170 per machine (€580–680 for four).
- Radxa X4, 16 GB: the same accessories, or €195–220 per machine (€780–880 for
  four).
- CM4, 8 GB: €180 before adapter and storage. Four new modules would cost €720
  before fitting any storage or buying a carrier.

These additional costs are budget assumptions, not supplier quotes. Add €30–60
for a simple chassis and €40–150 for additional shared power and management
equipment, depending on what is already owned and avoiding double-counting of
node-side accessories. The resulting refurbished budget is €338–618; the 8 GB X4
budget is €650–890 and the 16 GB X4 budget is €850–1,090. A newly purchased
switch, UPS or substantial electrical work would be extra.

The cheap Wyse can absorb €63 in upgrades before reaching the price of the bare
8 GB X4. It has already paid for its case, cooling and much of its physical
integration. The X4's argument is density, performance and the convenience of
PoE, rather than a lower purchase price. At €180 for a new CM4, I would not
expand the Turing Pi with new CM4s solely to fill its sockets. Using the modules
I already possess is a different calculation: the relevant costs are now the
adapter and storage, not the replacement price of the module.

I would keep functioning independent control nodes, qualify the existing Turing
Pi for experiments, and use the Wyse as the price baseline for any additional
independent voting members. The X4 remains the more compelling new-board option
if compact cassette geometry justifies its premium.

The independent design I would investigate is a roughly 2U, 10-inch rack chassis
with four vertical SBC cassettes and a depth target of 150–200 mm. Each cassette
carries the board, heatsink and SSD, a board-specific mounting plate, accessible
power and Ethernet connections, a handle and an inventory label. The mounting
plate changes with the board. The mechanical interface to the rack should not
have to. Bigger refurbished computers can use their original enclosures on a
larger shelf.

I would start with manually disconnected, accessible cables rather than a
blind-mate connector or an electrically live removable backplane. The
neighbouring three slots must remain undisturbed when one is serviced. That is
the useful part of hot replacement in this application.

## Power and management

A managed PoE+ switch is an attractive option for an independent SBC design: one
cable, individual port switching and, where supported, power telemetry. Radxa
offers a
[25 W PoE+ HAT](https://radxa.com/products/accessories/25w-poe-plus-hat-12v/)
for the X4. Its power allowance needs to be qualified at boot and peak load with
the intended cooling and storage. A single PoE switch also couples the power and
network failure domains.

An alternative is an enclosed DC supply with individually protected, switched
and metered branches and a separate network switch. The branch interfaces would
have to match the actual board specifications, including any USB-C Power
Delivery negotiation. An existing DC supply is useful only after checking its
voltage, connectors, inrush and protection. I would leave mains wiring and
custom electrical hot-swap circuitry outside the initial design.

The Turing Pi BMC is a useful reference for what belongs outside Kubernetes. I
would want the management implementation to distinguish:

- Electrical state: a slot is enabled, drawing current and not exceeding its
  expected consumption.
- Machine state: the board has booted, is reachable through Talos and has
  acceptable temperatures and storage health.
- Cluster state: the API is available and the machine is a healthy etcd
  participant.

Availability checks and provisioning should be possible from a machine that does
not depend on the cluster. Retain the installer, machine configuration, recovery
credentials in separate protected custody and a recent verified etcd snapshot
there. This is the small hardware case of
[owning the means of recovery](/notes/owning-the-means-of-recovery/).

## Qualify replacement, not just the first installation

The spare should be either blank or contain only a qualified installer. It
should not contain a clone of another member's identity or running etcd state.
Keep the hardware serial, cassette, network identity and logical membership
separate in the provisioning record.

For an isolated test cluster, remove one node at a time with an API client
writing and reading test objects continuously:

1. Verify the other two members are healthy and a current snapshot is available.
   Fence the failed member so it cannot return unexpectedly.
2. Remove the old etcd membership using the procedure appropriate to the
   installed Talos release. For a reachable, deliberately retired member,
   [Talos reset handles graceful departure](https://docs.siderolabs.com/talos/v1.14/learn-more/control-plane).
3. Switch off the slot, remove the machine and install a spare.
4. Provision fresh state and a unique node identity using the retained
   configuration and installer.
5. Verify the three-member cluster, replication, API endpoint and the test
   client. Stop if a second member becomes unhealthy.

The target is under two minutes of physical work and fifteen minutes to restore
three-member redundancy, rather than fifteen minutes of permitted API downtime.
A carrier replacement is a different exercise; it may require snapshot
restoration when quorum is lost. Test it separately. The previous lesson that
[a node remembers what Git does not](/notes/the-node-remembers-what-git-does-not/)
applies to firmware and storage as well as member state.

The next purchase should be the missing adapters, not four new computers. First
inventory the Turing Pi and modules, then measure boot and steady-state power,
storage latency, memory pressure under a representative control-plane load, and
fresh installation and member replacement. If the mixed modules satisfy those
tests, the remaining question is whether reducing the shared failure domain is
worth another enclosure. If they do not, the measurements will say what the
independent cassettes need to improve.
