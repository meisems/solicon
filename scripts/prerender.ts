import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { ENCYCLOPEDIA_ARTICLES } from "../src/data/encyclopedia";
import { GLOSSES } from "../src/data/glosses";
import { ALPHABETICAL_ENTRIES, getEntryBySlug } from "../src/data/lexicon";
import { PUBLIC_DOCS } from "../src/data/publicDocs";
import { docPath, guidePath, pageMeta, parsePath, termPath } from "../src/lib/routes";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Drops the light markup used in docs (`code`) and etymologies (*emphasis*). */
const plain = (s: string) => esc(s.replace(/[`*]/g, ""));
const p = (s: string) => `<p>${plain(s)}</p>`;
const a = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`;
const list = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

/** Plain readable HTML for crawlers and visitors without JavaScript. React replaces it. */
function staticBody(url: string): string {
  const { view, slug } = parsePath(url);
  const nav = `<nav>${a("/", "Solicon")} · ${a("/dictionary", "Dictionary")} · ${a("/encyclopedia", "Encyclopedia")} · ${a("/docs", "Docs")}</nav>`;
  let body: string;
  if (view === "dictionary" && slug) {
    const e = getEntryBySlug(slug)!;
    body =
      `<h1>${esc(e.term)}</h1>` +
      p(`${e.phonetic} · ${e.partOfSpeech} · ${e.chain}`) +
      p(e.definition) +
      p(e.chainContext) +
      `<blockquote>${esc(e.example)}</blockquote>` +
      p(`Origin: ${e.etymology}`) +
      list(e.related.map((s) => a(termPath(s), getEntryBySlug(s)!.term)));
  } else if (view === "encyclopedia" && slug) {
    const g = ENCYCLOPEDIA_ARTICLES.find((x) => x.slug === slug)!;
    body =
      `<h1>${esc(g.title)}</h1>` +
      p(g.summary) +
      g.sections
        .map((s) => `<h2>${esc(s.heading)}</h2>${s.body.map(p).join("")}${s.bullets ? list(s.bullets.map(esc)) : ""}`)
        .join("") +
      `<h2>Sources</h2>${list(g.sources.map((s) => a(esc(s.url), s.label)))}`;
  } else if (view === "docs" && slug) {
    const d = PUBLIC_DOCS.find((x) => x.id === slug)!;
    body = `<h1>${esc(d.title)}</h1>${p(d.summary)}${d.paragraphs.map(p).join("")}${d.bullets ? list(d.bullets.map(plain)) : ""}`;
  } else {
    const meta = pageMeta({ view, slug });
    body = `<h1>${esc(meta.title)}</h1>${p(meta.description)}`;
    if (view === "dictionary") {
      body += list(ALPHABETICAL_ENTRIES.map((e) => `${a(termPath(e.slug), e.term)}: ${esc(GLOSSES[e.slug])}`));
    }
    if (view === "encyclopedia") body += list(ENCYCLOPEDIA_ARTICLES.map((g) => a(guidePath(g.slug), g.title)));
    if (view === "docs") body += list(PUBLIC_DOCS.map((d) => a(docPath(d.id), d.title)));
  }
  return `${nav}<main>${body}</main>`;
}

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => {
    const full = path.join(dir, f.name);
    return f.isDirectory() ? walk(full) : [full];
  });
}

/** After the bundle: one HTML file per page, 404.html, sitemap, and the versioned service worker. */
export function soliconPages(): Plugin {
  let dist = "";
  return {
    name: "solicon-pages",
    apply: "build",
    configResolved(config) {
      dist = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      // Set SITE_URL (e.g. https://example.com) as a build variable to get
      // canonical links, share images and a sitemap, which need absolute URLs.
      const site = (process.env.SITE_URL ?? "https://solicon.site").replace(/\/+$/, "");
      const assets = fs.readdirSync(path.join(dist, "assets"));
      const preload = ["newsreader-latin-600-normal", "plus-jakarta-sans-latin-400-normal"]
        .map((name) => assets.find((f) => f.startsWith(name) && f.endsWith(".woff2")))
        .map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`)
        .join("\n    ");
      const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

      const urls = [
        "/",
        "/dictionary",
        "/encyclopedia",
        "/decoder",
        "/token",
        "/docs",
        ...ALPHABETICAL_ENTRIES.map((e) => termPath(e.slug)),
        ...ENCYCLOPEDIA_ARTICLES.map((g) => guidePath(g.slug)),
        ...PUBLIC_DOCS.map((d) => docPath(d.id)),
      ];
      const render = (url: string) => {
        const route = parsePath(url);
        const meta = pageMeta(route);
        const lost = route.view === "not-found";
        const head = [
          preload,
          `<meta property="og:type" content="${route.slug ? "article" : "website"}" />`,
          `<meta property="og:site_name" content="Solicon" />`,
          `<meta property="og:title" content="${esc(meta.title)}" />`,
          `<meta property="og:description" content="${esc(meta.description)}" />`,
          lost && `<meta name="robots" content="noindex" />`,
          site && !lost && `<link rel="canonical" href="${site}${url}" />`,
          site && !lost && `<meta property="og:url" content="${site}${url}" />`,
          site && `<meta property="og:image" content="${site}/og.png" />`,
          site && `<meta name="twitter:card" content="summary_large_image" />`,
        ].filter(Boolean);
        return template
          .replace(/<title>.*?<\/title>/, () => `<title>${esc(meta.title)}</title>`)
          .replace(
            /<meta name="description" content="" \/>/,
            () => `<meta name="description" content="${esc(meta.description)}" />\n    ${head.join("\n    ")}`,
          )
          .replace("<!--prerender-->", () => staticBody(url));
      };
      for (const url of urls) {
        const file = path.join(dist, url === "/" ? "index.html" : `${url}.html`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, render(url));
      }
      fs.writeFileSync(path.join(dist, "404.html"), render("/404"));

      if (site) {
        const items = urls.map((u) => `<url><loc>${site}${u}</loc></url>`).join("\n");
        fs.writeFileSync(
          path.join(dist, "sitemap.xml"),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`,
        );
      }
      fs.writeFileSync(
        path.join(dist, "robots.txt"),
        `User-agent: *\nDisallow: /api/\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ""}`,
      );

      // Precache "/" and never "/index.html": the host redirects the latter, and
      // browsers refuse a redirected response for a page load.
      const precache = [
        "/",
        "/boot.css",
        "/theme-init.js",
        "/favicon.svg",
        "/icon-180.png",
        "/icon-192.png",
        "/manifest.webmanifest",
        "/bg-light.webp",
        "/bg-dark.webp",
        ...assets.filter((f) => /\.(js|css|woff2)$/.test(f)).map((f) => `/assets/${f}`).sort(),
      ];
      const hash = crypto.createHash("sha256");
      for (const file of walk(dist).sort()) hash.update(path.relative(dist, file)).update(fs.readFileSync(file));
      const sw = path.join(dist, "sw.js");
      fs.writeFileSync(
        sw,
        fs
          .readFileSync(sw, "utf8")
          .replace('"__VERSION__"', JSON.stringify(hash.digest("hex").slice(0, 12)))
          .replace('"__PRECACHE__"', JSON.stringify(precache)),
      );
    },
  };
}
