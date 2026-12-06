/** What a season can change, and the usual values of the same things. */
export type PromoLook = {
  /** One line, up to 80 characters. *Stars* around words show them in the accent style. */
  tagline: string;
  /** A sentence or two, up to 200 characters (cards). */
  description?: string;
  /** The button's words, up to 24 characters. Default "Take a look". */
  cta?: string;
  /** The headline's look (system fonts, so it works on any site). Default "serif". */
  font?: "serif" | "sans" | "rounded" | "mono" | "poster";
  colors?: { background?: string; text?: string; accent?: string };
  /** A piece of the site (a screenshot crop), peeking in from the corner of drawn ads. */
  picture?: { src: string; alt?: string };
  /** Ready-made pictures. Sizes without one are drawn from the words and colors. */
  images?: Partial<Record<PromoSize, { src: string; alt?: string }>>;
};

/** A site's promo.json (version 1). */
export type Promo = PromoLook & {
  version: 1;
  /** Up to 40 characters. */
  name: string;
  /** Where the ad links to (https). */
  url: string;
  /** A square logo (https). */
  logo?: string;
  /** How often it's picked compared with the others, 0 to 100. Default 1; 0 pauses it. */
  weight?: number;
  /**
   * Times of year with their own look or weight. Days are "MM-DD" and can wrap
   * the new year ("11-01" to "01-01"). The first that matches today is used:
   * its fields replace the usual ones (colors and images merge), and it's
   * picked weight × season weight (default 1) as often.
   */
  /** Versions of the ad that take turns (picked at random each time); a season still wins over them. */
  looks?: Partial<PromoLook>[];
  seasons?: PromoSeason[];
};

export type PromoSeason = Partial<PromoLook> & { from: string; to: string; weight?: number };

export type PromoSize = "banner" | "mobile-banner" | "square" | "icon";
export type PromoFormat = PromoSize | "card" | "text";

export declare const SIZES: Record<PromoSize, { width: number; height: number }>;
export declare const REQUIRED: string[];
export declare const FONTS: NonNullable<PromoLook["font"]>[];
export declare const SEASONAL: (keyof PromoLook)[];
export declare const LIMITS: Record<string, number>;
export declare function promoProblems(promo: unknown): string[];
export declare function isPromo(promo: unknown): promo is Promo;

export declare function pickPromo(
  promos: Promo[],
  options?: { exclude?: string; now?: Date; random?: () => number; look?: number },
): Promo | null;
export declare function seededRandom(seed: string | number): () => number;
export declare function weightOf(promo: Promo, now?: Date): number;
/** The season on today (or `now`), if any. */
export declare function seasonOf(promo: Promo, now?: Date): PromoSeason | null;
/** The promo as shown this time: one of its looks, then today's season (pickPromo already does this). */
export declare function promoFor(promo: Promo, now?: Date, random?: () => number, look?: number): Promo;
export declare function inSeason(day: string, season: { from: string; to: string }): boolean;

export declare const DEFAULT_REGISTRY: string;
export declare function loadPromos(options?: {
  registry?: string;
  sites?: string[];
  timeoutMs?: number;
  cacheMs?: number;
  fetch?: typeof fetch;
}): Promise<Promo[]>;
export declare function clearPromoCache(): void;

export declare function promoHtml(promo: Promo, options?: { format?: PromoFormat; from?: string; spot?: string }): string;
export declare function promoLink(promo: Promo, options?: { from?: string; format?: string; spot?: string }): string;
export declare function escapeHtml(text: string): string;
/** Escaped text with *starred* words in <em>. */
export declare function emphasize(text: string): string;
/** Text without the stars. */
export declare function plainText(text: string): string;
export declare const PROMO_CSS: string;
