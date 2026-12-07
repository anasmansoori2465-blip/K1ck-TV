import type { Category, Channel, PlayerSource, Stream } from "./types";
import { DEMO_CATEGORIES, DEMO_STREAMS, demoChannel, demoStreamsForCategory } from "./demo";

const T = 9000;

function p(url: string) {
  return url
    .replace(/^https:\/\/kick\.com/, "/kick")
    .replace(/^https:\/\/www\.kick\.com/, "/kick")
    .replace(/^https:\/\/web\.kick\.com/, "/kickweb")
    .replace(/^https:\/\/api\.kick\.com/, "/kickapi")
    .replace(/^https:\/\/media\.kick\.com/, "/kickmedia")
    .replace(/^https:\/\/static\.kick\.com/, "/kickmedia");
}

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), T);
  try {
    const res = await fetch(p(url), {
      ...init,
      signal: ctrl.signal,
      headers: { Accept: "application/json", ...(init?.headers || {}) },
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Fetch Kick directly from the BROWSER (no sandbox proxy). This can return live
 * data when the user's browser is allowed to reach Kick and Kick reflects the
 * Origin (CORS). If blocked, it throws and we fall back to the proxy/demo.
 */
async function directJson<T>(url: string): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

/* ---------- normalization ---------- */

function normStream(raw: any): Stream | null {
  if (!raw) return null;
  const cat = raw.category || raw.categories || raw.game || {};
  const ch = raw.channel || raw.user || raw.broadcaster || {};
  const slug = raw.slug || ch.slug || raw.channel_slug;
  const channelName = ch.name || ch.display_name || ch.username || raw.streamer || raw.channel_name;
  if (!slug && !channelName) return null;
  const isMature = !!raw.mature || !!raw.is_mature || !!raw.age_restricted;
  return {
    id: String(raw.id ?? raw.livestream?.id ?? raw.session_id ?? slug),
    slug: String(slug || channelName).toLowerCase().replace(/[^a-z0-9]+/g, ""),
    title: raw.session_title || raw.title || raw.stream_title || raw.name || "Live",
    channelName: channelName || slug,
    channelSlug: String(ch.slug || slug).toLowerCase().replace(/[^a-z0-9]+/g, ""),
    avatarUrl: ch.profile_picture || ch.avatar || ch.profile_picture_url,
    thumbnailUrl: raw.thumbnail || raw.thumbnail_url || raw.preview,
    viewers: Number(raw.viewers ?? raw.viewer_count ?? raw.view_count ?? 0),
    category: cat.name || cat.title,
    categorySlug: cat.slug,
    language: raw.language,
    isLive: raw.is_live !== undefined ? !!raw.is_live : true,
    isMature,
    tags: isMature ? ["Mature"] : [],
  };
}

function normCategory(raw: any): Category | null {
  if (!raw) return null;
  const name = raw.name || raw.title || raw.category_name;
  const slug = raw.slug || raw.category_slug || (name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (!name) return null;
  return {
    id: String(raw.id ?? slug),
    name,
    slug,
    thumbnailUrl: raw.thumbnail || raw.thumbnail_url || raw.image,
    viewers: Number(raw.viewers ?? raw.viewer_count ?? 0),
  };
}

function asArray(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.livestreams)) return data.livestreams;
  return [];
}

/* ---------- public API (with demo fallback) ---------- */

export async function getLiveStreams(): Promise<{ streams: Stream[]; demo: boolean }> {
  // 1) Direct from the user's browser (live, if CORS allows)
  try {
    const data = await directJson<any[]>("https://kick.com/api/v2/livestreams?page_size=30");
    const streams = asArray(data).map(normStream).filter(Boolean) as Stream[];
    if (streams.length) return { streams, demo: false };
  } catch {}
  // 2) Via dev proxy (works on a machine with internet)
  try {
    const data = await getJson<any[]>("https://web.kick.com/api/v1/livestreams");
    const streams = asArray(data).map(normStream).filter(Boolean) as Stream[];
    if (streams.length) return { streams, demo: false };
  } catch {}
  return { streams: DEMO_STREAMS, demo: true };
}

export async function getCategories(): Promise<{ categories: Category[]; demo: boolean }> {
  // 1) Direct
  try {
    const data = await directJson<any>("https://kick.com/api/v2/categories");
    const cats = asArray(data).map(normCategory).filter(Boolean) as Category[];
    if (cats.length) return { categories: cats, demo: false };
  } catch {}
  // 2) Via proxy
  try {
    const data = await getJson<any>("https://kick.com/api/v1/subcategories");
    const cats = asArray(data).map(normCategory).filter(Boolean) as Category[];
    if (cats.length) return { categories: cats, demo: false };
  } catch {}
  return { categories: DEMO_CATEGORIES, demo: true };
}

export async function getCategoryStreams(
  slug: string
): Promise<{ streams: Stream[]; demo: boolean }> {
  // 1) Direct
  try {
    const data = await directJson<any>(
      `https://kick.com/api/v2/categories/${encodeURIComponent(slug)}/livestreams`
    );
    const streams = asArray(data).map(normStream).filter(Boolean) as Stream[];
    if (streams.length) return { streams, demo: false };
  } catch {}
  // 2) Via proxy
  try {
    const data = await getJson<any>(
      `https://web.kick.com/api/v1/livestreams?category=${encodeURIComponent(slug)}`
    );
    const streams = asArray(data).map(normStream).filter(Boolean) as Stream[];
    if (streams.length) return { streams, demo: false };
  } catch {}
  return { streams: demoStreamsForCategory(slug), demo: true };
}

export async function getChannel(slug: string): Promise<{ channel: Channel; demo: boolean }> {
  // 1) Direct
  try {
    const data = await directJson<any>(`https://kick.com/api/v2/channels/${slug}`);
    const c: Channel = {
      slug: data.slug || slug,
      name: data.user?.username || data.name || slug,
      bio: data.user?.bio || data.bio,
      followers: data.followers_count ?? data.user?.followers_count,
      avatarUrl: data.user?.profile_picture || data.profile_picture,
      bannerUrl: data.banner_picture,
      verified: !!data.verified,
    };
    return { channel: c, demo: false };
  } catch {}
  // 2) Via proxy
  try {
    const data = await getJson<any>(`https://kick.com/api/v2/channels/${slug}`);
    const c: Channel = {
      slug: data.slug || slug,
      name: data.user?.username || data.name || slug,
      bio: data.user?.bio || data.bio,
      followers: data.followers_count ?? data.user?.followers_count,
      avatarUrl: data.user?.profile_picture || data.profile_picture,
      bannerUrl: data.banner_picture,
      verified: !!data.verified,
    };
    return { channel: c, demo: false };
  } catch {}
  return { channel: demoChannel(slug), demo: true };
}

async function getStreamId(slug: string): Promise<string | null> {
  try {
    const data = await getJson<any>(`https://web.kick.com/api/v1/channels/${slug}/livestream`);
    return String(data?.id ?? data?.livestream?.id ?? "");
  } catch {}
  try {
    const data = await getJson<any>(`https://kick.com/api/v2/channels/${slug}/livestream`);
    return String(data?.id ?? data?.livestream?.id ?? "");
  } catch {}
  return null;
}

/** Resolve an HLS playback source for a channel (Brave-style: no ad beacons). */
export async function getPlayback(slug: string): Promise<{ source: PlayerSource | null; demo: boolean }> {
  const id = await getStreamId(slug);
  if (!id) return { source: null, demo: true };
  try {
    const data = await getJson<any>(`https://web.kick.com/api/v1/stream/${id}/playback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ player: "k1ck-tv", user_session: {}, video_player: {} }),
    });
    const bu = data?.playback_url || data?.playbackUrl || {};
    const source: PlayerSource = {
      live: bu.live ? p(bu.live) : undefined,
      dvr: bu.dvr ? p(bu.dvr) : undefined,
      vod: bu.vod ? p(bu.vod) : undefined,
    };
    if (source.live || source.dvr) return { source, demo: false };
  } catch {}
  return { source: null, demo: true };
}

export const KICK_WATCH_URL = (slug: string) => `https://kick.com/${slug}`;

/**
 * Open the ORIGINAL Kick channel page. Uses a popup first (so we stay in the
 * app on a real machine), but if the preview/iframe blocks popups it falls back
 * to navigating the current tab — which always works. This is the reliable
 * "watch live" path everywhere.
 */
export function openKick(slug: string): void {
  const url = KICK_WATCH_URL(slug);
  try {
    const w = window.open(url, "_blank", "noopener");
    if (!w || w.closed) {
      (window.top || window).location.href = url;
    }
  } catch {
    (window.top || window).location.href = url;
  }
}
