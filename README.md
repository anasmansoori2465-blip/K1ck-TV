# K1CK TV 📺

**Kick ko TV ke liye optimize kiya hua app** — YouTube TV jaisa 10-foot UI, remote/arrow-key navigation, **Brave-style Ad Blocker**, aur **TV-Safe / Family Mode** (adult content hamesha filtered).

A web TV app that turns Kick into a living-room experience: big posters, smooth D-pad navigation, live directory, categories, search, and an HLS player — all built for Android TV / Fire TV browsers, Chromecast and desktop.

---

## ✨ Features
- **YouTube TV-style UI** — hero banner, horizontally scrolling rails, category grids, full live grid.
- **Remote / D-pad navigation** — spatial focus engine driven by arrow keys (works with TV remotes, air mouses, keyboards). Enter = select, Backspace/Esc = back.
- **🛡 Brave-style Ad Blocker** (ON by default) — a network-layer proxy that answers ad/tracker/telemetry beacons with `204`, plus it hides promotional content in the UI.
- **👪 TV-Safe / Family Mode** (ON by default) — filters out **all** mature & adult lives, videos and recommendations. Nothing adult shows up on the TV.
- **Live data from Kick** — uses Kick’s public endpoints (`web.kick.com` livestreams + `kick.com` categories) and the `web.kick.com` HLS playback API, all through a same-origin proxy (no API key, no CORS).
- **Player that actually plays** — prefers the ad-blocked `hls.js` route when the Kick proxy is reachable (no banner ads); otherwise falls back to **Kick’s official embed player** (`player.kick.com/{slug}`) so a real stream plays in any browser, instantly, with no API key.
- **Real channels in demo mode** — the offline demo dataset uses *real* Kick channel slugs, so even with no network you can open a channel and watch that real livestream via the embed.
- **Offline demo mode** — if Kick isn’t reachable, the browse list loads a rich demo dataset so the UI is always usable. (In a restricted sandbox the browse list is demo, but the player still plays real streams via the embed.)

---

## 🚀 Run it

```bash
npm install
npm run dev        # http://localhost:5173  (open in a TV browser / Chromecast / desktop)
```

> **Note:** The sandbox this was built in has no outbound access to `kick.com`, so the live preview shows **demo data** and the player shows a “Demo mode” panel. On any machine with normal internet, it fetches **real live Kick streams** automatically.

### Deploy on a TV (production)
```bash
npm run build
PORT=8080 npm start   # serves dist/ + proxies Kick, with the ad blocker
```
Then open `http://<your-tv-ip>:8080` in the Android TV / Fire TV browser (or cast it).

---

## ⚠️ Ad-blocker — honest limits
- **Blocked:** ad & analytics beacons, telemetry, banner/promotional items, and **all mature/adult content** (TV-Safe mode).
- **Can’t be blocked:** Kick splices some ads *directly into the video stream* server-side. A third-party client can’t strip those without Kick’s own player (which we deliberately avoid). TV-Safe mode removes the adult/promo surface area; in-stream video ads are Kick’s domain.

---

## 🗂 Project structure
```
src/
  lib/        types, Kick API client (demo fallback), content filter, settings
  ui/         FocusProvider (TV navigation), NavBar, Hero, Row, Card, Poster, Player
  screens/    Home, Live, Browse, Category, Search, Channel, Settings
  App.tsx     router + shell
deploy/
  proxy.mjs   zero-dep production server (static + Kick proxy + ad blocker)
vite.config.ts  dev proxy + Brave-style blocker middleware
```

## 🎮 Controls
| Key | Action |
|-----|--------|
| ↑ ↓ ← → | Move focus (D-pad) |
| Enter | Select / Play-Pause |
| Backspace / Esc | Back |
| Type (Search) | Filter streams, channels, categories |

---
Made for the big screen. 🟢
