---
title: A homelab designed for replacement and recovery
role: exploration
status: prospective
lifecycle: current
area: homelab operations
published: 2026-12-24
lastRevised: 2026-12-24
revisionSummary: >-
  Expanded the control-plane hardware comparison into an incremental design for
  serviceable compute, independent recovery, power and networking, and workshop
  qualification.
projects:
  - gitops-cluster
relates:
  - owning-the-means-of-recovery
  - the-node-remembers-what-git-does-not
  - the-target-state-is-not-the-plan
draft: false
tags:
  - kubernetes
  - talos
  - homelab
  - hardware
  - recovery
  - power
summary: >-
  A cost-first plan for a small homelab: keep working compute, make nodes
  individually replaceable, separate shared failure domains and qualify
  independent recovery using the existing equipment.
explorePrompt: >-
  How would you make a small computing installation replaceable and recoverable
  without buying a miniature datacentre? The worked case keeps functioning
  independent control nodes, uses three voting members and a cold spare, and
  evaluates inexpensive refurbished hardware and an owned multi-module carrier
  on delivered cost and faults that can remove quorum. Shared power, switching
  and carrier hardware can defeat logical redundancy. Existing racks, separately
  managed power, independent recovery materials and a workshop for qualification
  take priority over new machinery. Apply the problem to an installation with
  different hardware, outage tolerance, storage dependencies, power arrangements
  and available skills. Identify what already exists, which loss scenarios
  interrupt the work or destroy state, and what can be recovered without the
  production systems. Challenge the independent-machine preference if an
  explicitly accepted outage makes a common carrier cheaper, or the simple
  spare-switch approach if downtime is unacceptable. Produce an equipment and
  failure-domain map, a costed incremental design, a maintenance and recovery
  sequence with stop conditions, and acceptance tests that separate service
  continuity, restoration of redundancy, whole-system restoration and physical
  qualification. State which conclusions require measurements rather than
  procurement.
---

I started with a small rack for the Kubernetes control plane. I wanted three
machines whose main job is to keep the cluster governable, and a spare that
could be installed without dismantling the other three. Looking at the rest of
the equipment made the proposed new rack seem rather less necessary. I already
have cabinets, working nodes, some spare power equipment, a Turing Pi and a
place to work on electronics. The less satisfactory part is the relationship
between them.

**Working model.** Keep the existing machines while making their power, network
and physical mounting individually serviceable. Put the means of recovery
outside the cluster, and qualify replacement hardware in a separate workshop.
Buy more compute only where the measurements or a new workload justify it. The
eventual control plane might be considerably smaller, but that is an outcome of
the work rather than its starting condition.

This is a planning note. There are no new measured power, performance,
availability or restoration results in it. The dimensions, electrical
arrangements and detailed operating inventory belong to the private
implementation plan.

## Three places for equipment

The physical distinction I find useful is between equipment expected to remain
available, equipment needed when it is not available, and equipment on which I
can afford to make mistakes.

- Production: the existing network and compute cabinets, durable storage, and
  the equipment that supplies and connects them. The work here is mostly
  ordinary mounting, cable routes, unobstructed access, ventilation and labels.
- Recovery: an independent small computer with local storage, management tools
  and a second copy of the material needed to rebuild the ordinary systems. It
  should preferably not share the production room's physical failure domain.
- Development: a workshop with electronics, fabrication, spare hardware, a
  separate test network and a place to assemble and qualify a replacement before
  it becomes part of the production estate.

I would keep the building network distribution separate from the compute shelf,
and the building electrical equipment separate from both. There is little
benefit in fitting a new compute standard into a room that already has
reasonably usable racks. The exact shelf geometry should follow a measurement of
the actual rack, its support, cooling and cable depth. Make the existing
equipment removable before trying to make it smaller.

A portable service console also seems more useful than allocating a permanent
monitor to every machine. Access to firmware and an installer is one of the
things I want to retain when the network is unavailable.

## Give the computers distinct jobs

The control-plane machines run the API server, scheduler, controllers and etcd.
I would keep general-purpose worker capacity separate, with a larger worker for
demanding computation and a separate accelerator where required. Bulk storage
and application backups can remain on dedicated storage equipment. A
power-intensive worker might be stopped when not needed, provided that
application placement, storage replication and shutdown behaviour permit it.

For the control plane, the target remains three voting members and an unjoined
cold spare. Four voting members still require three votes and tolerate only one
loss; a spare on a shelf does not change the required majority. See the
[etcd FAQ](https://etcd.io/docs/v3.5/faq/) for the membership arithmetic.

A dedicated control node should probably need no more than four modestly recent
cores, 8 GB of memory (16 GB if inexpensive), local 128–256 GB SSD storage and
at least gigabit Ethernet. DDR4 is useful because cheap replacement memory
exists, but it need not be a requirement. My original targets were €60–100 per
equipped node and 5–15 W of ordinary consumption, excluding network and supply
losses. Neither is known to be achievable with a particular candidate.

I would check a representative control-plane workload and durable etcd write
latency before buying faster processors. The
[etcd hardware recommendations](https://etcd.io/docs/v3.5/op-guide/hardware/)
and [disk metrics](https://etcd.io/docs/v3.5/metrics/) describe the relevant
resource and latency considerations. An SSD which reliably commits a small write
is worth more here than a large advertised capacity or an impressive sequential
throughput number. Record WAL fsync and backend commit latency, failed and
pending proposals, leadership changes, memory pressure, and temperatures.

## How cheap is a replacement?

December 2026 asking prices make a useful comparison. I have seen a 4 GB Dell
Wyse 5070 for €47, an 8 GB Radxa X4 for €110, the 16 GB X4 for €160, and an 8 GB
Raspberry Pi CM4 for €180. These are observed offers, not independently verified
delivered quotes. The first is not yet a machine that meets the 8 GB
specification. Case, storage, cooling, delivery and power accessories need to be
counted.

For four machines, including a cold spare, I would allow:

- Wyse 5070: €47 plus €20–55 for RAM and, where required, an SSD and supply.
  €67–102 equipped, or €268–408 for four.
- Radxa X4, 8 GB: €110 plus €35–60 for NVMe, cooling and node-side power
  accessories. €145–170 equipped, or €580–680 for four.
- Radxa X4, 16 GB: €195–220 on the same basis, or €780–880 for four.
- CM4, 8 GB: €180 before adapter and storage. Four new modules would cost €720
  before fitting any storage or buying a carrier.

These allowances are not supplier quotes. A new small chassis and additional
shared power or management equipment might add another €70–210, depending on
what is already owned and what the node-side accessories include. A new switch,
UPS or electrical work would be additional. The sensible comparison is with the
cost of retaining the existing working control plane, which does not incur four
new acquisitions at all.

Earlier in the comparison I saw an equipped
[8 GB / 128 GB Wyse listing](https://www.ebay.de/itm/196123025551) at €109 and a
[FUTRO S740 listing](https://www.ebay.de/itm/188286544119) at roughly €54 per
machine in quantities of four, with memory and storage upgrades still needed.
They are useful reminders to compare configurations rather than listing titles.

The [Radxa X4](https://docs.radxa.com/en/x/x4) is an interesting new-board
option: a small Intel N100 board with memory soldered to it, M.2 2230 NVMe and
2.5 GbE. The Wyse can absorb €63 in upgrades before reaching the price of the
bare 8 GB X4, and comes with a mechanically integrated enclosure and cooling.
The X4's argument is density, performance and potentially simpler power and
network connections, rather than a lower acquisition price.

I would buy at most one inexpensive independent candidate initially, verify the
configuration and run the test. A used machine that needs a new adapter, a disk
and two hours of diagnosis may still be cheap, but I want those costs in the
record rather than a comparison of the cheapest two prices on the internet.

## The carrier I already have

The [Turing Pi 2.5 carrier](https://turingpi.com/product/turing-pi-2-5/)
integrates four compute module sockets, a managed Ethernet switch and a
baseboard management controller (BMC). I believe I have two Raspberry Pi compute
modules and one Turing module. The exact board revision, module type, memory and
storage need inventorying before buying anything.

If these are CM4s and an RK1 on a suitable Turing Pi 2-series board, the CM4s
need [adapters](https://turingpi.com/product/cm4-adapter/) , previously listed
at $12 each before freight and applicable tax. The RK1 fits directly. Both
appear in the
[Talos support matrix](https://docs.siderolabs.com/talos/v1.15/getting-started/support-matrix)
, which does not establish that my particular combination has been installed
successfully.

The carrier's
[I/O mapping](https://docs.turingpi.com/docs/turing-pi2-specs-and-io-ports)
excludes CM4s from its NVMe connections. For the documented layout, slot 3
provides SATA and slot 4 USB 3.0. Subject to checking revisions, this suggests
testing an RK1 with NVMe, one CM4 with SATA and the other with a suitable USB
SSD. Boot support, durable writes and power-loss behaviour need separate
qualification. A small or storage-constrained module can be perfectly useful in
a disposable cluster without meeting the production specification.

Using the equipment I own is a much better experiment than buying new €180
modules merely to complete the population of sockets. What it does not buy is
four independent machines at the level where the carrier's common hardware can
fail.

## Count votes lost, not boards installed

Three voting members on a carrier tolerate a failed compute module or its SSD.
Loss of the carrier, its shared power supply, board-level regulation or onboard
switch can remove or isolate all three. Losing only the BMC might merely prevent
management; I would test that separately rather than assume it also stops the
nodes.

There are no credible field failure rates here from which I can calculate a
probability of carrier outage. The consequence is nevertheless clear. With two
votes required, losing two modules on the same carrier removes quorum just as
surely as losing three. Applications on independent workers may continue to run,
but control-plane operations cannot be assumed to remain available.

I would assign high consequence to the shared-carrier fault for production
availability, without inventing a likelihood. A spare carrier and an independent
snapshot limit repair time and potential data loss. Neither keeps the API
available while the carrier is being replaced.

If surviving a carrier failure is the requirement, allow at most one voting
member on it. The other members need independent machines and power and network
paths that actually survive the failure under consideration. For experiments, I
am happy to have several modules on one carrier; I am not trying to maintain an
uninterrupted disposable cluster.

The same calculation applies to the proposed independent machines:

- A shared supply serving all three defeats the ordinary single-machine fault
  tolerance. Two supplies serving two members and one member still do not
  tolerate failure of either supply.
- A managed PoE switch may provide excellent individual switching and telemetry,
  but its power and network functions are a correlated failure.
- Splitting three single-connected members across two switches still leaves one
  switch whose loss removes two votes. VLAN separation changes policy, not
  hardware independence.
- A common UPS, building circuit or room is still a common failure. The
  availability requirement needs to say which of these failures is meant to be
  tolerated.

For a small home installation, a configured spare switch and a tested
replacement may be a more sensible purchase than a fully redundant switching
fabric. A ten-minute outage and a data-loss event are substantially different
propositions. The objective is to make the former short and the latter unlikely,
not to promise datacentre availability from a cupboard.

## Make the slot serviceable

The earlier idea was a dedicated 2U, 10-inch chassis for vertical SBC cassettes.
I would retain the cassette idea but drop those dimensions until the existing
rack has been surveyed. An ordinary shelf with a keyed or labeled removable
mounting plate may already do the job. Refurbished thin clients can retain their
cases.

Each removable unit should have accessible power and Ethernet, a handle or
usable extraction point, a replaceable mounting plate where needed, adequate
cooling and a stable inventory identifier. Support it mechanically rather than
by its connectors. Start with cables that can be disconnected manually after
powering the unit off. Electrically live insertion and blind-mate connectors
would add a considerable amount of design for something I might do twice a year.

The target is to remove a single machine without first moving its neighbours.
Test the operation with the cabinet populated, including cable slack, connector
access and airflow with the door closed.

## Power and network are services

The cheapest first implementation of individual power management is likely to be
the existing adapters and suitable local-control metering outlets. Measure idle,
sustained load, peak and startup consumption. Establish an actual critical-load
budget rather than summing the ratings printed on every adapter.

Divide power into equipment that must remain available for recovery, equipment
that needs coordinated shutdown, and workloads whose interruption is acceptable.
Keep the ability to reach the router, network, recovery system and control plane
during the relevant outage. Storage needs its own graceful-shutdown and restart
procedure. Stop performance workers only after their workloads and storage
dependencies permit it.

A home energy store does not by itself establish that the infrastructure socket
stays live during loss of the grid. Verify the supported backup arrangement, the
backed-up circuits, transfer behaviour and load limits before relying on it. A
local UPS may then serve mainly as transfer continuity and orderly shutdown
rather than as the entire long-duration energy supply.
[Network UPS Tools](https://networkupstools.org/docs/user-manual.chunked/) can
coordinate supported UPS equipment and ordinary hosts; an immutable Talos
installation needs its own supported shutdown path, tested under the same loss
of connectivity.

There is also a reasonable low-voltage experiment using an enclosed spare
supply. Before connecting any device, establish voltage compatibility, connector
and identification requirements, startup current, branch protection, switching
ratings and thermal behaviour. Use a non-production load first. A central supply
saves some wiring but must not silently become the common failure for the voting
members. The
[Radxa PoE+ accessory](https://radxa.com/products/accessories/25w-poe-plus-hat-12v/)
offers another candidate with a power allowance to verify under boot and load. I
would leave mains wiring and building backup changes to a qualified electrical
professional; see
[Tukes guidance](https://tukes.fi/do-it-yourself-electrical-work) .

Network changes can follow the same modest pattern: map and label the
patch-panel and switch ports, retain configuration exports, and separate
management access, cluster traffic, storage, ordinary clients, untrusted devices
and the workshop as policy requires. Preserve an approved local maintenance path
that works through the failure of ordinary routing or name resolution. The work
required to replace the core switch should be tested on an isolated network
before it is needed.

## Put recovery outside the thing it recovers

I would rather repurpose an existing worker as a standalone NixOS machine than
add another member to the cluster. It needs enough local storage for a verified
set of boot images, critical container images and charts, repository mirrors,
machine configurations, network configuration exports and readable procedures. A
provisional 2–4 TB storage allowance is for scoping the machine, not a measured
artifact closure. Retain the encrypted snapshots and separately protected means
of obtaining legitimate emergency access. Keep another copy outside the machine
and the production room.

A management and monitoring service there should be able to observe the physical
installation and the cluster independently: whether outlets are energized,
whether machines are reachable, whether switches report link and errors, and
whether the API, quorum and backups have passed their own checks. The richer
monitoring system in Kubernetes can remain useful without being the only way to
diagnose Kubernetes.

This is the hardware case of
[owning the means of recovery](/notes/owning-the-means-of-recovery/) . A
pull-through cache that has only ever been used online is not yet the retained
material needed for a disconnected reinstall. Neither the recovery credentials
nor their retrieval procedure should depend on the identity service being
restored.

I want power operations to have a consistent meaning across ordinary outlets,
BMCs and any later DC controllers. Reading power is distinct from requesting a
boot, graceful shutdown or forced cycle. Record the observed result, not just
the command sent. A cycle that loses a second etcd member must be rejected; if
the controller does not know the state of quorum it should not act
automatically. Local manual maintenance remains possible when that service is
unavailable. The power controller should require explicit authorization for
disruptive operations rather than treating an alarm as permission.

A private equipment inventory can bind a stable asset identifier to its physical
slot, port, power branch, role, observed state, expected configuration,
qualification result and replacement runbook. Do not equate that asset
identifier with the identity of an etcd member. The distinction matters when
putting a new physical machine in the old position.

## Give the workshop a job

The test bench is where I want uncertain things to fail: today's cheap thin
client, a replacement SSD, the Turing Pi's mixed storage arrangements, a printed
mount or a power-switching prototype. Give it its own network policy and a
known-good reference supply, console, diagnostic tools and appropriately
protected measurement equipment. An available work surface is more useful than
another permanently assembled experiment.

Fabrication and inventory have a related function. A printed mounting plate can
make maintenance easier if it fits, supports the load and survives the operating
temperature. A spare is useful if I know where it is, what it fits and when it
last passed an installation test. I would label ordinary parts bins, retain
design versions and distinguish acquired, assembled, provisioned and physically
qualified hardware. The test record needs to survive the machine.

The workshop need not be a second production computer room. Its environmental
conditions, especially temperature, humidity and dust, would need separate
assessment before it housed continuous critical equipment. The recovery copy
needs suitable conditions and physical separation, not proximity to the
soldering iron.

## Qualify replacement and recovery separately

Use an isolated test cluster, three voting members and a client continuously
writing and reading disposable test objects. Verify a recent snapshot before
disturbing a member. For a permanent failure, fence the old member and follow
the membership procedure for the installed Talos release; for a reachable
retired member,
[Talos reset handles graceful departure](https://docs.siderolabs.com/talos/v1.14/learn-more/control-plane)
. A reset erases the targeted machine, so it is not a harmless diagnostic
operation.

The spare holds an installer or blank qualified disk, rather than a copy of the
old member's live state. Provision a fresh identity, restore three-member
membership and wait for replication and API checks. Stop if a second member
becomes unhealthy. Do not bootstrap again merely because one old member is
missing.

There are distinct timings worth retaining:

- Physical replacement: an aspirational two minutes with an accessible prepared
  spare.
- Restoration of full three-member redundancy: initially aim for 15–30 minutes,
  with no planned API outage for one permanent member failure. Continuous client
  probes establish what actually happened.
- Whole control-plane loss: test recovery from an independently retained
  snapshot; a provisional target of one hour to restore the API is quite
  different from one hour to restore all application data and services.
- Core-switch loss: a proposed 10–20-minute replacement target using a qualified
  spare and retained configuration.

Test a disconnected recovery with the ordinary Git service, storage, identity
provider and internet unavailable. Confirm that the retained materials suffice
for a fresh machine, that a new authorized session can be established and that
application data restoration is tested independently of the etcd snapshot.

The earlier observation that
[a node remembers what Git does not](/notes/the-node-remembers-what-git-does-not/)
applies to firmware, disk state and switch configuration as well as a member's
identity.

## Do the inexpensive parts first

I would carry out the changes in the following order, keeping the production
control plane on its existing machines until the new arrangement earns a change:

1. Inventory, label and mount the existing equipment. Record failure domains,
   measured loads and the required access clearances. Reuse the shelves and
   supplies where suitable.
2. Establish independent recovery, copy and verify the minimum release
   materials, and prove that the local management tools work while production is
   unreachable.
3. Introduce power metering and environmental monitoring, verify the backup
   arrangements, and rehearse a shutdown and staged restart in an isolated
   setting.
4. Qualify the owned modules and one independent candidate on the bench. Measure
   installation, durable writes, temperature and replacement time. Only then
   choose a mechanical standard and decide whether to acquire more machines.
5. Migrate one control-plane member at a time, if the evidence warrants it, with
   a verified snapshot and two healthy surviving members. Retain the earlier
   hardware until replacement and recovery have been tested. As with
   [other live migrations](/notes/the-target-state-is-not-the-plan/) , record
   the intermediate state and stop condition as well as the target.

The modest budget allowances for organization and mounting (€50–150), recovery
storage (€0–300 depending on reuse), monitoring (€20–100) and later protected
power (€200–500 or more, excluding fixed electrical work) are independent
planning estimates. They should be replaced by a measured load and an actual
bill of materials, not added blindly to the four-node comparison.

The first useful result would be to take one failed machine to a prepared bench,
restore its replacement using local material and install it without disturbing a
healthy neighbour. I do not need a new room of computers to learn whether I can
do that.
