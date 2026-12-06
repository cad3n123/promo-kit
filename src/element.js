// <promo-slot>: for any page, with any framework or none.
//   <script type="module" src="https://cad3n123.github.io/promo-kit/src/element.js"></script>
//   <promo-slot format="banner" spot="footer"></promo-slot>
// Attributes (all optional):
//   format    banner | mobile-banner | square | card (default) | text
//   spot      where it is on your page, for the link's tags (e.g. "footer")
//   from      your site's name for the tags (default: this page's hostname)
//   registry  a different list of sites (default: this repository's sites.json)
//   sites     promo.json addresses to use instead, separated by spaces
//   date      pretend it's this day (YYYY-MM-DD), to preview a season
//   look      show this one of the promo's looks (0, 1, …) instead of a random one
// It shows nothing if there's nothing to show. Everything renders in the
// page itself (no shadow DOM), so the page's CSS can restyle the "pk-" classes.
import { loadPromos } from "./load.js";
import { pickPromo } from "./pick.js";
import { promoHtml, PROMO_CSS } from "./render.js";

function addStylesOnce() {
  if (document.getElementById("promo-kit-css")) return;
  const style = document.createElement("style");
  style.id = "promo-kit-css";
  style.textContent = PROMO_CSS;
  // First in <head>, so the page's own styles win.
  document.head.prepend(style);
}

class PromoSlot extends HTMLElement {
  async connectedCallback() {
    if (this.dataset.done) return;
    this.dataset.done = "1";
    addStylesOnce();
    const sites = this.getAttribute("sites")?.split(/\s+/).filter(Boolean);
    const promos = await loadPromos({ registry: this.getAttribute("registry") ?? undefined, sites });
    const date = this.getAttribute("date");
    const now = date ? new Date(`${date}T12:00:00Z`) : new Date();
    const look = this.hasAttribute("look") ? Number(this.getAttribute("look")) : undefined;
    const promo = pickPromo(promos, { exclude: location.hostname, now, look });
    if (!promo) return;
    this.innerHTML = promoHtml(promo, {
      format: this.getAttribute("format") ?? "card",
      spot: this.getAttribute("spot") ?? "",
      from: this.getAttribute("from") ?? location.hostname.replace(/^www\./, ""),
    });
  }
}

if (typeof customElements !== "undefined" && !customElements.get("promo-slot")) {
  customElements.define("promo-slot", PromoSlot);
}
