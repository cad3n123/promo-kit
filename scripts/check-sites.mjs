// Every site in sites.json: its promo.json loads from other sites (CORS),
// is valid, and its pictures are there. Run daily by .github/workflows/check.yml.
import { readFile } from "node:fs/promises";
import { promoProblems } from "../src/validate.js";

const { sites } = JSON.parse(await readFile(new URL("../sites.json", import.meta.url), "utf8"));
const problems = [];

async function get(url, init) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

for (const site of sites) {
  try {
    const res = await get(site, { headers: { origin: "https://example.com" } });
    if (!res.ok) {
      problems.push(`${site}: answered ${res.status}.`);
      continue;
    }
    const cors = res.headers.get("access-control-allow-origin");
    if (cors !== "*") problems.push(`${site}: needs the header Access-Control-Allow-Origin: * (browsers on other sites can't read it).`);
    const promo = await res.json();
    for (const p of promoProblems(promo)) problems.push(`${site}: ${p}`);
    const looks = [promo, ...(Array.isArray(promo.looks) ? promo.looks : []), ...(Array.isArray(promo.seasons) ? promo.seasons : [])];
    const pictures = [...new Set([promo.logo, ...looks.flatMap((l) => [l?.picture?.src, ...Object.values(l?.images ?? {}).map((i) => i?.src)])].filter(Boolean))];
    for (const src of pictures) {
      const pic = await get(src, { method: "HEAD" }).catch(() => null);
      if (!pic?.ok) problems.push(`${site}: picture ${src} doesn't load.`);
    }
  } catch (err) {
    problems.push(`${site}: couldn't load (${err.message}).`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`All ${sites.length} sites are fine.`);
