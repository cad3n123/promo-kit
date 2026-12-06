// The JSON Schema (for editors) and src/validate.js (the real rules) agree.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { REQUIRED, SIZES } from "../src/index.js";

const schema = JSON.parse(readFileSync(new URL("../schema/promo.schema.json", import.meta.url), "utf8"));

test("same required fields", () => {
  assert.deepEqual(schema.required, REQUIRED);
});

test("same picture sizes", () => {
  assert.deepEqual(schema.properties.images.propertyNames.enum, Object.keys(SIZES));
});

test("same lengths", () => {
  const p = schema.properties;
  assert.deepEqual([p.name.maxLength, p.tagline.maxLength, p.description.maxLength, p.cta.maxLength], [40, 80, 200, 24]);
});
