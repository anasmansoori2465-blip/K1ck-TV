import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import type { Stream } from "../lib/types";
import { getPlayback, KICK_WATCH_URL } from "../lib/kick";
import { useFocusable } from "./FocusProvider";
import { Poster } from "./Poster";

type Mode = "loading" | "hls" | "embed";

export function Player({
  slug,
  stream,
  demoMode,
  onExit,
}: {
  slug: string;
  stream?: Stream;
  demoMode?: boolean;
  onExit: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<Mode>("loading");
  const [source, setSource] = useState<{ live?: string; dvr?: string } | null>(null);
  const [paused, setPaused] = useState(false);
  const [embedFailed, setEmbedFailed] = useState(false);

  const back = useFocusable({ focusKey: "player-back", onSelect: onExit, autoFocus: true });
  const open = useFocusable({
    focusKey: "player-open",
    onSelect: () => window.open(KICK_WATCH_URL(slug), "_blank", "noopener"),
  });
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

  // Decide playback path. In demo/sandbox mode go straight to Kick's embed
  // (instant, works in any browser). Otherwise try the ad-blocked HLS route
  // and fall back to the embed if it can't be reached.
  useEffect(() => {
    if (demoMode) {
      setMode("embed");
      return;
    }
    let cancelled = false;
    let done = false;
    const to = setTimeout(() => {
      if (!cancelled && !done) {
        done = true;
        setMode("embed");
      }
    }, 3500);
    (async () => {
      const r = await getPlayback(slug);
      if (cancelled || done) return;
      clearTimeout(to);
      done = true;
      if (r.source && (r.source.live || r.source.dvr)) {
        setSource({ live: r.source.live, dvr: r.source.dvr });
        setMode("hls");
      } else {
        setMode("embed");
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(to);
    };
  }, [slug, demoMode]);

  // Attach HLS once we have a source.
  useEffect(() => {
    if (mode !== "hls" || !source) return;
    const video = videoRef.current;
    if (!video) return;
    const url = source.live || source.dvr || "";
    let hls: Hls | null = null;
    if (Hls.isSupported()) {
      hls = new Hls({ lowLatencyMode: true, enableWorker: true });
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
      hls.on(Hls.Events.ERROR, (_e, d) => {
        if (d.fatal) setMode("embed");
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = url;
      video.play().catch(() => {});
    } else {
      setMode("embed");
    }
    return () => {
      if (hls) hls.destroy();
    };
  }, [mode, source]);

  const showEmbed = mode === "embed" && !embedFailed;

  return (
    <div className="player-screen">
      <div className="player-stage">
        {mode === "hls" ? (
          <video
            ref={videoRef}
            className="player-video"
            autoPlay
            muted={false}
            playsInline
            controls={false}
          />
        ) : (
          <>
            <div className="player-poster">
              <Poster
                src={stream?.thumbnailUrl}
                seed={slug}
                label={stream?.channelName || slug}
                className="player-poster-img"
              />
            </div>
            {showEmbed && (
              <iframe
                className="player-iframe"
                src={`https://player.kick.com/${slug}?autoplay=true`}
                title={`${slug} on Kick`}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                onError={() => setEmbedFailed(true)}
              />
            )}
            {mode === "loading" && <div className="player-loading">Connecting to stream…</div>}
            {embedFailed && (
              <div className="player-embed-fail">
                ⚠️ In-app player blocked by your browser/preview. Use <b>“Open on Kick”</b> below
                to watch in a new tab.
              </div>
            )}
            {mode === "embed" && !embedFailed && (
              <div className="player-embed-note">
                ▶ Via Kick’s player · Kick may show its own ads here
              </div>
            )}
          </>
        )}

        {stream && (
          <div className="player-info">
            <div className="player-info-title">{stream.title}</div>
            <div className="player-info-sub">
              {stream.channelName} · {stream.viewers.toLocaleString()} watching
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
          {mode === "hls" && (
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
          <button
            ref={open.setRef}
            className={"ctrl primary" + (open.focused ? " focused" : "")}
            onClick={() => window.open(KICK_WATCH_URL(slug), "_blank", "noopener")}
          >
            ↗ Open on Kick
          </button>
        </div>
      </div>
    </div>
  );
}
