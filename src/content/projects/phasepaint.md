---
title: Phasepaint
seoTitle: Phasepaint, a pixel art player for the browser and Wayland
summary: >-
  Follow a lighthouse beam across four panes of glass, open a painting in the
  browser or compare its colours with the native Wayland player.
published: 2026-12-28
lastRevised: 2026-12-28
lastVerified: 2026-12-28
revisionSummary: >-
  Added the shared Blood player, Rillpaint export workflow and tests for
  independent animation clocks.
draft: false
project: phasepaint
kind: engineering
status: Playable prototype
repoUrls:
  - https://github.com/bayleafwalker/phasepaint
externalUrl: https://bayleafwalker.github.io/phasepaint/
tags:
  - creative-tooling
  - pixel-art
  - webassembly
  - verification
reference:
  purpose: current-project-orientation
  discoverFor:
    - animating an indexed pixel painting in the browser or on Wayland
    - checking that a single light keeps moving inside a larger animation
    - playing a Rillpaint export in a browser
  establishes:
    - how to compare the native renderer with a reference player
    - which lantern samples distinguish a sweep from a frozen light
  doesNotEstablish:
    - physical display refresh rates or power consumption
    - a language performance ranking
    - general video compression efficiency
evidence:
  capability: >-
    The browser and native Wayland player read the same painting file on a 1,720
    × 720 grid. Both use Blood to choose the colours for each tick.
  proofLinks:
    - label: Play The Passing Light with surf and clouds
      href: https://bayleafwalker.github.io/phasepaint/
    - label: Watch the painting with seven independent clocks
      href: https://bayleafwalker.github.io/phasepaint/web/?long&gpu
    - label: Open a painting in the Blood player
      href: https://bayleafwalker.github.io/phasepaint/web/
    - label: Compare native, WebAssembly and WebGL2 playback
      href: https://github.com/bayleafwalker/phasepaint/tree/74fb563163b0b5a1eab1657831431bac869c1e57/web
    - label: Inspect the palette and motion score
      href: https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/scene.js
    - label: Reproduce the native frame checks
      href: https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/assurance/Review.md
  integrations:
    - Browser canvas
    - Wayland on x86-64 Linux
  knownLimitation: >-
    The panoramic train scene uses a separate renderer. Paintings with ordered
    sprites use the CPU in the browser.
  nextProof: >-
    Compare a painting with a short repeating video and a full hour of encoded
    footage, including the cost of changing one rhythm.
---

## A light that can fail in a moving picture

The sea is a terrible witness. I could stop the lantern altogether and still
find changed pixels in every frame of the full painting. All I would have
established is that the surf kept coming in.

The lantern has a more useful test. Follow the brightest pane at ticks 72, 78,
84 and 0, crossing the end of the eight-second cycle. The brightest spot should
travel from left to right. At tick 48 the light has turned away. The three dark
bars should stay put throughout.

The study above uses JavaScript to run just that part of
[the original score](https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/scene.js).
The full player also moves the clouds, foam and reflected sunlight. One complete
loop of this scene takes 384 ticks. In a checkout, run `nix run .#review` to
compare the native frames against a second renderer and inspect the six poses
around the loop seam.

## Bring another painting

In [Rillpaint](https://github.com/bayleafwalker/rillpaint), open the example
_Evening Sound_. Change the angle of a reflection and export **QFP**. Keep the
editable project too. The player only needs the exported painting.

In the [browser player](https://bayleafwalker.github.io/phasepaint/web/), choose
**Open QFP** and select the compressed file. The CPU runs the Blood renderer
compiled to WebAssembly. On compatible paintings you can switch to WebGL2. Blood
still works out the colours, and the GPU puts them in place.

The time beside the picture measures how long the browser spends submitting the
work. The GPU can carry on after that call returns. The
[renderer comparison](https://github.com/bayleafwalker/phasepaint/tree/74fb563163b0b5a1eab1657831431bac869c1e57/web)
reads a pixel back to make the browser wait and compares every frame of _The
Passing Light_ with the native result.

## How long does it run?

Each palette track can take a different amount of time to go through its 384
poses. The player aims for twelve ticks per second. A track lasting 96 ticks
finishes in eight seconds. A second track lasting 156 ticks is still five
seconds from the end of its first turn when the first one starts again.

Pause the
[long version](https://bayleafwalker.github.io/phasepaint/web/?long&gpu) and
press **Skip 1 hour** a few times. Watch the light change. Then let it play and
look for the much smaller movements along the reflection and the grass on the
cliff. Those edges share a 97-tick clock. Six other clocks change the lighting.
The slowest takes a day to complete one turn. With 384 poses to choose from, it
holds each for three minutes and forty-five seconds. The
[compressed painting](https://github.com/bayleafwalker/phasepaint/blob/main/experiments/longform/demo.qfp.gz)
takes 915,989 bytes whether you watch for a minute or leave it running
overnight. The
[compiler and checks](https://github.com/bayleafwalker/phasepaint/tree/main/experiments/longform)
show how the picture was made.

[How long is a painting?](/notes/how-long-is-a-painting/) works through a
harbour with three such clocks and the disappointing result of giving the
compiler a film of a waterfall.
[Painting the forty-seventh minute](/notes/painting-the-forty-seventh-minute/)
asks how an artist could place a single event among all those repetitions.

## A train through the windows

In
[The Night Mail](https://bayleafwalker.github.io/phasepaint/experiments/giga/),
the first thing I lose at a distance is the passengers.
[Ride with the train](https://bayleafwalker.github.io/phasepaint/experiments/giga/?tour=train)
and watch for a raised cup. Then
[look into the houses](https://bayleafwalker.github.io/phasepaint/experiments/giga/?tour=town)
and see who is still awake.

At full detail the scene spans 68,800 × 28,800 pixels. The browser draws one
3,440 × 1,440 window at a time. At the widest view it samples one point in each
twenty-by-twenty patch. That makes a passenger disappear cheaply.

## Where Blood fits

The [first experiment](/notes/blood-and-the-clock-that-could-stop/) put a small
colour loop in WebAssembly and tested what happens when the viewer pauses or
leaves. The same loop became a useful exercise for comparing code an agent wrote
in Blood and Rust. The
[guided repeat](https://github.com/bayleafwalker/phasepaint/tree/7a3011aad12cfbae953035b54e2be78705fc9f61/experiments/agent-trial)
shows exactly what the agent saw.

_The Passing Light_ and its score are adapted from
[Phasepaint](https://github.com/bayleafwalker/phasepaint/tree/7a3011aad12cfbae953035b54e2be78705fc9f61)
under the [MIT licence](/images/phasepaint/license.txt). The
[art brief](https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/brief.md)
records how the original image was generated and reduced to 256 colours.
