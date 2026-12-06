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

const isHttps = (v) => typeof v === "string" && /^https:\/\/[^\s]+$/.test(v);
const isColor = (v) => typeof v === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
const isDay = (v) => typeof v === "string" && /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
const isText = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;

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
  if ("name" in p && !isText(p.name, 40)) out.push(`"name" must be 1 to 40 characters.`);
  if ("url" in p && !isHttps(p.url)) out.push(`"url" must be an https:// address.`);
  if ("tagline" in p && !isText(p.tagline, 80)) out.push(`"tagline" must be 1 to 80 characters.`);
  if ("description" in p && !isText(p.description, 200)) out.push(`"description" must be 1 to 200 characters.`);
  if ("cta" in p && !isText(p.cta, 24)) out.push(`"cta" must be 1 to 24 characters.`);
  if ("logo" in p && !isHttps(p.logo)) out.push(`"logo" must be an https:// address.`);
  if ("weight" in p && !(typeof p.weight === "number" && p.weight >= 0 && p.weight <= 100)) {
    out.push(`"weight" must be a number from 0 to 100.`);
  }
  if ("colors" in p) {
    const c = p.colors;
    if (!c || typeof c !== "object") out.push(`"colors" must be an object.`);
    else for (const k of ["background", "text", "accent"]) {
      if (k in c && !isColor(c[k])) out.push(`"colors.${k}" must be a hex color like #1d4b3a.`);
    }
  }
  if ("images" in p) {
    const imgs = p.images;
    if (!imgs || typeof imgs !== "object") out.push(`"images" must be an object.`);
    else for (const [size, img] of Object.entries(imgs)) {
      if (!(size in SIZES)) out.push(`"images.${size}" isn't a size (use ${Object.keys(SIZES).join(", ")}).`);
      else if (!img || typeof img !== "object" || !isHttps(img.src)) out.push(`"images.${size}.src" must be an https:// address.`);
      else if ("alt" in img && typeof img.alt !== "string") out.push(`"images.${size}.alt" must be text.`);
    }
  }
  if ("seasons" in p) {
    if (!Array.isArray(p.seasons)) out.push(`"seasons" must be a list.`);
    else p.seasons.forEach((s, i) => {
      if (!s || !isDay(s.from) || !isDay(s.to)) out.push(`"seasons[${i}]" needs "from" and "to" like "11-01".`);
      else if ("weight" in s && !(typeof s.weight === "number" && s.weight >= 0 && s.weight <= 100)) {
        out.push(`"seasons[${i}].weight" must be a number from 0 to 100.`);
      }
    });
  }
  return out;
}

/** @param {unknown} p */
export const isPromo = (p) => promoProblems(p).length === 0;
