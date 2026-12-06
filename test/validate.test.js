import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { promoProblems, isPromo } from "../src/index.js";

const read = (name) => JSON.parse(readFileSync(new URL(`../examples/${name}`, import.meta.url), "utf8"));
const example = read("promo.json");

test("the examples are valid", () => {
  assert.deepEqual(promoProblems(example), []);
  assert.deepEqual(promoProblems(read("beatles.json")), []);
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

test("checks the look, at the top and in seasons", () => {
  const bad = {
    ...example,
    font: "comic",
    seasons: [{ from: "11-01", to: "01-01", cta: "", colors: { accent: "gold" } }],
  };
  assert.deepEqual(promoProblems(bad), [
    '"font" must be one of serif, sans, rounded, mono, poster.',
    '"seasons[0].cta" must be 1 to 24 characters.',
    '"seasons[0].colors.accent" must be a hex color like #1d4b3a.',
  ]);
});

test("fields it doesn't know are ignored, so an old or newer promo.json still shows", () => {
  assert.deepEqual(promoProblems({ ...example, badge: "Old field", seasons: [{ from: "11-01", to: "01-01", badge: "Old" }] }), []);
});

test("checks pictures and looks", () => {
  assert.deepEqual(promoProblems({ ...example, picture: { src: "http://x.com/a.png" }, looks: [{ cta: "" }, "x"] }), [
    '"picture.src" must be an https:// address.',
    '"looks[0].cta" must be 1 to 24 characters.',
    '"looks[1]" must be an object.',
  ]);
});
