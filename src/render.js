// A promo as HTML, for any server or page. Plain markup with "pk-" classes
// and CSS variables, so the host site can restyle it (see PROMO_CSS).
import { SIZES } from "./validate.js";

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** The promo's address, tagged so the other site can see where visitors came from. */
export function promoLink(promo, { from = "", format = "", spot = "" } = {}) {
  const url = new URL(promo.url);
  if (from) url.searchParams.set("utm_source", from);
  url.searchParams.set("utm_medium", "promo-kit");
  if (format || spot) url.searchParams.set("utm_content", [spot, format].filter(Boolean).join("-"));
  return url.toString();
}

/**
 * HTML for a promo.
 * @param {import("./types").Promo} promo
 * @param {{ format?: "banner" | "mobile-banner" | "square" | "card" | "text", from?: string, spot?: string }} [options]
 *   banner / mobile-banner / square: the site's picture at that size, or a
 *     drawn one in its colors if it has none. card: logo, words and a button.
 *   text: one line. from: your site's name or hostname, for the link's utm_source.
 */
export function promoHtml(promo, { format = "card", from = "", spot = "" } = {}) {
  const e = escapeHtml;
  const href = e(promoLink(promo, { from, format, spot }));
  const c = promo.colors ?? {};
  const vars = [
    c.background && `--pk-bg:${c.background}`,
    c.text && `--pk-fg:${c.text}`,
    c.accent && `--pk-accent:${c.accent}`,
  ].filter(Boolean).join(";");
  const style = vars ? ` style="${e(vars)}"` : "";
  const link = (cls, inner) =>
    `<a class="pk ${cls}" href="${href}" rel="nofollow noopener" target="_blank"${style}>${inner}</a>`;
  const logo = promo.logo ? `<img class="pk-logo" src="${e(promo.logo)}" alt="" width="40" height="40" loading="lazy">` : "";
  const cta = `<span class="pk-cta">${e(promo.cta ?? "Take a look")}</span>`;

  if (format === "text") {
    return `<span class="pk pk-text">From the same maker: <a href="${href}" rel="nofollow noopener" target="_blank">${e(promo.name)}</a>, ${e(promo.tagline)}</span>`;
  }
  if (format in SIZES) {
    const box = SIZES[format];
    const img = promo.images?.[format];
    if (img) {
      return link(
        `pk-image pk-${format}`,
        `<img src="${e(img.src)}" alt="${e(img.alt ?? `${promo.name}: ${promo.tagline}`)}" width="${box.width}" height="${box.height}" loading="lazy">`,
      );
    }
    return link(
      `pk-drawn pk-${format}`,
      `${logo}<span class="pk-words"><strong class="pk-name">${e(promo.name)}</strong><span class="pk-tagline">${e(promo.tagline)}</span></span>${format === "mobile-banner" ? "" : cta}`,
    );
  }
  return link(
    "pk-card",
    `<span class="pk-top">${logo}<strong class="pk-name">${e(promo.name)}</strong></span><span class="pk-tagline">${e(promo.tagline)}</span>${promo.description ? `<span class="pk-description">${e(promo.description)}</span>` : ""}${cta}`,
  );
}

/** Default looks. Include it once (the <promo-slot> element does), then override any of it. */
export const PROMO_CSS = `
.pk{--pk-bg:#ffffff;--pk-fg:#1f2a24;--pk-accent:#1d4b3a;box-sizing:border-box;color:var(--pk-fg);background:var(--pk-bg);text-decoration:none;font:inherit;line-height:1.3}
.pk *{box-sizing:border-box}
:where(a.pk){display:flex;max-width:100%;overflow:hidden;border-radius:12px;border:1px solid rgba(0,0,0,.08)}
.pk-image{padding:0;border:0;background:none}
.pk-image img{display:block;max-width:100%;height:auto}
.pk-drawn{align-items:center;gap:12px;padding:10px 14px}
.pk-banner{width:728px;height:90px}
.pk-mobile-banner{width:320px;height:50px;padding:6px 10px;gap:8px}
.pk-mobile-banner .pk-logo{width:32px;height:32px}
.pk-square{width:300px;height:250px;flex-direction:column;justify-content:center;text-align:center;padding:20px;gap:10px}
.pk-square .pk-words{flex:none}
.pk-square .pk-logo{width:56px;height:56px}
.pk-icon{width:128px;height:128px;justify-content:center}
.pk-icon .pk-words{display:none}
.pk-logo{flex:none;border-radius:8px;object-fit:cover}
.pk-words{display:flex;flex-direction:column;min-width:0;flex:1}
.pk-name{font-weight:700}
.pk-tagline,.pk-description{opacity:.85;font-size:.92em}
.pk-drawn .pk-tagline{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-square .pk-tagline{white-space:normal}
.pk-cta{flex:none;display:inline-block;padding:8px 14px;border-radius:999px;background:var(--pk-accent);color:var(--pk-bg);font-weight:700;font-size:.9em}
.pk-card{flex-direction:column;gap:8px;padding:16px;max-width:360px}
.pk-card .pk-top{display:flex;align-items:center;gap:10px}
.pk-card .pk-cta{align-self:flex-start;margin-top:4px}
.pk-text a{color:inherit;font-weight:600}
span.pk-text{background:none}
`.trim();
