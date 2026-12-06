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
 *     one drawn from its words, colors and art if it has none.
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
  const art = promo.art
    ? `<span class="pk-art" aria-hidden="true">${e(promo.art)}</span>`
    : promo.logo
      ? `<img class="pk-art pk-art-logo" src="${e(promo.logo)}" alt="" loading="lazy">`
      : "";
  const logo = promo.art && promo.logo ? `<img class="pk-logo" src="${e(promo.logo)}" alt="" loading="lazy">` : "";
  const badge = promo.badge ? `<span class="pk-badge">${e(promo.badge)}</span>` : "";
  const description = promo.description && kind === "card" ? `<span class="pk-description">${e(promo.description)}</span>` : "";

  return (
    `<a class="pk pk-drawn pk-${kind} pk-font-${e(promo.font ?? "serif")}" ${attrs} aria-label="${label}"${style}>` +
    art +
    `<span class="pk-body">` +
    `<span class="pk-kicker">${logo}<span class="pk-name">${e(promo.name)}</span>${badge}</span>` +
    `<span class="pk-headline">${emphasize(promo.tagline)}</span>` +
    description +
    `</span>` +
    `<span class="pk-cta"><span class="pk-cta-words">${e(promo.cta ?? "Take a look")}</span><span class="pk-arrow" aria-hidden="true">→</span></span>` +
    `</a>`
  );
}

/** Default looks. Include it once (the <promo-slot> element does), then override any of it. */
export const PROMO_CSS = `
.pk{--pk-bg:#1f2a24;--pk-fg:#ffffff;--pk-accent:#f2c66d;box-sizing:border-box;line-height:1.25;-webkit-font-smoothing:antialiased}
.pk *{box-sizing:border-box}
:where(a.pk){position:relative;isolation:isolate;display:flex;max-width:100%;overflow:hidden;border-radius:14px;color:var(--pk-fg);text-decoration:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transition:transform .25s ease,box-shadow .25s ease}
.pk-image{border-radius:10px}
.pk-image img{display:block;max-width:100%;height:auto}

.pk-drawn{color:var(--pk-fg);text-decoration:none;container-type:inline-size;align-items:center;gap:14px;padding:0 16px 0 18px;
  background:
    radial-gradient(120% 160% at 100% 0%,color-mix(in srgb,var(--pk-accent) 30%,transparent) 0%,transparent 55%),
    radial-gradient(80% 140% at 0% 100%,color-mix(in srgb,var(--pk-fg) 12%,transparent) 0%,transparent 60%),
    linear-gradient(120deg,var(--pk-bg),color-mix(in srgb,var(--pk-bg) 82%,var(--pk-accent)));
  box-shadow:0 1px 2px rgb(0 0 0/.18),0 10px 28px -14px rgb(0 0 0/.55),inset 0 1px 0 rgb(255 255 255/.12)}
.pk-drawn::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--pk-fg) 6%,transparent) 0 1px,transparent 1px 11px);
  -webkit-mask-image:linear-gradient(90deg,transparent 30%,#000);mask-image:linear-gradient(90deg,transparent 30%,#000)}
.pk-drawn::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(105deg,transparent 35%,rgb(255 255 255/.22) 50%,transparent 65%);transform:translateX(-120%);transition:transform .9s ease}
a.pk-drawn:hover{transform:translateY(-2px);box-shadow:0 2px 4px rgb(0 0 0/.18),0 16px 34px -14px rgb(0 0 0/.6),inset 0 1px 0 rgb(255 255 255/.12)}
a.pk-drawn:hover::after{transform:translateX(120%)}
a.pk-drawn:focus-visible{outline:3px solid var(--pk-accent);outline-offset:2px}

.pk-art{flex:none;display:grid;place-items:center;font-size:46px;line-height:1;transform:rotate(-10deg);filter:drop-shadow(0 4px 6px rgb(0 0 0/.35));transition:transform .35s ease}
a.pk-drawn:hover .pk-art{transform:rotate(-4deg) scale(1.08)}
.pk-art-logo{width:46px;height:46px;border-radius:12px;object-fit:cover;transform:rotate(-6deg)}
.pk-body{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1;text-align:left}
.pk-kicker{display:flex;align-items:center;gap:7px;min-width:0;font-size:10.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;opacity:.82}
.pk-logo{width:15px;height:15px;border-radius:4px;object-fit:cover}
.pk-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-badge{flex:none;padding:2px 7px;border-radius:999px;background:var(--pk-accent);color:var(--pk-bg);font-size:9.5px;letter-spacing:.1em}
.pk-headline{font-size:21px;font-weight:700;letter-spacing:-.012em;line-height:1.12;text-wrap:balance}
.pk-headline em{font-style:italic;color:var(--pk-accent);text-shadow:0 0 18px color-mix(in srgb,var(--pk-accent) 45%,transparent)}
.pk-description{margin-top:4px;font-size:13.5px;line-height:1.4;opacity:.85}
.pk-cta{flex:none;display:inline-flex;align-items:center;gap:7px;padding:9px 15px;border-radius:999px;background:var(--pk-accent);color:var(--pk-bg);font-size:13px;font-weight:800;box-shadow:0 4px 14px -4px color-mix(in srgb,var(--pk-accent) 70%,transparent)}
.pk-arrow{display:inline-block;transition:transform .25s ease}
a.pk-drawn:hover .pk-arrow{transform:translateX(3px)}

.pk-font-serif .pk-headline{font-family:ui-serif,Georgia,Cambria,"Times New Roman",serif}
.pk-font-sans .pk-headline{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-weight:800;letter-spacing:-.025em}
.pk-font-rounded .pk-headline{font-family:ui-rounded,"SF Pro Rounded","Nunito","Varela Round",system-ui,sans-serif;font-weight:800}
.pk-font-mono .pk-headline{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:18px;letter-spacing:-.03em}
.pk-font-poster .pk-headline{font-family:Impact,"Haettenschweiler","Arial Narrow Bold","Franklin Gothic Bold","Arial Black",sans-serif;font-weight:900;font-synthesis:none;text-transform:uppercase;letter-spacing:.005em;line-height:1.02}
.pk-font-poster .pk-headline em{font-style:normal}

.pk-banner{width:728px;height:90px}
.pk-mobile-banner{width:320px;height:50px;gap:9px;padding:0 8px 0 10px;border-radius:10px}
.pk-mobile-banner .pk-art{font-size:26px}
.pk-mobile-banner .pk-art-logo{width:28px;height:28px;border-radius:7px}
.pk-mobile-banner .pk-kicker{display:none}
.pk-mobile-banner .pk-headline{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-mobile-banner .pk-cta{padding:6px 9px}
.pk-mobile-banner .pk-cta-words{display:none}
.pk-square{width:300px;height:250px;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:12px;padding:20px}
.pk-square .pk-art{position:absolute;top:12px;right:14px;font-size:64px}
.pk-square .pk-art-logo{width:60px;height:60px}
.pk-square .pk-body{flex:none;width:100%}
.pk-square .pk-kicker,.pk-card .pk-kicker{flex-wrap:wrap;row-gap:4px;padding-right:70px}
.pk-square .pk-name,.pk-card .pk-name{white-space:normal}
.pk-square .pk-logo{display:none}
.pk-square .pk-headline{font-size:21px}
.pk-square.pk-font-poster .pk-headline{font-size:20px}
.pk-icon{width:128px;height:128px;justify-content:center;padding:0}
.pk-icon .pk-body,.pk-icon .pk-cta{display:none}
.pk-icon .pk-art{font-size:64px}
.pk-card{width:360px;flex-direction:column;align-items:flex-start;gap:12px;padding:22px}
.pk-card .pk-art{position:absolute;top:12px;right:16px;font-size:72px;opacity:.95}
.pk-card .pk-art-logo{width:56px;height:56px}
.pk-card .pk-headline{padding-right:56px}
.pk-card .pk-headline{font-size:24px}

@container (max-width:560px){
  .pk-banner .pk-art{font-size:36px}
  .pk-banner .pk-headline{font-size:16px}
  .pk-banner .pk-cta{padding:8px 10px}
  .pk-banner .pk-cta-words{display:none}
}

.pk-text em{font-style:italic}
.pk-text a{color:inherit;font-weight:600}
`.trim();
