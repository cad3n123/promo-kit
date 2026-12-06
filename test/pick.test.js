import { test } from "node:test";
import assert from "node:assert/strict";
import { pickPromo, seededRandom, weightOf, inSeason, promoFor, seasonOf } from "../src/index.js";

const promo = (url, extra = {}) => ({ version: 1, name: url, url, tagline: "x", ...extra });
const a = promo("https://a.com");
const b = promo("https://www.b.com", { weight: 2 });
const xmas = promo("https://c.com", { seasons: [{ from: "11-01", to: "12-24", weight: 5 }] });

test("never picks the site you're on (www or not, hostname or URL)", () => {
  for (let i = 0; i < 50; i++) {
    assert.notEqual(pickPromo([a, b], { exclude: "b.com" }), b);
    assert.notEqual(pickPromo([a, b], { exclude: "https://www.a.com/page" }), a);
  }
  assert.equal(pickPromo([a], { exclude: "a.com" }), null);
  assert.equal(pickPromo([]), null);
});

test("weights and seasons", () => {
  assert.equal(weightOf(a), 1);
  assert.equal(weightOf(b), 2);
  assert.equal(weightOf(xmas, new Date("2026-12-01")), 5);
  assert.equal(weightOf(xmas, new Date("2026-06-01")), 1);
  assert.equal(pickPromo([promo("https://p.com", { weight: 0 })]), null);
  assert.ok(inSeason("01-02", { from: "12-15", to: "01-05" }));
  assert.ok(!inSeason("02-01", { from: "12-15", to: "01-05" }));
});

test("random picks follow the weights", () => {
  const random = seededRandom("test");
  const counts = new Map();
  for (let i = 0; i < 3000; i++) {
    const p = pickPromo([a, b], { random });
    counts.set(p, (counts.get(p) ?? 0) + 1);
  }
  const share = counts.get(b) / 3000;
  assert.ok(share > 0.6 && share < 0.73, `b picked ${share}`);
});

test("seededRandom repeats", () => {
  const r1 = seededRandom("2026-12-06/home");
  const r2 = seededRandom("2026-12-06/home");
  assert.equal(r1(), r2());
});

test("a season changes the words and look, and merges colors", () => {
  const p = promo("https://d.com", {
    tagline: "Usual",
    cta: "Go",
    colors: { background: "#111111", accent: "#222222" },
    seasons: [{ from: "11-01", to: "01-01", tagline: "Holiday *prep*", description: "For the holidays", colors: { accent: "#ff0000" } }],
  });
  const dec = promoFor(p, new Date("2026-12-20"));
  assert.equal(dec.tagline, "Holiday *prep*");
  assert.equal(dec.description, "For the holidays");
  assert.equal(dec.cta, "Go");
  assert.deepEqual(dec.colors, { background: "#111111", accent: "#ff0000" });
  assert.ok(!("from" in dec) && !("weight" in dec));
  const sneaky = promo("https://e.com", { seasons: [{ from: "01-01", to: "12-31", url: "https://elsewhere.com" }] });
  assert.equal(promoFor(sneaky).url, "https://e.com");
  assert.equal(promoFor(p, new Date("2027-01-01")).tagline, "Holiday *prep*");
  assert.equal(promoFor(p, new Date("2027-01-02")), p);
  assert.equal(seasonOf(p, new Date("2026-06-01")), null);
  assert.equal(pickPromo([p], { now: new Date("2026-12-20") }).tagline, "Holiday *prep*");
  assert.equal(weightOf(p, new Date("2026-12-20")), 1);
});

test("looks take turns, and a season still wins over them", () => {
  const p = promo("https://f.com", {
    tagline: "Usual",
    looks: [{ tagline: "One", picture: { src: "https://f.com/1.png" } }, { tagline: "Two", picture: { src: "https://f.com/2.png" } }],
    seasons: [{ from: "12-01", to: "12-31", tagline: "Holiday" }],
  });
  const june = new Date("2026-06-01");
  assert.equal(promoFor(p, june, () => 0).tagline, "One");
  assert.equal(promoFor(p, june, () => 0.99).picture.src, "https://f.com/2.png");
  const dec = promoFor(p, new Date("2026-12-10"), () => 0.99);
  assert.equal(dec.tagline, "Holiday");
  assert.equal(dec.picture.src, "https://f.com/2.png");
  const seen = new Set();
  const random = seededRandom("looks");
  for (let i = 0; i < 50; i++) seen.add(pickPromo([p], { now: june, random }).tagline);
  assert.deepEqual([...seen].sort(), ["One", "Two"]);
});
