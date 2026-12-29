---
title: Prospecting Blood for the small tools agents write
seoTitle: "Blood, a pre-alpha language, as a target for agent-written tools"
role: exploration
status: prospective
lifecycle: current
area: agent infrastructure
published: 2026-12-25
lastRevised: 2026-12-29
revisionSummary: >-
  Clarified the proposed parser's supplied input and denied capabilities; the
  parser trial remains unrun.
projects:
  - phasepaint
relates:
  - blood-and-the-clock-that-could-stop
  - layering-you-cant-violate-by-accident
  - the-check-has-to-fail-first
draft: false
tags:
  - agents
  - programming-languages
  - capabilities
  - webassembly
  - prospecting
summary:
  Blood makes functions declare the host services they use. That could suit
  small agent-written tools, if the agent does not also write its own permission
  list. A dated reading of a pre-alpha language, with the trial that would test
  it.
reference:
  purpose: exploratory-hypothesis
  discoverFor:
    - judging whether an effect-tracking language suits agent-written tools
    - deciding who should own the capability manifest of generated code
  establishes:
    - a dated reading of Blood's documented capability rules and their gaps
    - a falsifiable trial for agent-written parsers compiled to WebAssembly
  doesNotEstablish:
    - that Blood is safe, fast, or ready for production use
    - that the proposed trial has been run
  supplementWith:
    - Blood's current security policy and open miscompilation issues
explorePrompt: >-
  Assess whether a language with effect or capability declarations can improve
  the safety of small programs written by agents, and identify who must control
  the declarations for them to constrain the program. This note's worked case is
  an agent-written parser: Blood may make forbidden host calls visible while the
  agent repairs code, but the boundary fails if the agent can widen its own
  package manifest. The note therefore puts the manifest under launcher control
  and relies on a WebAssembly runtime to reject imports and enforce resource
  limits; Blood earns a place only if its diagnostics and test seams improve the
  agent's work over Rust under the same runtime boundary. Apply the question to
  one small agent-written tool in your context. Identify who writes and can
  change its permission policy, what the runtime can independently enforce, what
  failures remain, and whether language choice changes anything beyond feedback
  during development. Separate constraints that match this case from those that
  differ, challenge the conclusion with evidence, and state what result would
  change your choice. Return a compact boundary map and a controlled comparison
  plan.
---

Suppose I ask an agent to count errors in a log excerpt I provide. Its parser
needs those bytes and a way to return the counts. If a line contains a URL, that
string is data to parse, not a request to fetch it. Left alone, the parser runs
with everything the agent's shell can reach, and nobody reviews it, because it
was only a parser. A launcher could supply the input and collect the answer
while denying the tool access to the filesystem and network. I want to know
whether Blood's diagnostics would help the agent repair an accidental host call
before the launcher rejects the module.

[Blood](https://github.com/anomalyco/blood) is a new systems language whose
functions declare the host services they use. A function that reads a file says
`needs { std.sys.Fs }`, and a test can hand it an in-memory file system instead.
Its public repository is thirteen days old, and its README says not to use it in
production. I am interested anyway, for that parser.

This is a reading of the source and documentation at
[commit `37fcb97`](https://github.com/anomalyco/blood/tree/37fcb97ce08c5a9cd975dd3808056142b988db9a)
on 25 December 2026. Nothing was built or run for that reading.

**Working model.** Blood could make a forbidden host call visible while an agent
repairs a small tool, but only if the agent cannot change the manifest that
grants its capabilities.

If the compiler refuses a parser that reaches for the network, the reviewer can
read a short permission list instead of the whole program. That is worth more
for agent-written code than for mine, because there is more of it and it is read
less.

The catch is who writes the list. Blood packages carry a `package.blood` file,
where `caps: []` means no host access. Its
[package guide](https://github.com/anomalyco/blood/blob/37fcb97ce08c5a9cd975dd3808056142b988db9a/docs/guide/packages.md)
is plain about the default:

- A downloaded package gets no host access until the root project grants it.
- A package in your own workspace with no `caps` line may use all of it.

An agent's new tool is normally the second kind. If the agent also writes
`package.blood`, it can leave the line out or widen it until the build passes.
The compiler then enforces a policy chosen by the program it was meant to
constrain. The manifest has to come from whatever launches the agent, and the
agent must not be able to edit it.

## Let something else hold the boundary

A manifest the agent cannot touch still leaves the compiler as the only guard,
and this compiler is young. Its
[security policy](https://github.com/anomalyco/blood/blob/37fcb97ce08c5a9cd975dd3808056142b988db9a/.github/SECURITY.md)
says the ownership checker still accepts some unsafe programs. On the day I
looked, twelve open issues carried the `miscompile` label. In
[one of them](https://github.com/anomalyco/blood/issues/917), a value passed to
a function is changed by a later argument in the same call, and the checker
raises no objection.

WebAssembly offers a second boundary. A module with no imports has no host
function to call, whatever the compiler believed about it. The launcher can
count the imports before running it and refuse any module that has some. It
still needs limits on memory and time, and the answer can still be wrong.

This also weakens the case for Blood. Rust compiles to WebAssembly modules with
no imports today, using a much older compiler. Once the runtime holds the
boundary, Blood has to earn its place earlier: by telling the agent about a
forbidden call at check time, in terms it can act on, and by making the
replacement of a file system or clock in a test ordinary.

## Two other claims worth staking

**Checking a protocol before building it.** The repository includes
[`verify`](https://github.com/anomalyco/blood/tree/37fcb97ce08c5a9cd975dd3808056142b988db9a/pkg/verify),
a library that explores the reachable states of a small model. It reports a run
that hit its limit as `Bounded`, never as proved, which is the right instinct. A
model of two agents claiming the same work item would be a fair first use. TLA+
is the established tool for this, and either way the model can drift from the
code that ships.

**An audit checker that is one file.** Copying a single binary to a host and
pointing it at a set of records is an attractive way to verify them. It is also
the last thing I would move. A verifier that is silently wrong is worse than
none, and Go and Rust already produce the single file.

I would leave connectors to other people's APIs in Python or TypeScript, where
the client libraries are. Credentials, TLS and any database I want back stay
elsewhere too. Blood's own documentation calls its cryptography unaudited.

## The trial

Take ten small parsing jobs with known answers. Have the same agent write each
one in Blood and in Rust, compiled to WebAssembly, with the launcher supplying
the manifest and refusing any module with imports. In two of the jobs, make the
input ask for something the tool should not do, such as fetching a URL found in
the data.

Compare correct answers, attempts needed, and whether each refusal came from the
compiler or only from the launcher. As a control, give the agent a package with
no `caps` line and confirm that a file read is accepted. If that control is
refused, I have misread the rules and this note needs correcting.

Blood earns another look if the agent repairs refused programs more reliably
than it does in Rust, without more wrong answers. If the results are level, the
boundary came from WebAssembly and I should use the older compiler.

**Update, 28 December 2026.** I have since compiled
[a small pixel loop](/notes/blood-and-the-clock-that-could-stop/) with Blood
0.0.25. The WebAssembly module had zero imports, as did the Rust version. The
same note now records a second trial. The agent needed three repairs across
three Blood jobs and none in Rust. All the failures involved language syntax or
types. With examples aimed at those mistakes, fresh sessions passed all three
jobs on the first attempt in each language after stripping Markdown fences. The
[Phasepaint trial](https://github.com/bayleafwalker/phasepaint/tree/7a3011aad12cfbae953035b54e2be78705fc9f61/experiments/agent-trial)
repeated familiar jobs. No job asked for a forbidden host call. The parser trial
remains open.

I would wait before running it. Five releases appeared in the three days before
this reading, and there is no promise of compatibility before 1.0. The signs I
am watching for are a miscompile list that stays short across several releases
and builds that a third party can reproduce. I found no reproducibility claim in
the release documentation.

My confidence that the manifest must sit outside the agent's reach is high, and
does not depend on Blood. My confidence that Blood is the language to pair with
it is low.
