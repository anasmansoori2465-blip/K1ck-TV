import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import type { Stream } from "../lib/types";
import { getPlayback, KICK_WATCH_URL } from "../lib/kick";
import { formatViewers } from "../lib/format";
import { useFocusable } from "./FocusProvider";
import { Poster } from "./Poster";

type State = "loading" | "playing" | "error" | "demo";

export function Player({
  slug,
  stream,
  onExit,
}: {
  slug: string;
  stream?: Stream;
  onExit: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<State>("loading");
  const [paused, setPaused] = useState(false);
  const back = useFocusable({ focusKey: "player-back", onSelect: onExit, autoFocus: true });
  const toggle = useFocusable({
    focusKey: "player-toggle",
    onSelect: () => {
      const v = videoRef.current;
      if (!v) return;
      if (v.paused) v.play().catch(() => {});
      else v.pause();
      setPaused(v.paused);
    },
  });

  useEffect(() => {
    let hls: Hls | null = null;
    let cancelled = false;
    setState("loading");
    (async () => {
      const { source, demo } = await getPlayback(slug);
      if (cancelled) return;
      if (!source || (!source.live && !source.dvr)) {
        setState(demo ? "demo" : "error");
        return;
      }
      const url = source.live || source.dvr || "";
      const video = videoRef.current;
      if (!video) return;
      if (Hls.isSupported()) {
        hls = new Hls({ lowLatencyMode: true, enableWorker: true });
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          video.play().catch(() => {});
          setState("playing");
        });
        hls.on(Hls.Events.ERROR, (_e, d) => {
          if (d.fatal) setState("error");
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = url;
        video.play().catch(() => {});
        setState("playing");
      } else {
        setState("error");
      }
    })();
    return () => {
      cancelled = true;
      if (hls) hls.destroy();
    };
  }, [slug]);

  return (
    <div className="player-screen">
      <div className="player-stage">
        {state === "playing" && (
          <video
            ref={videoRef}
            className="player-video"
            autoPlay
            muted={false}
            playsInline
            controls={false}
          />
        )}
        {(state === "loading" || state === "demo" || state === "error") && (
          <div className="player-poster">
            <Poster
              src={stream?.thumbnailUrl}
              seed={slug}
              label={stream?.channelName || slug}
              className="player-poster-img"
            />
            <div className="player-poster-scrim" />
          </div>
        )}

        {state === "loading" && <div className="player-loading">Connecting to stream…</div>}
        {state === "demo" && (
          <div className="player-note">
            <h3>Demo mode</h3>
            <p>
              This sandbox has no network access to Kick, so the live HLS stream can’t load here.
              Run the app where Kick is reachable to watch live.
            </p>
            <a className="btn primary" href={KICK_WATCH_URL(slug)} target="_blank" rel="noreferrer">
              ▶ Open {slug} on Kick
            </a>
          </div>
        )}
        {state === "error" && (
          <div className="player-note">
            <h3>Stream unavailable</h3>
            <p>This channel may be offline or the playback source couldn’t be resolved.</p>
            <a className="btn primary" href={KICK_WATCH_URL(slug)} target="_blank" rel="noreferrer">
              ▶ Open {slug} on Kick
            </a>
          </div>
        )}

        {stream && (
          <div className="player-info">
            <div className="player-info-title">{stream.title}</div>
            <div className="player-info-sub">
              {stream.channelName} · {formatViewers(stream.viewers)} watching
              {stream.category ? ` · ${stream.category}` : ""}
            </div>
          </div>
        )}

        <div className="player-controls">
          <button
            ref={back.setRef}
            className={"ctrl" + (back.focused ? " focused" : "")}
            onClick={onExit}
          >
            ⬅ Back
          </button>
          {state === "playing" && (
            <button
              ref={toggle.setRef}
              className={"ctrl" + (toggle.focused ? " focused" : "")}
              onClick={() => {
                const v = videoRef.current;
                if (!v) return;
                if (v.paused) v.play().catch(() => {});
                else v.pause();
                setPaused(v.paused);
              }}
            >
              {paused ? "▶ Play" : "⏸ Pause"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
