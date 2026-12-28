// Shared visual tokens for every Solicon marketing frame: Obsidian Terminal palette, self-hosted fonts from node_modules,
// the two-page-leaf S emblem from public/favicon.svg, and Solicon's paper/obsidian backgrounds.
// Official domain: solicon.site.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));
const b64 = (p, type) => `data:${type};base64,${readFileSync(ROOT + p).toString("base64")}`;
const font = (p) => b64(`node_modules/${p}`, "font/woff2");

export const BG_DARK = b64("brand/source/bg-dark-source.jpg", "image/jpeg");
export const BG_LIGHT = b64("brand/source/bg-light-source.jpg", "image/jpeg");

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** *word* in copy becomes the italic Newsreader accent ("Crypto slang, *in plain English*."). */
export const em = (s) => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");

/** Solicon's two-page-leaf S emblem from public/favicon.svg. */
export const logo = (size) => `<span class="logo" style="width:${size}px;height:${size}px"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}"><rect width="32" height="32" rx="7" fill="#161614" stroke="rgba(236,234,226,0.16)" stroke-width="0.6"/><path d="M25 5H13.5A6.5 6.5 0 0 0 7 11.5A6.5 6.5 0 0 0 11 17.5L15 11H21ZM7 27H18.5A6.5 6.5 0 0 0 25 20.5A6.5 6.5 0 0 0 21 14.5L17 21H11Z" fill="#F6F3EC"/><path d="M15 11L21 14.5L17 21L11 17.5Z" fill="#14F195"/></svg></span>`;

export const CSS = `
@font-face { font-family: "NR"; font-style: normal; font-weight: 400; src: url("${font("@fontsource/newsreader/files/newsreader-latin-400-normal.woff2")}") format("woff2"); }
@font-face { font-family: "NR"; font-style: italic; font-weight: 400; src: url("${font("@fontsource/newsreader/files/newsreader-latin-400-italic.woff2")}") format("woff2"); }
@font-face { font-family: "NR"; font-style: normal; font-weight: 600; src: url("${font("@fontsource/newsreader/files/newsreader-latin-600-normal.woff2")}") format("woff2"); }
@font-face { font-family: "PJS"; font-style: normal; font-weight: 400; src: url("${font("@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2")}") format("woff2"); }
@font-face { font-family: "PJS"; font-style: normal; font-weight: 600; src: url("${font("@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2")}") format("woff2"); }
@font-face { font-family: "JBM"; font-style: normal; font-weight: 400; src: url("${font("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2")}") format("woff2"); }
@font-face { font-family: "JBM"; font-style: normal; font-weight: 500; src: url("${font("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2")}") format("woff2"); }
:root {
  --bg: #0b0d10;
  --bg1: #12161d;
  --bg2: #1c222d;
  --line: rgba(236, 234, 226, 0.12);
  --line2: rgba(236, 234, 226, 0.24);
  --fg: #eceae2;
  --fg1: #a8b0bc;
  --fg2: #848d9b;
  --solana: #14f195;
  --accent: #b388ff;
  --caution: #f59e0b;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: var(--w); height: var(--h); overflow: hidden; background: var(--bg); color: var(--fg); font-family: "PJS", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.serif { font-family: "NR", Georgia, serif; font-weight: 600; letter-spacing: -0.025em; line-height: 1.02; }
.serif em, h1 em, h2 em { font-style: italic; font-weight: 400; color: var(--solana); }
.mono { font-family: "JBM", ui-monospace, monospace; }
.wm { font-family: "NR", Georgia, serif; font-weight: 600; letter-spacing: -0.025em; line-height: 1; }
.logo { position: relative; display: inline-block; flex: none; line-height: 0; }
.logo svg { display: block; width: 100%; height: 100%; }
.chip { display: inline-flex; align-items: center; gap: 10px; font-family: "JBM", monospace; font-size: 18px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--fg1); border: 1px solid var(--line2); background: rgba(11,13,16,0.78); padding: 9px 15px; border-radius: 999px; }
.chip i { width: 8px; height: 8px; border-radius: 50%; background: var(--solana); box-shadow: 0 0 12px var(--solana); }
`;
