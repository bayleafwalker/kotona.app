---
title: Phasepaint
seoTitle: Phasepaint, living paintings and animated slides in one player
summary: >-
  Stop the ferry while the water keeps moving. Open the same painting in a
  slide, on its own or on a desktop. The player travels with the artwork.
published: 2026-12-28
lastRevised: 2027-01-01
lastVerified: 2027-01-01
revisionSummary: >-
  Inspect a frame in the talk to see how Lifeblood selects poses and how
  Phaseblood draws the result. The same player runs all three paintings.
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
    - turning a short waterfall shot into an editable loop
    - playing a Rillpaint export in a browser
    - publishing an animated presentation with its own small player
    - where Phaseblood and Lifeblood fit in Phasepaint
  establishes:
    - how to compare the native renderer with a reference player
    - which lantern samples distinguish a sweep from a frozen light
    - how one compiled painting can travel between an article, slides and a wall
      display
  doesNotEstablish:
    - physical display refresh rates or power consumption
    - a language performance ranking
    - general video compression efficiency
evidence:
  capability: >-
    Phasepaint Player opens the same 1,720 × 720 painting in a browser and on
    Wayland. Both versions use Phaseblood to choose the colours for each tick.
  proofLinks:
    - label: Open the seven-slide Phasepaint talk
      href: /phasepaint/
    - label: Inspect the source of the hosted edition
      href: https://github.com/bayleafwalker/phasepaint/tree/489ae6f54d55cebc952cb8030d714cd895cb6cf1/present/stage
    - label: Watch Last Ferry on its own
      href: /phasepaint/painting/
    - label: Play The Passing Light with surf and clouds
      href: https://bayleafwalker.github.io/phasepaint/
    - label: Watch the painting with seven independent clocks
      href: https://bayleafwalker.github.io/phasepaint/web/?long&gpu
    - label: Open a painting in Phasepaint Player
      href: https://bayleafwalker.github.io/phasepaint/web/
    - label: Compare native, WebAssembly and WebGL2 playback
      href: https://github.com/bayleafwalker/phasepaint/tree/74fb563163b0b5a1eab1657831431bac869c1e57/web
    - label: Inspect the palette and motion score
      href: https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/scene.js
    - label: Reproduce the native frame checks
      href: https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/assurance/Review.md
  integrations:
    - Browser canvas
    - Static HTML slides and article figures
    - Wayland on x86-64 Linux
  knownLimitation: >-
    The panoramic train scene uses a separate renderer. Paintings with ordered
    sprites use the CPU in the browser.
  nextProof: >-
    Compare a painting with a short repeating video and a full hour of encoded
    footage, including the cost of changing one rhythm.
---

## Give the boat its own clock

[Open the talk](/phasepaint/). Stop the ferry on the first slide. The next slide
takes a closer look at the cabin windows. Turn off the lights and look below the
hull. The same change reaches the reflection.

Phasepaint is a family of tools for making and showing living paintings. To
change the ferry's route, I'd edit its path in the
[scene editor in Phasepaint Studio](https://github.com/bayleafwalker/phasepaint/tree/main/experiments/living/).
To give the audience a closer look at the windows, I can crop the second slide
in **Phasepaint Present**. Open [the painting on its own](/phasepaint/painting/)
in **Phasepaint Player** and the whole boat is still there.

On [slide four](/phasepaint/#post), one recording controls how many letters fill
the sorting rack. Choose **Inside the talk → Make a copy**. Open **Queue
recording**, choose **Try one attempt** and add the result as the next slide.
Step back and forth. Where did the 57 letters go?
[What keeps moving when the slide changes?](/notes/what-keeps-moving-when-the-slide-changes/)
lets you change the rules that produced those recordings.

In Present, **Save project** keeps the editable slides in a `.phasepaint.json`
file. **Get offline editor** gives you the editor and the paintings. Take both
files to another machine and choose **Open project**. You can print, edit and
export without a connection.

The website download includes the player. Unzip it on a static host and send a
link. The visitor needs a browser with WebAssembly and gzip decompression.

## What holds the ferry still?

The ferry takes eight seconds to make a round trip.
[Here it is two seconds in](/phasepaint/#clocks/0.288h.0.0). I left the water
and the wind running. If the talk opens paused, press **Resume**.

Choose **Inside the talk → Inspect this frame**. On a phone, open the slide list
first. Find the ferry, close the panel and open it again a second later. What
changed?

Present counts 144 ticks a second in this painting. Every time it asks for a
picture it gives the engine the same position for the boat, 288 ticks out of
1,152. After a second the water has gone through 144 of its 240 ticks and the
wind through 144 of its 432. The boat is still a quarter of the way round.

**Phaseblood** is the playback engine. Its timing core, **Lifeblood**, uses
those exact fractions to choose a pose for each layer and check which events are
active. At a quarter turn the boat has just entered the `east-turn` event.
Phaseblood draws the layers in order. On
[the previous slide](/phasepaint/#light), pause the whole scene. Inspect a
frame, turn off the lights and inspect it again. The colours have changed while
the clocks and events have stayed put. Both parts of the engine are written in
**Blood**.

_Last Ferry_ travels in a 20,673-byte file. The engine for this talk adds 11,970
bytes of WebAssembly. The browser fetches it once for all three paintings. The
captions, controls and browser code add to those figures.

The
[Phasepaint SDK](https://github.com/bayleafwalker/phasepaint/blob/main/ARCHITECTURE.md)
gives another application the same choice of clocks. A music player could take
the position of the boat from the playhead and let the water run while I pause
the song. I tried
[embedding a painting in two lines of HTML](/notes/who-pays-for-the-view-from-the-train/#two-tags-and-a-directory-of-files)
with a local build.

## Two living paintings in 4K

[After the Rain](/paintings/after-the-rain/) follows two lantern bearers along a
flooded forest path. [The Cobalt Hour](/paintings/the-cobalt-hour/) gives four
regions of a fireplace separate rhythms. Each runs for a minute before it
returns to its opening pose.
[Where the raindrop lands](/notes/where-the-raindrop-lands/) shows what I kept
from each recording. Compare the pixels that move with the area the browser
updates. The fire changes nearly four times as many pixels as the rain, yet the
rain makes the player redraw almost the whole forest.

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

In [Rillpaint](https://github.com/bayleafwalker/rillpaint), a separate pixel
painting editor for Wayland, open the example _Evening Sound_. In version 0.2.0
each active track has a strip of colour on the timeline. Click the dot beside a
track to mute it. Click a colour to jump to that moment. The editor can hold a
sequence up to 72 hours long.

To share the painting, choose **QFP**. The player gets the full cycles even if
you marked a shorter interval. To send just that interval, use **Loop** for an
animated PNG of up to 30 minutes. Keep the `.rill` project to resume editing.
[Ten editing trials](https://github.com/bayleafwalker/rillpaint/blob/ed10d602702c17551875690622290f2b384f5fad/UX.md#ten-production-iterations)
cover the timeline, crash recovery and importing indexed LBM pictures. The
pressure test used simulated pen strokes.

In [Phasepaint Player](https://bayleafwalker.github.io/phasepaint/web/), choose
**Open QFP** and select the compressed file. The CPU runs the Phaseblood
renderer compiled to WebAssembly. On compatible paintings you can switch to
WebGL2. The engine still works out the colours, and the GPU puts them in place.

The time beside the picture measures how long the browser spends submitting the
work. The GPU can carry on after that call returns. The
[renderer comparison](https://github.com/bayleafwalker/phasepaint/tree/74fb563163b0b5a1eab1657831431bac869c1e57/web)
reads a pixel back to make the browser wait and compares every frame of _The
Passing Light_ with the native result.

The browser player labels its canvas "Animated palette painting" and exposes
**Play**, **Pause** and **Skip 1 hour** as named buttons. With reduced motion
enabled, the long version opens paused. At 320 CSS pixels wide it had no
horizontal overflow; **Skip 1 hour** measured 107 × 38 pixels. The canvas label
names the picture but does not expose its current tick or lit pane, so a
screen-reader user cannot follow the motion test from that label alone.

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
[compressed painting](https://github.com/bayleafwalker/phasepaint/blob/faa708c1318d2f4d4e2e526fd8b5608027fd9327/experiments/longform/demo.qfp.gz)
takes 890,875 bytes whether you watch for a minute or leave it running
overnight. At twelve ticks a second, **Skip 1 hour** advances that slowest clock
by sixteen of its 384 poses, one twenty-fourth of its turn.

## Can we get the clocks back from video?

In a separate synthetic FFV1 study, the
[compiler](https://github.com/bayleafwalker/phasepaint/blob/18b8672090b56354d2636ff60ecbe1dbd8ac346a/experiments/longform/README.md#recover-independent-rhythms-from-a-short-local-clip)
got twelve seconds (144 samples) of a sliding band, a blinking area and a
changing light. It found periods of 13, 17 and 31 ticks without hints. The
player matched seven withheld frames and four later computed poses. This was
controlled periodic material, separate from the seven-clock lighthouse score
above; it did not recover three of that scene's clocks. A slow fade first passed
because neighbouring samples were similar. Requiring a folded template to
explain at least 95% of the observed variation rejected it.

We also
[encoded the first 32 seconds of the light study](https://github.com/bayleafwalker/phasepaint/blob/18b8672090b56354d2636ff60ecbe1dbd8ac346a/experiments/longform/README.md#cost-of-identical-pixels)
as lossless RGB H.264: 384 frames at twelve ticks per second. Across three fresh
processes per method, the median process CPU time was 0.731 seconds for the
painting and score and 2.095 seconds for software video decoding on one thread.
Both wrote RGBA to a null device; the timings include loading, startup and
output conversion. This compares the score with video of its first 32 seconds,
not a short video played on repeat. It says nothing about hardware decoding,
display or energy use.

[How long is a painting?](/notes/how-long-is-a-painting/) works through a
harbour with three such clocks and the disappointing result of giving the
compiler a film of a waterfall.
[Painting the forty-seventh minute](/notes/painting-the-forty-seventh-minute/)
asks how an artist could place a single event among all those repetitions.

## River hours

<phasepaint-river>
  <img loading="lazy" src="/paintings/river-hours/first.png" width="320" height="180" alt="Five ribbons of white water spill over mossy rock beneath the trees." />
</phasepaint-river>

Watch the bright water near the middle. Choose **One current** to see how much
of the picture can stand still while that water keeps falling. **Noon and
midnight** shows the same moment under two different lights. **Light alone**
holds every drop in place while a day passes in 24 seconds.

[Open River hours](/paintings/river-hours/) for the full controls. Choose **2
min day**, turn on **Compare clocks** and jump ahead **+45 days**. Drag the
divider across the foam. The left side keeps the original timing and colour. On
the right each current can arrive a little earlier.

[Paint the waterfall in Current brush](/paintings/current-brush/). Draw a short
stroke across the foam with **Shift** set to +2. Press **Play**, then toggle
**Original** to see the crest arrive two samples earlier. Pause and choose
**Check stroke edges** to find where the change stands out most.

This edition has its own timing map. **Save edits** keeps your strokes for
another session. **Export painting** saves the whole edited scene. Both
downloads happen in your browser.

The trickiest part was seeing a repeat. The whole waterfall looked different
while one crest came back exactly every four seconds. We took 152 samples of a
fixed camera shot at twelve frames a second and gave each current three passages
of water to play through. Each now lasts 11.5 to 12.3 seconds.

In 320 frames we compared moving pixels in each current with the same pixels one
old period earlier. All 1,355 pairs matched exactly in the short version. None
matched in the longer one. Someone watching might still recognise a particular
splash.

| Five currents at 320 × 180 | One passage each | Three passages each |
| -------------------------- | ---------------: | ------------------: |
| Painting, gzip             |    684,141 bytes |     1,791,010 bytes |
| Compact painting, gzip     |    344,972 bytes |       941,339 bytes |

The compact file records the gaps and lengths of painted runs. The player
reconstructs the same instructions byte for byte. A further pass tuning gzip
brought the longer painting to 888,263 bytes. These sizes exclude the player.

Turning the camera shot into a painting does lose detail. Across the first 47
frames, while all five currents still followed the same stretch of footage, the
65-colour painting had a root mean square error of 7.219 levels per RGB channel
on a 0–255 scale. Compared with a separate 256-colour version of those frames,
the error was 7.285. Once the currents diverge, comparing the picture with the
camera at the same instant would penalise the intended change.

### What should an image generator save?

Imagine asking for an evening version of the waterfall. In this player the same
water can take a different light. To give an artist that choice, a generator
could supply a still background, a map of which current owns each pixel and a
few passages of motion per current. The difficult part is where two currents
meet. Neighbours that looked right together in the shot may never have met at
the new timings.

We checked moving edges in all 80,656 ways of pairing neighbouring poses across
the four joins. In 888 pairs the contrast across a join exceeded the strongest
measured there in the shot. Changing 260 pixel colours in individual poses
brought that count to zero. This checks average contrast along each join. A
single conspicuous pixel could still escape it.

Keep the original shot and editable maps if you want to move those boundaries.
For playback the browser fetches one painting and two small WebAssembly modules
when you open it. **Save view** keeps just the settings and a reference to that
painting. **Copy view link** lets another reader open the same moment. An hour
of viewing needs no more footage than a minute. A short video on repeat shares
that advantage. Here the reader can also change the relationship between the
currents.

### Would a short video be cheaper?

For one fixed loop, yes on file size. We took twelve seconds from the earlier
941,236-byte edition, before correcting the joins, and encoded those same 144
frames with H.264. A lossy 4:2:0 copy at CRF 20 took 650,605 bytes. Preserving
every RGB value took 3,845,510 bytes.

We played each cut through twice as a correctness check, then measured 1,440
frames per run. Over seven interleaved runs on a busy workstation, median CPU
time per frame was 248 microseconds for Blood and 479 for the lossy software
decoder. Both wrote RGBA pixels without displaying them. Hardware decoding,
caching the decoded frames and battery use could change the decision.

Adapted from
[Tiny Water Fall-HD](https://commons.wikimedia.org/wiki/File:Tiny_Water_Fall-HD.ogv)
by leeroy LIFEOFVIDS under
[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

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
leaves. In the first three-job agent trial, Blood needed 3, 1 and 2 attempts to
pass; Rust needed one per job. The compiler-guided retries fixed Blood type and
syntax mistakes, but no job tested repair of a forbidden host call. With
examples for both languages, all six fresh submissions passed their code checks.
One answer in each language arrived in a Markdown fence, which the harness
removed. The
[initial results](https://github.com/bayleafwalker/phasepaint/tree/8b365ef5485815d177d2a64bffe465e00c539d5b/experiments/agent-trial)
and
[guided repeat](https://github.com/bayleafwalker/phasepaint/tree/7a3011aad12cfbae953035b54e2be78705fc9f61/experiments/agent-trial)
show what the agent saw.

_The Passing Light_ and its score are adapted from
[Phasepaint](https://github.com/bayleafwalker/phasepaint/tree/7a3011aad12cfbae953035b54e2be78705fc9f61)
under the [MIT licence](/images/phasepaint/license.txt). The
[art brief](https://github.com/bayleafwalker/phasepaint/blob/7a3011aad12cfbae953035b54e2be78705fc9f61/brief.md)
records how the original image was generated and reduced to 256 colours.
