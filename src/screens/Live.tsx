import React, { useEffect, useMemo, useState } from "react";
import type { Stream } from "../lib/types";
import { getLiveStreams } from "../lib/kick";
import { filterStreams } from "../lib/content";
import { useSettings } from "../lib/settings";
import { StreamCard } from "../ui/Card";

export function Live({ navigate }: { navigate: (s: string, p?: any) => void }) {
  const { settings } = useSettings();
  const [streams, setStreams] = useState<Stream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      const r = await getLiveStreams();
      if (c) return;
      setStreams(r.streams);
      setLoading(false);
    })();
    return () => {
      c = true;
    };
  }, []);

  const filtered = useMemo(() => filterStreams(streams, settings), [streams, settings]);

  if (loading) return <div className="screen-pad empty">Loading live channels…</div>;

  return (
    <div className="screen-pad">
      <h1 className="page-title">Live</h1>
      {filtered.length === 0 ? (
        <div className="empty">No streams match your current filters.</div>
      ) : (
        <div className="grid">
          {filtered.map((s, i) => (
            <StreamCard
              key={s.id}
              stream={s}
              focusKey={`live-${i}`}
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
