import { test } from "node:test";
import assert from "node:assert/strict";
import { promoHtml, promoLink, emphasize, plainText, PROMO_CSS } from "../src/index.js";

const promo = {
  version: 1,
  name: "Tom & <Jerry>",
  url: "https://a.com/start?x=1",
  tagline: `"Quotes" here`,
  logo: "https://a.com/logo.png",
  colors: { background: "#123456" },
  images: { banner: { src: "https://a.com/banner.png" } },
};

test("links are tagged", () => {
  assert.equal(
    promoLink(promo, { from: "b.com", format: "card", spot: "footer" }),
    "https://a.com/start?x=1&utm_source=b.com&utm_medium=promo-kit&utm_content=footer-card",
  );
});

test("everything is escaped", () => {
  for (const format of ["card", "text", "banner", "square", "mobile-banner", "icon"]) {
    const html = promoHtml(promo, { format });
    assert.ok(!html.includes("<Jerry>"), format);
    assert.ok(!html.includes(`"Quotes"`), format);
  }
});

test("uses the site's picture when it has one, draws one when it doesn't", () => {
  assert.match(promoHtml(promo, { format: "banner" }), /pk-image pk-banner.*src="https:\/\/a.com\/banner.png".*width="728" height="90"/);
  assert.match(promoHtml(promo, { format: "square" }), /pk-drawn pk-square/);
  assert.match(promoHtml(promo, { format: "square" }), /--pk-bg:#123456/);
});

test("card and text", () => {
  assert.match(promoHtml(promo), /pk-card/);
  assert.match(promoHtml(promo), /Take a look/);
  assert.match(promoHtml(promo, { format: "text" }), /^<span class="pk pk-text">From the same maker: <a href=.*<\/a> · /);
});

test("*stars* become emphasis, and stay escaped", () => {
  assert.equal(emphasize("Make *your* list"), "Make <em>your</em> list");
  assert.equal(emphasize("*<b>* & co"), "<em>&lt;b&gt;</em> &amp; co");
  assert.equal(plainText("Make *your* list"), "Make your list");
  const html = promoHtml({ ...promo, tagline: "Hi *there*", font: "poster" }, { format: "square" });
  assert.ok(html.includes("<em>there</em>"));
  assert.match(html, /pk-font-poster/);
  assert.match(html, /aria-label="Tom &amp; &lt;Jerry&gt;: Hi there"/);
});

test("drawn ads set their own text color with a class, so a site's `a { color: inherit }` can't fade them", () => {
  assert.match(PROMO_CSS, /\.pk-drawn\{color:var\(--pk-fg\)/);
});

test("the icon is the logo, or the name's first letter without one", () => {
  assert.match(promoHtml(promo, { format: "icon" }), /<img class="pk-mark" src="https:\/\/a.com\/logo.png"/);
  assert.match(promoHtml({ ...promo, logo: undefined }, { format: "icon" }), /pk-initial" aria-hidden="true">T</);
});

test("the button's arrow is drawn, not a thin text arrow", () => {
  const html = promoHtml({ ...promo, images: {} }, { format: "banner" });
  assert.match(html, /<svg class="pk-arrow"/);
  assert.ok(!html.includes("→"));
});

test("the link is words with an arrow; the picture peeks in on the bigger sizes", () => {
  const p = { ...promo, images: {}, picture: { src: "https://a.com/peek.png" } };
  const banner = promoHtml(p, { format: "banner" });
  assert.match(banner, /pk-has-picture/);
  assert.match(banner, /<img class="pk-picture" src="https:\/\/a.com\/peek.png" alt=""/);
  assert.match(banner, /pk-cta pk-cta-under/);
  assert.ok(!promoHtml(p, { format: "mobile-banner" }).includes("pk-picture"));
  assert.ok(!promoHtml(promo, { format: "card" }).includes("pk-picture"));
});
