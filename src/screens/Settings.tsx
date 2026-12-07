import React from "react";
import { useSettings } from "../lib/settings";
import { useFocusable } from "../ui/FocusProvider";

function Toggle({
  label,
  desc,
  value,
  onToggle,
  focusKey,
  autoFocus,
}: {
  label: string;
  desc: string;
  value: boolean | string;
  onToggle: () => void;
  focusKey: string;
  autoFocus?: boolean;
}) {
  const f = useFocusable({ focusKey, onSelect: onToggle, autoFocus });
  const isBool = typeof value === "boolean";
  return (
    <div
      ref={f.setRef}
      className={"setting-row" + (f.focused ? " focused" : "")}
      onClick={onToggle}
    >
      <div className="setting-text">
        <div className="setting-label">{label}</div>
        <div className="setting-desc">{desc}</div>
      </div>
      <div className={"switch" + (isBool ? (value ? " on" : " off") : " on")}>
        {isBool ? (value ? "ON" : "OFF") : String(value).toUpperCase()}
      </div>
    </div>
  );
}

export function Settings() {
  const { settings, update } = useSettings();

  const qualities = ["auto", "1080", "720", "480"];
  const nextQuality = () =>
    update({ quality: qualities[(qualities.indexOf(settings.quality) + 1) % qualities.length] });

  return (
    <div className="screen-pad">
      <h1 className="page-title">Settings</h1>

      <h2 className="page-subtitle">Content & Privacy</h2>
      <Toggle
        label="🛡 Ad Blocker"
        desc="Brave-style: blocks ad & tracker beacons at the network layer and hides promotional content."
        value={settings.adBlocker}
        onToggle={() => update({ adBlocker: !settings.adBlocker })}
        focusKey="set-adblock"
        autoFocus
      />
      <Toggle
        label="👪 TV-Safe / Family Mode"
        desc="Hides all mature & adult lives, videos and recommendations. Recommended for TV."
        value={settings.tvSafe}
        onToggle={() => update({ tvSafe: !settings.tvSafe })}
        focusKey="set-tvsafe"
      />
      <Toggle
        label="▶ Autoplay"
        desc="Start playback automatically when you open a channel."
        value={settings.autoplay}
        onToggle={() => update({ autoplay: !settings.autoplay })}
        focusKey="set-autoplay"
      />
      <Toggle
        label="🎚 Stream Quality"
        desc="Preferred quality (best-effort; falls back automatically)."
        value={settings.quality}
        onToggle={nextQuality}
        focusKey="set-quality"
      />

      <div className="settings-note">
        Note: Kick inserts some ads directly into the video stream server-side. This app blocks
        trackers, banner/promotional content and adult material, but cannot strip in-stream video
        ads — that requires Kick’s own player, which we deliberately avoid.
      </div>
      <div className="screen-pad-bottom" />
    </div>
  );
}
