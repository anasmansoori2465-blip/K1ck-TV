import React, { useEffect, useMemo, useState } from "react";
import type { Stream } from "../lib/types";
import { getChannel, getLiveStreams } from "../lib/kick";
import { filterStreams } from "../lib/content";
import { useSettings } from "../lib/settings";
import { Player } from "../ui/Player";
import { StreamCard } from "../ui/Card";

export function Channel({
  slug,
  navigate,
  goBack,
}: {
  slug: string;
  navigate: (s: string, p?: any) => void;
  goBack: () => void;
}) {
  const { settings } = useSettings();
  const [stream, setStream] = useState<Stream | undefined>();
  const [related, setRelated] = useState<Stream[]>([]);
  const [channelName, setChannelName] = useState<string>(slug);
  const [demo, setDemo] = useState<boolean>(false);

  useEffect(() => {
    let c = false;
    (async () => {
      const [live, ch] = await Promise.all([getLiveStreams(), getChannel(slug)]);
      if (c) return;
      const found = live.streams.find((s) => s.channelSlug === slug);
      setStream(found);
      setRelated(live.streams);
      setChannelName(ch.channel.name || slug);
      setDemo(live.demo || ch.demo);
    })();
    return () => {
      c = true;
    };
  }, [slug]);

  const upNext = useMemo(
    () => filterStreams(related, settings).filter((s) => s.channelSlug !== slug).slice(0, 12),
    [related, settings, slug]
  );

  return (
    <div className="channel">
      <Player slug={slug} stream={stream} demoMode={demo} onExit={goBack} />
      <div className="screen-pad">
        <div className="channel-head">
          <h1 className="channel-title">{stream?.title || `Watch ${channelName}`}</h1>
          <div className="channel-sub">
            {channelName}
            {stream?.category ? ` · ${stream.category}` : ""}
            {stream ? ` · ${stream.viewers.toLocaleString()} watching` : ""}
          </div>
        </div>
        <h2 className="page-subtitle">Up next</h2>
        {upNext.length === 0 ? (
          <div className="empty">No other streams right now.</div>
        ) : (
          <div className="grid">
            {upNext.map((s, i) => (
              <StreamCard
                key={s.id}
                stream={s}
                focusKey={`ch-rel-${i}`}
                autoFocus={i === 0}
                onSelect={() => navigate("channel", { slug: s.channelSlug })}
              />
            ))}
          </div>
        )}
        <div className="screen-pad-bottom" />
      </div>
    </div>
  );
}
