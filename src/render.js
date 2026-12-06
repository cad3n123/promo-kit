// A promo as HTML, for any server or page: plain markup with "pk-" classes and
// CSS variables, so the host site can restyle it (see PROMO_CSS). Pass the
// promo pickPromo returns (or promoFor(promo)) so the season's look is used.
import { SIZES } from "./validate.js";

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** Text with *these words* in the accent style (escaped first, so it's safe). */
export const emphasize = (text) => escapeHtml(text).replace(/\*([^*]+)\*/g, "<em>$1</em>");
/** The same text without the stars, for screen readers and alt text. */
export const plainText = (text) => String(text).replace(/\*([^*]+)\*/g, "$1");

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
 * @param {{ format?: import("./types").PromoFormat, from?: string, spot?: string }} [options]
 *   banner / mobile-banner / square / icon: the site's picture at that size, or
 *     one drawn from its words and colors if it has none.
 *   card: a bigger drawn one with the description. text: one line.
 *   from: your site's name or hostname, for the link's utm_source.
 */
export function promoHtml(promo, { format = "card", from = "", spot = "" } = {}) {
  const e = escapeHtml;
  const href = e(promoLink(promo, { from, format, spot }));
  const label = e(`${promo.name}: ${plainText(promo.tagline)}`);
  const attrs = `href="${href}" rel="nofollow noopener" target="_blank"`;

  if (format === "text") {
    return `<span class="pk pk-text">From the same maker: <a ${attrs}>${e(promo.name)}</a> · ${emphasize(promo.tagline)}</span>`;
  }

  const img = format in SIZES ? promo.images?.[format] : undefined;
  if (img) {
    const box = SIZES[format];
    return `<a class="pk pk-image pk-${format}" ${attrs}><img src="${e(img.src)}" alt="${e(img.alt ?? plainText(`${promo.name}: ${promo.tagline}`))}" width="${box.width}" height="${box.height}" loading="lazy"></a>`;
  }

  const c = promo.colors ?? {};
  const vars = [
    c.background && `--pk-bg:${c.background}`,
    c.text && `--pk-fg:${c.text}`,
    c.accent && `--pk-accent:${c.accent}`,
  ].filter(Boolean).join(";");
  const style = vars ? ` style="${e(vars)}"` : "";
  const kind = format in SIZES ? format : "card";
  const logo = promo.logo ? `<img class="pk-logo" src="${e(promo.logo)}" alt="" loading="lazy">` : "";
  // The icon is just a mark: the logo, or the name's first letter.
  const mark = kind !== "icon" ? "" : promo.logo
    ? `<img class="pk-mark" src="${e(promo.logo)}" alt="" loading="lazy">`
    : `<span class="pk-mark pk-initial" aria-hidden="true">${e([...promo.name][0])}</span>`;
  const description = promo.description && kind === "card" ? `<span class="pk-description">${e(promo.description)}</span>` : "";
  // A piece of the site, peeking in from a corner (not on the small sizes).
  const picture = promo.picture?.src && !["icon", "mobile-banner"].includes(kind)
    ? `<img class="pk-picture" src="${e(promo.picture.src)}" alt="" loading="lazy">`
    : "";
  // The link sits beside the words when there's room, under them otherwise;
  // CSS shows one of the two.
  const cta = (where) => `<span class="pk-cta pk-cta-${where}"><span class="pk-cta-words">${e(promo.cta ?? "Take a look")}</span>${ARROW}</span>`;

  return (
    `<a class="pk pk-drawn pk-${kind} pk-font-${e(promo.font ?? "serif")}${picture ? " pk-has-picture" : ""}" ${attrs} aria-label="${label}"${style}>` +
    mark +
    `<span class="pk-body">` +
    `<span class="pk-kicker">${logo}<span class="pk-name">${e(promo.name)}</span></span>` +
    `<span class="pk-headline">${emphasize(promo.tagline)}</span>` +
    description +
    cta("under") +
    `</span>` +
    cta("side") +
    picture +
    `</a>`
  );
}

/** A drawn arrow (a text "→" is too thin in most fonts), in the link's color. */
const ARROW = `<svg class="pk-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Default looks. Include it once (the <promo-slot> element does), then override any of it. */
export const PROMO_CSS = `
.pk{--pk-bg:#1f2a24;--pk-fg:#ffffff;--pk-accent:#f2c66d;box-sizing:border-box;line-height:1.25;-webkit-font-smoothing:antialiased}
.pk *{box-sizing:border-box}
:where(a.pk){position:relative;display:flex;max-width:100%;overflow:hidden;border-radius:10px;color:var(--pk-fg);text-decoration:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.pk-image{border-radius:8px}
.pk-image img{display:block;max-width:100%;height:auto}

.pk-drawn{color:var(--pk-fg);text-decoration:none;container-type:inline-size;align-items:center;gap:16px;padding:0 18px 0 22px;background:var(--pk-bg);transition:transform .2s ease}
.pk-drawn::before{content:"";position:absolute;z-index:2;inset:5px;border:1px solid color-mix(in srgb,var(--pk-fg) 22%,transparent);border-radius:6px;pointer-events:none}
a.pk-drawn:hover{transform:translateY(-1px)}
a.pk-drawn:focus-visible{outline:3px solid var(--pk-accent);outline-offset:2px}

.pk-body{position:relative;z-index:1;display:flex;flex-direction:column;gap:4px;min-width:0;flex:1;text-align:left}
.pk-kicker{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-width:0;font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
.pk-logo{flex:none;width:16px;height:16px;border-radius:4px;object-fit:cover}
.pk-name{min-width:0;opacity:.75}
.pk-headline{font-size:21px;font-weight:700;letter-spacing:-.012em;line-height:1.12;text-wrap:balance}
.pk-headline em{font-style:italic;color:var(--pk-accent)}
.pk-description{margin-top:4px;font-size:13.5px;line-height:1.45;opacity:.8}
.pk-cta{position:relative;z-index:1;flex:none;display:inline-flex;align-items:center;gap:6px;color:var(--pk-accent);font-size:13px;font-weight:700;white-space:nowrap;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px}
.pk-cta-under{display:none;align-self:flex-start;margin-top:3px}
.pk-arrow{display:block;flex:none;width:15px;height:15px}
.pk-initial{font-family:ui-serif,Georgia,serif;font-size:64px;font-weight:700;font-style:italic;color:var(--pk-accent)}
.pk-picture{position:absolute;z-index:0;right:-16px;bottom:-22px;width:140px;height:104px;object-fit:cover;object-position:left top;border-radius:8px;border:1px solid color-mix(in srgb,var(--pk-fg) 30%,transparent)}
.pk-has-picture .pk-body{padding-right:112px}
.pk-has-picture .pk-cta-side{display:none}
.pk-has-picture .pk-cta-under{display:inline-flex}

.pk-font-serif .pk-headline{font-family:ui-serif,Georgia,Cambria,"Times New Roman",serif}
.pk-font-sans .pk-headline{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-weight:800;letter-spacing:-.025em}
.pk-font-rounded .pk-headline{font-family:ui-rounded,"SF Pro Rounded","Nunito","Varela Round",system-ui,sans-serif;font-weight:800}
.pk-font-mono .pk-headline{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:18px;letter-spacing:-.03em}
.pk-font-poster .pk-headline{font-family:Impact,"Haettenschweiler","Arial Narrow Bold","Franklin Gothic Bold","Arial Black",sans-serif;font-weight:900;font-synthesis:none;text-transform:uppercase;letter-spacing:.005em;line-height:1.02}
.pk-font-poster .pk-headline em{font-style:normal}

.pk-banner{width:728px;min-height:90px;padding-top:12px;padding-bottom:12px}
.pk-mobile-banner{width:320px;height:50px;gap:10px;padding:0 12px 0 14px;border-radius:8px}
.pk-mobile-banner::before{inset:3px;border-radius:5px}
.pk-mobile-banner .pk-kicker,.pk-mobile-banner .pk-cta-under,.pk-mobile-banner .pk-cta-words{display:none}
.pk-mobile-banner .pk-headline{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-square{width:300px;height:250px;flex-direction:column;align-items:flex-start;padding:24px}
.pk-square .pk-body{flex:none;width:100%;gap:10px;padding-right:0}
.pk-square .pk-kicker,.pk-card .pk-kicker{row-gap:6px}
.pk-square .pk-headline{font-size:24px}
.pk-square.pk-font-poster .pk-headline{font-size:25px}
.pk-square .pk-picture{width:120px;height:96px;right:-14px;bottom:-18px}
.pk-square .pk-cta-side,.pk-card .pk-cta-side{display:none}
.pk-square .pk-cta-under,.pk-card .pk-cta-under{display:inline-flex}
.pk-icon{width:128px;height:128px;justify-content:center;padding:0}
.pk-icon .pk-body,.pk-icon .pk-cta{display:none}
.pk-icon img.pk-mark{width:100%;height:100%;object-fit:cover}
.pk-icon:has(img.pk-mark)::before{display:none}
.pk-card{width:360px;flex-direction:column;align-items:flex-start;gap:16px;padding:26px}
.pk-card .pk-body{gap:8px;padding-right:0}
.pk-card .pk-headline{font-size:26px}
.pk-card.pk-has-picture{padding-bottom:116px}
.pk-card .pk-picture{width:164px;height:128px;right:-18px;bottom:-24px}
.pk-card.pk-has-picture .pk-cta-under{display:none}
.pk-card.pk-has-picture .pk-cta-side{display:inline-flex;position:absolute;left:26px;bottom:26px}

@container (max-width:560px){
  .pk-banner .pk-headline{font-size:16px}
  .pk-banner .pk-cta-side{display:none}
  .pk-banner .pk-cta-under{display:inline-flex}
  .pk-banner .pk-body{padding-right:0}
  .pk-banner .pk-picture{width:116px;height:92px;right:-14px;bottom:-20px}
  .pk-banner.pk-has-picture .pk-body{padding-right:88px}
}

.pk-text em{font-style:italic}
.pk-text a{color:inherit;font-weight:600}
`.trim();
