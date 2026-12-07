// Zero-dependency production server for K1CK TV.
//  - Serves the built SPA from /dist
//  - Proxies Kick API + HLS through the same origin (no CORS, no API key)
//  - Brave-style ad/tracker blocker (returns 204 for matching requests)
//
// Usage:
//   npm run build
//   PORT=8080 npm start
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(import.meta.url), "..", "..", "dist");
const PORT = Number(process.env.PORT || 8080);

const TARGETS = {
  "/kick": "https://kick.com",
  "/kickweb": "https://web.kick.com",
  "/kickapi": "https://api.kick.com",
  "/kickmedia": "https://media.kick.com",
};

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const AD_PATTERNS = [
  /ad(s|v|vert|server|srv)?[.\-_]/i,
  /(telemetry|analytics|metrics|tracker|tracking|pixel|beacon|segment|sentry|hotjar|mixpanel|amplitude)/i,
  /(googletagmanager|google-analytics|googlesyndication|doubleclick|adservice|adnxs|pubmatic|rubicon|criteo|taboola|outbrain)/i,
  /\/ads?[\/\?_]/i,
  /(promo|sponsor|affiliate)/i,
];

function isAd(url) {
  const u = (url || "").toLowerCase();
  return AD_PATTERNS.some((re) => re.test(u));
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", () => resolve(Buffer.alloc(0)));
  });
}

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const server = http.createServer(async (req, res) => {
  const url = req.url || "/";

  // Brave-style blocker
  if (isAd(url)) {
    res.writeHead(204);
    res.end();
    return;
  }

  // Proxy to Kick
  let prefix = null;
  for (const p of Object.keys(TARGETS)) {
    if (url.startsWith(p)) {
      prefix = p;
      break;
    }
  }
  if (prefix) {
    const target = TARGETS[prefix] + url.slice(prefix.length).split("?")[0] + (url.includes("?") ? "?" + url.split("?")[1] : "");
    try {
      const body = req.method === "POST" || req.method === "PUT" ? await readBody(req) : undefined;
      const headers = { ...req.headers, "User-Agent": UA, Referer: "https://kick.com/", Origin: "https://kick.com" };
      delete headers.host;
      const upstream = await fetch(target, { method: req.method, headers, body });
      const out = {};
      for (const [k, v] of upstream.headers.entries()) {
        if (["content-length", "transfer-encoding", "connection", "keep-alive"].includes(k.toLowerCase())) continue;
        out[k] = v;
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.writeHead(upstream.status, out);
      res.end(buf);
    } catch (e) {
      res.writeHead(502);
      res.end("Proxy error");
    }
    return;
  }

  // Static SPA
  let filePath = path.join(ROOT, url === "/" ? "index.html" : decodeURIComponent(url.split("?")[0]));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end();
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA fallback
      fs.readFile(path.join(ROOT, "index.html"), (e, d) => {
        if (e) {
          res.writeHead(404);
          res.end("Not found");
        } else {
          res.writeHead(200, { "Content-Type": "text/html" });
          res.end(d);
        }
      });
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`K1CK TV running at http://localhost:${PORT}`);
});
