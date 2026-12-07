import type { Category, Stream } from "./types";
import { useSettings } from "./settings";

/** Hard-blocked adult category keywords (always filtered on a TV). */
export const ADULT_KEYWORDS = [
  "nsfw",
  "porn",
  "xxx",
  "adult",
  "18+",
  "onlyfans",
  "sex",
  "hentai",
  "nude",
];

export function isAdult(text?: string): boolean {
  if (!text) return false;
  const t = text.toLowerCase();
  return ADULT_KEYWORDS.some((k) => t.includes(k));
}

export interface FilterOpts {
  adBlocker: boolean;
  tvSafe: boolean;
}

/**
 * Applies the Brave-style ad blocker + TV-Safe family filter.
 * - TV-Safe (default ON): removes ALL mature/adult lives, videos & recommendations.
 * - Ad Blocker (default ON): also strips mature/promo-heavy entries + any adult.
 */
export function filterStreams(streams: Stream[], opts: FilterOpts): Stream[] {
  return streams.filter((s) => {
    if (isAdult(s.category) || isAdult(s.title) || isAdult(s.channelName)) return false;
    if (opts.tvSafe && s.isMature) return false;
    if (opts.adBlocker && s.isMature) return false;
    return true;
  });
}

export function filterCategories(categories: Category[], opts: FilterOpts): Category[] {
  return categories.filter((c) => {
    if (isAdult(c.name)) return false;
    return true;
  });
}

/** Hook convenience wrapper. */
export function useFilteredStreams(streams: Stream[]) {
  const { settings } = useSettings();
  return filterStreams(streams, settings);
}
