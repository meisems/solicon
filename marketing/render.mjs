// Renders every non-video post in posts.mjs to marketing/exports/<id>.jpg.
// Bullposts are 1080x1350, the logo 1080x1080 (badge alone, no wordmark), and the banner 1500x500 (obsidian texture,
// badge + wordmark + tagline + solicon.site).
// Usage: node marketing/render.mjs [id-filter]
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { ROOT, BG_DARK, CSS, logo, esc, em } from "./brand.mjs";
import { POSTS } from "./posts.mjs";
import { launch } from "./pw.mjs";

const FILTER = process.argv[2];
const OUT = ROOT + "marketing/exports/";
const SHOTS = ROOT + "marketing/shots/";
mkdirSync(OUT, { recursive: true });

const FRAME_CSS = `
.frame { position: relative; width: 100%; height: 100%; overflow: hidden; background: var(--bg); }
.art { position: absolute; inset: 0; background: var(--bg) url("${BG_DARK}") center / cover no-repeat; opacity: 0.55; }
.art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,13,16,0.52) 0%, rgba(11,13,16,0.72) 34%, rgba(11,13,16,0.94) 68%, #0b0d10 100%); }
.top { position: absolute; left: 64px; right: 64px; top: 50px; display: flex; align-items: center; justify-content: space-between; z-index: 2; }
.lock { display: flex; align-items: center; gap: 16px; }
.lock .wm { font-size: 46px; }
.foot { position: absolute; left: 64px; right: 64px; bottom: 48px; display: flex; justify-content: space-between; align-items: center; gap: 24px; z-index: 2;
  padding-top: 24px; border-top: 1px solid var(--line2); font-family: "JBM", monospace; font-size: 18px; color: var(--fg2); white-space: nowrap; }
.foot b { color: var(--solana); font-weight: 500; }
.kicker { font-family: "JBM", monospace; font-size: 19px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--fg2); display: flex; gap: 14px; align-items: center; margin-bottom: 20px; }
.kicker::before { content: ""; width: 36px; height: 2px; background: var(--solana); }
.body { position: absolute; left: 64px; right: 64px; top: 150px; bottom: 138px; display: flex; flex-direction: column; gap: 26px; z-index: 2; }
.body h1 { font-size: 78px; }
.body .sub { font-size: 29px; line-height: 1.35; color: var(--fg1); max-width: 940px; margin-top: -6px; }
.fill { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; }
.steps { list-style: none; border-top: 1px solid var(--line2); }
.steps li { display: grid; grid-template-columns: 185px 1fr; gap: 22px; padding: 14px 0; border-bottom: 1px solid var(--line); align-items: baseline; }
.steps b { font-family: "NR", serif; font-weight: 400; font-style: italic; font-size: 38px; line-height: 1; color: var(--solana); }
.steps span { font-size: 24px; line-height: 1.3; color: var(--fg1); }
.statrow { display: flex; align-items: baseline; gap: 28px; flex-wrap: wrap; }
.big { font-family: "NR", serif; font-weight: 600; font-size: 180px; line-height: 0.86; letter-spacing: -0.04em; color: var(--solana); }
.unit { font-family: "JBM", monospace; font-size: 26px; color: var(--fg1); letter-spacing: 0.04em; text-transform: uppercase; max-width: 440px; line-height: 1.3; }
.shot { align-items: center; }
.shot img { max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; border-radius: 10px; border: 1px solid var(--line2); box-shadow: 0 36px 90px rgba(0,0,0,0.75); }
`;

const chrome = (inner) => `<div class="frame"><div class="art"></div>
  <div class="top"><div class="lock">${logo(62)}<span class="wm">Solicon</span></div><span class="chip"><i></i>$SOLICON · dictionary &amp; decoder</span></div>
  ${inner}
  <div class="foot"><span><b>solicon.site</b> · crypto slang, in plain English</span><span>Not financial advice</span></div></div>`;

const shotImg = (name) => {
  if (!existsSync(`${SHOTS}${name}.png`)) throw new Error(`Missing marketing/shots/${name}.png: run node marketing/shoot.mjs <base-url>`);
  return `<div class="fill shot"><img src="data:image/png;base64,${readFileSync(`${SHOTS}${name}.png`).toString("base64")}"></div>`;
};
const head = (p) => `<div><div class="kicker">${esc(p.kicker)}</div><h1 class="serif">${em(p.head)}</h1></div>`;
const typePost = (p) => chrome(`<div class="body">${head(p)}<p class="sub">${esc(p.sub)}</p>${shotImg(p.shot)}</div>`);
const stepsPost = (p) => chrome(`<div class="body">${head(p)}<ol class="steps">${p.steps.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join("")}</ol>${shotImg(p.shot)}</div>`);
const statPost = (p) => chrome(`<div class="body"><div class="statrow"><div class="big">${esc(p.stat)}</div><div class="unit">${esc(p.unit)}</div></div><h1 class="serif">${em(p.head)}</h1>${shotImg(p.shot)}</div>`);
const shotPost = (p) => chrome(`<div class="body"><h1 class="serif">${em(p.head)}</h1>${shotImg(p.shot)}</div>`);

const logoPost = () => `<div class="frame">
  <div style="position:absolute;inset:0;background:url('${BG_DARK}') center / cover;opacity:.6"></div>
  <div style="position:absolute;inset:0;background:radial-gradient(60% 60% at 50% 50%, rgba(11,13,16,.22), rgba(11,13,16,.94) 82%)"></div>
  <div style="position:absolute;inset:0;display:grid;place-items:center">
    <div style="filter:drop-shadow(0 36px 80px rgba(0,0,0,.85))">${logo(760)}</div>
  </div></div>`;

const bannerPost = () => `<div class="frame">
  <div style="position:absolute;inset:0;background:url('${BG_DARK}') center / cover;opacity:.65"></div>
  <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(11,13,16,.92) 0%, rgba(11,13,16,.78) 55%, rgba(11,13,16,.55) 100%)"></div>
  <div style="position:absolute;left:96px;right:96px;top:0;bottom:0;display:flex;align-items:center;justify-content:space-between">
    <div style="display:flex;align-items:center;gap:42px">
      <div style="filter:drop-shadow(0 20px 50px rgba(0,0,0,.8))">${logo(230)}</div>
      <div>
        <div class="wm" style="font-size:122px;letter-spacing:-0.03em">Solicon</div>
        <div style="margin-top:16px;font-size:32px;color:var(--fg1)">Crypto slang, in plain English.</div>
      </div>
    </div>
    <div style="text-align:right">
      <div class="chip" style="font-size:20px;margin-bottom:18px"><i></i>216 terms · 12 guides</div>
      <div class="mono" style="font-size:26px;color:var(--solana);font-weight:500">solicon.site</div>
    </div>
  </div></div>`;

const browser = await launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
let warnings = 0;

for (const p of POSTS.filter((p) => p.kind !== "video" && (!FILTER || p.id.includes(FILTER)))) {
  const [w, h] = p.kind === "logo" ? [1080, 1080] : p.kind === "banner" ? [1500, 500] : [1080, 1350];
  const body = { type: typePost, steps: stepsPost, stat: statPost, shot: shotPost, logo: logoPost, banner: bannerPost }[p.kind](p);
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>:root{--w:${w}px;--h:${h}px}${CSS}${FRAME_CSS}</style></head><body>${body}</body></html>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  if (p.kind !== "logo" && p.kind !== "banner") {
    const spill = await page.evaluate(() => {
      const foot = document.querySelector(".foot")?.getBoundingClientRect().top ?? innerHeight;
      return [...document.querySelectorAll(".body > *, .shot img, h1, .big")]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.bottom > foot - 6 || r.right > innerWidth - 36 || r.top < 120;
        })
        .map((e) => e.className || e.tagName);
    });
    if (spill.length) {
      warnings++;
      console.warn("  overflow in", p.id, spill.join(", "));
    }
  }

  await page.screenshot({ path: `${OUT}${p.id}.png` });
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", `${OUT}${p.id}.png`, "-q:v", "2", `${OUT}${p.id}.jpg`]);
  console.log("rendered", p.id);
}

await browser.close();
if (warnings) console.warn(`Done with ${warnings} overflow warning(s).`);
else console.log("All cards rendered cleanly with zero overflow warnings.");
