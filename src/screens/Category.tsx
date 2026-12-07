import React, { useEffect, useMemo, useState } from "react";
import type { Stream } from "../lib/types";
import { getCategoryStreams } from "../lib/kick";
import { filterStreams } from "../lib/content";
import { useSettings } from "../lib/settings";
import { StreamCard } from "../ui/Card";

export function Category({
  slug,
  name,
  navigate,
}: {
  slug: string;
  name?: string;
  navigate: (s: string, p?: any) => void;
}) {
  const { settings } = useSettings();
  const [streams, setStreams] = useState<Stream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    setLoading(true);
    (async () => {
      const r = await getCategoryStreams(slug);
      if (c) return;
      setStreams(r.streams);
      setLoading(false);
    })();
    return () => {
      c = true;
    };
  }, [slug]);

  const filtered = useMemo(() => filterStreams(streams, settings), [streams, settings]);

  if (loading) return <div className="screen-pad empty">Loading {name || slug}…</div>;

  return (
    <div className="screen-pad">
      <h1 className="page-title">{name || slug}</h1>
      {filtered.length === 0 ? (
        <div className="empty">Nothing here right now (or filtered out).</div>
      ) : (
        <div className="grid">
          {filtered.map((s, i) => (
            <StreamCard
              key={s.id}
              stream={s}
              focusKey={`cat-${slug}-${i}`}
              autoFocus={i === 0}
              onSelect={() => navigate("channel", { slug: s.channelSlug })}
            />
          ))}
        </div>
      )}
      <div className="screen-pad-bottom" />
    </div>
  );
}
