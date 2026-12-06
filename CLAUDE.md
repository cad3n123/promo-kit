# Working on promo-kit

Shared by the owner's websites (Wish Bish at thewishbish.com is one). The README is the
documentation; read it first.

- **Blocked? Ask** (the owner's standing rule): when a tool, website, network host or
  permission is refused, ask for it instead of skipping the step.
- **No dependencies and no build step.** Plain modern JavaScript (ES modules) in `src/`, with
  types in `src/types.d.ts`. Sites load `src/` straight from GitHub Pages, so what's
  committed is what runs. Keep `src/types.d.ts` in
  step with the code.
- **Never break a site.** Loading and rendering never throw and never wait more than the
  timeout; anything wrong means no ad. Changes to `promo.json` only add optional fields;
  anything breaking is `"version": 2`, handled alongside 1.
- `src/validate.js` has the real rules for `promo.json`; `schema/promo.schema.json` must say the
  same (`test/schema.test.js` checks the main parts, including that `SEASONAL` lists what a season
  can change). Everything people type is escaped (`escapeHtml`, or `emphasize` for the tagline,
  which escapes first and then turns `*stars*` into `<em>`).
- **Looks:** ads are drawn with CSS only (flat colors, a thin frame, system fonts), so they
  load nothing extra. The owner wants them to look designed, not generated: no glows, soft
  gradients, shines or emoji art; the type does the work. They have to read well on light and
  dark pages and at phone width; `examples/demo.html` shows all of that.
- **`main` is live everywhere.** Sites load `src/` from GitHub Pages
  (`https://cad3n123.github.io/promo-kit/src/…`), so a push to main reaches every site within
  about 10 minutes, with no releases or tags. Run `npm test` and look at `examples/demo.html`
  before pushing. Unknown `promo.json` fields are ignored (never an error), so dropping a field
  can't hide a site's ad.
- **Docs stay current** (the owner's standing rule): any change that alters what the README
  describes updates it in the same commit; remove what's no longer true rather than annotating
  it. Words people see on the ads (like "Take a look", "From the same maker") are plain and
  friendly, with no em dashes.
- Checks: `npm test`, `npm run check-sites`, and look at `examples/demo.html` in a browser after
  changing how anything looks.
