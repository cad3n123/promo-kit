import { SEASONAL } from "./validate.js";

// Which promo to show: never the site you're on, weighted by each promo's
// "weight" (default 1) times its current season's, and dressed in that
// season's words and colors.

/** "MM-DD" for a date, in UTC. */
const monthDay = (d) => d.toISOString().slice(5, 10);

/** Whether `day` ("MM-DD") falls in a season. Seasons can wrap the new year ("12-15" to "01-05"). */
export function inSeason(day, season) {
  return season.from <= season.to ? day >= season.from && day <= season.to : day >= season.from || day <= season.to;
}

/** The season on now, if any (the first that matches). */
export function seasonOf(promo, now = new Date()) {
  const day = monthDay(now);
  return (promo.seasons ?? []).find((s) => inSeason(day, s)) ?? null;
}

/** How likely a promo is to be picked right now: its weight × the season's (default 1). */
export function weightOf(promo, now = new Date()) {
  return (promo.weight ?? 1) * (seasonOf(promo, now)?.weight ?? 1);
}

/**
 * The promo as it should look today: the season's words, colors and pictures
 * on top of the usual ones. Colors and images merge, so a season can change
 * just one of them.
 */
export function promoFor(promo, now = new Date()) {
  const season = seasonOf(promo, now);
  if (!season) return promo;
  const look = Object.fromEntries(SEASONAL.filter((key) => key in season).map((key) => [key, season[key]]));
  return {
    ...promo,
    ...look,
    colors: { ...promo.colors, ...look.colors },
    images: { ...promo.images, ...look.images },
  };
}

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/**
 * One promo to show, or null when there's nothing to show.
 * @param {import("./types").Promo[]} promos
 * @param {{ exclude?: string, now?: Date, random?: () => number }} [options]
 *   exclude: your own site (a hostname or URL), so it never advertises itself.
 *   random: pass a seeded one to get the same pick on server and browser.
 */
export function pickPromo(promos, { exclude = "", now = new Date(), random = Math.random } = {}) {
  const self = hostOf(exclude.includes("://") ? exclude : `https://${exclude}`);
  const options = promos
    .filter((p) => p && hostOf(p.url) !== self)
    .map((p) => ({ p, w: weightOf(p, now) }))
    .filter((o) => o.w > 0);
  const total = options.reduce((sum, o) => sum + o.w, 0);
  if (!total) return null;
  let at = random() * total;
  for (const o of options) {
    at -= o.w;
    if (at < 0) return promoFor(o.p, now);
  }
  return promoFor(options[options.length - 1].p, now);
}

/** A repeatable random(), e.g. seeded with today's date and the page path. */
export function seededRandom(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
