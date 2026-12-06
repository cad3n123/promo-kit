// The JSON Schema (for editors) and src/validate.js (the real rules) agree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { REQUIRED, SIZES, FONTS, LIMITS, SEASONAL } from "../src/index.js";

const schema = JSON.parse(readFileSync(new URL("../schema/promo.schema.json", import.meta.url), "utf8"));
const p = schema.properties;

test("same required fields", () => {
  assert.deepEqual(schema.required, REQUIRED);
});

test("same picture sizes and fonts", () => {
  assert.deepEqual(p.images.propertyNames.enum, Object.keys(SIZES));
  assert.deepEqual(p.font.enum, FONTS);
});

test("same lengths", () => {
  for (const [key, max] of Object.entries(LIMITS)) assert.equal(p[key].maxLength, max, key);
});

test("seasons can change the same fields", () => {
  const season = p.seasons.items.properties;
  assert.deepEqual(Object.keys(season).filter((k) => !["from", "to", "weight"].includes(k)), SEASONAL);
});

test("looks can change the same fields as seasons", () => {
  assert.deepEqual(Object.keys(p.looks.items.properties), SEASONAL);
});
