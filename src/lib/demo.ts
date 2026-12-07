import type { Category, Stream } from "./types";

/**
 * Rich offline dataset so the UI is fully usable even without network access
 * to Kick (e.g. inside a restricted sandbox). When the real Kick API is
 * reachable, these are replaced by live data — see kick.ts.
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
  { id: "racing", name: "Racing", slug: "racing", viewers: 15600 },
  { id: "chess", name: "Chess", slug: "chess", viewers: 11200 },
];

function mk(
  i: number,
  channel: string,
  title: string,
  category: string,
  viewers: number,
  lang = "en",
  mature = false
): Stream {
  const slug = channel.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return {
    id: `demo-${i}`,
    slug,
    title,
    channelName: channel,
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

const STREAMS: Stream[] = [
  mk(1, "StreamerZane", "Late night Just Chatting with the squad 🔥", "Just Chatting", 42310),
  mk(2, "NovaPlays", "Ranked grind to Radiant — road to top 500", "Gaming", 28940),
  mk(3, "LuckyLeo", "HUGE wins tonight? Let's find out 🎰", "Slots", 17620),
  mk(4, "PixelPro", "Fortnite Cash Cup warmups", "Fortnite", 15230),
  mk(5, "ClutchKing", "Faceit level 10 tryhard — no mercy", "Counter-Strike", 13480),
  mk(6, "MidLaneMain", "Challenger climb — educational gameplay", "League of Legends", 12110),
  mk(7, "WarZoneWolf", "Pro am scrims with the boys", "Call of Duty", 9870),
  mk(8, "WanderIRL", "Exploring Tokyo at night 🌃", "IRL", 8430),
  mk(9, "BeatMaker", "Producing a track live from scratch", "Music", 7120),
  mk(10, "GoalPoacher", "Watchalong — matchday live reactions", "Sports", 6650),
  mk(11, "TurboTracks", "Time trial Tuesday — leaderboard hunt", "Racing", 5210),
  mk(12, "CheckmateChi", "Bullet chess vs viewers", "Chess", 4380),
  mk(13, "ChattyCara", "Morning coffee & cozy Just Chatting ☕", "Just Chatting", 9120),
  mk(14, "RageQuitRaj", "Souls-like no-hit attempt (send help)", "Gaming", 11240),
  mk(15, "SpinCity", "Weekend slots marathon 🎰🎰", "Slots", 14310, "en", true),
  mk(16, "SniperSage", "AWP only challenge — one taps only", "Counter-Strike", 8230),
  mk(17, "TopLanerTom", "Diamond to Master — jungle gap?", "League of Legends", 6890),
  mk(18, "DropZoneDex", "Resurgence grind — winstreaking", "Call of Duty", 5540),
  mk(19, "StreetFoodSam", "Night market tour + mukbang 🍜", "IRL", 4760),
  mk(20, "LoFiLuna", "Chill beats to study/relax to", "Music", 3990),
  mk(21, "PitchSidePriya", "Post-match analysis & Q&A", "Sports", 3410),
  mk(22, "DriftDylan", "Tuning the build before the race", "Racing", 2980),
  mk(23, "GrandmasterG", "Simul against 10 viewers", "Chess", 2510),
  mk(24, "VibeVictor", "Late night talks & viewer games", "Just Chatting", 7320),
  mk(25, "BossRushBella", "All bosses no damage — patience arc", "Gaming", 8650),
  mk(26, "JackpotJin", "Chasing the mega win 💎", "Slots", 10240, "en", true),
  mk(27, "FragFestFelix", "Mirage only — lurk spots explained", "Counter-Strike", 6040),
  mk(28, "SupportMainSara", "Climb with enchanters only", "League of Legends", 4980),
  mk(29, "BRBeast", "Tournament finals — must win", "Fortnite", 8760),
  mk(30, "RoamRavi", "City walk & language practice", "IRL", 3120),
];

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
