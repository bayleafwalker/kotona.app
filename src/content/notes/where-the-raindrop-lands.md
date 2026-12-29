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
  A raindrop and the ring it leaves need to agree on a place and an instant. Two
  travellers need 3,600 poses to walk for a minute at 60 poses a second. A pair
  of playable paintings put both demands on the same small player.
reference:
  purpose: historical-evidence
  discoverFor:
    - animating rain and reflections in a living painting
    - playing a 4K Phasepaint scene on a static website
  establishes:
    - how one minute of walking ran into a limit on poses
    - which parts of a painting need to share a clock
  doesNotEstablish:
    - sustained 60 fps presentation on every display
    - faithful reconstruction of the source videos
explorePrompt: >-
  Choose a pair of movements that a viewer expects to agree, like a raindrop and
  its splash. Describe a moment when a small error between them would show.
  Separate the inputs that must remain shared from the ones an artist could
  change independently. Design a test that starts at that instant without
  playing the preceding frames. Include one deliberate error and explain which
  part of the result still needs a viewer's judgment.
---

Watch the yellow leaf in the puddle. A bright line falls beside it, a little
crown of water rises, and a ring runs across the reflection. The eye is
remarkably forgiving about how many drops there ought to be. Move the splash a
few inches to the left and suddenly it matters where one particular drop went.

<div class="reading-print" data-print="after-the-rain" data-title="After the Rain">
  <a href="/paintings/after-the-rain/">
    <img src="/paintings/after-the-rain/poster.webp" alt="Two lantern bearers in a rain-lit clearing" width="960" height="540" loading="lazy" />
    <canvas hidden width="960" height="540" aria-hidden="true"></canvas>
  </a>
  <button type="button" hidden>Play</button>
</div>

**[Open After the Rain](/paintings/after-the-rain/)** · 4K · one minute · about
17 MB

Try the last few seconds in fullscreen. Two people emerge from the bank on the
left. Follow the little broken line of light under a lantern as they walk away.
The rain carries on through the stretch when the path is empty.

On an ultrawide screen the painting fills the display by cropping a little from
the top and bottom. Click the picture in fullscreen or press **F** to see the
whole frame. The same control works by the fireplace.

## A minute in 384 poses

The first pair walked at six poses a second. I had given the player room for 384
poses in a layer. Spread 360 across a minute and it was easy to see each foot
jump. The little lamps gave the game away even more readily.

The new binary reader accepts up to 4,096 poses per layer. The walkers now have
3,600. Their coats, footfalls, lanterns and the streaks those lamps cast on the
wet path all come from the same drawing at the same instant.

Elsewhere the painting benefits from some disagreement. Sixteen clocks carry
light across patches of wet foliage. Four more move glints on the water. Three
handle rain at different distances. Add the walkers and that's 24 clocks. Each
falling drop that strikes the pool shares its landing point and timing with the
splash. I can hurry a shower without leaving its ripples behind.

I used fourteen exposures from Allen Yan's film to find the edges that kept
changing. I kept some of those edges for the wind to catch, drew stone lights
along the banks and built the travellers and rain separately. The camera
recorded none of their journey.

## The colour of a fire

<div class="reading-print" data-print="the-cobalt-hour" data-title="The Cobalt Hour">
  <a href="/paintings/the-cobalt-hour/">
    <img src="/paintings/the-cobalt-hour/poster.webp" alt="Ivory flames above glowing coals and violet shadows" width="960" height="540" loading="lazy" />
    <canvas hidden width="960" height="540" aria-hidden="true"></canvas>
  </a>
  <button type="button" hidden>Play</button>
</div>

**[Open The Cobalt Hour](/paintings/the-cobalt-hour/)** · 4K · one minute ·
about 12 MB

The first fire had an electric blue cast. I liked the blue enough to name the
picture after it. Then I looked at the original fireplace again.

I grouped the warm and cool pixels in an exposure by brightness. Much of the
blue turned out to be a quiet violet, the wood was almost black and the hottest
parts of the flames approached ivory. Those colours informed the new palette.
Four regions of fire keep their own time. Sparks have a fifth clock. You may
recognise an individual flame well before the minute comes round.

A bright crack in the rear log used to run straight through the log in front.
I'd kept every glowing pixel when I drew the wood. Each of the three logs now
owns its grain and cracks, so the line stops where the timber crosses.

## What the player can promise

Both pictures use nine 1,280 × 720 tiles. A single time request draws all nine
into a 3,840 × 2,160 picture. The site sends the painting and a shared
[Phasepaint](/projects/phasepaint/) player. Once loaded, the picture can keep
moving and seeking with the network disconnected.

I compared complete browser frames with native Blood renders at four positions,
then sought back to the beginning. All five reads matched for each painting.
Sample 3,600 also matched sample zero. A busy browser can skip samples. The
clock describes where the walkers should be when the browser draws again.

The extra detail costs real bytes. The earlier forest site fit in about 3.8 MB.
The new one takes about 17 MB. Both still cover one minute.
[Who pays for the view from the train?](/notes/who-pays-for-the-view-from-the-train/)
looks at the trade a reader makes on a short visit.

## Credits

_After the Rain_ adapts
[Rain-soaked forest trail](https://pixabay.com/videos/forest-forest-trail-woodland-path-225951/)
by **Allen Yan (YanaHD)**, published 12 August 2024 under the
[Pixabay Content License](https://pixabay.com/service/terms/). I claim no rights
to the original footage.

_The Cobalt Hour_ adapts
[Fireplace 1](https://commons.wikimedia.org/wiki/File:Fireplace_1_2021-02-14.webm)
by **Fastily**. The recoloured, retimed painting, added sparks and poster are
available under the same
[CC BY-SA 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/).
