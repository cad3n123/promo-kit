# Working on promo-kit

Shared by the owner's websites (Wish Bish at thewishbish.com is one). The README is the
documentation; read it first.

- **No dependencies and no build step.** Plain modern JavaScript (ES modules) in `src/`, with
  types in `src/types.d.ts`. Sites load `src/element.js` straight from jsDelivr and install
  the repo straight from GitHub, so what's committed is what runs. Keep `src/types.d.ts` in
  step with the code.
- **Never break a site.** Loading and rendering never throw and never wait more than the
  timeout; anything wrong means no ad. Changes to `promo.json` only add optional fields;
  anything breaking is `"version": 2`, handled alongside 1.
- `src/validate.js` has the real rules for `promo.json`; `schema/promo.schema.json` must say the
  same (`test/schema.test.js` checks the main parts). Everything people type is escaped
  (`escapeHtml`).
- **Releases:** after a change sites should get, bump `version` in `package.json` (patch for
  fixes, minor for additions) and push to main. Then the owner makes the release on GitHub
  (Claude sessions can't push tags): **Releases** → **Draft a new release** → **Choose a tag**
  → type `vX.Y.Z` (the new version) → **Create new tag** → **Publish release**. Sites follow
  `@1` / `semver:^1`, so they only see a version once it's tagged.
- **Docs stay current** (the owner's standing rule): any change that alters what the README
  describes updates it in the same commit; remove what's no longer true rather than annotating
  it. Words people see on the ads (like "Take a look", "From the same maker") are plain and
  friendly, with no em dashes.
- Checks: `npm test`, `npm run check-sites`, and look at `examples/demo.html` in a browser after
  changing how anything looks.
