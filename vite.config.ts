import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "http";

/**
 * Brave-style network ad / tracker blocker.
 * Any request whose host or path matches these patterns is answered with 204,
 * so ad beacons, analytics and telemetry never reach a real server.
 */
const AD_BLOCK_PATTERNS = [
  /ad(s|v|vert|server|srv)?[.\-_]/i,
  /(double|pre|post)roll/i,
  /(telemetry|analytics|metrics|tracker|tracking|pixel|beacon|tagmgr|tag-manager|segment|sentry|hotjar|mixpanel|amplitude|clever(r)?tap)/i,
  /(googletagmanager|google-analytics|googlesyndication|doubleclick|adservice|adnxs|pubmatic|rubicon|criteo|taboola|outbrain)/i,
  /\/ads?[\/\?_]/i,
  /(promo|sponsor|affiliate)/i,
];

function isAdRequest(host: string, url: string): boolean {
  const h = (host || "").toLowerCase();
  const u = (url || "").toLowerCase();
  // Only ever block clearly-ad/tracker hosts; never our own API proxies.
  if (h.includes("kick.com") && /(^|\.)ad\.kick\.com$/.test(h)) return true;
  if (h.includes("kick.com") && /(^|\.)pixel\.kick\.com$/.test(h)) return true;
  return AD_BLOCK_PATTERNS.some((re) => re.test(u));
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Dev-server middleware: Brave-style blocker for anything routed through us.
    configureServer(server) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next) => {
        const host = req.headers.host || "";
        if (isAdRequest(host, req.url || "")) {
          res.statusCode = 204;
          res.end();
          return;
        }
        next();
      });
    },
    proxy: {
      // Kick public website / GraphQL-ish endpoints
      "/kick": {
        target: "https://kick.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/kick/, ""),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          Referer: "https://kick.com/",
          Origin: "https://kick.com",
        },
      },
      // web.kick.com — used for livestream discovery + HLS playback
      "/kickweb": {
        target: "https://web.kick.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/kickweb/, ""),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          Referer: "https://kick.com/",
          Origin: "https://kick.com",
        },
      },
      // Official public API (api.kick.com)
      "/kickapi": {
        target: "https://api.kick.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/kickapi/, ""),
      },
      // media.kick.com / static.kick.com thumbnails
      "/kickmedia": {
        target: "https://media.kick.com",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/kickmedia/, ""),
      },
    },
  },
});
