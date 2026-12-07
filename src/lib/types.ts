export interface Stream {
  id: string;
  slug: string;
  title: string;
  channelName: string;
  channelSlug: string;
  avatarUrl?: string;
  thumbnailUrl?: string;
  viewers: number;
  category?: string;
  categorySlug?: string;
  language?: string;
  isLive: boolean;
  isMature: boolean;
  tags?: string[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl?: string;
  viewers?: number;
}

export interface Channel {
  slug: string;
  name: string;
  bio?: string;
  followers?: number;
  avatarUrl?: string;
  bannerUrl?: string;
  verified?: boolean;
  socials?: Record<string, string>;
}

export interface PlayerSource {
  live?: string;
  dvr?: string;
  vod?: string;
}

export interface Settings {
  adBlocker: boolean;
  tvSafe: boolean;
  autoplay: boolean;
  quality: "auto" | "1080" | "720" | "480";
}

export type Direction = "up" | "down" | "left" | "right";
