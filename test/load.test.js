import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { loadPromos, clearPromoCache } from "../src/index.js";

const good = { version: 1, name: "A", url: "https://a.com", tagline: "Hi" };
const files = {
  "https://list/sites.json": { sites: ["https://a.com/promo.json", "https://bad.com/promo.json", "https://down.com/promo.json", "https://slow.com/promo.json"] },
  "https://a.com/promo.json": good,
  "https://bad.com/promo.json": { name: "no version" },
};
let calls = 0;
const fakeFetch = async (url, { signal }) => {
  calls++;
  if (url.startsWith("https://down.com")) throw new Error("offline");
  if (url.startsWith("https://slow.com")) {
    await new Promise((resolve, reject) => {
      const t = setTimeout(resolve, 5000);
      signal.addEventListener("abort", () => { clearTimeout(t); reject(new Error("aborted")); });
    });
  }
  return { ok: url in files, json: async () => files[url] };
};

beforeEach(() => {
  clearPromoCache();
  calls = 0;
});

test("keeps the valid ones; broken, offline and slow sites just drop out", async () => {
  const promos = await loadPromos({ registry: "https://list/sites.json", fetch: fakeFetch, timeoutMs: 50 });
  assert.deepEqual(promos, [good]);
});

test("remembers what it loaded", async () => {
  await loadPromos({ sites: ["https://a.com/promo.json"], fetch: fakeFetch });
  await loadPromos({ sites: ["https://a.com/promo.json"], fetch: fakeFetch });
  assert.equal(calls, 1);
});

test("no registry: no promos, no error", async () => {
  assert.deepEqual(await loadPromos({ registry: "https://nowhere/sites.json", fetch: fakeFetch }), []);
});
