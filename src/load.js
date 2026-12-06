// Loading promo files and the list of sites. Never throws and never waits
// long: anything that goes wrong just means fewer promos, so an ad can't
// break or slow the page it's on.
import { promoProblems } from "./validate.js";

/** Where the shared list of sites lives (this repository's sites.json). */
export const DEFAULT_REGISTRY = "https://raw.githubusercontent.com/cad3n123/promo-kit/main/sites.json";

const memory = new Map();

/** JSON from `url`, remembered for `cacheMs`; null if it fails or takes longer than `timeoutMs`. */
async function getJson(url, { timeoutMs = 2000, cacheMs = 60 * 60 * 1000, fetch: f = globalThis.fetch } = {}) {
  const hit = memory.get(url);
  if (hit && hit.until > Date.now()) return hit.value;
  let value = null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await f(url, { signal: controller.signal, headers: { accept: "application/json" } });
    clearTimeout(timer);
    if (res.ok) value = await res.json();
  } catch {
    value = null;
  }
  // Failures are remembered for a minute, so a site that's down isn't asked on every page.
  memory.set(url, { value, until: Date.now() + (value ? cacheMs : 60_000) });
  return value;
}

/**
 * The promo files listed in the registry (or `sites`), the valid ones only.
 * @param {{ registry?: string, sites?: string[], timeoutMs?: number, cacheMs?: number, fetch?: typeof fetch }} [options]
 *   sites: promo.json addresses to use instead of the registry.
 */
export async function loadPromos(options = {}) {
  let sites = options.sites;
  if (!sites) {
    const list = await getJson(options.registry ?? DEFAULT_REGISTRY, options);
    sites = Array.isArray(list?.sites) ? list.sites : [];
  }
  const promos = await Promise.all(sites.map((url) => getJson(url, options)));
  return promos.filter((p) => promoProblems(p).length === 0);
}

/** Forget everything loaded (for tests). */
export function clearPromoCache() {
  memory.clear();
}
