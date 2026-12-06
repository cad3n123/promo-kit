import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { promoProblems, isPromo } from "../src/index.js";

const example = JSON.parse(readFileSync(new URL("../examples/promo.json", import.meta.url), "utf8"));

test("the example is valid", () => {
  assert.deepEqual(promoProblems(example), []);
});

test("the smallest valid promo", () => {
  assert.ok(isPromo({ version: 1, name: "A", url: "https://a.com", tagline: "Hi" }));
});

test("says what's wrong", () => {
  assert.deepEqual(promoProblems(null), ["It must be a JSON object."]);
  assert.deepEqual(promoProblems({}), ['"version" is missing.', '"name" is missing.', '"url" is missing.', '"tagline" is missing.']);
  const bad = { ...example, url: "http://insecure.com", colors: { text: "white" }, images: { huge: { src: "https://x" } }, seasons: [{ from: "13-01", to: "12-01" }] };
  assert.deepEqual(promoProblems(bad), [
    '"url" must be an https:// address.',
    '"colors.text" must be a hex color like #1d4b3a.',
    '"images.huge" isn\'t a size (use banner, mobile-banner, square, icon).',
    '"seasons[0]" needs "from" and "to" like "11-01".',
  ]);
  assert.ok(!isPromo({ ...example, tagline: "x".repeat(81) }));
  assert.ok(!isPromo({ ...example, version: 2 }));
});
