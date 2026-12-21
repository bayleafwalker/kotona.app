---
title: A sovereign data estate
seoTitle: A sovereign data platform beyond open table formats
role: exploration
status: prospective
lifecycle: current
area: data architecture
published: 2026-12-21T14:40:12+02:00
lastRevised: 2026-12-21T14:40:12+02:00
projects: []
relates:
  - owning-the-means-of-recovery
  - a-reference-architecture-is-a-hypothesis-library
draft: false
tags:
  - data-platforms
  - sovereignty
  - authentication
  - authorization
  - data-portability
  - recovery
summary: >-
  A proposed project family for data ownership, independent authority and
  replaceable execution. Qualify the estate by producing a correct new result
  after losing its original engine, catalog and provider access.
explorePrompt: >-
  How could a data owner qualify continued processing after losing a chosen
  supplier rather than merely demonstrate possession of exported rows? The
  worked case defines an as-of report with late corrections, independently owned
  versions and metadata, fresh scoped access grants, and interchangeable
  processing engines. It starts with coarse dataset isolation because raw
  storage credentials can bypass catalog-only policies, and it tests a new
  correction under restored data and newly issued authority. Choose a different
  data-processing obligation in a synthetic setting. Specify its time semantics,
  deadline, owners and permitted operations, then separate portable data and
  metadata, identity, authorization decisions and enforcement, execution, and
  acceptance. Identify exactly where the case differs from the worked example:
  perhaps streaming latency, row-level restrictions, feature compatibility or
  cross-owner data make a seam inadequate. Challenge the proposed decomposition
  where an existing system already owns a responsibility or where no practical
  enforcement point exists. Return a minimal vertical slice, candidate ownership
  boundaries, independent expected results and negative controls, recovery
  constraints, and criteria for splitting further projects only when needed.
---

Consider a data platform whose supplier becomes unavailable on a Monday. The
organization has a copy of the data. The transformation code is in Git. Its
analysts know the business.

Can it produce Tuesday's report? Can it authorize someone new to produce that
report, or prevent someone whose access has been revoked from reading the
underlying data? Can it account for a correction that arrives on Wednesday?

This is more specific than proving the organization could eventually migrate to
another platform. It concerns a processing obligation, its deadline, and the
rights and resources required to meet it.

**Working model.** An independently owned data estate should be able to retain
its data, establish legitimate access to it, and perform qualified operations on
it while replacing the systems that ordinarily provide those capabilities. I
would explore this as a family of projects, not another all-purpose warehouse or
managed platform. The design is prospective; the qualification described below
has not been run.

## An open table is a partial answer

Databricks and Snowflake are interesting precisely because they are not devoid
of portability mechanisms. Databricks uses open storage formats, including Delta
Lake. But a directory of Parquet files underneath a Delta table is not
necessarily the table. The transaction log determines which files constitute its
state, and a client must understand the applicable
[protocol and table features](https://docs.databricks.com/aws/en/tables/features/feature-compatibility).
A substitute engine may be capable of reading a table without being capable of
updating it correctly.

Snowflake's native warehouse cannot be installed independently by the customer.
However, it supports
[bulk unloading](https://docs.snowflake.com/en/user-guide/data-unload-overview)
and access to
[Iceberg tables managed by external catalogs](https://docs.snowflake.com/en/collaboration/open-format-sharing-access-iceberg).
An externally managed table can make Snowflake a consumer of another data estate
rather than the only means of accessing its data. This requires the storage,
catalog and credentials to survive the loss of the particular provider against
which independence is claimed.

Above the data are scheduled jobs, access rules, views, SQL functions, lineage,
metadata, runtime behaviour and processing obligations. Some can be transferred
as they are. Some require a different implementation and a comparison of the
results. An open format removes an important obstacle. It does not establish
that the owner can continue operating the data platform.

## Preserve a processing obligation

Imagine a fictional business with several years of customer and contract
history. It must prepare a report identifying the contracts in force at a
reporting date, the associated transactions and corrections known at the time of
determination.

A second implementation needs more than exported table contents:

- A consistent snapshot of the inputs, the required history and their logical
  identities.
- A specification of the calculation, including valid time, recording time,
  rounding, missing references and the treatment of late corrections.
- Executable transformations and the means of provisioning them locally.
- The information needed to decide who may read, process and publish which data,
  independently of the original engine.
- An expected result or reconciliation that does not simply accept whatever the
  first implementation produced.

Equivalence of the report does not require the second engine to have identical
SQL syntax or to support every feature of the first. It requires it to preserve
what matters to this operation. If the owner can reconstruct the report but not
yet resume ingestion, that is a useful qualified reporting capability, not a
qualified replacement for the whole platform.

## Who can grant access to data?

A local data copy alongside a local identity provider sounds like a good start.
It is not yet a useful separation of responsibilities.

Authentication establishes which person or workload is making a request. A data
owner, or an authority authorized by that owner, must separately decide whether
that principal can perform a particular operation on a particular version of a
dataset. A query engine should not obtain the permanent right to read an entire
storage estate merely because it is a recognized workload.

Consider the lifecycle of a single report job:

1. The worker presents an independently verifiable identity, established by an
   identity provider or workload identity system.
2. The authority evaluates the request against the owner's policy. It permits a
   specified read of the input version and a write to an isolated candidate
   output location, for a limited duration.
3. The storage and execution interfaces enforce those decisions. The worker
   supplies its execution result and evidence of the input and output versions.
4. A separate check verifies the result. The authorized publication operation
   changes the accepted output reference. A successful query does not do so on
   its own.
5. The grant expires or is revoked. Reconstructing the job or the storage system
   from a backup does not restore that grant.

There is an important counterexample. An arbitrary engine given a credential
that reads all underlying objects can bypass row and column restrictions that
exist solely in a catalog. There is no sovereignty gain from moving such a rule
to an independent policy service if no data path enforces it.

I would begin with isolation at the dataset and object boundary, not a general
claim of interoperable fine-grained SQL security. A restricted dataset may need
its own independently materialized representation, or a trusted query-serving
boundary that enforces the finer policy without handing the client raw storage
access. Each admits different execution paths and costs.

Revocation also needs an observable bound: withdrawing a grant should prevent
subsequent protected operations within the declared enforcement interval, not
merely update a record in the authority service. It cannot retract bytes already
delivered to a worker. That is a constraint on the access design, not something
a shorter-lived token makes disappear.

## A family of projects, if the seams earn their keep

I would give the work its own set of repositories as independent
responsibilities emerge. Working repository names are useful in describing the
proposal, but not yet evidence that those repositories must exist.

| Proposed project     | Responsibility                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `data-contracts`     | Logical dataset identifiers, schemas, versions, operation contracts and publication receipts independent of any engine.  |
| `data-authority`     | Principal binding, owner policies, scoped grant issuance, renewal and revocation.                                        |
| `data-storage`       | Data versions, independently owned catalog and metadata, storage adapters, retention and recoverable checkpoints.        |
| `data-execution`     | Execution environments and adapters that translate a declared operation into an actual engine invocation.                |
| `data-qualification` | Synthetic inputs, independent expected results, negative controls, provider-replacement exercises and retained evidence. |

A possible relationship between the responsibilities:

```text
identity provider       data owner
       |                    |
    principal           policy and decisions
       +---------+----------+
                 v
           data authority
                 |
        scoped operation grant
                 |
    execution adapter <--> storage and catalog
                 |
          candidate result
                 |
       independent qualification
                 |
        authorized publication
```

None of these projects needs to implement an identity provider, database, object
store, SQL engine, scheduler or a second agent work tracker. Existing
implementations can occupy those roles. A work coordinator such as
[Vuoro](https://vuoro.cloud/) may coordinate an assignment, and an operation
broker may mediate permitted operations. Neither substitutes for enforcement on
actual data reads and writes.

The stronger test of a boundary is whether its implementation can be removed or
replaced without transferring the responsibility to an accidental neighbour.
Dataset names should not be engine-specific object paths. A catalog entry should
not be the only retained knowledge of an accepted table version. An engine's
internal job ID should not be the publication record.

A first implementation would keep the contracts, reference slice and
qualification close together. I would extract independently versioned authority,
storage and execution components when the first working replacement establishes
where their seams actually are.

## The amount of infrastructure is not the starting point

For illustration, events of 1 KB arriving at 1,000 per second yield 86.4 GB per
day and roughly 31.5 TB per year. With an assumed 4:1 compression ratio, a
single retained year's events occupy about 7.9 TB before replicas, derived
tables, history, working space and independent backups.

Reading 1 TB at an effective 100 MB/s takes about two hours and 47 minutes; at 1
GB/s, about 17 minutes. These figures are transfer-time arithmetic, not measured
SQL performance. The required bytes, join intermediates, CPU work, concurrency
and deadline matter considerably more than the largest table's row count.

A few modest machines may be adequate for ingestion, identity, catalog and
orchestration. One large-memory machine with local NVMe can often be a simpler
analytical engine than many smaller workers. Parquet and DuckDB are attractive
for the first experiment; Iceberg with an independently operated catalog and
Spark or Trino can earn their place when the scale and interoperability
requirements demand them.

The independent estate does not need to reproduce the peak concurrency or idle
capacity of the original warehouse. It needs enough capacity to perform the
obligations admitted to its recovery mode. Measure real queries with a few
representative concurrent workloads and a large backfill before using nominal
hardware specifications as evidence of that capacity.

## First proof

I would begin with one deliberately narrow development slice. Generate two
synthetic tenants, historical contracts and transactions, late-arriving records
and at least one independently calculated expected report as of a specified
date. Keep the relevant table bytes, metadata, runnable dependencies and
calculation specification outside the original processing environment.

Then perform this exercise:

1. Authenticate a fresh worker and issue a scoped grant for one tenant and a
   specific input version. Execute the transformation with one engine and
   reconcile its result. Do not grant the worker general access to the second
   tenant's files.
2. Attempt an unauthorized read and write and require both to fail at the actual
   access point. Revoke the grant while the job is live and verify that the next
   protected operation is denied within the stated bound. Check that a wrong
   temporal calculation fails the independent reconciliation.
3. Make the first engine and original catalog unavailable. On an isolated
   installation, reconstruct the required version and run the operation with a
   second engine. The recovered environment receives fresh authority; it must
   reject the earlier revoked grant.
4. Introduce a new correction and calculate the revised report. Verify the
   authorized publication operation and reconstruct the accepted result from the
   retained evidence.

Reproducing yesterday's report could merely prove that a copy of yesterday's
work was preserved. The new correction tests whether the capacity to continue
the work has survived. The denied operation tests whether the ability to decide
who may do that work has also survived.

After the semantic and access checks pass, I would increase the dataset from a
small fixture to representative 100 GB, 1 TB and eventually 10 TB workload
sizes. Record the processing window, peak memory and scratch space, the recovery
time and the cost of the deliberately degraded service. A result that misses the
declared deadline cannot qualify the corresponding obligation merely because all
rows are correct.

The question is not whether to stop buying managed compute. It is which parts of
the estate must belong to its owner if managed compute is to remain a
replaceable implementation choice. I would start by trying to produce the
corrected report, under freshly established authority, without the original
platform. If it fails, that failure—not the proposed repository diagram—should
determine the next project.
