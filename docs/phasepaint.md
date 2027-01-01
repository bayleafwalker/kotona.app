# Hosting a Phasepaint edition

[The talk](https://kotona.app/phasepaint/) and
[the independent viewer](https://kotona.app/phasepaint/painting/) ship as a
static directory. The working sources live in
[Phasepaint](https://github.com/bayleafwalker/phasepaint/tree/main/present/stage).
The [edition record](../src/data/phasepaint.json) pins the public source commit
and the SHA-256 digest of the upstream manifest. Each file in the directory is
covered by that manifest or is the manifest itself.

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
   and transcript. The normal main-branch deployment publishes the tested site.
5. Compare the deployed `/phasepaint/edition.json` with the reviewed manifest.
   From that same upstream checkout run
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
digest, reject unexpected files and compare the engine to the one shipped with
River Hours. If Phasepaint intentionally changes that engine, review the
compatibility claim and test together before updating.
