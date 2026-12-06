// promo-kit: each of your sites publishes a promo.json; any site shows the others.
// Works in Node, Deno, Bun, edge functions and browsers. No dependencies.
export { SIZES, REQUIRED, FONTS, SEASONAL, LIMITS, promoProblems, isPromo } from "./validate.js";
export { pickPromo, promoFor, seasonOf, seededRandom, weightOf, inSeason } from "./pick.js";
export { loadPromos, clearPromoCache, DEFAULT_REGISTRY } from "./load.js";
export { promoHtml, promoLink, escapeHtml, emphasize, plainText, PROMO_CSS } from "./render.js";
