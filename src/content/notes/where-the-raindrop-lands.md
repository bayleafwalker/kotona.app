---
title: Where the raindrop lands
seoTitle: Two 4K Phasepaint studies in rain and firelight
role: project-history
status: guiding
lifecycle: current
area: creative tooling
published: 2026-12-29
lastRevised: 2026-12-29
draft: false
projects:
  - phasepaint
relates:
  - how-long-is-a-painting
  - who-pays-for-the-view-from-the-train
  - painting-the-forty-seventh-minute
  - blood-and-the-clock-that-could-stop
tags:
  - animation
  - pixel-art
  - creative-tooling
  - webassembly
summary: >-
  I kept the path from one recording and the movement of flame from another.
  Both paintings play for a minute. A ten-second film of the fire takes more
  bytes than the fireplace. Then I counted the pixels a raindrop makes the
  browser repaint.
reference:
  purpose: historical-evidence
  discoverFor:
    - animating rain and reflections in a living painting
    - playing a 4K Phasepaint scene on a static website
  establishes:
    - how to separate recorded scenery from recorded movement
    - how many pixels change and how much the UHD player asks Canvas to update
    - what a short H.264 encode of the fireplace costs
    - which parts of a painting need to share a clock
  doesNotEstablish:
    - sustained 60 fps presentation on every display
    - faithful reconstruction of the source videos
    - a general compression or energy advantage over video
explorePrompt: >-
  Choose a pair of movements that a viewer expects to agree, like a raindrop and
  its splash. Describe a moment when a small error between them would show.
  Separate the inputs that must remain shared from the ones an artist could
  change independently. Design a test that starts at that instant without
  playing the preceding frames. Include one deliberate error and explain which
  part of the result still needs a viewer's judgment.
---

The fireplace on this site takes about twelve megabytes to download. I recorded
the first ten seconds of it as a 4K video and ended up with nearly fifteen
megabytes.

I was quite pleased with that result until I looked at what the computer was
doing with the rain.

## Taking a recording apart

<div class="reading-print" data-print="after-the-rain" data-title="After the Rain">
  <a href="/paintings/after-the-rain/">
    <img src="/paintings/after-the-rain/poster.webp" alt="Two lantern bearers in a rain-lit clearing" width="960" height="540" loading="lazy" />
    <canvas hidden width="960" height="540" aria-hidden="true"></canvas>
  </a>
  <button type="button" hidden>Play</button>
</div>

**[Open After the Rain](/paintings/after-the-rain/)** · 4K · one minute · about
17 MB

Watch the yellow leaf in the puddle. A bright line falls beside it, a little
crown of water rises, and a ring runs across the reflection. The eye is
remarkably forgiving about how many drops there ought to be. Move the splash a
few inches to the left and suddenly it matters where one particular drop went.

I wanted to know how much of a moving picture I could take apart and still have
something I recognised when I put it back together. In Allen Yan’s film I wanted
to keep the place. I took fourteen exposures, discarded the lightest and darkest
reading at each pixel and used the variation between exposures to find edges the
wind could catch.

I drew the rain, four stone lights and two travellers. The camera recorded none
of their journey. Try the last few seconds in fullscreen and follow the broken
line of light under a lantern as they walk away. The first pair walked at six
poses a second. I could live with the way their feet jumped. The reflections
gave the game away.

The walkers now have 3,600 poses, one for each sixtieth of a second. That took
raising the limit from 384 poses per layer to 4,096. Each step carries the coat,
the lantern and its reflection with it. Sixteen clocks move light through the
foliage, four move glints on the water and three carry rain at different
distances. With the walkers that makes 24. I can hurry a shower without hurrying
the people caught in it.

<div class="reading-print" data-print="the-cobalt-hour" data-title="The Cobalt Hour">
  <a href="/paintings/the-cobalt-hour/">
    <img src="/paintings/the-cobalt-hour/poster.webp" alt="Ivory flames above glowing coals and violet shadows" width="960" height="540" loading="lazy" />
    <canvas hidden width="960" height="540" aria-hidden="true"></canvas>
  </a>
  <button type="button" hidden>Play</button>
</div>

**[Open The Cobalt Hour](/paintings/the-cobalt-hour/)** · 4K · one minute ·
about 12 MB

In Fastily’s film I wanted to keep the way the fire moved. I took twelve seconds
of flame, separated four regions and gave each its own clock. A fifth carries
the sparks. You may recognise an individual flame well before the minute comes
round.

The first fire had an electric blue cast. I liked the blue enough to name the
picture after it. Then I looked at the original fireplace again. I grouped warm
and cool pixels by brightness. Much of the blue turned out to be a quiet violet,
the wood was almost black and the hottest parts of the flames approached ivory.

A bright crack in the rear log used to run straight through the log in front.
I’d kept every glowing pixel when I drew the wood. Each of the three logs now
owns its grain and cracks, so the line stops where the timber crosses.

From one film I kept a setting and invented what happened there. From the other
I kept a way of moving and drew a new home for it.

## How much of a forest moves?

Imagine two drops at opposite corners of the same tile. The player draws a
rectangle around the old and new positions of everything moving in that tile. It
asks the browser to update the rectangle. The tree between the drops can stand
perfectly still.

Where the raindrop lands determines how much of the forest the computer has to
paint again.

<figure class="print-footprint" hidden>
  <header>
    <select aria-label="Painting">
      <option value="after-the-rain">After the Rain</option>
      <option value="the-cobalt-hour">The Cobalt Hour</option>
    </select>
    <select aria-label="Transition">
      <option value="617">616 → 617</option>
      <option value="0">3,599 → 0</option>
    </select>
    <button type="button">Zoom to centre</button>
  </header>
  <section>
    <div>Changed pixels <strong></strong><canvas width="480" height="270" aria-label="Density of changed pixels"></canvas></div>
    <div>Update area <strong></strong><canvas width="480" height="270" aria-label="Rectangles sent to Canvas"></canvas></div>
  </section>
  <figcaption>Loading the measured frame pair…</figcaption>
</figure>

I ran the published 4K player through all 3,600 consecutive transitions in each
painting, including the step from the end back to the beginning. I compared the
colour of every pixel with its previous colour, using the actual forest floor
beneath the rain. Then I checked the rectangles the player would send to Canvas
for that same step.

| Average per step        |   Rain |   Fire |
| ----------------------- | -----: | -----: |
| Pixels that changed     |  1.04% |  4.04% |
| Area marked for update  | 98.84% | 31.26% |
| Tiles drawn out of nine |   9.00 |   8.34 |

Every changed pixel fell inside a rectangle. The fire changes nearly four times
as many pixels as the rain, yet its rectangles cover less than a third of the
picture. Flames have the good manners to stay near the wood.

The first check sampled 120 pairs and put the fire at 4.21%. Counting the whole
minute brought it down to 4.04%. The maps above show individual steps, so their
percentages vary. Try switching both paintings to the moment the minute starts
again.

## What the web server knows about fire

The server knows the names of nine files. It also has a 128-byte inventory that
tells the
[player](https://github.com/bayleafwalker/kotona.app/blob/8ca1c22b1221/public/paintings/uhd/watch.mjs)
how large each tile should be when opened and how to check it belongs to this
edition. The forest has a separate picture underneath. The shared JavaScript and
WebAssembly files add about 57 KB before HTTP compression.

| UHD painting    | Nine motion files | With ground and inventory | Decoded data |
| --------------- | ----------------: | ------------------------: | -----------: |
| After the Rain  |           9.41 MB |                  16.47 MB |    116.69 MB |
| The Cobalt Hour |          11.87 MB |                  11.87 MB |     72.75 MB |

Open either painting, let it load, disconnect the network and drag the slider to
the last second. Your computer can find each clock’s position there without
playing the preceding 59 seconds. The server never learns which instant you
chose.

I wanted a fairer comparison than putting a pixel painting beside the film it
came from. I fed the fireplace painting’s own rendered frames to FFmpeg. These
are the sizes of the complete silent files, in decimal megabytes.

| Delivery               | Time covered | First run |   Repeat |
| ---------------------- | -----------: | --------: | -------: |
| Phasepaint, 4K         |         60 s |  11.87 MB | 11.87 MB |
| H.264, 4K at 60 fps    |         10 s |  14.44 MB | 14.68 MB |
| H.264, 1080p at 30 fps |         60 s |  22.14 MB | 22.49 MB |

Both encodes used libx264 at CRF 20, the veryfast preset and 4:2:0 colour. The
1080p version also halves the frame rate. I haven’t compared an optimised video
encode at equal perceived quality. The 4K measurement stops at ten seconds.

Five seconds into the repeat run, the video packets accounted for 7.54 MB at 4K
and 1.90 MB at 1080p. A reader who leaves then could spend less data on video. A
browser may buffer ahead, so those numbers describe packets by presentation
time. Actual network transfers depend on the player. A cached video can loop all
afternoon too. I wrote more about that trade in
[Who pays for the view from the train?](/notes/who-pays-for-the-view-from-the-train/).

## The reader pays for the weather

The 4K player opens one tile at a time to keep decompression manageable. It
needs all nine before anything moves. Even in a small window it draws into a
3,840 × 2,160 canvas. Each tile it touches gets a complete new pixel buffer
before the player submits the smaller rectangle.

One full picture takes 33.18 MB at four bytes per pixel. Copy it once per frame
at 60 frames a second and you get 1.99 GB a second. That’s arithmetic. I haven’t
measured how much traffic reaches physical memory. The decoded sizes above also
leave out the working buffers and the browser itself.

For this page I made smaller editions from the same poses. Each takes about 2.4
MB and plays at 960 × 540, up to 30 times a second. Scroll past one and it stops
drawing. With reduced motion or data saving enabled, it waits for you to press
Play. Select the picture to open the full edition. In fullscreen, click or press
**F** to switch between filling the screen and seeing the whole frame.

The next place I’d spend time is the space between those two raindrops. Can the
player update just the wet leaves and the ripples? Can it show the first shower
while the rest of the painting arrives? And on a phone, how much battery does an
hour of that cost beside an hour of hardware-decoded video? A smaller download
could still leave you with a flatter battery.

[Reproduce the counts, maps and video comparison](https://github.com/bayleafwalker/kotona.app/blob/main/scripts/measure-paintings.mjs).

## What I would like to send next

I’d like to send someone a fireplace that takes the rest of the evening to burn
down.

They could open it on a phone, hang it on a wall or put it in the corner of a
website. They could disconnect the network, come back an hour later and find
considerably less wood in it.

I’d also like the file to remain about twelve megabytes.

The present fireplace comes back to the beginning after a minute. There’s quite
a bit of work between those two fireplaces.

## Credits

_After the Rain_ adapts
[Rain-soaked forest trail](https://pixabay.com/videos/forest-forest-trail-woodland-path-225951/)
by **Allen Yan (YanaHD)**, published 12 August 2024 under the
[Pixabay Content License](https://pixabay.com/service/terms/). I claim no rights
to the original footage.

_The Cobalt Hour_ adapts
[Fireplace 1](https://commons.wikimedia.org/wiki/File:Fireplace_1_2021-02-14.webm)
by **Fastily**. The recoloured, retimed painting, added sparks, maps and poster
are available under the same
[CC BY-SA 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/).
