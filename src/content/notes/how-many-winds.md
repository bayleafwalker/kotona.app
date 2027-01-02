---
title: How many winds does a street need?
seoTitle: How a Phasepaint portrait grew a shared wind
role: exploration
status: prospective
lifecycle: current
area: creative tooling
published: 2027-01-02
lastRevised: 2027-01-02
draft: false
projects:
  - phasepaint
relates:
  - where-the-raindrop-lands
  - how-long-is-a-painting
  - what-keeps-moving-when-the-slide-changes
tags:
  - animation
  - pixel-art
  - creative-tooling
summary: >-
  I gave each fallen leaf a gust of wind to get it out of the picture. The rain
  carried on as before. I had managed to give one short street four different
  kinds of weather.
explorePrompt: >-
  When a viewer pauses one part of a moving system, what should happen when they
  release it? In a painted street, rain and leaves share a wind curve. The
  viewer can hold the leaves while the rain turns. Releasing them returns them
  to their current position in the weather, even if they jump. This preserves
  the relationship between gust and takeoff and lets the player seek directly to
  any sample. Apply the question to a different case, such as a replay of a
  factory line with a machine stopped for inspection. Identify what the viewer
  thinks they stopped, which observations must still agree, and whether the
  pause changed the system or only its display. Compare resuming locally,
  catching up, and waiting for the next eligible event. Give a short timeline
  where the street’s choice fails, select a policy, and specify a replay test
  that would expose a wrong decision.
---

I wanted a little rain in a photograph of myself holding an umbrella. I also
wanted the lantern to flicker and its reflection to break up on the wet street.
That was more or less the entire specification for the
[portrait on the About page](/about/).

Then I asked for a larger version. I got more pixels. I meant more street.

[![An olive umbrella on the right, a lantern on the left and a wet street running into the hills.](/eaves/poster.webp)](/showcases/under-the-eaves/)

[Open Under the Eaves](/showcases/under-the-eaves/) and choose **Catch a gust**.
Watch the two leaves already on the ground. Then hold the rain still and try the
other direction.

**Working model.** If I can tell what should happen in one part of a picture by
looking at another, I probably need to describe the cause once. I still want to
be able to stop either part.

## Getting rid of the leaves

There is very little room in a head-and-shoulders portrait for an autumn leaf to
do anything particularly interesting. In the wider picture it has time to leave
the tree, turn over a few times, land in a puddle and become a problem.

Where does it go?

The first version let it fade away. That solved the problem of playing the
picture indefinitely. It also gave me a fairly good reason to keep looking at
the exact spot where the leaf had landed.

I asked for a gust to pick it up and carry it out of the frame. This worked.
Each of the four leaves now had its own gust of wind. The rain was apparently
sheltered from all four.

I had been quite pleased with the ability to give every part of a Phasepaint
picture its own clock. Here I was spending most of the effort getting them to
agree again.

## Two gusts, four leaves

The weather in this version takes 40 seconds to repeat. At 24 samples a second
that gives me 960 positions. Two gusts pass through the street, one in each
direction. Each picks up a pair of leaves. The second leaf gets going five
samples after the first, about a fifth of a second later.

The same curve tells the rain which way to lean. There is a small complication
here. I already know where each drop is supposed to land. I drew a ring there.
If I simply push a falling drop sideways, I have to move the ring as well,
possibly onto the kerb or up a tree.

I kept the landing point. For each earlier position I add up the sideways travel
still to come and subtract it from the landing coordinate. As the drop reaches
the road, the remaining travel goes to zero. I also check that the largest ring
fits inside the wet part of the road.

That is a convenient way to draw rain when you know next Thursday’s weather to
the nearest twenty-fourth of a second.

The umbrella moves less than a degree around my hand. Both visible pieces of the
shaft have to turn together. An earlier drawing had them pointing in different
directions on either side of my head. The first correction made the entire shaft
visible. I rather liked it behind my head. I just wanted it to come out where it
would have gone in.

## What happens when I let go?

Hold the leaves through a gust. Let the rain turn and the bottom of the kimono
move. Now release the leaves.

They can jump. The player puts them where they belong in the weather the rest of
the picture has reached. If they resumed where I stopped them, a leaf could take
off in perfectly still air several seconds after the wind had gone by.

I can live with the jump while inspecting a painting. I am less sure about it in
a presentation. If I stop a ferry to explain something about its cargo, I would
be rather annoyed to find it at the other end of the lake when I let go.

That gives me a fairly small next experiment. Hold a leaf on the street, let the
gust pass and release it. Leave it there until the next gust that could
plausibly pick it up. Then try seeking backwards to the same point in the
painting. Do I expect to find my leaf there?

At that point I need to decide whether I am saving a position in the painting or
something I did to it.
