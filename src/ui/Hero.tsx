import React from "react";
import type { Stream } from "../lib/types";
import { formatViewers } from "../lib/format";
import { useFocusable } from "./FocusProvider";
import { Poster } from "./Poster";

export function Hero({
  stream,
  onWatch,
  onCategory,
}: {
  stream: Stream;
  onWatch: () => void;
  onCategory: () => void;
}) {
  const watch = useFocusable({ focusKey: "hero-watch", onSelect: onWatch, autoFocus: true });
  const cat = useFocusable({ focusKey: "hero-cat", onSelect: onCategory });

  return (
    <div className="hero">
      <div className="hero-bg">
        <Poster
          src={stream.thumbnailUrl}
          seed={stream.channelSlug}
          label={stream.channelName}
          className="hero-img"
        />
        <div className="hero-scrim" />
      </div>
      <div className="hero-content">
        <span className="hero-kicker">
          <span className="badge live">LIVE</span> {formatViewers(stream.viewers)} watching
        </span>
        <h1 className="hero-title">{stream.title}</h1>
        <div className="hero-channel">{stream.channelName}</div>
        {stream.category && <div className="hero-cat">{stream.category}</div>}
        <div className="hero-actions">
          <button
            ref={watch.setRef}
            className={"btn primary" + (watch.focused ? " focused" : "")}
            onClick={onWatch}
          >
            ▶ Watch now
          </button>
          {stream.categorySlug && (
            <button
              ref={cat.setRef}
              className={"btn ghost" + (cat.focused ? " focused" : "")}
              onClick={onCategory}
            >
              Browse {stream.category}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
