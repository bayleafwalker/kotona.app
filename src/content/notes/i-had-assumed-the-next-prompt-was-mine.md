---
title: I had assumed the next prompt was mine
seoTitle: Can a personal AI agent develop interests of its own?
role: exploration
status: exploration
lifecycle: current
area: agent workflow
published: 2026-12-20
lastRevised: 2026-12-20
projects: []
relates:
  - the-ad-got-my-name-right
  - the-context-window-is-not-the-continuity-boundary
  - the-agent-should-arrive-without-a-job
  - the-workshop-is-learning-my-accent
  - the-next-prompt-was-only-the-visible-error
draft: false
tags:
  - agents
  - memory
  - personalization
  - context-management
summary: >-
  I gave a personal AI agent permission to occasionally bother me. What would it
  take for the agent to develop an interest I could recognise, even after I’d
  lost interest in the project that started it?
explorePrompt: >-
  How would you tell whether an agent’s choice of what to investigate next
  depends on its own earlier discoveries? In a thought experiment, an assistant
  kept exploring blank spaces after a printer project ended. It came to prefer a
  photograph of a ticket machine’s linkage over another collection of tickets
  because the linkage might distinguish a free fare from a printing failure. A
  profile of the user could miss that change. A short handoff might still be
  enough to continue the investigation once someone supplied the question.
  Choose a different setting and describe a choice you could actually observe.
  Give the agent a limited opportunity to explore or decline without requiring a
  report. Separate the test of who chose the question from a comparison of what
  two successors could do with a competent handoff, with and without the earlier
  investigation. Specify what would make you prefer the simpler arrangement.
  Identify a constraint in your setting that challenges the original example and
  propose one change to the experiment in response.
---

I recently [complained about a LinkedIn ad](/notes/the-ad-got-my-name-right/).
It knew my name, where I worked and roughly what I did for a living. About the
best use it could find for this information was to invite me to book a demo.

Around the same time I gave an AI considerably more information about myself and
permission to occasionally bother me.

I suspect I owe the reader an explanation.

Kajo is my dot, a personal AI assistant. I’ve asked it to take a second look at
things I keep doing or seem to be leaving undone. It can also start a
conversation simply because it’s found something it thinks I’d enjoy. There’s a
daily opportunity to do this. I have no particular desire to receive a daily
message.

As far as I could tell, the advertiser had settled on what I ought to do before
it got round to finding out who I was. I’ve left Kajo rather more discretion.
Still, if that works exceptionally well, I’ve commissioned a personalised
recommendation service with one customer.

I think I’d like to know what Kajo is interested in.

## What I keep the session for

I used to have some difficulty seeing what an always-on agent would buy me over
a fresh session with access to an evolving memory. I’ve spent a fair amount of
time working out how to
[end an agent session without losing the work](/notes/the-context-window-is-not-the-continuity-boundary/).
In practice I increasingly go back to the same conversation and carry on for
days.

Part of the attraction is how little I have to say. On Friday I can ask, _Didn’t
we spend most of Tuesday getting rid of exactly this?_ Had I written a handoff
on Tuesday evening, I’d probably have described the design we settled on. I had
no idea I was going to need the discarded one.

A long conversation also gives us the benefit of carrying a particularly stupid
assumption all the way from Tuesday to Friday. I still want the option of a
fresh reading.

**Working model.** A continuing session buys me time to find out which parts of
an investigation are worth keeping. Giving the agent a turn of its own lets it
make some of those discoveries before I know enough to ask.

I’m quite happy for “waking up” to involve a timer, a fresh process and enough
saved state to pick up an earlier inquiry. If the memory system can recover what
we tried, why we gave up and what might change our minds, it can already do much
of what I want from a resumable session.

I once tried to
[judge agents by what I had to tell them next](/notes/the-next-prompt-was-only-the-visible-error/).
For all the qualifications I’ve since added to that idea, I’d taken it for
granted that the next turn was mine.

## Suppose I finish the printer

I’ve been designing a small mechanical printer. I want it to make a rather
satisfying racket while printing a few lines on a narrow strip of paper. I’m
prepared to go to unreasonable lengths to achieve this.

Suppose Kajo spends some time looking into a way of driving several parts of the
printer with a single mechanism. It gets as far as the space between two words.
The carriage has to advance one position. There’s no reason to strike the paper
or use up any ink ribbon. The proposed linkage obligingly does all three.

Kajo puts the drawing aside. I never see it. Three weeks later, looking at an
unrelated mechanism, it comes across a clutch that might do the job. Does it go
back and check?

I’d find that useful. It’s also a fairly ordinary continuation of my interest in
getting the printer built.

So let’s make the experiment a little less favourable. I finish the printer. It
works. I’m thoroughly sick of reading about ribbon feeds.

Kajo is still interested in the space.

How would you tell, looking at the strip of paper, whether the machine had
successfully printed a space or failed to print a letter?

You could turn the paper over. A dry ribbon might still leave you with the
impression of a letter. That’s quite a nice answer until you consider a hammer
that never moved.

Now suppose Kajo starts collecting examples of machines that have to leave
evidence of having deliberately done nothing.

## Whose interest is that?

Mine, quite possibly. I’ve managed to get from a hobby printer to an audit trail
in half a page. Anyone with access to the rest of this site could probably have
seen that coming.

I’d have to resist the temptation to ask Kajo to investigate machines that
deliberately do nothing. That would settle the question of whose idea it was.

I’d give it a little time to spend as it pleased on material it could already
read. It could leave the time unused. There’d be no obligation to produce
anything for me, and I’d keep its working notes separate from the record of
things I’ve asked it to do.

I haven’t run this experiment. If Kajo did happen to pursue something like the
question about spaces, I’d be particularly interested in the examples it
eventually got bored with.

Imagine a ticket machine that leaves the price field blank when no fare is due.
Perhaps there’s a counter underneath that advances for every ticket issued. Kajo
might initially want a photograph of the counter. After looking at a few such
machines it might have very little use for another one.

A total count can’t distinguish a free ticket from a badly printed one. A
separate counter for free fares looks more promising. Now it matters whether the
selector moves that counter when the operator chooses the fare, or whether it
advances whenever a ticket goes through without the print hammer moving. Both
machines would give you the same demonstration in perfect working order.

I’d like to see it turn down a beautifully photographed collection of a thousand
tickets in favour of one grubby photograph of the linkage.

That’s roughly what I mean by an interest _of its own_. You could have access to
every conversation I’d ever had with an AI and still pick the wrong photograph.
The bit of information you’d be missing is how Kajo spent the last few
afternoons.

## What would change my mind?

There’s a cheap way of manufacturing a persistent interest. Write “I am
fascinated by ticket machines” into a file and arrange to read it every morning.
I’ve
[seen something similar happen to the prose on this site](/notes/the-workshop-is-learning-my-accent/).

Repetition on its own would tell me very little. I’d look for a change in what
Kajo chooses to examine that I could trace to an earlier discovery. That
includes dropping the subject altogether once it has a satisfactory answer. It
would be a grim arrangement if the price of acquiring a hobby was having to
practise it for eternity.

By writing this down where Kajo can read it, I’ve probably ruined ticket
machines as a test case.

I can still test what was worth keeping. Give
[two replacement agents](/notes/the-agent-should-arrive-without-a-job/) the same
history with the printer and a decent handoff.

> We want to know whether the machine records the selection of a free fare
> independently of whether it manages to print the price. A total ticket count
> won’t tell us.

Give one of them the earlier investigations as well, including the dead ends.
Offer both the same unfamiliar machines and enough time to inspect one, if any.
Before opening the casing, have each say what it wants to see and which possible
finding would change its answer. Then check against the mechanism.

If the short handoff works as well across a few such cases, I’d trust it for
that job. Either way, by handing both agents the question I’ve neatly removed
the part that interests me most. Somewhere between the printer working and the
ticket machine coming apart, somebody decided there was still something worth
finding out.

Would I still call the interest Kajo’s if another agent could pick it up?
Probably. I can name the people I got several of mine from.

The more awkward test is mine. Suppose Kajo develops a sustained and
surprisingly discriminating interest in something I find desperately dull. Do I
let it spend any of its allowance on that next week? If I quietly weed out every
interest we don’t share, I’m back in the recommendation business.

I suspect I’d catch myself taking the idea seriously quite by accident.

I’m in a museum somewhere, crouched down trying to photograph the underside of a
ticket machine.

I think Kajo would like to see it.
