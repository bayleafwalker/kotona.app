# Hosting a Phasepaint edition

[The talk](https://kotona.app/phasepaint/) and
[the independent viewer](https://kotona.app/phasepaint/painting/) ship as a
static directory. The working sources live in
[Phasepaint](https://github.com/bayleafwalker/phasepaint/tree/main/present/stage).
The [edition record](../src/data/phasepaint.json) pins the public source commit
and the SHA-256 digest of the upstream manifest. Each file in the directory is
covered by that manifest or is the manifest itself.

## A six-file edition

[Which letter went first?](https://kotona.app/which-letter/) is the
[website export](https://github.com/bayleafwalker/phasepaint/releases/download/present-evening-post-2027-01-01.2/Website.zip)
of
[the four-slide source](https://github.com/bayleafwalker/phasepaint/tree/073d6c6157cbdcd64d7f5afc4db0dd3228327c81/present/stage/counter).
The archive SHA-256 is
`a21af25ce76a556a4ac4b5d04cc67cd1a99a4d43ee18ab63693a2d96b0c0761e`. The HTML,
style sheet, portable player, notices, compressed drawing and WebAssembly engine
live together in `public/which-letter/`. The site caches the two assets with
content digests in their names for a year. The portable player matches the ferry
edition’s offline script.

The [project example](/projects/phasepaint/#evening-post) uses the existing
figure worker and its engine under `/phasepaint/assets/`. The worker opens the
compact program from `/which-letter/`. Both inputs start at 14/176. Moving the
slider changes the upper belt alone. The presentation link carries both clock
settings. The project keeps a 2,576-byte fallback PNG outside the six-file
export. The talk carries a 2,296-byte lossless WebP in the HTML. With scripts
disabled, both show the same pickup. The talk also shows all four captions.

To update it, review the public release, verify its checksums and extract
`Website.zip` into an empty directory. Compare every file with the export from
the pinned upstream revision. Copy the reviewed folder explicitly. The
[figure record](../src/data/evening-post.json) stores the public revision, the
HTML and poster digests and the work from the exported book. Its `start.vector`
comes from the slide named `first`. Render that pose with the upstream program
reader and store a lossless PNG at `public/paintings/evening-post.png`. The
browser test compares the decoded poster with the live frame. It then seeks to
168/176 above and 14/176 below and compares that picture with the talk and its
printed view. Check this route again with scripts disabled. The two static
images must also match when decoded.

## What ships

Phasepaint Present supplies the slides and clock inputs. Phasepaint Player opens
a painting on its own. Both views and the article worker use the same Phaseblood
module. It contains the Lifeblood timing and event functions as well as the
program reader and renderer. The name `life-*.wasm` is part of the existing
publication layout. See the
[engine architecture](https://github.com/bayleafwalker/phasepaint/blob/main/ARCHITECTURE.md).

The [windmill guide](https://kotona.app/how-phasepaint-works/) and the river
painting each travel with their own copy of this module. The
[edition test](../tests/phasepaint-edition.test.mjs) compares the bytes. The
copies have distinct URLs, so a warm cache for one folder does not give the
other a free download.

The ferry talk plays here without contacting GitHub. The
[downloadable kit](https://github.com/bayleafwalker/phasepaint/releases/tag/present-harbour-2027-01-01)
adds a self-contained editor, three projects and an eight-file website. The
[original editions](https://github.com/bayleafwalker/phasepaint/releases/tag/editions-2027-01-01)
include the separate SVG drawing exercise and lab.

When updating the download, check the ZIP against its release checksum. Open the
extracted editor offline and compare slides four and five of
`Compare-attempts.phasepaint.json`. At ten seconds expect 57 letters and then
zero. Open `Harbour.phasepaint.json` and check the last two sheets of the
handout side by side. They show 57 and 49 letters at the same scale. The
controls and account-free download are exercised separately from loading the
hosted talk.

## Publish an update

1. In a clean checkout of the intended **public** Phasepaint revision, install
   the locked dependencies with Node 24 and `npm ci`. Build a fresh folder with
   `npm run build:stage -- /path/to/edition`. Test with
   `node present/stage/check.mjs --folder /path/to/edition`. See the upstream
   instructions for the native comparison and print checks.
2. Review the public sources, the generated files, the artwork and the licences.
   Explicitly copy the complete reviewed edition into `public/phasepaint/`.
   Remove names left over from the previous release. Keep the source checkout
   separate from this site and its build.
3. In this repository run `node scripts/phasepaint-edition.mjs PUBLIC_COMMIT`,
   using the full commit ID. This reads the copied files and generates the
   figure descriptors and digest in `src/data/phasepaint.json`. Check the diff
   against the upstream manifest. Update the source link and any changed figures
   or measurements in the project record.
4. Run `npm run format:write`, `npm run validate` and `npm run test:browser`.
   Confirm the inline queue reads 57 at 10 seconds, drops to 49 one step later
   and opens on the same image in both other views. Check the no-script poster
   and transcript. On
   [the held ferry](https://kotona.app/phasepaint/#clocks/0.288h.0.0), choose
   **Inside the talk → Inspect this frame**. Check the first clock reads 288 /
   1152, the ferry holds pose 8 of 32 and the event list includes `east-turn`.
   Switch off the cabin lights on a paused slide and check those values stay put
   while the reflection changes. The normal main-branch deployment publishes the
   tested site.
5. Compare the deployed `/phasepaint/edition.json` with the reviewed manifest.
   From that same upstream checkout, compare the response bodies with
   `node present/stage/verify-site.mjs --folder /path/to/edition --url https://kotona.app/phasepaint/ --kotona-search`.
   The site exception recognises the search metadata inserted into HTML by this
   host. It cannot change an engine, script or painting. Then run
   `node present/stage/check.mjs --url https://kotona.app/phasepaint/ --out /path/to/proofs`.
   A rollback restores the entire previous directory with its matching
   descriptor, links and content.

## Runtime boundaries

The article and project use
[PhasepaintFigure](../src/components/PhasepaintFigure.astro). A same-origin
module worker loads the player only when its figure becomes visible. The pages
themselves retain the ordinary site policy. Static responses under
`/phasepaint/` have a separate policy for WebAssembly. Only the fingerprinted
assets get immutable cache headers. The visitor's clock selections are in the
URL fragment. Editing and exports run in the browser. There is no storage
binding, upload endpoint or server-side rendering of a frame.

The workstation does not regenerate the upstream site during a Kotona build. Its
minified modules and manifest are kept byte-exact. The
[edition tests](../tests/phasepaint-edition.test.mjs) check every length and
digest, reject unexpected files and a missing pose selector, and compare the
engine to the one shipped with River Hours. If Phasepaint intentionally changes
that engine, review the compatibility claim and test together before updating.
