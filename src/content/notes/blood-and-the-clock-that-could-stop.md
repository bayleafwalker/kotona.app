---
title: Blood and the clock that could stop
seoTitle: A Blood WebAssembly trial and a faulty fairness assumption in TLA+
role: project-history
status: guiding
lifecycle: current
area: software assurance
published: 2026-12-28
lastRevised: 2026-12-29
revisionSummary: >-
  Clarified that the guided body-only check does not establish comparable
  failure modes for Blood and Rust.
draft: false
projects:
  - phasepaint
relates:
  - prospecting-blood-for-tools-agents-write
  - the-check-has-to-fail-first
tags:
  - programming-languages
  - webassembly
  - formal-methods
  - verification
summary: >-
  Code in Blood, a new systems language, matched Rust and JavaScript on every
  pixel of two animations. The TLA+ model of the player still passed when its
  clock could stop forever, because a fairness assumption made the viewer keep
  changing the picture.
reference:
  purpose: historical-evidence
  discoverFor:
    - comparing first attempts at agent-written Blood and Rust pixel code
    - testing a fairness assumption in a TLA+ model
    - comparing a Blood WebAssembly kernel with Rust and JavaScript
  establishes:
    - which of six initial kernel submissions needed compiler feedback
    - how a scene request could hide a stalled timer in a model
    - measured draw costs and pixel agreement for two specific animations
  doesNotEstablish:
    - a speed ranking for programming languages or desktop energy use
    - that the compiler preserved the proved arithmetic for arbitrary inputs
    - whether Blood improves how agents repair forbidden host calls
  supplementWith:
    - the receiving system's scheduling guarantees and actual event traces
explorePrompt: >-
  When does a progress check pass because the model assumes that a person or a
  second process will keep interrupting the work? In a two-frame player model,
  the animation was allowed to stop for a load. A fairness assumption intended
  to let loads settle also forced the viewer to request new pictures during
  playback. Even a clock that never ticked could pass. Restricting that
  assumption to pending loads exposed the stalled frame. The repaired model also
  needed a separate assumption about scheduling the clock. Take a system where
  waiting, retrying or cancellation changes what counts as success. Identify a
  task that should finish if everybody leaves it alone. Remove one scheduling
  guarantee and predict the shortest failure trace. Test that prediction or
  explain how to do so. Challenge the analogy where interruptions really are
  guaranteed or the task has a deadline. Return the progress claim, the
  assumptions owned by each participant and a negative control that
  distinguishes completion from repeated interruption.
---

I tried [Blood](https://github.com/anomalyco/blood), a new systems language, on
an animated painting meant for a wallpaper. The job was to change the colours of
some pixels twelve times a second. The most interesting result came from a TLA+
model of the player, when we took away the assumption that the clock would ever
tick again. The model checker still said the animation would loop.

It had help. The model had given the viewer a job.

## What ran

The browser loaded a 1720 × 720 painting and picked out the pixels that could
move. Each had a row of sixteen colours and a starting position. A pixel at the
end of row two, index 31, had to go back to 16 on the next step. Index 32 would
be a perfectly valid colour in the wrong row.

That lookup and the write to the picture were the whole job I gave Blood. The
rest of the player stayed in JavaScript. We compiled the same operation in Rust
and kept a JavaScript implementation to compare against.

On 28 December 2026 the Blood 0.0.25 WebAssembly module occupied 2,595 bytes.
The Rust 1.100.1 module occupied 2,937. Both had zero imports. My
[earlier question about Blood](/notes/prospecting-blood-for-tools-agents-write/)
was whether an agent could repair a forbidden host call more reliably with
Blood's diagnostics. A loop with no occasion to open a file makes a lousy test
of that. The parser trial is still open.

For two paintings we compared every pixel on all 384 ticks and once more at the
wrap. All three implementations agreed. Flipping one bit in the first pixel on
tick one made the comparison stop there. The code that picked the pixels was
shared, so we could still have animated the wrong part of the picture three
times.

Dafny checked a separate transcription of the loop. Given complete rows, valid
keys and distinct in-range destinations, it proved that the writes stayed in
their rows and left every unselected pixel alone. Shortening the phase mask from
15 to 7 broke the proof. Sending every write to pixel zero broke it too. The
proof says nothing about what the compilers did, so we still had to test both
compiled modules.

The
[public engine](https://github.com/bayleafwalker/phasepaint/tree/ac09b9d2bdd35766dd655153d284e88a2f908231)
has its own pixel checks and Dafny proof, and uses a separate coastal painting.
The figures here belong to the earlier two-painting trial. The full TLA+ model
described next is not in that repository.

## Who keeps the clock running?

The player can stop while a picture loads. It can also stop when someone pauses
it or hides the tab. What I wanted to know was whether someone who left the
painting alone, visible and playing, would keep seeing the start of the loop.

We modelled that in TLA+. We allowed either a completed load or a fresh request
to count as progress on a pending picture. Reasonable enough. We forgot to
restrict that assumption to the time a picture was pending.

During playback there was no load to complete. Requesting another picture was
always possible. Weak fairness says an action that stays possible must
eventually happen. Under that assumption the viewer **had to change the
picture**. Every change stopped playback for a load, which excused the clock
from coming round again. The model had excluded the one person I was building a
wallpaper for.

Here is a smaller version you can run in TLC, the TLA+ model checker. Save it as
`Clock.tla`. Frames 0 and 1 alternate. State 2 means loading. The square
brackets around the possible actions let the state stay unchanged. The `WF`
clauses say when that has to end.

```text
--------------------------- MODULE Clock ---------------------------
VARIABLE f
Start == f = 1
Tick == f \in {0, 1} /\ f' = IF f = 0 THEN 1 ELSE 0
Change == f \in {0, 1} /\ f' = 2
Finish == f = 2 /\ f' = 1
Play == Start /\ [][Tick \/ Change \/ Finish]_f

TooMuch == Play /\ WF_f(Change \/ Finish)
Stalled == Play /\ WF_f(Finish)
Fixed == Stalled /\ WF_f(Tick)
Loops == []<>(f = 0 \/ f = 2)
====================================================================
```

`Loops` says we must keep seeing frame 0 or a load. That permits interruptions
but rules out a clock stuck on frame 1. On its own it would accept a clock stuck
on frame 0, so the model starts on frame 1, where a stall shows.

Put these two lines in `Clock.cfg`. With the TLC jar beside it, run
`java -cp tla2tools.jar tlc2.TLC Clock` in the same directory.

```text
SPECIFICATION TooMuch
PROPERTY Loops
```

Change the specification name and run it again for each row.

| Specification | What TLC found                                                           |
| ------------- | ------------------------------------------------------------------------ |
| `TooMuch`     | Pass. Repeated loads satisfy the property even if the clock never ticks. |
| `Stalled`     | Failure. The player can stay on frame 1 forever.                         |
| `Fixed`       | Pass. A continuously enabled tick must eventually run.                   |

The full model also covered pause, visibility, stale replies and failed draws.
After the repair TLC visited 18,432 distinct states. Taking away timer fairness
now produced the counterexample we had expected.

The browser test exercised a different problem. An old load could fail after the
new painting appeared and clear it. We ended up checking the request identity on
failure as well as success.

## Did Blood earn the trouble?

These were the median draw times in microseconds per tick on one machine. For
each cell we warmed up twice, then timed 32 batches of 96 draws and took the
upper middle batch mean.

| Painting | Blood | Rust | JavaScript |
| -------- | ----: | ---: | ---------: |
| A        |    69 |   63 |         63 |
| B        |    24 |   25 |         27 |

Blood was slowest on one painting and fastest on the other, which is no basis
for ranking the languages.

Headless Chromium 159 drew to a software canvas. The timings included updating
the colours, writing the rectangles and drawing sparks. They excluded loading,
scaling, compositing and the display. The order changed between runs. I would
measure power with the actual desktop compositor running before calling this a
cheap wallpaper.

I kept Blood in the experiment. If all I wanted was to put the painting on a
website, JavaScript would have done. A tick lasts 83 milliseconds, and its
drawing used less than a tenth of one.

## What the agent had to repair

A later trial gave the same coding agent three small jobs in each language. The
one I thought most likely to go wrong was blending two colours. It needed the
right rounding on three channels, at every opacity from 0 to 255. Both first
attempts passed all 768 cases. It was the sixteen-colour loop that took three
tries in Blood.

We used Claude Haiku 5.5 through Claude Code, with a fresh session for each
answer and no tools. The prompt supplied a short example in the target language.
We supplied the function wrapper and built the answer as WebAssembly. A failed
answer went back with the compiler's diagnostic. We allowed two repairs and
stripped a Markdown fence from one answer.

| Job                                          | Blood attempts to pass | Rust attempts to pass |
| -------------------------------------------- | ---------------------: | --------------------: |
| Rotate within a row of sixteen colours       |                      3 |                     1 |
| Blend source and destination                 |                      1 |                     1 |
| Reject a bad batch before writing any pixels |                      2 |                     1 |

The agent tried to convert a loop index to `u64` in Blood. The compiler pointed
out that the index was already a `u64`. Fixing that exposed `!15u32`, a
perfectly ordinary way to invert a bit mask in Rust. Blood flagged the operator.
On the third try the agent cleared the low four bits by subtracting them.

The batch check produced a more useful message. The agent had written a Rust
`as` cast in Blood. The compiler named the conversion method it expected. The
next answer passed, including a bad index late enough to catch a program that
had already written the first pixel.

We also timed seven small edits to each passing body after a warmup. Across 21
builds per language the median time to produce a size-optimised WebAssembly
module was 310 ms with Blood 0.0.25 and 95 ms with Rust 1.100.1. That includes
linking and leaves out model and test time. We invoked Blood's package driver
and called `rustc` directly. These edits say little about checking a change in a
large project.

On that first set of prompts I would have started with Rust. Blood's messages
helped the agent recover from mistakes it never made in the Rust submissions. We
saw no Rust failure to compare the repairs against. One initial answer per job
tells us very little about another model, or even the next run of this one. The
[answers, diagnostics replay and timings](https://github.com/bayleafwalker/phasepaint/tree/8b365ef5485815d177d2a64bffe465e00c539d5b/experiments/agent-trial)
are available to inspect. The question about a forbidden host call is still
open.

## Giving the agent a better example

The repeat changed my mind about what to try first. A small example showed the
type of a loop index, how to write an integer mask and where to convert a value.
We gave corresponding examples in both languages to six fresh sessions and asked
for the same three jobs.

All six first submissions passed the code checks. A separate check that required
exactly a function body accepted two of three answers in each language. That
equal count does not tell us whether the rejected answers failed for comparable
reasons, so it is not evidence that the languages handled the restriction
equally well. One answer in each arrived wrapped in a Markdown fence. Our
harness stripped the fence. The agent had no tools and never used the new
typecheck helper.

I would keep those examples beside the compiler. We wrote them with the first
failures in plain sight, then asked the same questions once more. That leaves a
good deal of room for luck and teaching to the test. I would like to see what
the agent does with an unfamiliar painting and a broken animation before
choosing a language for the job.

The
[guided prompts and answers](https://github.com/bayleafwalker/phasepaint/tree/7a3011aad12cfbae953035b54e2be78705fc9f61/experiments/agent-trial)
are public. [Phasepaint](/projects/phasepaint/) lets you turn the light through
the four panes one tick at a time.
