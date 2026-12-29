---
title: Who pays for the view from the train?
seoTitle: Hosting Phasepaint and embedding a player for living pictures
role: exploration
status: prospective
lifecycle: current
area: creative tooling
published: 2026-12-29
lastRevised: 2026-12-29
draft: false
projects:
  - phasepaint
relates:
  - how-long-is-a-painting
  - painting-the-forty-seventh-minute
tags:
  - animation
  - video
  - webassembly
  - creative-tooling
summary: >-
  The Night Mail took 40.7 KB to load from a local static site, player included.
  What does that buy the reader who leaves after five seconds?
reference:
  purpose: exploratory-hypothesis
  discoverFor:
    - hosting animated scenes as static files
    - embedding a renderer that can draw a chosen time and place
  establishes:
    - what the waterfall and lighthouse comparisons included
    - how a procedural panorama avoids fetching tiles on a camera move
  doesNotEstablish:
    - an energy advantage over hardware video decoding
    - equivalent quality at a smaller size than a two-minute video
explorePrompt: >-
  When should a publisher send a finished result and when should the reader get
  enough information to compute a different result locally? A short film of a
  waterfall was smaller than its editable painting. Both could run from memory
  all night. The painting let a reader retime one current, while a separate
  procedural panorama let a reader visit a room the camera had never shown. Pick
  a report, map or other output you distribute. Name one change a recipient
  actually needs to make after delivery. Compare a static export, a few prepared
  variants and a local evaluator. Count what a reader who leaves early
  downloads, include the evaluator and account for what it costs to run. Check
  whether sending the underlying data would reveal anything the recipient should
  never see. Give a recommendation, a disconnected test and a result that would
  change your choice.
---

**Working model.** Let the
[train](https://bayleafwalker.github.io/phasepaint/experiments/giga/?tour=train)
arrive, disconnect the network and go looking for somebody in an upstairs room
in town. I would like the person to be at home even if this is the first time
I've looked in that window.

That's a slightly unreasonable thing to ask of a film of a train. I think it's
quite a reasonable thing to ask of a painting I just downloaded.

[Phasepaint](/projects/phasepaint/) is a player for pictures in which an artist
can give different parts of the picture their own timing. I started wondering
what it cost me to put one of these on a web page. The first answer was a little
disappointing.

## The smaller waterfall

We took twelve seconds of the **rendered** waterfall, all 144 frames, and
encoded them twice. These are the
[figures for the earlier edition of River hours](/projects/phasepaint/#river-hours),
before the repairs to the joins between currents.

| What I send                      |     Bytes |
| -------------------------------- | --------: |
| H.264, lossy 4:2:0 at CRF 20     |   650,605 |
| Compact painting, compressed     |   941,236 |
| H.264 preserving every RGB value | 3,845,510 |

The painting still needs its player. The browser already brought a video
decoder.

At ten thousand complete downloads that's about 6.5 GB for the short lossy film
and 9.4 GB for the painting alone. Leave either running from memory until
breakfast and the difference is still about 2.9 GB. Giving the film an
eight-hour running time for the purposes of the comparison would have done
wonders for my results.

Try **One current** on the project page. Four stretches of water stop. Now ask
for the same instant at noon and midnight. I could quite happily export two more
films for those buttons. I'd have more trouble with the
[brush that lets a reader choose which bit of water arrives early](/paintings/current-brush/).

For the inline study the browser gets a worker, its
[loader](https://github.com/bayleafwalker/kotona.app/blob/4d319fe8266ab21fcdffa4bab82c61b4ae4880e3/public/paintings/river-hours/runtime.mjs),
a compressed painting and two WebAssembly modules. The painting and modules have
content hashes in their names. The separate brush editor uses its own timing map
and exports the result locally. I don't have to receive a single brush stroke.

## Two minutes on this site

Suppose I want a silent, repeating view of the harbour at 3,440 × 1,440 on this
page. The train comes through once in two minutes. I'd like to put a file beside
the photographs and go back to writing about trains.

Give the film an average of 5 megabits a second and it comes to 75 MB. That's an
assumption for sizing. I haven't encoded this particular crossing. To fit two
minutes into the
[25 MiB allowed for one static asset](https://developers.cloudflare.com/workers/platform/limits/)
on the Cloudflare Worker serving this site, I'd have about 1.75 megabits a
second for the whole file. Whether the water still looks like water at that rate
is a question for the encoder and a pair of eyes.

There's a second catch even if it fits. Ask
[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)
for a byte range and it sends the whole file with HTTP 200. Cloudflare
specifically mentions Safari video playback as a case where a client may need a
partial response. The waterfall player reads its whole package anyway.

For a fixed crossing I'd start with a poster and a muted, looping MP4 on an
object store such as R2. I'd check that the public URL actually returns 206 for
a byte range and try seeking and looping on a phone. If readers on slow
connections keep waiting for the train, I can offer a smaller film. An adaptive
stream would give me several encodes, a playlist and a collection of segments to
publish and keep in step. I'd measure the stalls before taking on that job.

Ten thousand complete downloads of the 75 MB film come to 750 GB. Suppose I
could deliver the same scene in 5 MB, player included. That would come to 50 GB.
Under [R2's pricing](https://developers.cloudflare.com/r2/pricing/) the saving
on internet egress would be **zero**. Storage and reads have their own
allowances. The reader on a train may have a different arrangement with their
operator.

## The reader who leaves after five seconds

I have rather generously assumed that everyone who opens this page stays to see
the train.

Five seconds of the film at that average rate account for about 3.1 MB. A
browser can start showing it while the rest arrives. If my hypothetical painting
needs all 5 MB before anything moves, the reader may have scrolled past a still
picture by the time I've finished saving them bandwidth. A browser may also
fetch well ahead of playback. I'd have to measure what actually crossed the
network.

I'd like to try delivering a smaller, complete painting first. The water moves
and the train crosses the viaduct. Open the painting to look into a carriage and
the player can fetch the passengers. Cancel that request halfway through and the
train should still get across.

There's a price to that arrangement. Disconnect the network and try the upstairs
window from the beginning of this note. If I left the room in a file the reader
never fetched, I've broken my own test. I'd offer the whole painting for
download and make it clear which edition the reader has. The existing train
scene, _The Night Mail_, can already draw the room without fetching a tile.

## What did I get for the extra work?

With the
[lighthouse](https://github.com/bayleafwalker/phasepaint/tree/d22d7e7ece1a85a5713091fb4d6eb06554707777/experiments/longform#cost-of-identical-pixels)
we could insist on identical pixels. The painting took 890,875 bytes. Lossless
RGB H.264 took 10,735,242 bytes for the opening 32 seconds. Median process CPU
time across three runs came to 0.731 seconds for the painting and 2.095 seconds
for single-threaded software video decoding. Both wrote RGBA to a null device. I
have yet to meet anyone who watches films that way.

I can ask the painting for tomorrow morning. A short film on repeat gives me a
perfectly serviceable answer if I want tomorrow morning to look exactly like the
first 32 seconds. [The clocks](/notes/how-long-is-a-painting/) give me some say
in that.

[The Night Mail](https://github.com/bayleafwalker/phasepaint/tree/d22d7e7ece1a85a5713091fb4d6eb06554707777/experiments/giga)
lets me make a similar choice about **where** to look. Follow a passenger
lifting a cup, then choose Room. The entire town was available to the first
reader who followed the train straight past it.

The original viewer uses WebGL2. A shader describes the buildings, passengers,
water and light. At full detail the world measures 68,800 × 28,800 pixels. A
single RGBA image would take 7.93 GB. The largest drawing buffer takes 19.8 MB,
with a separate optional cache for panning while paused. At the widest view each
display pixel samples one point in a twenty-by-twenty patch. A passenger can
disappear into the arithmetic.

There are no image tiles to fetch on the way into town. That works because
somebody described how to draw the town. Give me a two-gigapixel photograph of
an actual town and I'm back to finding somewhere to keep the photograph.

The electricity bill is worth a look too. In
[six paired measurements](https://github.com/bayleafwalker/phasepaint/tree/d22d7e7ece1a85a5713091fb4d6eb06554707777/experiments/limits#whole-board-energy-during-playback)
on an RTX 3090, the board averaged 42.0 W paused and 52.6 W moving at about 141
submissions a second on a virtual 3,440 × 1,440 output. The eight-pass stress
run managed much the same rate at 115.3 W. A frame counter would have made an
excellent case for leaving it on.

Those were short whole-board readings. I'd want a phone playing the same view
through its hardware video decoder before drawing conclusions about battery
life.

## Two tags and a directory of files

The local build of the Phasepaint SDK now lets me put the train on a page like
this.

```html
<script type="module" src="/paint/element.mjs"></script>
<phase-paint src="/paint/mail.pp" autoplay></phase-paint>
```

I still owe the reader everything behind those two URLs. In the static gallery
test I counted the complete set of assets for a first visit to each painting,
including the player and runtime, before HTTP compression.

| Painting          | Authored or virtual extent | Cold load |
| ----------------- | -------------------------: | --------: |
| The Night Mail    |            1.98 gigapixels |   40.7 KB |
| Drifting Static   |            4.95 terapixels |   40.7 KB |
| The Passing Light |                1,720 × 720 |  933.8 KB |

These are local results from revision `35ce9ed`. The SDK and gallery haven't
been published with this note. All three kept working after disconnection. In a
separate failure test the optional detail download failed and the base painting
kept moving. The browser element also handles recovery and the reader's
reduced-motion preference.

The largest picture ties for the smallest download. Drifting Static calculates
noise over a moving window in a vast coordinate space. It has remarkably little
to remember about any particular speck. The much smaller lighthouse carries an
indexed painting. I wouldn't use either figure to predict the cost of the
two-minute harbour.

In the local Wrangler test every gallery asset went straight through static
asset serving without invoking the application Worker.
[Cloudflare currently serves those direct requests free of charge without a request limit](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
That's the part of the exercise I'd hoped would be as uneventful as putting up a
photograph. I haven't measured production traffic for the gallery.

## Borrowing the drawing function

The browser element is one customer of the renderer. Another application can
link the headless C library statically or dynamically and bring its own window,
clock and controls. The loader recognises the format and accepts versioned `.pp`
packages. The native and WebAssembly builds share Blood source. The spatial
backends use GLES3 on the desktop and WebGL2 in the browser.

A music player already knows where it is in a recording. If I drag the playhead
to [the forty-seventh minute](/notes/painting-the-forty-seventh-minute/), it can
ask for the picture there. If I then put the same picture on the wall, the clock
on the wall gets a vote.

The host can also ask how much work a view will take and when it needs attention
again. In the local scheduling test a stationary region needed **zero visual
wakeups across 2,880 samples**. I'd like that behaviour in a picture frame even
if the sea is having a very busy afternoon just outside the frame.

In the local replay checks, 28 fresh native processes matched the WebAssembly
results exactly for pixels and events. The separate comparison of four spatial
views found a maximum difference of one level per RGB channel between browser
and native rendering. That's a useful distinction if the next person writing a
player wants to know what counts as a match.

Sharing source also gives both players an excellent opportunity to make the same
mistake. I'd like somebody to implement a decoder from the specification alone.
And the train still depends on a trusted procedural shader. The next panoramic
painting should tell us how much of the town an artist can describe without
asking the publisher to install new drawing code.

## What I'd ask somebody else to publish

I'd give somebody who hasn't worked on Phasepaint the same two-minute crossing
as a progressive MP4, an adaptive HLS stream and a painting. Give them a static
site and ask them to put the crossing in an article. Keep a record of every
extra account, build step, script and hosting rule they need. Then ask them to
move the train half a minute later and leave the water alone.

Use the same camera and the same sequence of events for the first comparison.
Check the fine rigging and the reflections at the intended display size. Count
the bytes delivered after 5, 15, 30 and 120 seconds, once with an empty cache
and once on a return visit. Time the first movement and measure the phone's
energy use over repeated crossings. If the film looks as good, starts sooner and
costs less to run, I'd use the film for the article.

For the painting I'd give the independent decoder a cold start, offline, at a
time and place the running player has just reached. Compare their overlapping
pixels and ask each when that view next needs to change.

Then change the window size. I'd quite like to know whether the person upstairs
is still in the same room.
