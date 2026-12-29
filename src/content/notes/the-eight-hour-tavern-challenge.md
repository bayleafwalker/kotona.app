---
title: The Eight-Hour Tavern Challenge
seoTitle: Phasepaint, AV1 and the cost of eight hours of rain on YouTube
role: exploration
status: prospective
lifecycle: current
area: creative tooling
published: 2026-12-29
lastRevised: 2026-12-29
revisionSummary: >-
  Added three YouTube buffer fills, full-length projections and a four-minute
  control with continuous audio. The balcony restarted before I could test what
  happens on a later repeat within one uninterrupted viewing.
draft: false
projects:
  - phasepaint
relates:
  - where-the-raindrop-lands
  - who-pays-for-the-view-from-the-train
  - how-long-is-a-painting
tags:
  - animation
  - creative-tooling
  - video
  - av1
summary: >-
  YouTube sent me the first minute of rain twice. The second time the player had
  started over. Would it send the same shower again if I stayed on the balcony
  for five hours?
explorePrompt: >-
  When does it pay to send a description of a changing scene instead of a
  recording? In the tavern a cached thirty-second clip undercut the painting,
  provided the viewer was happy to watch the room repeat. Choose a long-running
  experience you could deliver either way. Identify what has to change over
  time, what can repeat and what must agree after a seek. Give both players the
  same opportunity to cache material and account separately for any sound.
  Estimate transfer for a brief visit and a complete one. State which inputs you
  measured and which you borrowed. Design a comparison on one device that could
  make you pick the simpler player even if it sends more bytes. Return a short
  decision, a table of assumptions and the first test you would run.
---

Somewhere on YouTube a medieval tavern has been open for hours. Nobody has
ordered another drink. The firewood is holding up remarkably well.

I wanted to know how much traffic [Phasepaint](/projects/phasepaint/) could save
on videos like this. I got as far as a 96% saving before it occurred to me that
I’d given one of the players a memory.

**Working model.** If the musician has recorded eight hours and the artist has
drawn thirty seconds, send each of them once. The interesting case for a living
painting starts when the artist also wants the eight hours.

## Three places to spend thirteen hours

I borrowed the running times and subjects of
[Tavern Nights](https://www.youtube.com/watch?v=pQFIlGFUbRI),
[Rainy Medieval Tavern](https://www.youtube.com/watch?v=Ujcv8IT6UeE) and
[Rainy Village Road](https://www.youtube.com/watch?v=tIMPpHzE5SM). I don’t know
how often anything repeats in those uploads. For the first experiment I used
pictures from this site. Later I counted what arrived over the network.

Open [The Cobalt Hour](/paintings/the-cobalt-hour/) and watch the fire for a
minute. Try to pick out a flame you’ve seen before. Four parts of the fire keep
their own time. The sparks have a fifth clock. The whole picture comes back to
the beginning in a minute. You can recognise a particularly enthusiastic flame
well before then.

For rain I used the nine motion files from
[After the Rain](/paintings/after-the-rain/). I couldn’t retrieve the full
background for this run, so I put the moving layers over an enlarged copy of the
poster. Some of the rain is consequently standing still. That limits what the
result says about the finished picture.

I encoded the first twelve seconds of each and kept the poster alone as a
control. All sizes here use decimal units.

| Silent picture   | MP4 file | AV1 stream | Share of packet bytes in keyframes |
| ---------------- | -------: | ---------: | ---------------------------------: |
| Still poster     |  1.35 MB |  0.90 Mb/s |                             99.42% |
| Fire             |  3.62 MB |  2.41 Mb/s |                             14.68% |
| Rain over poster |  5.59 MB |  3.72 Mb/s |                             19.94% |

I asked for a fresh keyframe every four seconds. The encoder spent 1,343,130
bytes on three independent pictures of the stationary forest and 7,812 on the
other 357 frames between them. The original WebP poster takes 249,134 bytes. I’d
send the poster.

The test used
[this revision of the player](https://github.com/bayleafwalker/kotona.app/tree/8ca1c22b1221/public/paintings/uhd),
taking every other sample from zero and scaling the 4K output to 1920 × 1080. I
used FFmpeg 7.1.6 with SVT-AV1 2.3.0 and summed packet sizes with `ffprobe`,
counting packets flagged K separately. These are quick encodes. I haven’t
matched perceptual quality across formats.

```sh
ffmpeg -f rawvideo -pix_fmt rgba -s 3840x2160 -framerate 30 -i - \
  -vf scale=1920:1080:flags=bicubic -pix_fmt yuv420p -an \
  -c:v libsvtav1 -preset 10 -crf 34 -g 120 -svtav1-params lp=5 sample.mp4
ffprobe -v error -show_entries packet=size,flags -of csv=p=0 sample.mp4
```

## Where the first estimate of 96% came from

Suppose the video stream continues at the measured rate throughout each visit. I
charged the tavern for fire and both wet scenes for rain. For the paintings I
allowed 12 MB for fire, 17 MB for rain and the sum of the two for the rainy inn.
Those are rounded budgets from the
[UHD editions](/notes/where-the-raindrop-lands/). I haven’t built the inn or a
generator that can take one apart.

Both players get the same continuous 128 kb/s soundtrack. That costs 57.6 MB an
hour. One cold load each, full visits, no adverts or protocol overhead.

| Visit                 | Continuous video and audio | Painting and audio |
| --------------------- | -------------------------: | -----------------: |
| Tavern, 2 hours       |                   2,285 MB |             127 MB |
| Rainy inn, 3 hours    |                   5,197 MB |             202 MB |
| Village road, 8 hours |                  13,859 MB |             478 MB |
| All thirteen hours    |                  21,342 MB |             807 MB |

I used unrounded stream rates for the sums. The three paintings account for 58
MB of the last column. The other 748.8 MB is sound. Give the video encoder a
tenfold reduction in visual bitrate and the calculated saving still comes to
71%.

That sounded like quite a good result for a project looking for a use.

## What YouTube has on the shelf

My first calculation put the picture alone on the village road at 13.4 GB.
YouTube listed a 1080p H.264 version at 5.50 GB. I’d priced eight hours of my
own rain.

On 29 December 2026 I read the `contentLength` fields in the YouTube player’s
`adaptiveFormats` for six uploads. Each column gives an alternative video track
in decimal MB, without sound. A dash means that the response I got didn’t list
that version.

| Upload                                                                | 720p H.264 | 1080p H.264 | 1080p AV1 |
| --------------------------------------------------------------------- | ---------: | ----------: | --------: |
| [Tavern Nights](https://www.youtube.com/watch?v=pQFIlGFUbRI)          |     552.75 |      849.88 |    422.85 |
| [Rainy Medieval Tavern](https://www.youtube.com/watch?v=Ujcv8IT6UeE)  |     787.56 |           — |         — |
| [Rainy Village Road](https://www.youtube.com/watch?v=tIMPpHzE5SM)     |   2,638.16 |    5,496.15 |         — |
| [Cozy Balcony](https://www.youtube.com/watch?v=PQYttzOv8u0)           |     417.95 |      778.96 |         — |
| [Rainy Village at Night](https://www.youtube.com/watch?v=rxNMqVPd5RE) |   1,496.29 |    2,975.37 |         — |
| [90s Village Night](https://www.youtube.com/watch?v=miFoP0ztTSo)      |     188.50 |      656.95 |    423.64 |

The balcony is the one I’d start with. Its creator describes a fixed camera and
a loop. YouTube lists a five-hour video track. The length of that file tells me
neither how many times a viewer downloads the same shower nor how many copies
Google keeps.

For the original three visits I picked a pair available for all three, 720p
H.264 and AAC (format IDs 136 and 140). I kept each listed AAC file size in both
columns and the original 12, 29 and 17 MB visual budgets. This also accounts for
the fact that _Tavern Nights_ runs for 1 hour 56 minutes and 43 seconds.

| Full visit   | Listed video + AAC | Painting budget + AAC |
| ------------ | -----------------: | --------------------: |
| Tavern       |          666.09 MB |             125.34 MB |
| Rainy inn    |          962.35 MB |             203.79 MB |
| Village road |        3,104.26 MB |             483.10 MB |
| Total        |        4,732.70 MB |             812.23 MB |

**The revised estimate is 82.8% less data if the player fetches each track in
full.** That changes the pictures, resolution, codec and sound budget from my
first calculation. I can’t isolate the effect of the codec from that comparison.
I still owe the comparison three paintings that people would accept in place of
those videos.

## Let the video player remember

Back in the original experiment, thirty seconds of rain at 3.72 Mb/s takes about
14 MB. Keep it on the device and play it 960 times. Let the sound carry on. The
village road now costs **less** to deliver as a video loop than as my 17 MB
painting.

I checked the estimate by encoding the whole minute of rain with the same
settings and cutting three clips from the start without re-encoding.

| Picture retained locally | Measured file | With eight hours of audio |
| ------------------------ | ------------: | ------------------------: |
| 10 seconds, 300 frames   |       4.88 MB |                 465.68 MB |
| 30 seconds, 900 frames   |      14.12 MB |                 474.92 MB |
| 60 seconds, 1,800 frames |      27.79 MB |                 488.59 MB |

The clips measure the cost of keeping that much material. I haven’t tried to
make the cuts seamless. The 30-second file gives up half the minute and the
video is 1080p while the painting is UHD. Neither the duration nor the
resolution is a detail I’d quietly discard in a comparison of quality. For the
person who just wants rain on the other side of a book, the difference in the
eight-hour bill is about three megabytes.

The [static host](/notes/who-pays-for-the-view-from-the-train/) can serve either
file. Once the device has it, neither needs another visit to the server. Video
has a further advantage on devices with a dedicated decoder. In the UHD forest,
about 1% of the pixels changed per step while the player asked Canvas to update
nearly 99% of the picture. I’d want a battery measurement before offering to
save anyone money this way.

## Eighteen trips round the same ten seconds

I made a ten-second silent VP9 test pattern at 720p and 24 frames a second. I
put eighteen copies in one WebM file, then made a control with the pass number
burnt into the picture. I checked the encoded packets in groups of 240 frames.
The first file had one distinct sequence and the numbered file had eighteen.

I served the files over HTTP on the same machine and gave each its own fresh
Chromium session. For the third run I gave the browser the short file and asked
it to loop. All three played three minutes of material at four times normal
speed. I summed the encoded body bytes Chromium reported through
`Network.dataReceived` for the media requests. This leaves out headers and
transport overhead.

| What Chromium played           | Media requests | Bytes received |
| ------------------------------ | -------------: | -------------: |
| Eighteen copies in one file    |              1 |     60,851,906 |
| Eighteen numbered passes       |              1 |     60,858,665 |
| One clip played eighteen times |              1 |      3,381,101 |

All three byte counts matched the corresponding file sizes exactly. Counting
requests alone would have given me a three-way tie.

The local loop saved **94.44%**. That’s about what I’d expect from sending one
copy in eighteen. The numbered control went through another encode, so I’d
attach no significance to the small difference between the two long files. The
useful result is that the counter can tell the two ways of playing identical
pictures apart.

## Let the music carry on

Nobody wants to hear the first ten seconds of the tune twenty-four times. I gave
the next test four minutes of continuous AAC audio and a ten-second 720p H.264
picture. All three runs decoded 5,760 frames. The counter here recorded local
reads. I charged each run once for the same 3,884,743 bytes of preloaded sound.

| Four minutes of playback | Video bytes read | With audio |
| ------------------------ | ---------------: | ---------: |
| Keep the clip in memory  |        2,238,109 |  6,122,852 |
| Read the clip 24 times   |       53,714,616 | 57,599,359 |
| Read 24 numbered clips   |       53,617,717 | 57,502,460 |

Reusing the picture saved **89.37%** of the combined bytes. The counter for the
first run already showed its final value ten seconds in. By then it had read all
four minutes of sound. That distinction between what I’d heard and what I’d paid
for turned out to matter on YouTube.

## What does YouTube already do?

YouTube
[built its own hardware for transcoding](https://blog.youtube/inside-youtube/new-era-video-infrastructure/).
Google
[puts caches inside internet providers’ networks](https://peering.google.com/static/js/site/modules/pages/infrastructure.html).
If my neighbour and I watch the same popular fireplace, the second copy may have
a very short journey. It still has to get from the provider to my house.

[YouTube Music’s audio mode](https://support.google.com/youtubemusic/answer/6313574?co=GENIE.Platform%3DAndroid)
can leave the video out altogether. I’d take that option with the screen off.

I couldn’t find public evidence that the ordinary YouTube player recognises the
same thirty seconds inside a longer upload and reuses them locally while the
soundtrack advances. The
[Loop control](https://support.google.com/youtube/answer/10788593?co=GENIE.Platform%3DDesktop&hl=en)
repeats the video, soundtrack included. It tells me very little about which
bytes crossed the network.

## Forty-four seconds on the balcony

The first attempt to measure YouTube traffic never got past the watch pages. On
my workstation I got as far as 43 seconds into a five-hour video. By then I’d
bought a minute of rain.

On the first 720p run of _Cozy Balcony_ the playhead was at 19.32 seconds when
the buffer reached 60 seconds. Over the next 24 seconds of playback the media
counter went up by just 975 bytes. Had I started measuring there, I might have
written quite an enthusiastic piece about caching.

The player reset at 43.40 seconds, then again at 44.15 on the second attempt.
_Rainy Village Road_ made it to 44.00. All three still had about 16 seconds in
hand. I don’t know what caused the resets. _Rainy Village at Night_ never
settled at 720p.

I subtracted the counter reading immediately before each 720p start from the
first reading with a minute buffered. That leaves out the earlier 360p attempts.
The probe put all the media bytes in its `mixed_or_unknown_bytes` column. I can
report the combined count. I can’t tell which codec the player chose or how much
of the traffic was sound.

| 720p start            | Bytes to fill the first minute | kb/s of buffered material |
| --------------------- | -----------------------------: | ------------------------: |
| Balcony               |                      2,337,732 |                       312 |
| Balcony after restart |                      2,370,803 |                       316 |
| Village road          |                      6,427,340 |                       857 |

Take away the first twenty seconds of each balcony buffer as well. Filling
seconds 20 to 60 took **1,515,828 bytes** the first time and **1,515,999 bytes**
the second. A difference of 171 bytes. Starting over cost almost exactly as much
again for that stretch. Matching counts alone can’t tell me whether the payloads
were identical.

## If the first minute held for the evening

I multiplied each first-minute count by 300 for the balcony or 480 for the road.
The comparison column uses the full 720p H.264 and AAC sizes YouTube listed
earlier.

| Visit                          | Projected from one minute | Listed tracks | Difference |
| ------------------------------ | ------------------------: | ------------: | ---------: |
| Balcony, 5 hours               |                 701.32 MB |     709.26 MB |     −1.12% |
| Balcony after restart, 5 hours |                 711.24 MB |     709.26 MB |     +0.28% |
| Village road, 8 hours          |               3,085.12 MB |   3,104.26 MB |     −0.62% |

All three projections land within 1.2% of the listed sizes. I’ve sampled two
opening minutes, one of them twice. I haven’t measured the second minute of
either video.

Suppose I could paint each place in the same 17 MB I allowed for the forest and
keep the listed AAC track. The balcony would take 308.31 MB against an average
projection of 706.28 MB, a **56.3%** saving. The road would take 483.10 MB
against 3,085.12 MB, a saving of **84.3%**. Those are budgets for paintings I
haven’t made. And a cached video loop still gets a seat at the table.

## Does YouTube send the same shower twice?

**The question remains open for uninterrupted playback.** Restarting the balcony
asks for the same timestamps again. What I want to know is what happens when the
same pictures turn up at different timestamps while the sound carries on.

I’d upload the short clip and both three-minute controls, hold codec and quality
fixed and measure through the end of playback. Then I’d give the two long
versions the same continuous soundtrack. If the repeated picture costs about one
clip’s worth of traffic plus the sound while the numbered version keeps fetching
pictures, I’d have a reason to investigate local reuse. If both cost about the
same, I’d have evidence against a saving on that player. Neither result would
tell me how many copies Google stores.

## The Eight-Hour Tavern Challenge

At six in the evening it’s raining. Someone has hung a wet coat by the fire. At
two in the morning I’d like to know whether it’s dry.

Give an artist one room and eight hours. A log settles, the light falls away
from the far wall and someone brings in more wood. A window across the street
goes dark. The shower passes. Leave enough uneventful time for someone to read a
book.

I’d publish five versions of the same view. A continuous AV1 render keeps the
artist’s timing. A cached thirty-second clip tests how much of that timing
anyone misses. A still with a few CSS effects tests how little animation will
do. Today’s one-minute Phasepaint edition gives the new player a predecessor to
beat. The fifth version lets the artist set the course of the evening
independently of the short movements in the flames.

For the fifth I’d aim for **under 10 MB for the whole visual download**,
including the player. Load it once from an ordinary static site, disconnect,
then seek straight to half past one. Compare the room with a player that’s been
running since six. The same windows should be lit and the same log should be in
the grate.

On the same phone at the same brightness, measure time to first movement, bytes
transferred, peak memory, missed frames and energy per hour against
hardware-decoded video. Give people the versions in a different order and ask
when they first recognise a repeat. Ask again after they’ve spent an hour
reading. I suspect the book will do quite well as a compression algorithm.

If nobody misses the passing of the evening, I’d publish the loop.

The first thing I’d try building is the log. I can already make the flame come
back. I’d like to see whether I can keep the wood it consumed from coming back
with it.
