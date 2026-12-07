import React, { useEffect, useMemo, useRef, useState } from "react";
import type { Stream } from "../lib/types";
import { getLiveStreams } from "../lib/kick";
import { filterStreams } from "../lib/content";
import { useSettings } from "../lib/settings";
import { useFocus } from "../ui/FocusProvider";
import { StreamCard } from "../ui/Card";

export function Search({ navigate }: { navigate: (s: string, p?: any) => void }) {
  const { settings } = useSettings();
  const { setTextMode, focus } = useFocus();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [streams, setStreams] = useState<Stream[]>([]);

  useEffect(() => {
    let c = false;
    (async () => {
      const r = await getLiveStreams();
      if (!c) setStreams(r.streams);
    })();
    return () => {
      c = true;
    };
  }, []);

  // Enter "text mode" so the focus engine lets the input handle typing.
  useEffect(() => {
    setTextMode(true);
    inputRef.current?.focus();
    return () => setTextMode(false);
  }, [setTextMode]);

  const results = useMemo(() => {
    const q = submitted.trim().toLowerCase();
    const base = filterStreams(streams, settings);
    if (!q) return base;
    return base.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.channelName.toLowerCase().includes(q) ||
        (s.category || "").toLowerCase().includes(q)
    );
  }, [streams, submitted, settings]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      setSubmitted(query);
      setTextMode(false);
      if (results.length) focus("search-0");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setTextMode(false);
      if (results.length) focus("search-0");
    }
  };

  return (
    <div className="screen-pad">
      <h1 className="page-title">Search</h1>
      <input
        ref={inputRef}
        className="search-input"
        placeholder="Search streams, channels or categories"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => {
          setTextMode(true);
          inputRef.current?.focus();
        }}
      />
      <div className="search-hint">Type, then press Enter to search · ↓ to jump to results</div>
      {submitted && (
        <div className="search-count">
          {results.length} result{results.length === 1 ? "" : "s"} for “{submitted}”
        </div>
      )}
      <div className="grid">
        {results.map((s, i) => (
          <StreamCard
            key={s.id}
            stream={s}
            focusKey={`search-${i}`}
            onSelect={() => navigate("channel", { slug: s.channelSlug })}
          />
        ))}
      </div>
      <div className="screen-pad-bottom" />
    </div>
  );
}
