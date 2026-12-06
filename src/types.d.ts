/** A site's promo.json (version 1). */
export type Promo = {
  version: 1;
  /** Up to 40 characters. */
  name: string;
  /** Where the ad links to (https). */
  url: string;
  /** One line, up to 80 characters. */
  tagline: string;
  /** A sentence or two, up to 200 characters (cards). */
  description?: string;
  /** The button's words, up to 24 characters. Default "Take a look". */
  cta?: string;
  /** A square logo (https), shown at 40×40. */
  logo?: string;
  colors?: { background?: string; text?: string; accent?: string };
  /** Ready-made pictures. Sizes without one are drawn from the words and colors. */
  images?: Partial<Record<PromoSize, { src: string; alt?: string }>>;
  /** How often it's picked compared with the others, 0 to 100. Default 1; 0 pauses it. */
  weight?: number;
  /** Times of year it's picked more: weight × season weight (default 3). Days are "MM-DD". */
  seasons?: { from: string; to: string; weight?: number }[];
};

export type PromoSize = "banner" | "mobile-banner" | "square" | "icon";
export type PromoFormat = PromoSize | "card" | "text";

export declare const SIZES: Record<PromoSize, { width: number; height: number }>;
export declare const REQUIRED: string[];
export declare function promoProblems(promo: unknown): string[];
export declare function isPromo(promo: unknown): promo is Promo;

export declare function pickPromo(
  promos: Promo[],
  options?: { exclude?: string; now?: Date; random?: () => number },
): Promo | null;
export declare function seededRandom(seed: string | number): () => number;
export declare function weightOf(promo: Promo, now?: Date): number;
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
export declare const PROMO_CSS: string;
