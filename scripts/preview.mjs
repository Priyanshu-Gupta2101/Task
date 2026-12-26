#!/usr/bin/env node
/**
 * Serves ./dist the way Vercel will: redirects -> filesystem -> rewrites -> 404.html.
 * Usage: node scripts/preview.mjs [port]   (default 4173)
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const PORT = Number(process.argv[2] ?? 4173);
const config = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".ttf": "font/ttf", ".txt": "text/plain", ".xml": "application/xml",
  ".pdf": "application/pdf", ".webmanifest": "application/manifest+json", ".map": "application/json",
};

// "/task/games/:path*" -> /^\/task\/games\/.*$/
const toRegex = (source) =>
  new RegExp("^" + source.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\/:\w+\*/g, "(?:/.*)?") + "$");
const redirects = (config.redirects ?? []).map((r) => ({ re: toRegex(r.source), to: r.destination }));
const rewrites = (config.rewrites ?? []).map((r) => ({ re: toRegex(r.source), to: r.destination }));

const fileFor = (urlPath) => {
  const p = normalize(join(DIST, decodeURIComponent(urlPath)));
  if (!p.startsWith(DIST)) return null;
  if (existsSync(p) && statSync(p).isFile()) return p;
  if (existsSync(join(p, "index.html")) && urlPath.endsWith("/")) return join(p, "index.html");
  return null;
};

const send = (res, file, status = 200) => {
  res.writeHead(status, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
};

createServer((req, res) => {
  const { pathname, search } = new URL(req.url, "http://localhost");
  const redirect = redirects.find((r) => r.re.test(pathname));
  if (redirect) {
    res.writeHead(308, { Location: redirect.to + search });
    return res.end();
  }
  const file = fileFor(pathname);
  if (file) return send(res, file);
  const rewrite = rewrites.find((r) => r.re.test(pathname));
  if (rewrite && fileFor(rewrite.to)) return send(res, fileFor(rewrite.to));
  const notFound = join(DIST, "404.html");
  if (existsSync(notFound)) return send(res, notFound, 404);
  res.writeHead(404).end("Not found");
}).listen(PORT, () => console.log(`Preview: http://localhost:${PORT}  (serving ${DIST})`));
