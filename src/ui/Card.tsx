import React from "react";
import type { Stream } from "../lib/types";
import { formatViewers } from "../lib/format";
import { useFocusable } from "./FocusProvider";
import { Poster } from "./Poster";

export function StreamCard({
  stream,
  focusKey,
  onSelect,
  autoFocus,
}: {
  stream: Stream;
  focusKey: string;
  onSelect: () => void;
  autoFocus?: boolean;
}) {
  const { setRef, focused, focus } = useFocusable({ focusKey, onSelect, autoFocus });
  return (
    <div
      ref={setRef}
      className={"card" + (focused ? " focused" : "")}
      onClick={onSelect}
      onMouseEnter={() => focus()}
    >
      <div className="card-thumb">
        <Poster
          src={stream.thumbnailUrl}
          seed={stream.channelSlug}
          label={stream.channelName}
          className="card-img"
        />
        {stream.isLive && <span className="badge live">LIVE</span>}
        <span className="badge viewers">{formatViewers(stream.viewers)}</span>
        {stream.isMature && <span className="badge mature">18+</span>}
      </div>
      <div className="card-meta">
        <div className="card-title">{stream.title}</div>
        <div className="card-sub">
          <span className="card-channel">{stream.channelName}</span>
          {stream.category && <span className="card-cat"> · {stream.category}</span>}
        </div>
      </div>
    </div>
  );
}

export function CategoryCard({
  category,
  focusKey,
  onSelect,
  autoFocus,
}: {
  category: { name: string; slug: string; thumbnailUrl?: string; viewers?: number };
  focusKey: string;
  onSelect: () => void;
  autoFocus?: boolean;
}) {
  const { setRef, focused } = useFocusable({ focusKey, onSelect, autoFocus });
  return (
    <div
      ref={setRef}
      className={"cat-card" + (focused ? " focused" : "")}
      onClick={onSelect}
    >
      <div className="cat-thumb">
        <Poster
          src={category.thumbnailUrl}
          seed={category.slug}
          label={category.name}
          className="cat-img"
        />
      </div>
      <div className="cat-name">{category.name}</div>
      {category.viewers ? (
        <div className="cat-sub">{formatViewers(category.viewers)} watching</div>
      ) : null}
    </div>
  );
}
