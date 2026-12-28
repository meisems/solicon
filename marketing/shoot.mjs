// Takes the site screens used by the Solicon bullposts and video, from a running Solicon instance (local wrangler dev or deployed),
// into marketing/shots/<name>.png at 2x. Obsidian Terminal (dark) theme unless stated.
// Usage: node marketing/shoot.mjs <base-url>
import { mkdirSync } from "node:fs";
import { ROOT } from "./brand.mjs";
import { launch } from "./pw.mjs";

const BASE = (process.argv[2] ?? "").replace(/\/+$/, "");
if (!/^https?:\/\//.test(BASE)) throw new Error("Usage: node marketing/shoot.mjs <base-url>");
const OUT = ROOT + "marketing/shots/";
mkdirSync(OUT, { recursive: true });

const browser = await launch();

async function openPage(path, { width = 1440, height = 1000, theme = "dark", mobile = false, wait = "main", pause = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
  await ctx.addInitScript((t) => {
    try { localStorage.setItem("solicon-theme", t); } catch {}
  }, theme);
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  await page.waitForFunction(() => !document.getElementById("boot"), { timeout: 30_000 });
  await page.waitForSelector(wait, { timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(pause);
  return { ctx, page };
}

async function shoot(name, path, opts = {}) {
  const { el = null, ...rest } = opts;
  const { ctx, page } = await openPage(path, rest);
  if (el) await page.locator(el).first().screenshot({ path: `${OUT}${name}.png` });
  else await page.screenshot({ path: `${OUT}${name}.png` });
  await ctx.close();
  console.log("shot", name);
}

await shoot("home", "/", { wait: ".dash-grid", pause: 1000 });
await shoot("home-light", "/", { theme: "light", wait: ".dash-grid", pause: 1000 });
await shoot("phone", "/", { width: 390, height: 844, mobile: true, wait: ".dash-title", pause: 900 });
await shoot("decoder", "/decoder", { wait: ".decoder-grid", pause: 800 });

// Warning example: shows Worth checking panel, risk vocabulary, addresses/links/tickers notes
{
  const { ctx, page } = await openPage("/decoder", { wait: ".decoder-grid", pause: 600 });
  await page.getByRole("button", { name: "Warning" }).click();
  await page.waitForSelector(".check-panel", { timeout: 10_000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}decoder-warning.png` });
  await ctx.close();
  console.log("shot decoder-warning");
}

{
  const { ctx, page } = await openPage("/decoder", { width: 860, height: 900, wait: ".decoder-grid", pause: 600 });
  await page.getByRole("button", { name: "Warning" }).click();
  await page.waitForSelector(".check-panel", { timeout: 10_000 });
  await page.waitForTimeout(400);
  await page.locator(".check-panel").first().screenshot({ path: `${OUT}decoder-checks.png` });
  await ctx.close();
  console.log("shot decoder-checks");
}

await shoot("dictionary", "/dictionary", { wait: ".az-rail", pause: 800 });
await shoot("dict-solana", "/dictionary?chain=Solana", { wait: ".term-rows", pause: 800 });
await shoot("term", "/dictionary/jito-tip", { width: 1280, height: 960, wait: ".headword", pause: 700 });
await shoot("term-caution", "/dictionary/rug-pull", { width: 1280, height: 960, wait: ".headword", pause: 700 });
await shoot("encyclopedia", "/encyclopedia", { wait: ".contents-group", pause: 800 });
await shoot("guide", "/encyclopedia/anatomy-of-memecoin-launch", { wait: ".article-body", pause: 800 });
await shoot("token", "/token", { width: 1280, height: 900, wait: ".facts", pause: 1000 });
await shoot("docs-privacy", "/docs/privacy-caching", { width: 1280, height: 900, wait: "main h1", pause: 700 });
await shoot("docs-api", "/docs/api", { width: 1280, height: 900, wait: "main h1", pause: 700 });
await shoot("docs-decoder", "/docs/decoder", { width: 1280, height: 900, wait: "main h1", pause: 700 });

// Submission dialog
{
  const { ctx, page } = await openPage("/", { width: 1280, height: 900, wait: ".rail-cta", pause: 700 });
  await page.getByRole("button", { name: "Suggest an entry" }).click();
  await page.waitForSelector("dialog[open]", { timeout: 10_000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}submit.png` });
  await ctx.close();
  console.log("shot submit");
}

await browser.close();
