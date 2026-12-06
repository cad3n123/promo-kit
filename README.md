# promo-kit

Advertise your own websites on each other. Each site publishes a small `promo.json` that says
what it is; any site, built with any framework or none, shows the others as a banner, card or
line of text. No ad network, no tracking cookies, no dependencies.

```
site A ── /promo.json ─┐
site B ── /promo.json ─┼── sites.json (this repo) ──> <promo-slot> or promoHtml() on every site
site C ── /promo.json ─┘
```

- **[`sites.json`](sites.json)**: the list of every site's `promo.json`. Add a site here once
  and all the others start showing it; nothing else needs a redeploy.
- **[`src/`](src)**: the code. It loads the list and the promo files (never more than 2 seconds,
  remembered for an hour), picks one that isn't the site you're on, and turns it into HTML.
  Anything that goes wrong just means no ad, never a broken or slow page.
- **Always the latest, no releases.** Sites load the code from this repo's GitHub Pages
  (`https://cad3n123.github.io/promo-kit/src/…`), straight from `main`. A push here reaches
  every site within about 10 minutes, with no tags and no redeploys.

## 1. Give a site a promo.json

Serve this at any address, usually `https://yoursite.com/promo.json`
([full example](examples/promo.json), [another](examples/beatles.json)):

```json
{
  "$schema": "https://raw.githubusercontent.com/cad3n123/promo-kit/main/schema/promo.schema.json",
  "version": 1,
  "name": "Wish Bish",
  "url": "https://thewishbish.com",
  "tagline": "Family wish lists, *no spoiled surprises*",
  "cta": "Make your list",
  "font": "serif",
  "colors": { "background": "#1d4b3a", "text": "#ffffff", "accent": "#f2c66d" },
  "looks": [
    { "picture": { "src": "https://thewishbish.com/brand/peek-list.png", "alt": "A family wish list" } },
    {
      "tagline": "Claim a gift and *nobody doubles up*",
      "picture": { "src": "https://thewishbish.com/brand/peek-claims.png", "alt": "Gifts being claimed" }
    }
  ],
  "seasons": [
    {
      "from": "11-01",
      "to": "01-01",
      "weight": 5,
      "tagline": "Get ready for the holidays: *everyone's wish list* in one place",
      "colors": { "background": "#8f2a26" }
    }
  ]
}
```

| Field | | |
|---|---|---|
| `version` | required | `1` |
| `name` | required | up to 40 characters |
| `url` | required | where the ad goes (https) |
| `tagline` | required | the headline, one line, up to 80 characters. Put `*stars*` around a few words to show them in the accent color and italics. |
| `description` | | up to 200 characters, shown on cards |
| `cta` | | the link's words, up to 24 characters (default "Take a look"), underlined with an arrow |
| `font` | | the headline's look: `serif` (default), `sans`, `rounded`, `mono` or `poster` (tall capitals). All are system fonts, so nothing extra loads. |
| `logo` | | square picture (https), shown small by the name, and as the whole `icon` |
| `colors` | | `background`, `text` (also the thin frame, faded), `accent` (the link and starred words) as `#hex`. Keep the accent to a word or two for a site that uses its accent sparingly. |
| `images` | | ready-made pictures by size: `banner` 728×90, `mobile-banner` 320×50, `square` 300×250, `icon` 128×128, each `{ "src": "https://…", "alt": "…" }`. Sizes without one are drawn from the words and colors. |
| `picture` | | a piece of the site, `{ "src": "https://…", "alt": "…" }`, peeking in from the bottom-right corner (not on `mobile-banner` or `icon`). A screenshot crop, 320×252 for sharp phones, with the interesting part in its top-left (that's the part that shows), at a scale where its text is still readable. |
| `looks` | | versions of the ad that take turns (see below) |
| `weight` | | how often it's picked compared with the others (default 1, 0 pauses it) |
| `seasons` | | times of year with their own ad (see below) |

**Seasons.** Each is `{ "from": "MM-DD", "to": "MM-DD", … }` and can wrap the new year
(`"11-01"` to `"01-01"` is November through New Year's Day, both days included). While one is
on, any of `tagline`, `description`, `cta`, `font`, `colors`, `images` and `picture` it
sets replace the usual ones (`colors` and `images` merge, so a season can change just the
background). Its `weight` (default 1) multiplies the usual one, so `5` shows it five times as
often during that season. The first season that matches the day is used; dates are in UTC.

**Looks.** A list of versions of the ad, each setting any of the same fields as a season
(usually a `picture` and maybe a `tagline`). Each time the ad shows, one is picked at random,
so visitors see some variety. A season still wins over a look: during the holidays every look
shows the holiday words, with its own picture.

Fields promo-kit doesn't know are ignored, so a field that's been dropped (or one from a newer
promo-kit) never hides a site's ad.

Two things the file needs:

1. **The header `Access-Control-Allow-Origin: *`**, so browsers on your other sites may read it.
   Static hosts: Netlify/Cloudflare Pages `_headers` file, Vercel `headers` in `vercel.json`,
   Next.js `headers()` in `next.config`, nginx `add_header`. (Sites that only show ads from the
   server don't need it, but `<promo-slot>` does.)
2. **To pass the check:** `npx github:cad3n123/promo-kit validate public/promo.json` (or an
   https:// address). Add it to the site's CI so a typo can't ship.

Then add its address to [`sites.json`](sites.json), using the exact address that serves it
(with `www.` if the site redirects there: a redirect isn't allowed to skip the CORS check):

```json
{ "sites": ["https://thewishbish.com/brand/promo.json", "https://yoursite.com/promo.json"] }
```

**Sites with a Content-Security-Policy** (The Beatles Leaderboard has one) only let their
pages load hosts listed in `connect-src`. When you add a site, add its host there on those
sites, along with `raw.githubusercontent.com` for this list, and add
`https://cad3n123.github.io` to `script-src` for the code.

## 2. Show the other sites' ads

### Any page, any framework or none: `<promo-slot>`

```html
<script type="module" src="https://cad3n123.github.io/promo-kit/src/element.js"></script>

<promo-slot format="banner" spot="footer"></promo-slot>
```

`banner` is the best choice for a strip across the page: it's 728×90 on a desktop and
shrinks to fit a phone (a little taller if the name needs its own line). `mobile-banner` is a
fixed 320×50.

Works in plain HTML, WordPress, PHP, React, Vue, Svelte, anything that outputs HTML. It never
shows the site it's on.

| Attribute | |
|---|---|
| `format` | `card` (default), `banner`, `mobile-banner`, `square`, `icon`, `text` |
| `spot` | where it is on your page (e.g. `footer`), added to the link's tags |
| `from` | your site's name for the tags (default: the page's hostname) |
| `sites` | `promo.json` addresses to use instead of `sites.json`, separated by spaces |
| `registry` | a different list instead of this repo's `sites.json` |
| `date` | pretend it's this day (`2026-12-01`) to preview a season |
| `look` | show this look (`0`, `1`, …) instead of a random one, to preview it |

### From your own code in the browser (React, Next.js, Vue, …)

Load it after the page, from the same address, so it's always the latest:

```js
const kit = await import(/* webpackIgnore: true */ "https://cad3n123.github.io/promo-kit/src/index.js");
const promo = kit.pickPromo(await kit.loadPromos(), { exclude: location.hostname });
if (promo) slot.innerHTML = `<style>${kit.PROMO_CSS}</style>` + kit.promoHtml(promo, { format: "banner", from: "yoursite.com", spot: "footer" });
```

The comment stops webpack and Turbopack from trying to bundle it. For TypeScript types,
`npm install -D github:cad3n123/promo-kit` and `import type * as PromoKit from "promo-kit"`.

### From the server (JavaScript: Node, Deno, Bun, edge functions)

Renders the ad into the page itself: no script in the browser, nothing jumps as it loads. This
uses an installed copy, so it's only as new as your lockfile (`npm update promo-kit`).

```sh
npm install github:cad3n123/promo-kit
```

```js
import { loadPromos, pickPromo, promoHtml, PROMO_CSS } from "promo-kit";

const promos = await loadPromos();            // sites.json, cached for an hour
const promo = pickPromo(promos, { exclude: "yoursite.com" });
const html = promo ? promoHtml(promo, { format: "card", from: "yoursite.com", spot: "sidebar" }) : "";
// Put PROMO_CSS in a <style> once (or write your own CSS for the "pk-" classes).
```

For server and browser to agree on the pick (React hydration), pass the same seeded random to
both: `pickPromo(promos, { exclude, random: seededRandom(todayAndPath) })`.

Your own components instead of `promoHtml`: `pickPromo` returns the plain promo object with
one of its looks and today's season already applied (`promoFor(promo)` does the same for one you
picked yourself; `pickPromo(promos, { look: 1 })` picks a particular look),
so render its fields however you like. `emphasize(tagline)` gives escaped HTML with the starred
words in `<em>`, `plainText(tagline)` drops the stars, and `promoLink(promo, { from, format,
spot })` makes the tagged link.

## 3. Restyle it

Everything is ordinary markup in your page with `pk-` classes: the format (`pk-card`,
`pk-banner`, …), `pk-font-serif`, `pk-has-picture` and the like, and inside, `pk-kicker`
(`pk-logo`, `pk-name`), `pk-headline`, `pk-description`, `pk-picture` and the link, `pk-cta`.
The link is in the markup twice, `pk-cta-side` (beside the words, on wide banners) and
`pk-cta-under` (under them, everywhere else); the CSS shows one. The default styles go first in
`<head>`, so your CSS wins. Colors come from each promo's `colors` through `--pk-bg`, `--pk-fg`
and `--pk-accent`.

[`examples/demo.html`](examples/demo.html) shows every format, each look and the holiday
season, on light and dark pages: run `npx serve .` here and open `/examples/demo.html`.

## Seeing what works

Every link carries `utm_source` (the site it was on), `utm_medium=promo-kit` and `utm_content`
(spot and format), so each site's analytics shows where visitors came from. Links are
`rel="nofollow"`, so search engines don't read lots of links between your own sites as spam.

## Changing it

What's on `main` is live on every site within about 10 minutes (GitHub Pages caches files that
long), so `main` must always work: run `npm test` and look at the demo before pushing. Keep
`promo.json` compatible: new fields are optional, and removing one is safe because unknown
fields are ignored. The `version` in `package.json` isn't used for anything.

GitHub Pages is turned on once, in this repo's **Settings** → **Pages** → **Build and
deployment**: **Source** "Deploy from a branch", **Branch** `main` and `/ (root)` → **Save**.
The `.nojekyll` file makes Pages serve the files as they are.

## Checks

- `npm test`: the validator, picker, loader and HTML (and that `schema/promo.schema.json`
  agrees with [`src/validate.js`](src/validate.js), which has the real rules).
- `npm run check-sites`: every site in `sites.json` loads, sends the CORS header, is valid,
  and its pictures load. [The workflow](.github/workflows/check.yml) runs both on every push
  and the site check every day, so a broken site shows up as a failed run (GitHub emails you).
