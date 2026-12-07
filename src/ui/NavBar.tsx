import React from "react";
import { useFocusable } from "./FocusProvider";

export type NavId = "home" | "live" | "browse" | "search" | "settings";

const ITEMS: { id: NavId; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "live", label: "Live", icon: "🔴" },
  { id: "browse", label: "Browse", icon: "🗂️" },
  { id: "search", label: "Search", icon: "🔍" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

export function NavBar({
  active,
  onNavigate,
  adBlocker,
  tvSafe,
}: {
  active: NavId;
  onNavigate: (id: NavId) => void;
  adBlocker: boolean;
  tvSafe: boolean;
}) {
  return (
    <header className="navbar">
      <div className="brand">
        <span className="brand-mark">K1</span>
        <span className="brand-name">CK TV</span>
      </div>
      <nav className="nav-items">
        {ITEMS.map((it) => {
          const f = useFocusable({
            focusKey: "nav-" + it.id,
            onSelect: () => onNavigate(it.id),
            autoFocus: it.id === active,
          });
          return (
            <button
              key={it.id}
              ref={f.setRef}
              className={
                "nav-item" + (f.focused ? " focused" : "") + (active === it.id ? " active" : "")
              }
              onClick={() => onNavigate(it.id)}
            >
              <span className="nav-icon">{it.icon}</span>
              <span className="nav-label">{it.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="nav-status">
        <span className={"chip" + (adBlocker ? " on" : " off")} title="Brave-style ad blocker">
          🛡 Ad Blocker {adBlocker ? "ON" : "OFF"}
        </span>
        <span className={"chip" + (tvSafe ? " on" : " off")} title="Family / TV-Safe mode">
          👪 TV-Safe {tvSafe ? "ON" : "OFF"}
        </span>
      </div>
    </header>
  );
}
