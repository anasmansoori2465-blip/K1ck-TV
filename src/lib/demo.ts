import type { Category, Stream } from "./types";

/**
 * Rich offline dataset so the UI is fully usable even without network access
 * to Kick (e.g. inside a restricted sandbox). To make the app genuinely
 * usable here, the channel SLUGS are REAL Kick channels — so when you open a
 * channel the official Kick embed player loads that real livestream.
 * When the real Kick API is reachable, these are replaced by live data.
 */

const CATS: Category[] = [
  { id: "just-chatting", name: "Just Chatting", slug: "just-chatting", viewers: 184320 },
  { id: "gaming", name: "Gaming", slug: "gaming", viewers: 142880 },
  { id: "slots", name: "Slots", slug: "slots", viewers: 91240 },
  { id: "fortnite", name: "Fortnite", slug: "fortnite", viewers: 67110 },
  { id: "counter-strike", name: "Counter-Strike", slug: "counter-strike", viewers: 54300 },
  { id: "league-of-legends", name: "League of Legends", slug: "league-of-legends", viewers: 49870 },
  { id: "call-of-duty", name: "Call of Duty", slug: "call-of-duty", viewers: 38770 },
  { id: "irl", name: "IRL", slug: "irl", viewers: 31220 },
  { id: "music", name: "Music", slug: "music", viewers: 24400 },
  { id: "sports", name: "Sports", slug: "sports", viewers: 19800 },
  { id: "valorant", name: "VALORANT", slug: "valorant", viewers: 17600 },
  { id: "chess", name: "Chess", slug: "chess", viewers: 11200 },
];

// [name, slug, category, title, viewers, lang, mature]
const CH: [string, string, string, string, number, string, boolean][] = [
  ["xQc", "xqc", "Just Chatting", "Just Chatting with the chat 🔥", 42310, "en", false],
  ["Westcol", "westcol", "IRL", "Directo desde España 🇪🇸", 38900, "es", false],
  ["Trainwreckstv", "trainwreckstv", "Slots", "HUGE night on the slots 🎰", 17620, "en", true],
  ["Adin Ross", "adinross", "Just Chatting", "Late night talks & games", 31200, "en", false],
  ["Kai Cenat", "kaicenat", "Just Chatting", "Streaming with the fam", 29800, "en", false],
  ["Silky", "silky", "Gaming", "Ranked grind to Radiant", 15400, "en", false],
  ["Mizkif", "mizkif", "Just Chatting", "Chilling & reacting", 12900, "en", false],
  ["Pokimane", "pokimane", "Just Chatting", "Cozy just chatting ☕", 14100, "en", false],
  ["DrDisrespect", "drdisrespect", "Gaming", "The Viper strikes again", 11200, "en", false],
  ["MoistCr1TiKaL", "moistcr1tikal", "Gaming", "Variety gaming & reactions", 9800, "en", false],
  ["Shroud", "shroud", "Gaming", "FPS aim god — ranked", 8700, "en", false],
  ["TimTheTatman", "timthetatman", "Gaming", "Variety with the boys", 7600, "en", false],
  ["LolTyler1", "loltyler1", "Gaming", "League but better", 6900, "en", false],
  ["Destiny", "destiny", "Just Chatting", "Debates & just chatting", 5400, "en", false],
  ["HasanAbi", "hasanabi", "Just Chatting", "News & politics live", 6100, "en", false],
  ["Forsen", "forsen", "Gaming", "Gaming & shenanigans", 4800, "en", false],
  ["Sodapoppin", "sodapoppin", "Gaming", "Variety streams", 4300, "en", false],
  ["Ludwig", "ludwig", "Just Chatting", "Mogul moments", 5200, "en", false],
  ["QTCinderella", "qtcinderella", "Just Chatting", "Baking & just chatting", 3900, "en", false],
  ["xChocoBars", "xchocobars", "Gaming", "Cozy variety gaming", 3400, "en", false],
  ["Summit1g", "summit1g", "Gaming", "Let's gooo — ranked", 8200, "en", false],
  ["Clix", "clix", "Fortnite", "Fortnite scrims & tournaments", 9100, "en", false],
  ["Tarik", "tarik", "VALORANT", "VALORANT pro plays", 7300, "en", false],
  ["Kyedae", "kyedae", "VALORANT", "VALORANT & just chatting", 4900, "en", false],
  ["Gaming", "gaming", "Gaming", "Community game night", 2600, "en", false],
];

function mk(
  i: number,
  name: string,
  slug: string,
  category: string,
  title: string,
  viewers: number,
  lang: string,
  mature: boolean
): Stream {
  return {
    id: `demo-${i}`,
    slug,
    title,
    channelName: name,
    channelSlug: slug,
    viewers,
    category,
    categorySlug: CATS.find((c) => c.name === category)?.slug,
    language: lang,
    isLive: true,
    isMature: mature,
    tags: mature ? ["Mature"] : [],
  };
}

const STREAMS: Stream[] = CH.map((c, i) => mk(i, c[0], c[1], c[2], c[3], c[4], c[5], c[6]));

export const DEMO_CATEGORIES = CATS;
export const DEMO_STREAMS = STREAMS;

export function demoStreamsForCategory(slug?: string): Stream[] {
  if (!slug) return STREAMS;
  return STREAMS.filter((s) => s.categorySlug === slug);
}

export function demoChannel(slug: string) {
  const s = STREAMS.find((x) => x.channelSlug === slug) || STREAMS[0];
  return {
    slug: s.channelSlug,
    name: s.channelName,
    bio: `${s.channelName} streams ${s.category ?? "variety"} on K1CK TV.`,
    followers: 12000 + (s.viewers % 90000),
    avatarUrl: undefined,
    bannerUrl: undefined,
    verified: s.viewers > 10000,
  };
}
