---
title: How long is a painting?
seoTitle: How independent animation clocks change a long music video
role: exploration
status: prospective
lifecycle: current
area: creative tooling
published: 2026-12-28
lastRevised: 2026-12-28
draft: false
projects:
  - phasepaint
relates:
  - painting-the-forty-seventh-minute
  - blood-and-the-clock-that-could-stop
tags:
  - animation
  - pixel-art
  - video
  - creative-tooling
summary: >-
  Give a painted harbour rhythms of eight, thirteen and thirty-one seconds.
  Their clocks take almost an hour to line up again. What would it cost to play
  that picture behind a music compilation?
reference:
  purpose: exploratory-hypothesis
  discoverFor:
    - independent rhythms in long ambient animations
    - comparing a procedural painting with encoded video
  establishes:
    - how to calculate a common period and test a premature reset
    - how much reconstruction error one short waterfall clip incurred
  doesNotEstablish:
    - lower playback energy than hardware video decoding
    - how long a viewer takes to recognise a repeated movement
explorePrompt: >-
  When does it pay to keep the rules for a recurring process rather than store
  its entire output? In a painted harbour, three short rhythms took almost an
  hour to reset together. A local change to one clock could alter that whole
  hour. A short recording also plays indefinitely, at the cost of resetting
  everything together. And a camera test found that fitting repetitive patterns
  to moving water lost far more detail than conventional video at a similar
  size. Choose a recurring output in your own work. Identify a pair of changes
  that can be timed independently and a pair that must stay together. Compare
  storing the output, repeating a short extract and regenerating it from rules.
  Specify a change request and a point where an early reset would be visible.
  Challenge the comparison where exact historical replay matters or regeneration
  is expensive. Return the cheapest adequate approach, a test of its fidelity
  and a measurement that could reverse your choice.
---

**Working model.** Imagine looking up from a book every time the sign on the
pier flickers. By the third time you know which wave is about to break.

I keep thinking about the painted backgrounds on long music compilations on
YouTube. I can live with the sign flickering every half minute. I'd like the sea
to be a little less punctual.

[Mark Ferrari's answer about animated GIFs](https://www.effectgames.com/effect/article-Q_A_with_Mark_J_Ferrari.html)
gave me a useful way to think about the length of the picture. In colour
cycling, an artist can paint a path once and move a bright spot along it by
changing the colours assigned to successive pixels. Several paths running at
different speeds can take a very long time to come round together. A short
export has to find a way back to its first frame.

## Eight seconds is quite enough for a lighthouse

Take the [Phasepaint lantern](/projects/phasepaint/). It turns once every eight
seconds. For a little arithmetic, give the harbour a band of foam that comes
back every thirteen seconds and a sign that flickers once every thirty-one
seconds. Start all three together.

| Time                  | Lantern | Foam | Sign |
| --------------------- | ------: | ---: | ---: |
| 32 seconds            |       0 |    6 |    1 |
| 1 minute              |       4 |    8 |   29 |
| 53 minutes 44 seconds |       0 |    0 |    0 |

Each column counts seconds into the current turn. Loop a 32-second recording and
the lantern will oblige. The foam loses six seconds of progress. The sign starts
again a second after it last started.

The least common multiple is 3,224 seconds. I can still spot the sign doing the
same thing twice in the first minute. The arithmetic tells me when the clocks
all return to zero. It tells me very little about how long I can bear the sign.

We tried that with
[three pixels in the native player](https://github.com/bayleafwalker/phasepaint/blob/main/experiments/longform/check.py).
Each pixel carried the number of its current pose, from 0 to 383. We gave them
96, 156 and 372 ticks per turn at twelve ticks a second. Seeking straight to 32
seconds gave us poses 0, 177 and 12. Leaving out the three durations gave us
three zeroes. Both versions would have passed a test that only looked at the
lantern.

There is an equally good reason to keep two clocks together. Turn the lantern
away and its reflection has to go with it. An artist needs to be able to say
which changes belong to the same event. That's the question behind
[Painting the forty-seventh minute](/notes/painting-the-forty-seventh-minute/).

## A lousy way to store a waterfall

We tried giving
[the compiler](https://github.com/bayleafwalker/phasepaint/tree/74fb563163b0b5a1eab1657831431bac869c1e57/experiments/signals)
a little moving water. It could leave parts still, collect repeated sequences of
colours, fit a few shared patterns of change or slide a patch of the picture
around.

On 32 samples from 3.2 seconds of
[Tiny Water Fall-HD](https://commons.wikimedia.org/wiki/File:Tiny_Water_Fall-HD.ogv)
at 640 × 360, it chose twelve still regions and sixteen colour cycles. The
result took 582,396 bytes. H.264 took 560,206. The root mean square error in the
red, green and blue channels, on a scale of 0 to 255, was 13.06 for Phasepaint
and 4.67 for H.264. That comparison even lets the painting get away with uneven
timing. It scores the samples themselves.

I would keep the film of the waterfall. With a painting I get to decide which
bits of water ought to repeat before I draw them.

## What I'd like to buy with the computation

The
[longer experiment](https://bayleafwalker.github.io/phasepaint/web/?long&gpu)
starts with a single PNG. A clustering algorithm groups similar colours. A few
rules decide which groups to warm or cool and how quickly to do it. We still
told it where to look for the reflection and the grass on the cliff.

Given a different painting, I'd like a model to pick out the water and suggest
the path a reflection might take. The interesting part of the suggestion is the
handful of pixels under the jetty where it has to stop. If fixing those takes
longer than drawing the mask by hand, I have acquired a rather expensive second
opinion.

Two pixels can start with exactly the same blue and have quite different jobs.
One belongs to a boat. The other belongs to the water. A common 32-bit RGBA
layout gives me eight bits each for red, green, blue and opacity. I still need
somewhere to record which blue should move. The player can now lay a changing
tint over selected pixels, mixing it each time with the original colour. We
checked the arithmetic on a synthetic picture with 1,238,400 distinct colours.
Deciding where the boat ends is still the hard part.

The cheap control is a short video played on repeat. It too can run all evening
from one small file. A fairer trial would play the same harbour three ways.
Compare the short loop with the live painting and an hour of encoded video with
all three rhythms intact. Keep the audio, display, brightness and viewing time
fixed. Count the bytes delivered, the time spent making a change and the energy
used during playback separately. A hardware decoder might win that last one by a
comfortable margin.

Then give the artist one correction. Make the sign flicker every 29 seconds
instead. How much work has to happen again?
