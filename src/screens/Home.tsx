import React, { useEffect, useMemo, useState } from "react";
import type { Category, Stream } from "../lib/types";
import { getCategories, getLiveStreams } from "../lib/kick";
import { filterStreams } from "../lib/content";
import { useSettings } from "../lib/settings";
import { Hero } from "../ui/Hero";
import { Row } from "../ui/Row";
import { StreamCard } from "../ui/Card";

const PREFERRED = [
  "Just Chatting",
  "Gaming",
  "IRL",
  "Music",
  "Sports",
  "Fortnite",
  "Counter-Strike",
  "Chess",
  "Slots",
];

export function Home({ navigate }: { navigate: (s: string, p?: any) => void }) {
  const { settings } = useSettings();
  const [streams, setStreams] = useState<Stream[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      const [s, cats] = await Promise.all([getLiveStreams(), getCategories()]);
      if (c) return;
      setStreams(s.streams);
      setCategories(cats.categories);
      setLoading(false);
    })();
    return () => {
      c = true;
    };
  }, []);

  const filtered = useMemo(() => filterStreams(streams, settings), [streams, settings]);
  const hero = filtered[0];
  const liveNow = filtered.slice(0, 16);

  const rails = useMemo(() => {
    const out: { name: string; slug?: string; items: Stream[] }[] = [];
    const used = new Set<string>();
    for (const name of PREFERRED) {
      const items = filtered.filter((s) => s.category === name);
      if (items.length >= 4 && !used.has(name)) {
        used.add(name);
        out.push({ name, slug: items[0].categorySlug, items: items.slice(0, 16) });
      }
      if (out.length >= 6) break;
    }
    return out;
  }, [filtered]);

  if (loading) return <div className="screen-pad empty">Loading live streams…</div>;
  if (!hero) return <div className="screen-pad empty">No streams match your filters right now.</div>;

  return (
    <div className="home">
      <Hero
        stream={hero}
        onWatch={() => navigate("channel", { slug: hero.channelSlug })}
        onCategory={() =>
          hero.categorySlug && navigate("category", { slug: hero.categorySlug })
        }
      />

      <Row title="Live Now" subtitle={`${filtered.length} channels`}>
        {liveNow.map((s, i) => (
          <StreamCard
            key={s.id}
            stream={s}
            focusKey={`home-live-${i}`}
            autoFocus={i === 0}
            onSelect={() => navigate("channel", { slug: s.channelSlug })}
          />
        ))}
      </Row>

      {rails.map((rail, ri) => (
        <Row
          key={rail.name}
          title={rail.name}
          subtitle={rail.slug ? "" : ""}
        >
          {rail.items.map((s, i) => (
            <StreamCard
              key={s.id}
              stream={s}
              focusKey={`home-rail-${ri}-${i}`}
              onSelect={() => navigate("channel", { slug: s.channelSlug })}
            />
          ))}
        </Row>
      ))}

      <div className="screen-pad-bottom" />
    </div>
  );
}
