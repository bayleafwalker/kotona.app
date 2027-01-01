---
title: "Agent systems: what is ready to rely on"
role: synthesis
status: guiding
lifecycle: current
area: agent infrastructure
published: 2026-10-12
lastRevised: 2027-01-01
revisionSummary:
  Updates the OAuth chaining reference and clarifies policy changes during a
  run, the validity of evaluation results, and what recovery preserves.
projects: []
relates:
  - where-agent-tooling-fits
  - a-platform-capability-does-not-exist-all-at-once
  - a-field-guide-to-assurance-managed-ai-development
draft: false
tags:
  - agents
  - readiness
  - governance
  - interoperability
  - evaluation
  - security
summary:
  A maintained assessment of agent-system capabilities, separating what can be
  adopted from what still needs integration, evidence, or an explicit decision.
explorePrompt: >-
  Assess which capabilities a real technical workflow can adopt and which still
  require integration or evidence. The worked example separates reusable
  repository execution, containment, protocol exchange, policy, workflow,
  tracing and evaluation from stronger claims about delegated authority and
  acceptance across runner replacement. A worker can stop without proving that
  an external effect stopped; restored state and matching digests do not make an
  earlier approval current. Apply the same assessment to a materially different
  workflow, such as document processing or scientific computation. State its
  operators, consequences, hostile inputs, and who can change instructions while
  work is running. Distinguish the execution attempt, the external effect, and
  the decision to accept the result. Explain where the worked example’s
  conclusions carry over and where they fail. Challenge them with primary
  evidence and counterevidence. Produce a small capability register with scope,
  maturity, confidence, evidence type, limits and revisit conditions. Recommend
  the smallest viable composition, leave unknowns visible, and propose at most
  two bounded investigations tied to live decisions. Distinguish documented
  support from tested behavior and missing evidence from evidence of absence.
reference:
  purpose: design-rationale
  discoverFor:
    - assessing agent-system capability readiness and build-versus-adopt choices
    - distinguishing mature primitives from unproven cross-system guarantees
    - tracking evidence-backed changes in agent infrastructure
  establishes:
    - dated capability-level judgments with evidence and remaining limitations
    - explicit conditions for revisiting an architectural assumption
    - a maintained baseline rather than a weekly product-news archive
  doesNotEstablish:
    - comparative benchmarks or local deployment tests of the listed tools
    - universal product rankings or guarantees beyond each assessed scope
    - that missing evidence proves a capability does not exist
  supplementWith:
    - current primary documentation and release-specific compatibility checks
    - workload-specific acceptance, failure, security, and recovery tests
---

A coding agent can edit a repository and run its tests. Whether another runner
can recover the work, respect the original permission, and explain why the
result was accepted is a different question. This note tracks those questions
separately, so a product release can change one judgment without promoting the
whole system.

The [tooling responsibility map](/notes/where-agent-tooling-fits/) asks which
component owns each job. This note asks how much of that job I would assume is
available before building something. It is a maintained assessment, not a market
survey or a claim that these distinctions are new.

The unit here is a narrow operation under stated conditions, rather than an
organization's readiness or a product as a whole. That is a useful editorial
choice, not a claim of uniqueness: [technology radars also assess
techniques][radar-faq].

**Baseline established: 12 October 2026; evidence correction the same day.**
This review uses public primary documentation and the identified research. It
does not report comparative benchmarks or local deployment tests. The maturity
labels and architectural consequences are my assessment of the stated scope;
they are not certifications supplied by the linked projects.

## Current position

For a repository workflow, adopt a harness, its supported command sandbox,
existing checks, and reviewable Git changes before designing another execution
layer. Use established policy, workflow, tracing, and evaluation components for
their actual responsibilities. Use MCP or A2A where their interoperability
contract is needed, not merely because an agent is involved. The records below
explain the evidence and limits.

Treat cross-system delegation, portable recovery, and independent acceptance as
integration questions. A protocol can carry a task without deciding whether its
result is acceptable. Digest-bound attestations can identify the artifact a
verifier checked; the consumer must still know which artifact and decision it
currently expects.

Untrusted retrieved content and tool output also belong in the operating model.
Plan for manipulated model behavior and constrain its consequences outside the
model. Command sandboxing alone does not cover a separately authorized
connector, an allowed data destination, or a misleading approval request.

The useful default is to compose existing records first. Build a new component
only around a failure that the composition cannot represent or recover from.

## How to read the assessment

**Commons** means the scoped capability is established enough to start with an
existing implementation rather than a custom one. The evidence should identify
multiple independently maintained implementations, or an established standards
ecosystem with maintained implementations and documented operating constraints.
One feature page establishes availability, not this judgment. Two announcements
are not an automatic pass either: the cited implementations must cover the
stated operation. Commons does not mean universal compatibility, measured market
share, or readiness for an untested workload.

**Edge** means a capable team can pilot the capability, but compatibility,
integration, or operational evidence still needs deliberate work. **Art** means
a demonstrated frontier result, not a generally dependable implementation.
**Unassessed** means the evidence here does not justify one of those judgments.
Missing evidence is not a frontier achievement.

Confidence describes support for the maturity judgment, not how clearly a vendor
writes its documentation. **High** requires convergent implementation and
operational evidence relevant to the scope. **Medium** means documented support
or bounded demonstrations justify the judgment, with important validation still
missing. **Low** means unresolved or conflicting evidence prevents a dependable
assessment. A specification establishes a contract; maintainer documentation
establishes supported behavior; neither is independent deployment validation.

Apply the same evidence threshold to comparable scopes. Do not demand portable
acceptance from one transport while assessing another only on basic calls.
Separate a component's contract from the complete application's guarantees.

Each record has a stable ID. “Last verified” dates its source review, not a
successful deployment or the entire page. Specifications and papers below use
identified versions where available. Unversioned reference documentation is
mutable and, unless a publication date is stated, treated as undated and
accessed on that record's review date. A dated status tracker is evidence of
process state, not a frozen specification. More than 90 days without review
makes a record stale for a new decision, not automatically false or demoted.

## Capability assessments

<a id="as-01"></a>

### AS-01: Repository execution

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-12

**Scope:** Inspect files, propose edits, execute development tools, and leave a
change for review inside a repository workflow.

**Evidence:** Documentation for independently maintained implementations. [Codex
CLI][codex] documents the inspect-edit-run loop, non-interactive execution,
review, and saved-session resumption. [Claude Code][claude-code] separately
documents repository inspection, editing, and command execution. These support
adopting the basic loop; they are not an independent comparison of its results.

**Limit:** Availability of the loop does not establish correctness of generated
changes, completeness of tests, or permission to merge them.

**Consequence:** Start with a supported harness and executable checks. Keep the
accepted change in Git and acceptance in the existing review process.

**Revisit when:** A required execution or recovery behavior fails in the chosen
harness and cannot be addressed through its supported configuration.

<a id="as-02"></a>

### AS-02: Basic tool interoperability

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-26

**Scope:** Discover and invoke tools through a compatible MCP host and server.

**Evidence:** Specification and multiple host implementations. [MCP
2026-07-28][mcp] defines tools, resources, and the base protocol. [Codex
CLI][codex] and [Claude Code's MCP integration][claude-mcp] document host
support. This establishes reusable basic tool connections, not identical support
for every feature of the cited revision.

**Counterevidence:** Thoughtworks Radar Vol. 34 places [“MCP by
default”][mcp-caution] in Caution. Its April 2026 assessment favors a good CLI
where that meets the need, reserving MCP for requirements such as protocol
interoperability and governed authorization boundaries. This challenges an
adoption default, not the existence of the protocol capability.

**Limit:** This rating does not cover universal client compatibility. The July
revision defines stateless requests and per-request negotiation; optional
extensions require explicit support. Basic tool support does not prove support
for long-running tasks, apps, skills, or a particular authorization extension.

Failure behavior also depends on the implementation and version. [Claude Code
v2.1.307][claude-code-307] corrected duplicate HTTP MCP tool calls after
mid-call connection loss and restricted automatic retries to read-only or
idempotent tools. This is maintainer-reported failure evidence, not a test of
other hosts or their tool classifications. Basic exchange does not establish
safe retries or whether a disconnected write completed.

**Consequence:** Use an adequate CLI for local execution. Prefer MCP over a
private host-specific tool protocol when protocol interoperability or its
supported governance features are required. Pin and test the actual host-server
pair rather than assuming that both implement every current extension.

For consequential mutating tools, define recovery from connection loss. Use
receiver-enforced idempotency or reconciliation where repeated effects are
unsafe. Treat an interrupted call's outcome as unknown until target state or a
durable receipt resolves it. Client retries do not supply an exactly-once
guarantee; no custom MCP transport is implied.

**Revisit when:** A protocol or SDK migration changes cancellation, errors,
authorization, or the behavior required by that pair.

<a id="as-03"></a>

### AS-03: Delegated authority across services

**Maturity:** Edge

**Confidence:** Medium

**Last verified:** 2026-10-19

**Scope:** Carry a user's limited authority through an agent and into downstream
services without silently widening it.

**Evidence:** Standards, process records, and work in progress. [OAuth token
exchange, RFC 8693][exchange] and [MCP authorization 2026-07-28][mcp-auth]
supply reusable mechanisms. The [OAuth charter, revision 06][oauth-charter],
approved in June 2026, explicitly includes complex delegation and automated
agents across domains. The [3 June WIMSE interim minutes][wimse-minutes] record
agent-authorization work, not an adopted solution.

[RFC 10092][identity-chaining], published 16 December 2026, standardizes how
OAuth identity and authorization information is carried across trust domains. It
supplies a chaining mechanism, not a demonstration that a particular agent
action is authorized by the current task or that a revocation has reached every
downstream service.

Two individual drafts related to WIMSE, neither adopted by the working group,
take different routes.
[draft-sweeney-wimse-credential-delegation-01][agent-delegation], dated 13
October 2026, proposes a credential delegation protocol for agents; its reported
conformance vectors exercise another draft's token format rather than its own.
[draft-asor-wimse-agent-delegation-chain-02][delegation-chain], dated 15 October
2026, specifies hash-linked, attenuated delegation tokens that a verifier checks
offline. Its design relies on short lifetimes and optional, cached status lists
for revocation, so a recently revoked token may still be honored, and it leaves
fan-out bounds to the issuing infrastructure. Neither draft is IETF consensus or
proof that an implementation meets its guarantees.

**Limit:** Standards progress does not yet remove the application's work of
mapping the user, task, downstream identity, resources, expiry, and revocation.
A valid token does not establish that a particular operation was intended, and
delegation must not silently become impersonation.

**Consequence:** Reuse identity and credential infrastructure. Pilot the
complete authority chain before granting unattended write access; do not invent
a delegation format without checking the OAuth and WIMSE tracks, and keep any
draft format replaceable rather than a fixed dependency.

**Revisit when:** These tracks change the supported delegation contract, or an
implementation demonstrates attenuation, downstream revocation, and attribution
across the exact services under consideration. A charter change or draft release
alone does not promote the capability.

<a id="as-04"></a>

### AS-04: External policy decisions

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-12

**Scope:** Evaluate explicit policy over an action and its context outside the
model's generated instructions.

**Evidence:** Documentation for independently maintained policy implementations.
[OPA integration][opa] separates policy evaluation from the caller that enforces
a decision. [Cedar][cedar] separately evaluates authorization over principals,
actions, resources, and context. Neither depends on the model interpreting the
policy correctly.

Two December reports show why the enforcement path also needs protection. In the
[EIM-1 postmortem][eim-incident], OpenAI reports that a monitor noticed
automatic review had been disabled but did not escalate the operator-requested
change. In [METR’s independent audit][metr-control], 2% of 861 staged
trajectories reached human reviewers and none were flagged by them. These are
findings about control coverage, not about the correctness of OPA or Cedar.

**Limit:** The decision engine does not make every execution path consult it.
Stale inputs, a permissive error path, or a second unguarded API can still
defeat the intended rule.

**Consequence:** Adopt a policy engine where policy complexity warrants one. Put
the enforcement point in the service that performs the action, with explicit
handling for unavailable or indeterminate decisions.

Authorize and record changes that weaken enforcement or disable monitoring
outside the workload they govern. Recheck the relevant authority where the
consequential action is performed; an approval recorded at intake does not
settle a later action under changed instructions.

**Revisit when:** A relevant action or control change can avoid enforcement, or
a stale decision can authorize an effect under instructions that no longer
apply.

<a id="as-05"></a>

### AS-05: Durable process execution

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-12

**Scope:** Persist process progress and resume a workflow after a worker fails.

**Evidence:** Implementation documentation. [Temporal's workflow execution
model][temporal] describes durable state and recovery after failures. [LangGraph
persistence][langgraph] documents checkpointed graph state and thread-based
recovery within its application model.

**Limit:** Workflow recovery does not establish that an external effect occurred
only once or that replaying a model step is acceptable. The effect boundary,
retry semantics, and recovery procedure still need workload-specific tests.

In the synthetic [Midcourse Sentinel][midcourse-sentinel] study, checking
instructions at delivery handled some changes that worker-side withdrawal
missed, but the delivery gate also missed valid deliveries when the original
instruction was restored. A cancellation request, a stopped attempt and a
refused delivery are distinct events. If dispatch may already have produced an
external effect, reconcile with the receiving system before retrying.

**Consequence:** Adopt durable execution when the process requires it. Keep
nondeterministic decisions and externally visible effects behind explicit,
recoverable steps rather than rebuilding a workflow engine around an agent loop.

**Revisit when:** Crash injection around an effect or checkpoint produces a
missing result, duplicate effect, or unrecoverable ambiguity.

<a id="as-06"></a>

### AS-06: Remote agent task exchange

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-12

**Scope:** Exchange tasks, status, and artifacts between independently hosted
agents through a compatible A2A client-server pair. This is basic protocol
exchange, not portable acceptance or interchangeable failure recovery.

**Evidence:** [A2A v1.0.0][a2a] is a stable specification for task operations,
artifacts, and security declarations. The Linux Foundation's [9 April 2026
report][a2a-adoption] describes more than 150 supporting organizations, multiple
SDKs, Google, Microsoft, and AWS integration, and production use. Those are
first-party adoption reports, not 150 independently verified implementations.
[AWS's AgentCore deployment guide][a2a-aws] supplies a concrete implementation
path. [AAIF's 17 August announcement][a2a-aaif] establishes its hosting and
governance position, not additional runtime guarantees.

**Counterevidence:** Stable v1.0 establishes the protocol contract, not uniform
support across SDK and cloud releases. The April report itself includes expanded
interoperability testing in the roadmap. This review does not establish the
behavior of an arbitrary pair through cancellation, retries, or reconnects.

**Limit:** Reusable task exchange does not establish compatible business
meaning, safe repeated effects, portable acceptance, or trust in another agent's
result. Section 7.5 leaves authorization logic to the implementation. These
limits belong to the composition; they do not make the basic protocol
unavailable. Exact version, transport, and extension support still need checking
at both ends.

**Consequence:** Adopt A2A rather than inventing a private task-exchange
protocol when remote agent interoperability is required. Pilot the selected
pair's failure paths before unattended use. Keep delegation in AS-03 and
acceptance in AS-10; do not demand those guarantees from this narrower record,
or replace an adequate local workflow just to add a protocol.

**Revisit when:** A version or implementation change breaks the required task
lifecycle, or cross-implementation tests justify a stronger reliability claim.
This Commons judgment does not promote those stronger guarantees by association.

<a id="as-07"></a>

### AS-07: Execution telemetry

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-19

**Scope:** Collect and correlate general traces and metrics through established
OpenTelemetry signals and a supported SDK/exporter combination.

**Evidence:** Specification status and a maintained implementation ecosystem.
[OpenTelemetry's status summary][otel-status] distinguishes maturity across
signals and language implementations. Its [GenAI conventions page][otel-genai]
now points to a separate repository and says the old location is no longer
maintained. The Commons judgment concerns general telemetry, not those moving
agent-specific conventions.

Anthropic's [OpenTelemetry export][claude-otel], released in beta on 14 October
2026, sends Messages API, Managed Agents, and SDK spans to an existing
observability backend. That is vendor evidence for reusing the general
infrastructure; a beta export does not make the agent-specific fields stable.

**Limit:** General tracing maturity does not establish a stable schema for every
agent event, complete cost attribution, or retention of the evidence needed to
reconstruct an accepted result. The GenAI source move is not itself a promotion
or demotion.

The Anthropic export documents why a trace is not a ledger. Usage attributes
repeat across span levels, so SDK and API spans for one request must not both be
summed, and cache and compaction usage follow separate counting rules. Spans can
arrive more than once, one session can span several traces, delivery is best
effort, and a caller can drop spans through sampling; the documentation points
to its usage reporting for complete accounting. Content capture is metadata-only
by default; full content is truncated at a configurable size and retained under
the observability platform's own policies.

**Consequence:** Reuse telemetry infrastructure, preferring a supported native
export. Version agent-specific fields and pricing assumptions, and link traces
to separately retained artifacts. Deduplicate spans by trace and span ID, count
usage from one documented span level, and correlate sessions explicitly. Keep
authoritative usage and acceptance records outside telemetry, and export prompt
and response content only after deciding its retention.

**Revisit when:** Convention or SDK changes break correlation, change field
meaning, or make previously invisible work and cost measurable.

<a id="as-08"></a>

### AS-08: Evaluation pipelines

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-12

**Scope:** Maintain datasets, run comparative experiments, attach scores, and
use explicit regression thresholds in a release process.

**Evidence:** Documentation for independently maintained implementations.
[Langfuse evaluation][langfuse] documents experiments, human annotation, and
scoring. [Promptfoo assertions][promptfoo-assertions] and its [CI
integration][promptfoo-ci] provide a separate test-case, scoring, and regression
pipeline. These are alternatives for the machinery, not independent validation
that a particular dataset or model judge is adequate.

**Limit:** The pipeline does not establish that its dataset represents the
workload, that a model judge is calibrated, or that an average score captures a
rare consequential failure.

**Consequence:** Adopt evaluation infrastructure. Keep acceptance criteria,
held-out cases, consequential failure tests, and human review under the
application owner's control.

Version the verifier as well as the dataset. In [an audit of 15 agent
benchmarks][verifier-audit], regrading unchanged submissions with revised
verifiers changed some outcomes without confirming the larger shifts estimated
by model judges. When the verifier changes, rerun it on frozen submissions
before attributing a score change to the agent.

**Revisit when:** A deployment failure passes the current suite, or a proposed
judge changes decisions without agreement on the relevant labeled cases.

<a id="as-09"></a>

### AS-09: Constraining command execution

**Maturity:** Commons

**Confidence:** Medium

**Last verified:** 2026-10-26

**Scope:** Apply filesystem, credential, and network restrictions to commands
executed by a chosen coding harness.

**Evidence:** Documentation for independently maintained implementations.
[Claude Code sandboxing][sandbox] describes OS-enforced filesystem and network
controls for shell commands, settings that can exclude commands or allow an
unsandboxed retry, and a setting that makes an unavailable sandbox fatal at
startup. [GitHub Copilot local sandboxing][copilot-sandbox-ga], generally
available since 7 October 2026, applies OS-level controls on files, network, and
Git credentials to Copilot CLI, app, and VS Code agent commands through
[Microsoft eXecution Container][mxc], with [enterprise-managed
settings][copilot-sandbox] that developers cannot weaken. This supports reusing
command containment; it does not establish equivalent defaults or independently
tested enforcement.

Claude Code's [v2.1.309 release notes][claude-code-309] supply implementation
counterevidence: fixes cover shell startup files running outside the sandbox,
macOS symlink write-denial gaps, writable protected MCP configuration, Bash
permission checks, and Linux write restrictions lifting for background processes
that outlived a session. The same release corrected PowerShell hook failures;
[v2.1.310][claude-code-310] corrected another Windows hook bypass. Hook
permission enforcement is distinct from OS sandbox isolation. These are
maintainer-reported fixes, not independent post-fix security validation.

**Limit:** The scope is the configured execution path, not every action a host
or remote tool can perform. Both sandboxes are off by default. Copilot's
approval-based bypass is on by default, its in-process file tools follow the
policy only on a best-effort basis, and remote MCP servers are never sandboxed.
An excluded interpreter, an unsandboxed retry or fallback, an accessible
credential, or a separate connector can invalidate an assumption about what is
contained.

Enforcement depends on the version and execution path, including shell startup,
symlink resolution, hooks, and background-process lifetime. The opt-in Linux
setting `sandbox.allowNestedUserNamespaces`, introduced in
[v2.1.305][claude-code-305], explicitly permits bypassing filesystem
protections. A configured deny rule alone does not establish effective
containment.

**Consequence:** Adopt supported isolation rather than building another sandbox
wrapper. For consequential unattended execution, enable it through managed
configuration, fail closed when it is unavailable, disable unapproved bypass,
then test the effective permissions on the actual paths. Keep sensitive
credentials out of the workspace and grant only the network and filesystem
access the workload needs.

For Claude Code, use a supported release incorporating the v2.1.309 fixes and,
where Windows hooks enforce permissions, the v2.1.310 correction. This is a
floor for these known fixes, not a security certification. Validate the actual
denial paths after installation. Leave nested user namespaces disabled unless
the resulting loss of filesystem isolation is separately accepted; treat
unverified paths as outside the granted boundary.

**Revisit when:** A harness, operating-system, or policy update changes
effective permissions, fallback behavior, or a path around the intended
restrictions.

<a id="as-10"></a>

### AS-10: Evidence continuity across runner replacement

**Maturity:** Unassessed

**Confidence:** Low

**Last verified:** 2026-10-12

**Scope:** Replace a runner and still recover the exact input, output,
authority, verification, and acceptance records for a piece of work.

**Evidence:** Adjacent standards and implementations, not an end-to-end proof.
[LangGraph checkpoints][langgraph], [Temporal history][temporal], and [Langfuse
evaluation records][langfuse] supply useful component records. The [in-toto
Statement v1][in-toto] binds a predicate to artifact digests; signing its
envelope can authenticate that statement. [SLSA v1.2 build
provenance][slsa-provenance] and [GitHub Artifact
Attestations][github-attestations] provide existing formats and tooling for
build evidence.

[SLSA's Verification Summary Attestation, predicate v1][slsa-vsa], is a closer
adjacent model for a decision: it records the subject, verifier, policy, and
verification result, with fields for policy and evidence digests. That supplies
a reusable verification record, not a standard definition of agent acceptance.

The [kagent 1.1 release][kagent-1-1] documents crash recovery. Its [operating
guide][kagent-recovery] says recovery restores the last durable Actor snapshot
and marks the interrupted turn failed. If the Actor is missing or was replaced,
the session reports `RuntimeLost`; the operator starts a new session or forks
from a checkpoint. This is documented runtime behavior, not a demonstration that
the successor can recover current authority, reconcile an external effect or
carry forward a valid acceptance decision.

**Limit:** A signature does not make a claim true or its signer authorized to
accept this work. A digest mismatch can reject an approval for different bytes,
but an old artifact and its old valid attestation still match each other. The
consumer needs a trusted expected artifact and current acceptance context.
Identical bytes can also belong to a different task, attempt, or policy version.
Build provenance alone does not establish approval, freshness, or revocation.

**Consequence:** Reuse attestation formats and verification tools before
creating another evidence format. Verify the envelope, allowed signer and
verifier, predicate type, expected artifact digest, policy, and decision
context. Where acceptance depends on task or attempt identity, bind that context
in a signed predicate or digest-bound manifest and compare it with authoritative
current state. Retain the referenced evidence; a digest is not a backup.

**Revisit when:** A concrete composition passes runner-replacement,
wrong-digest, old-artifact replay, changed-policy, and revoked-acceptance tests
without the old chat. Digest binding is already available; complete acceptance
continuity is the unassessed claim. This is not evidence that no existing
product can provide it.

<a id="as-11"></a>

### AS-11: Untrusted-content containment

**Maturity:** Edge

**Confidence:** Medium

**Last verified:** 2026-10-26

**Scope:** Constrain the unauthorized actions and data disclosure that retrieved
content, repository text, or tool output can induce, under an explicit threat
model. This assesses consequence containment, not a guarantee that the model
never interprets external content as instructions.

**Evidence:** Bounded research, first-party operational description, and
security guidance. [CaMeL, paper revision 2][camel], demonstrates separation of
control and data flow with tool-access policies in an evaluated agent setting.
[OpenAI's 11 March 2026 defense account][injection-defense] describes
constraining actions and sensitive-data transmission even when manipulation
succeeds. [OWASP LLM01:2025][owasp-injection] recommends least privilege,
approval for high-risk actions, and adversarial testing while identifying limits
to prevention. These support pilotable controls, not a generally demonstrated
isolation guarantee.

Anthropic's [20 October 2026 update][claude-platform-oct20] makes Managed Agents
`web_fetch` follow organizational domain restrictions, including redirect
destinations, alongside per-tool lists. Its [web-tool
documentation][managed-web] also describes inherited subagent restrictions:
allowed lists intersect and blocked lists accumulate, so a nested agent cannot
widen its caller's permitted destinations. In cloud environments with limited
networking, `allowed_hosts` also applies. These are documented controls for
supported web tools; the October 20 change does not date every part of that
composition.

**Limit:** Input classifiers, delimiters, and model instructions do not by
themselves establish an enforcement boundary. A permitted connector or egress
route can still carry an unauthorized disclosure. Benchmark results cover their
attack model, and a model-generated approval summary can itself be manipulated.
Command containment in AS-09 does not cover every application-level action.

The web-tool lists govern `web_search` results and `web_fetch` destinations;
they do not establish equivalent controls for shell networking, arbitrary HTTP
clients, custom tools, or remote MCP connectors. Search-domain filtering does
not stop the query reaching the search provider. An allowed destination can
still receive inappropriate content. Anthropic's [web-fetch guidance][web-fetch]
warns of residual exfiltration risk with untrusted input and sensitive data,
including cases where disabling fetch is appropriate. Mid-session list updates
apply to each thread from its next turn, making policy version and enforcement
timing relevant to recorded actions. No independent adaptive-attack containment
test is established here.

**Consequence:** Treat retrieved content and model output as untrusted at the
action boundary. Enforce permissions, destinations, and data-access rules
outside the exposed model; show the actual proposed operation and recipient
through a trusted approval path. Test malicious tool output, repository
instructions, and allowed-channel exfiltration. A second model reviewing the
same injected context is not an independent security boundary.

Adopt available organizational and tool restrictions before adding custom web
filtering. Apply separate network and connector policy to other execution paths,
and verify the combined restrictions at the actual action boundary, including
nested agents and redirects. Adding a host to a cloud environment's
`allowed_hosts` also opens it to sandbox code; review that grant as well.

**Revisit when:** A supported control demonstrates adaptive-attack resistance
and acceptable task utility for the actual tools, sensitive data, and permitted
destinations, or an attack bypasses that boundary. Assess the stronger guarantee
of instruction isolation separately rather than inferring it from containment.

## Unresolved questions

The most useful missing evidence concerns complete paths, not longer feature
lists. Can delegated access be revoked during a running task without leaving a
usable downstream credential? Where does a replacement runner obtain the trusted
expected artifact and current acceptance state, so an old artifact and a valid
old attestation cannot be replayed together? Can the workflow constrain harmful
actions through its allowed connectors even after malicious content persuades
the model? Can a trace remain useful after redaction and sampling without
becoming the only copy of the evidence?

These are questions for candidate implementations, not a standing obligation to
build experiments. An investigation earns time only when its answer can change a
live architectural decision.

## Update policy

Research may run weekly. Publication changes only when evidence changes a
judgment, confidence, limitation, practical consequence, or material citation.
“No material change” is a valid outcome. Do not advance every record's date
because one source was checked.

A revision identifies the affected AS record, previous and proposed positions,
new primary evidence, counterevidence, and the decision it changes. Keep a short
account below of promotions, demotions, reversals, and material corrections; Git
preserves the exact previous text. Corrections to an existing claim are not
silently recast as newly discovered progress. If the scope changes, name that
change instead of moving the goalposts to preserve a tier.

The existing responsibility map keeps its own verification dates. This note does
not re-verify it by association. Research can propose changes, but a publication
review still decides what enters the public record. Private project constraints
and operational evidence stay outside this repository unless separately reviewed
for publication.

## Judgment history

### 2026-10-12: Initial baseline

Established AS-01 through AS-10 from the linked primary documentation. No tier
movement is claimed because there is no earlier accepted version of this note.
The baseline separates mature execution, policy, workflow, telemetry, and
evaluation components from integration-sensitive authority, remote tasks, and
sandbox configuration. Cross-run evidence continuity remains unassessed.

Recorded the OpenTelemetry GenAI documentation move as a source-location
correction, without inferring that its conventions became more or less mature.

### 2026-10-12: Evidence and scope correction

Corrected confidence from High to Medium for AS-01, AS-02, AS-04, AS-05, AS-07,
and AS-08: the baseline mistook clear documentation for strong support of a
maturity judgment. Added alternative implementations where the evidence was a
single feature page. These are corrections to this register, not regressions in
the underlying capabilities.

Changed AS-06 from Edge to Commons, with Medium confidence, for its basic
exchange scope. The stable specification, implementation path, and reported
adoption support reuse; the original judgment demanded acceptance and recovery
guarantees outside that scope while not demanding them from MCP. Version and
failure-path compatibility remain explicit limits. Pinned A2A v1.0.0 and
recorded reported adoption and AAIF hosting without treating either as
independent conformance testing.

Kept AS-03 Edge while adding the OAuth and WIMSE process evidence. Added the
Thoughtworks counterposition to AS-02. Kept AS-10 Unassessed for complete
continuity, adding in-toto, SLSA, GitHub attestations, and the distinction
between digest mismatch and replay. AS-09 was already Edge and remains
unchanged. Added AS-11 as Edge/Medium for containment, explicitly excluding
guaranteed instruction isolation. No new deployment or comparative test is
claimed.

### 2026-10-19: Command containment correction and source updates

Changed AS-09 from Edge to Commons, with Medium confidence. GitHub Copilot's
local sandboxing reached general availability on 7 October, before the baseline,
giving a second independently maintained implementation of the same scoped
operation alongside Claude Code. This corrects the evidence base; it does not
record new progress. Off-by-default sandboxes, bypass and fallback paths, and
unsandboxed tool paths are recorded as limits, and AS-11 is unchanged.

Kept AS-07 Commons/Medium while adding Anthropic's beta OpenTelemetry export as
implementation evidence and its documented counting, duplication, completeness,
and content-retention limits. Kept AS-03 Edge/Medium, replacing the credential
delegation draft-00 reference with draft-01 and adding the offline delegation
chain draft-02. No tier movement, adoption, or tested behavior is inferred from
either draft.

### 2026-10-26: AS-09 enforcement counterevidence (W43)

Retained Commons/Medium for supported command containment. Added Claude Code
v2.1.309 sandbox and permission fixes and v2.1.310's Windows hook correction as
evidence that enforcement depends on version and execution path. Distinguished
hooks from OS sandboxing and recorded the filesystem-isolation consequence of
nested user namespaces. The operating advice now names the known-fix floor and
requires actual denial-path checks. No independent post-fix validation or
product-wide demotion is claimed.

### 2026-10-26: AS-02 retry-semantics correction (W43)

Retained Commons/Medium for basic MCP interoperability. Added v2.1.307's
correction of duplicate HTTP MCP calls after connection loss. Clarified that
safe retries and recovery from unknown effect outcomes require application
handling beyond basic exchange, consistent with AS-05's external-effect limit.

### 2026-10-26: AS-11 managed web-tool containment (W43)

Retained Edge/Medium. Added the 20 October organizational web-fetch restrictions
and the documented composition with subagent, redirect, and applicable cloud
environment controls. Recorded scope, policy-update timing, and residual
exfiltration limits. This supports adopting built-in controls without inferring
general delegation, connector containment, or independent attack resistance. The
review covers W43 evidence through 25 October; these dates record the
publication source review on 26 October. Other records and the responsibility
map retain their own verification dates.

### 2027-01-01: Authority at delivery and evidence after recovery

Replaced the draft citation in AS-03 with RFC 10092. Added evidence and
operating limits in AS-04 and AS-05 for changes to enforcement and work already
in progress. Added verifier versioning in AS-08 and the documented kagent
recovery boundary in AS-10. No maturity or confidence ratings changed; no new
local deployment test is claimed.

[codex]: https://learn.chatgpt.com/docs/codex/cli
[claude-code]: https://code.claude.com/docs/en/overview
[claude-mcp]: https://code.claude.com/docs/en/mcp
[radar-faq]: https://www.thoughtworks.com/radar/faq
[mcp]: https://modelcontextprotocol.io/specification/2026-07-28
[mcp-auth]:
  https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
[mcp-caution]: https://www.thoughtworks.com/radar/techniques/mcp-by-default
[exchange]: https://www.rfc-editor.org/rfc/rfc8693.html
[oauth-charter]: https://datatracker.ietf.org/doc/charter-ietf-oauth/06/
[wimse-minutes]:
  https://datatracker.ietf.org/doc/minutes-interim-2026-wimse-01-202606031500/00/
[identity-chaining]: https://www.rfc-editor.org/rfc/rfc10092.html
[agent-delegation]:
  https://www.ietf.org/archive/id/draft-sweeney-wimse-credential-delegation-01.html
[delegation-chain]:
  https://www.ietf.org/archive/id/draft-asor-wimse-agent-delegation-chain-02.html
[opa]: https://www.openpolicyagent.org/docs/integration
[cedar]: https://docs.cedarpolicy.com/
[eim-incident]:
  https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/
[metr-control]: https://metr.org/blog/2026-12-22-anthropic-control-assessment/
[midcourse-sentinel]: https://arxiv.org/abs/2612.50768v1
[temporal]: https://docs.temporal.io/workflow-execution
[langgraph]: https://docs.langchain.com/oss/python/langgraph/persistence
[a2a]: https://a2a-protocol.org/v1.0.0/specification/
[a2a-adoption]:
  https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year
[a2a-aws]:
  https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-a2a.html
[a2a-aaif]: https://aaif.io/blog/a2a-joins-aaif
[otel-status]: https://opentelemetry.io/docs/specs/status/
[otel-genai]: https://opentelemetry.io/docs/specs/semconv/gen-ai/
[claude-otel]: https://platform.claude.com/docs/en/manage-claude/opentelemetry
[langfuse]: https://langfuse.com/docs/evaluation/overview
[verifier-audit]: https://arxiv.org/abs/2612.50941v1
[kagent-1-1]: https://github.com/kagent-dev/kagent/releases/tag/v1.1.0
[kagent-recovery]:
  https://kagent.dev/docs/kagent/latest/operations/run-and-maintain/operational-considerations/
[promptfoo-assertions]:
  https://www.promptfoo.dev/docs/configuration/expected-outputs/
[promptfoo-ci]: https://www.promptfoo.dev/docs/integrations/ci-cd/
[sandbox]: https://code.claude.com/docs/en/sandboxing
[claude-code-305]:
  https://github.com/anthropics/claude-code/releases/tag/v2.1.305
[claude-code-307]:
  https://github.com/anthropics/claude-code/releases/tag/v2.1.307
[claude-code-309]:
  https://github.com/anthropics/claude-code/releases/tag/v2.1.309
[claude-code-310]:
  https://github.com/anthropics/claude-code/releases/tag/v2.1.310
[copilot-sandbox-ga]:
  https://github.blog/changelog/2026-10-07-local-sandboxing-for-github-copilot-now-generally-available/
[copilot-sandbox]:
  https://docs.github.com/en/copilot/concepts/about-cloud-and-local-sandboxes
[mxc]: https://github.com/microsoft/mxc
[in-toto]: https://in-toto.io/Statement/v1
[slsa-provenance]: https://slsa.dev/spec/v1.2/build-provenance
[slsa-vsa]: https://slsa.dev/spec/v1.2/verification_summary
[github-attestations]:
  https://docs.github.com/en/actions/concepts/security/artifact-attestations
[camel]: https://arxiv.org/abs/2503.18813v2
[injection-defense]:
  https://openai.com/index/designing-agents-to-resist-prompt-injection/
[owasp-injection]: https://genai.owasp.org/llmrisk/llm01-prompt-injection/
[claude-platform-oct20]:
  https://platform.claude.com/docs/en/release-notes/overview#october-20-2026
[managed-web]:
  https://platform.claude.com/docs/en/managed-agents/tools-web-restrictions
[web-fetch]:
  https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool
