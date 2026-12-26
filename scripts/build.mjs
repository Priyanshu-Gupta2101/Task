#!/usr/bin/env node
/**
 * Builds the whole site into ./dist:
 *   Resume/              -> dist/                 (portfolio at /)
 *   task/index.html      -> dist/task/index.html  (hub, cards rendered from task/projects.json)
 *   each project         -> dist/task/<slug>/     (static copy, Vite build or Expo web export)
 *   sitemap              -> dist/sitemap.xml      (portfolio pages + /task pages)
 *
 * Usage:
 *   node scripts/build.mjs                 # full build (installs each app's deps with npm ci)
 *   node scripts/build.mjs --skip-install  # reuse existing node_modules (fast local rebuilds)
 *   node scripts/build.mjs --only games,kanban
 *   node scripts/build.mjs --hub-only      # portfolio + hub, no app builds
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "dist");
const SITE_URL = "https://portfolio-ebon-three-67.vercel.app";
const REPO_URL = "https://github.com/Priyanshu-Gupta2101/Task";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const onlyArg = args.find((a) => a.startsWith("--only"));
const only = onlyArg ? (onlyArg.split("=")[1] ?? args[args.indexOf(onlyArg) + 1] ?? "").split(",").filter(Boolean) : null;
const skipInstall = flag("skip-install");
const hubOnly = flag("hub-only");

const NPM = process.platform === "win32" ? "npm.cmd" : "npm";
const NPX = process.platform === "win32" ? "npx.cmd" : "npx";

const CATEGORY_LABEL = { ui: "UI sample", app: "App", game: "Games", template: "Starter template" };
const IGNORE = new Set([".DS_Store", "node_modules", "README.md", ".gitignore", "vercel.json"]);

const log = (msg) => console.log(`\x1b[36m[build]\x1b[0m ${msg}`);
const warn = (msg) => console.warn(`\x1b[33m[build] ${msg}\x1b[0m`);

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const copyDir = (from, to) =>
  cpSync(from, to, {
    recursive: true,
    filter: (src) => !IGNORE.has(src.split(/[\\/]/).pop()),
  });

const run = (cmd, cmdArgs, cwd, env = {}) =>
  execFileSync(cmd, cmdArgs, { cwd, stdio: "inherit", env: { ...process.env, ...env } });

/* ------------------------------------------------------------------ */

const { projects } = JSON.parse(readFileSync(join(ROOT, "task/projects.json"), "utf8"));

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

log("portfolio: Resume/ -> dist/");
copyDir(join(ROOT, "Resume"), OUT);

const results = [];

for (const p of projects) {
  const src = join(ROOT, p.dir);
  const dest = join(OUT, "task", p.slug);
  p.available = existsSync(src) && p.enabled !== false;

  if (p.enabled === false) {
    warn(`${p.slug}: disabled in projects.json — skipped (and hidden from the hub)`);
    results.push([p.slug, "disabled"]);
    continue;
  }
  if (!p.available) {
    warn(`${p.slug}: ${p.dir} not found — skipped (and hidden from the hub)`);
    results.push([p.slug, "missing"]);
    continue;
  }
  if (hubOnly || (only && !only.includes(p.slug))) {
    results.push([p.slug, "not built"]);
    continue;
  }

  const base = `/task/${p.slug}/`;
  const started = Date.now();
  log(`${p.slug}: ${p.kind} build (base ${base})`);

  if (p.kind === "static") {
    copyDir(src, dest);
  } else {
    if (!skipInstall || !existsSync(join(src, "node_modules"))) {
      const hasLock = existsSync(join(src, "package-lock.json"));
      run(NPM, hasLock ? ["ci", "--no-audit", "--no-fund"] : ["install", "--no-audit", "--no-fund"], src);
    }
    if (p.kind === "vite") {
      run(NPM, ["run", "build"], src, { BASE_PATH: base });
    } else if (p.kind === "expo") {
      run(NPX, ["expo", "export", "--platform", "web", "--output-dir", "dist"], src, { BASE_PATH: base });
    } else {
      throw new Error(`${p.slug}: unknown kind "${p.kind}"`);
    }
    copyDir(join(src, "dist"), dest);
  }
  results.push([p.slug, `ok (${((Date.now() - started) / 1000).toFixed(1)}s)`]);
}

/* ---------------------------- Hub page ---------------------------- */

log("hub: rendering /task/index.html");
const listed = projects.filter((p) => p.available);
const thumbFor = (p) => {
  const file = `task/_hub/thumbs/${p.slug.replaceAll("/", "-")}.jpg`;
  return existsSync(join(ROOT, file)) ? `/${file}` : null;
};

const card = (p) => {
  const href = `/task/${p.slug}/`;
  const thumb = thumbFor(p);
  const media = thumb
    ? `<img src="${thumb}" alt="Screenshot of ${esc(p.title)}" width="960" height="540" loading="lazy" decoding="async" />`
    : `<div class="project__placeholder" aria-hidden="true">${esc(p.title.split(/[\s—-]+/)[0])}</div>`;
  return `          <article class="project reveal" data-category="${p.category}">
            <div class="project__media">
              ${media}${p.featured ? '\n              <span class="project__badge">Featured</span>' : ""}
              <span class="project__arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg></span>
            </div>
            <div class="project__body">
              <span class="project__kicker">${CATEGORY_LABEL[p.category] ?? p.category}</span>
              <h2 class="project__title"><a href="${href}">${esc(p.title)}</a></h2>
              <p class="project__desc">${esc(p.description)}</p>
              <ul class="tags">${p.tags.map((t) => `<li class="tag">${esc(t)}</li>`).join("")}</ul>
              <div class="project__links">
                <a href="${href}">Open live →</a>
                <a href="${REPO_URL}/tree/main/${p.dir}" target="_blank" rel="noopener">Source code</a>
              </div>
            </div>
          </article>`;
};

const count = (cat) => listed.filter((p) => p.category === cat).length;
const stats = [
  [count("ui"), "UI sample", "UI samples"],
  [count("app"), "app", "apps"],
  [count("game"), "games arcade", "games arcades"],
  [count("template"), "starter template", "starter templates"],
]
  .filter(([n]) => n > 0)
  .map(([n, one, many]) => `          <li><strong>${n}</strong> ${n === 1 ? one : many}</li>`)
  .join("\n");

const jsonld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/task/#webpage`,
      url: `${SITE_URL}/task/`,
      name: "Lab — UI samples, mini games & starter templates",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#person` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: listed.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/task/${p.slug}/`,
          name: p.title,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Lab", item: `${SITE_URL}/task/` },
      ],
    },
  ],
};

let hubSrc = readFileSync(join(ROOT, "task/index.html"), "utf8");
// Drop filter buttons for categories that currently have no listed projects
for (const cat of Object.keys(CATEGORY_LABEL)) {
  if (count(cat) === 0) hubSrc = hubSrc.replace(new RegExp(`\\s*<button[^>]*data-filter="${cat}"[^>]*>[^<]*</button>`), "");
}
const hub = hubSrc
  .replace("<!-- @projects -->", listed.map(card).join("\n").trimStart())
  .replace("<!-- @stats -->", stats.trimStart())
  .replace(
    "<!-- @jsonld -->",
    `<script type="application/ld+json">\n${JSON.stringify(jsonld, null, 2)}\n    </script>`
  );
mkdirSync(join(OUT, "task"), { recursive: true });
writeFileSync(join(OUT, "task/index.html"), hub);
copyDir(join(ROOT, "task/_hub"), join(OUT, "task/_hub"));

/* ----------------------------- Sitemap ---------------------------- */

const today = new Date().toISOString().slice(0, 10);
const extra = [`${SITE_URL}/task/`, ...listed.map((p) => `${SITE_URL}/task/${p.slug}/`)]
  .map((loc) => `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><priority>0.6</priority></url>`)
  .join("\n");
const sitemap = readFileSync(join(ROOT, "Resume/sitemap.xml"), "utf8").replace("</urlset>", `${extra}\n</urlset>`);
writeFileSync(join(OUT, "sitemap.xml"), sitemap);

/* ----------------------------- Summary ---------------------------- */

console.log("\nBuild summary");
for (const [slug, status] of results) console.log(`  ${slug.padEnd(24)} ${status}`);
console.log(`\nOutput: ${OUT}`);
