// Checks a promo.json. The rules here are the real ones; schema/promo.schema.json
// says the same for editors (test/schema.test.js keeps the two in step).

/** Picture sizes a site can provide, and the box each is drawn in. */
export const SIZES = {
  banner: { width: 728, height: 90 },
  "mobile-banner": { width: 320, height: 50 },
  square: { width: 300, height: 250 },
  icon: { width: 128, height: 128 },
};

export const REQUIRED = ["version", "name", "url", "tagline"];

/** Looks for the headline (system fonts, so they work on every site). */
export const FONTS = ["serif", "sans", "rounded", "mono", "poster"];

/** What a season or a look can change: everything about the words and the look. */
export const SEASONAL = ["tagline", "description", "cta", "font", "colors", "images", "picture"];

/** Longest allowed text for each field. */
export const LIMITS = { name: 40, tagline: 80, description: 200, cta: 24 };

const isHttps = (v) => typeof v === "string" && /^https:\/\/[^\s]+$/.test(v);
const isColor = (v) => typeof v === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
const isDay = (v) => typeof v === "string" && /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
const isText = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const isWeight = (v) => typeof v === "number" && v >= 0 && v <= 100;

/** Problems with the fields a season can also set, at `at` ("" or "seasons[0]."). */
function lookProblems(p, at) {
  const out = [];
  for (const key of ["tagline", "description", "cta"]) {
    if (key in p && !isText(p[key], LIMITS[key])) out.push(`"${at}${key}" must be 1 to ${LIMITS[key]} characters.`);
  }
  if ("font" in p && !FONTS.includes(p.font)) out.push(`"${at}font" must be one of ${FONTS.join(", ")}.`);
  if ("colors" in p) {
    const c = p.colors;
    if (!c || typeof c !== "object") out.push(`"${at}colors" must be an object.`);
    else for (const k of ["background", "text", "accent"]) {
      if (k in c && !isColor(c[k])) out.push(`"${at}colors.${k}" must be a hex color like #1d4b3a.`);
    }
  }
  if ("picture" in p) {
    const pic = p.picture;
    if (!pic || typeof pic !== "object" || !isHttps(pic.src)) out.push(`"${at}picture.src" must be an https:// address.`);
    else if ("alt" in pic && typeof pic.alt !== "string") out.push(`"${at}picture.alt" must be text.`);
  }
  if ("images" in p) {
    const imgs = p.images;
    if (!imgs || typeof imgs !== "object") out.push(`"${at}images" must be an object.`);
    else for (const [size, img] of Object.entries(imgs)) {
      if (!(size in SIZES)) out.push(`"${at}images.${size}" isn't a size (use ${Object.keys(SIZES).join(", ")}).`);
      else if (!img || typeof img !== "object" || !isHttps(img.src)) out.push(`"${at}images.${size}.src" must be an https:// address.`);
      else if ("alt" in img && typeof img.alt !== "string") out.push(`"${at}images.${size}.alt" must be text.`);
    }
  }
  return out;
}

/**
 * Problems with a promo file, as sentences. An empty list means it's fine.
 * @param {unknown} p
 * @returns {string[]}
 */
export function promoProblems(p) {
  const out = [];
  if (!p || typeof p !== "object" || Array.isArray(p)) return ["It must be a JSON object."];
  for (const key of REQUIRED) if (!(key in p)) out.push(`"${key}" is missing.`);
  if ("version" in p && p.version !== 1) out.push(`"version" must be 1.`);
  if ("name" in p && !isText(p.name, LIMITS.name)) out.push(`"name" must be 1 to ${LIMITS.name} characters.`);
  if ("url" in p && !isHttps(p.url)) out.push(`"url" must be an https:// address.`);
  if ("logo" in p && !isHttps(p.logo)) out.push(`"logo" must be an https:// address.`);
  if ("weight" in p && !isWeight(p.weight)) out.push(`"weight" must be a number from 0 to 100.`);
  out.push(...lookProblems(p, ""));
  if ("looks" in p) {
    if (!Array.isArray(p.looks)) out.push(`"looks" must be a list.`);
    else p.looks.forEach((look, i) => {
      if (!look || typeof look !== "object") out.push(`"looks[${i}]" must be an object.`);
      else out.push(...lookProblems(look, `looks[${i}].`));
    });
  }
  if ("seasons" in p) {
    if (!Array.isArray(p.seasons)) out.push(`"seasons" must be a list.`);
    else p.seasons.forEach((s, i) => {
      const at = `seasons[${i}].`;
      if (!s || typeof s !== "object") return out.push(`"seasons[${i}]" must be an object.`);
      if (!isDay(s.from) || !isDay(s.to)) out.push(`"seasons[${i}]" needs "from" and "to" like "11-01".`);
      if ("weight" in s && !isWeight(s.weight)) out.push(`"${at}weight" must be a number from 0 to 100.`);
      out.push(...lookProblems(s, at));
    });
  }
  return out;
}

/** @param {unknown} p */
export const isPromo = (p) => promoProblems(p).length === 0;
