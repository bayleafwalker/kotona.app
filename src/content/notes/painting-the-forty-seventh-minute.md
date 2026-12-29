---
title: Painting the forty-seventh minute
seoTitle:
  What a long-form animation timeline could do for a pixel artist in Rillpaint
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
  - how-long-is-a-painting
tags:
  - animation
  - pixel-art
  - video-editing
  - rillpaint
summary: >-
  A window goes dark once in a two-hour painting. What should a Rillpaint
  timeline let the artist change about its reflection while the water keeps
  moving?
reference:
  purpose: exploratory-hypothesis
  discoverFor:
    - designing a timeline for paintings with occasional events
    - distinguishing a drawing stencil from a shared palette index
  establishes:
    - how to reproduce a local reflection edit in the first Rillpaint release
    - a proposed editing test for a cue that interrupts a repeating animation
  doesNotEstablish:
    - support for timed lighting cues in the linked editor release
    - whether an artist would prefer this workflow to a video editor
explorePrompt: >-
  What should move with a one-off edit when several processes repeat at their
  own rates? In a painting, moving the instant a lamp goes dark should change
  which ripples catch the light. The waves keep their timing. An unrelated
  window must stay lit even if both windows use the same palette entry. The
  proposed editor shows the artist everything the change would touch and lets
  them separate those dependencies before moving the cue. Choose a recurring
  process in your own work and a change you sometimes need to reschedule.
  Identify one dependency that should follow the change and one that should keep
  its original timing. Challenge the painting analogy where an event changes the
  underlying process itself, or where replay from the beginning is unavoidable.
  Sketch an edit, predict what someone joining halfway through should see, and
  give a test that would catch a plausible but incorrect result. Compare the
  work of correcting the mistake with your existing method.
---

**Working model.** Take one of those two-hour music compilations on YouTube
where the picture stays on a house across the water. In the forty-seventh minute
I'd like somebody upstairs to go to bed.

The window goes dark. A column of yellow breaks up on the water and disappears.
The ripples carry on. For the remaining hour and a bit, nobody in that room
feels obliged to get back up and turn the light on every 32 seconds.

I think there's a case for borrowing a timeline from a video editor and putting
it under a drawing program. The part I'm least sure of is what should happen
when I click on the yellow.

## What the brush knows

There's a small experiment you can do in the
[first release of Rillpaint](https://github.com/bayleafwalker/rillpaint/tree/e48f18c99f64a8c6bb0f67eadc8769409f74c2e1),
a pixel painting editor. Open the example, _Evening Sound_, and press Space.
Choose Stencil 2. Most of the picture goes under a dark tint. The reflection
stays open for painting.

Pick Gradient, select the range R5, turn on Repeat and drag a short line down
the reflection. Try again at a different angle. You can watch the light move
along the marks as you work. Undo the stroke and the water carries on.

The stencil remembers places. You can paint over the yellow, save the project
and reopen the same patch of water for painting tomorrow. The palette remembers
something else. A pixel holds a number that points to a colour. If two windows
use the same number and you darken that colour, both windows go out, however
carefully you drew the stencil around one of them.

That seems a fairly important thing for a timeline to tell me **before** I turn
out the lights in the entire village.

## The edit I'd like to make

In that first version the artist chooses how many turns each colour range makes
in 32 seconds. The
[export check](https://github.com/bayleafwalker/rillpaint/blob/e48f18c99f64a8c6bb0f67eadc8769409f74c2e1/UX.md)
compares all 384 poses of the animated PNG with the painting exported for
[Phasepaint](/projects/phasepaint/), the player. That covers one trip round the
clock.
[Giving the water and the sky different periods](/notes/how-long-is-a-painting/)
still leaves me with a small domestic scheduling problem upstairs.

Here's what I'd try in the editor. Click the window, ask to see everything that
would change with it, then separate the neighbour's window if necessary. Paint
the reach of the light on the water. Scrub to 46:20, switch the lamp off and
drag the cue back and forth a few seconds while watching the reflection.

What I want to drag is the instant the room goes dark. The bright flecks on the
water belong to that lamp, but the spacing of the ripples belongs to the water.
Move the cue ten seconds later and the lamp should pick out a different set of
crests. Sliding a strip of finished yellow pixels ten seconds to the right would
move the old waves along with it.

I'd happily let a model working from a still PNG suggest which bits of yellow go
together. I'd judge it by how long it takes me to spare the neighbour and
recover the little flecks it missed. A single picture may give it very little to
go on. Two perfectly aligned windows can cast light on the same water.

## Play it from the middle

For a cut timed to a particular song I'd keep the video editor. If the picture
is going to sit on a desktop through dinner, I'd also want the option of placing
that cue at dusk and leaving the end of the piece open.

I'd test the idea first with one artist and the two windows. Move bedtime ten
seconds later. Jump directly to a moment between the old and new cues. Check
that the room is still lit and that its reflection follows the same ripples as
it does when played from the beginning. Reopen the project an hour into the
painting and make sure only the neighbour is up.

Then ask the artist to put the light back on. If it's easier to do that by
cutting together two loops in a video editor, I'd like to see exactly where the
brush got in the way.
