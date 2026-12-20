---
title: The room where everything agrees
seoTitle: Tonal imperfection in generative AI design
role: exploration
status: exploration
lifecycle: current
area: creative tooling
published: 2026-12-20T15:47:57+02:00
lastRevised: 2026-12-20T15:47:57+02:00
projects: []
relates:
  - the-freedom-to-arrive-at-something-boring
  - the-workshop-is-learning-my-accent
  - i-had-assumed-the-next-prompt-was-mine
  - the-aftertaste-of-resolution
draft: false
tags:
  - agents
  - design
  - creativity
  - preferences
summary: >-
  Generative AI makes coherent design remarkably accessible. Its difficulty with
  meaningful dissonance may lie in how we select and refine its outputs, and in
  the absence of interests formed independently of a brief.
explorePrompt: >-
  Choose a creative task for which the first competent answer is routinely
  adequate but a distinctive answer would be worth keeping. This note
  distinguishes meaningful tonal dissonance from poor execution, ornamental
  novelty, and the variety of elements that already agree with a single style.
  It hypothesizes that a model can repeatedly optimize away such dissonance
  through context conditioning, preferential selection, and refinement; it does
  not establish a model-level incapacity. Use the note as an example, not a
  brief to make your own result discordant. Identify two plausible independent
  reasons an element might belong even though it contradicts the dominant design
  narrative. Specify a comparison of at least two generation or selection
  processes, holding execution capability and production budget constant where
  practical. Separate suitability from distinctiveness and make the human
  judgement observable. Name a result that would favour the simpler method, and
  an alternative explanation if the more exploratory method wins. Explain why
  the experiment would be worth doing in your own setting.
---

There is a kind of expensive hotel lobby in which nothing seems to have been
decided independently. The stone, the upholstery, the lighting, the muted brass
around the lifts and even the signs directing guests to the lavatories reinforce
the same idea of the place. Nothing is obviously wrong with any of them. I
sometimes find myself wishing that there was.

Imagine putting a rather severe industrial reading lamp in that room, something
chosen for the way it throws light onto a book rather than for its resemblance
to the other lamps. It is new, well made and in good repair. It doesn't quite
sit with the rest of the room. It might nevertheless make it a more interesting
place to sit.

**Working model.** There is a kind of imperfection in design that has less to do
with execution than with the degree to which its parts agree. Generative AI
appears particularly good at establishing that agreement and less reliable at
knowing when to depart from it. I am interested in whether that is a limitation
of the models or of the way we ask them to design.

## A disagreement within the room

Robert Venturi made the architectural case for complexity and contradiction
in 1966. The distinction I find most useful in
[his argument](https://www.moma.org/momaorg/shared/pdfs/docs/press_archives/3866/releases/MOMA_1967_Jan-June_0040_27.pdf)
is between coherence achieved by including contradictory elements and coherence
achieved by excluding them.

I would call the particular quality I am looking for tonal imperfection. An
element introduces an aesthetic intention that isn't quite the same as the one
governing the composition. Tonal is borrowed from music here. I am not proposing
a new formal design theory.

This is related to being lived-in, but a newly furnished room can possess it.
Nor does it require a patina, an irregular surface, or a mixture of historical
styles. Carefully curated eclecticism can be as insistent about its identity as
minimalism. Even the discordant chair can become just another way for a room to
advertise the sophistication of its designer.

Research on [unity in variety](https://doi.org/10.1016/j.actpsy.2015.11.013)
suggests that both perceived variety and unity contribute to the aesthetic
appreciation of products. What interests me is a narrower case: the possibility
that an element belongs to a whole without having to say quite the same thing as
its surroundings. The reading lamp might have an entirely prosaic reason to be
there. Part of the pleasure is that I can see that reason without needing to
interpret it as a contribution to the hotel's brand.

There is no general reason for such a room to be better. Sometimes the pleasure
of a place is precisely its completeness. The argument is for the freedom to
admit the other option, not for furnishing every hotel with a deliberately
difficult chair.

## Models of what belongs

I don't know how much of my impression of AI design is deserved. I see a great
deal of AI-generated work before it has been selected, commissioned, built,
photographed or preserved by anyone. The human work available for comparison has
often survived all five. If I could inspect the discarded proposals for a good
building, I suspect many would resemble what I routinely get from a model.

There is nevertheless evidence of some of the mechanisms that concern me.
[Doshi and Hauser](https://doi.org/10.1126/sciadv.adn5290) found that access to
generative AI improved individual short-story outcomes in their experiment while
making stories more alike across participants. A
[CHI 2024 study](https://arxiv.org/abs/2403.11164) found that access to
generated images in a visual ideation task increased fixation and reduced the
variety of ideas. Neither study establishes that AI-designed rooms lack
character. They do suggest that making a competent result more accessible is not
the same as widening the range of results people actually produce.

An autoregressive language model produces continuations conditioned on existing
context. Describe a room in terms of understated Nordic luxury and the
description becomes evidence about what should come next. It is reasonable for
the model to propose the next object in the same register. But this tells us
little about the full variety of proposals the trained model could have produced
in a different context, or with a different method of sampling.

Training and selection are also worth distinguishing. The underlying data may
contain the improbable reading lamp perfectly well. Preference training may
favour a safer proposal over one whose merit takes longer to establish or about
which people disagree. Recent work on
[verbalized sampling](https://arxiv.org/abs/2510.01171) attributes some loss of
output diversity to preferences for familiar responses and finds that changing
the way a model is asked for alternatives recovers some diversity. I cannot
inspect the training history of the models I use, so it would be premature to
assign the limitation to that particular mechanism.

Trying several commercially available models and getting similar results is not
an independent test of the underlying architecture. The available foundation
models may share much of their source material and similar assumptions about
what constitutes a useful answer. Comparing a base checkpoint with its
instruction-tuned successor, and varying the decoding method for each, would
give us a better chance of separating what the model has learned from the ways
we normally retrieve it.

## The refinement loop

There is one mechanism I can inspect: my own way of working with an agent. I ask
for a design, discuss its inconsistencies, choose a direction, request another
pass and ask it to remove the remaining rough edges. If something seems out of
place, I can expect it to find a way to make that part fit. Most of the time
this is useful.

Some design decisions become increasingly difficult to revisit. The accepted
layout becomes context for the next layout. The successful sentence becomes
[an example for the next sentence](/notes/the-workshop-is-learning-my-accent/).
A strange idea removed early no longer appears in any of the later variants. A
deliberately unconstrained first pass followed by independent selection might
matter more than making the fifteenth pass more capable.

I am not sure that requesting surprise resolves this. A room in which the
designer has been told to include a surprising element may end up just as
tonally uniform, this time in the style of the sophisticated hotel with a
surprising element.

## Interests that predate the work

A human designer may spend years looking at things that have very little to do
with their commissions. They develop an interest in railway signs, old mosaics
or the way the light falls in public libraries. A later commission encounters
those interests at a particular point in their development. Some of them enter
the resulting work without having been developed for it.

In
[I had assumed the next prompt was mine](/notes/i-had-assumed-the-next-prompt-was-mine/)
I considered what it might take for an agent to develop a demonstrable interest
of its own. Here I am more interested in the effect of such an interest on a
later assignment. The question is whether a selective record of earlier inquiry
can alter what a designer proposes, even when the inquiry was neither initiated
by the design brief nor intended to improve it.

An agent whose persistent memory accumulates only what I accept could instead
produce increasingly exact versions of my own existing preferences. An agent
instructed to disagree with me is also an unconvincing model of an independent
interest. I would rather see whether some traceable disposition formed through
prior exploration has consequences in later work, including occasions on which I
reject it.

A useful small experiment would give the same unremarkable creative brief to
fresh sessions and to sessions that had independently explored unrelated
material. Hold the model, available tools and production budget constant where
possible; preserve the first proposals as well as the refined results. Ask
people to judge suitability, distinctiveness and what they would actually keep,
separately and without knowing which process produced the work. Include fresh
sessions exposed to the same material to distinguish persistence from merely
having better references.

I am reasonably confident that our existing fitting and refinement processes
suppress some useful alternatives. Whether a sustained agent's own history can
supply something more than novel inputs remains open. I would like to know
whether the industrial reading lamp ever arrives in the room for a reason
neither of us put in the brief.

The [companion note](/notes/the-freedom-to-arrive-at-something-boring/)
considers where this freedom is worth having in solution architecture, where
novelty carries a rather less pleasant bill.
