---
title: Phasepaint
seoTitle: Phasepaint, a pixel art player for the browser and Wayland
summary: >-
  A small pixel art player for the browser and Wayland. The lantern turns once
  every eight seconds. Follow the colour through four panes of glass.
published: 2026-12-28
lastRevised: 2026-12-28
lastVerified: 2026-12-28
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
  establishes:
    - how to compare the native renderer with a reference player
    - which lantern samples distinguish a sweep from a frozen light
  doesNotEstablish:
    - physical display refresh rates or power consumption
    - a language performance ranking
evidence:
  capability: >-
    Plays a painted landscape on a 1,720 × 720 grid. The browser can run the
    palette loop in Blood or Rust compiled to WebAssembly, or in JavaScript. The
    native Blood player reads a precompiled scene pack.
  proofLinks:
    - label: Play The Passing Light with surf and clouds
      href: https://bayleafwalker.github.io/phasepaint/
    - label: Inspect the palette and motion score
      href: https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/scene.js
    - label: Reproduce the native frame checks
      href: https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/assurance/Review.md
  integrations:
    - Browser canvas
    - Wayland on x86-64 Linux
  knownLimitation: >-
    The starter has one named painting. The panoramic train scene uses a
    separate WebGL2 renderer.
  nextProof: >-
    Have another artist add a second painting to both players without editing
    the player code or the build.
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
loop takes 384 ticks. In a checkout, run `nix run .#review` to compare the
native frames against a second renderer and inspect the six poses around the
loop seam.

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
