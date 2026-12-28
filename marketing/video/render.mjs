// Renders the Solicon animated PRODUCT-DEMO video ad (1920x1080, 30 FPS), frame by frame,
// from one deterministic HTML/CSS/Web Animations timeline.
// Built as live animated UI flows (typing search, sequential word-by-word decoding, Worth checking badges,
// entry card, guide deck, $SOLICON holder approval filling 3/5 -> 5/5 -> AUTO-LISTED, diagonal dark->light
// page-turn wipe + phone frame) instead of static zoomed screenshots.
import { mkdirSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { ROOT, BG_DARK, CSS, logo, esc } from "../brand.mjs";
import { SCENES, FPS, W, H, TOTAL, starts } from "./scenes.mjs";
import { launch } from "../pw.mjs";

const DIR = ROOT + "marketing/video/";
const BUILD = DIR + "build/";
mkdirSync(BUILD, { recursive: true });
const T0 = starts();
const S = Object.fromEntries(SCENES.map((s, i) => [s.id, { start: T0[i], dur: s.dur, line: s.line }]));
const A = (id, name, dur, at = 0, ease = "cubic-bezier(.22,1,.36,1)") => `${name} ${dur}s ${ease} ${(S[id].start + at).toFixed(3)}s both`;
const sceneCss = SCENES.map((s, i) => `.sc-${s.id} { animation: ${A(s.id, "sc-in", 0.42)}${i < SCENES.length - 1 ? `, sc-out .38s ease-in ${(S[s.id].start + s.dur - 0.38).toFixed(3)}s forwards` : ""}; }`).join("\n");
const subCss = SCENES.map((s) => `.sub-${s.id} { animation: sc-in .28s ease-out ${(S[s.id].start + 0.14).toFixed(3)}s both, sc-out .26s ease-in ${(S[s.id].start + s.dur - 0.28).toFixed(3)}s forwards; }`).join("\n");

const cursorSvg = `<svg viewBox="0 0 28 28" width="38" height="38" fill="none"><path d="M5 3L23 13.5L14.5 16L11.5 24.5L5 3Z" fill="#fff" stroke="#0b0d10" stroke-width="2" stroke-linejoin="round"/></svg>`;

const winChrome = (url, body) => `<div class="win">
  <div class="win-bar">
    <div class="win-dots"><i class="r"></i><i class="y"></i><i class="g"></i></div>
    <div class="win-url"><span class="lock-dot"></span>${esc(url)}</div>
    <div class="win-pill">$SOLICON</div>
  </div>
  <div class="win-body">${body}</div>
</div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>:root{--w:${W}px;--h:${H}px}${CSS}
.bg { position: absolute; inset: -4%; background: #0b0d10 url("${BG_DARK}") center / cover; opacity: 0.48; animation: drift ${TOTAL}s linear 0s both; }
.glow-a { position: absolute; width: 780px; height: 780px; border-radius: 50%; background: radial-gradient(circle, rgba(20,241,149,0.16), transparent 68%); left: -160px; top: -180px; animation: floatA 12s ease-in-out infinite alternate; }
.glow-b { position: absolute; width: 720px; height: 720px; border-radius: 50%; background: radial-gradient(circle, rgba(179,136,255,0.14), transparent 68%); right: -120px; bottom: -180px; animation: floatB 14s ease-in-out infinite alternate; }
.scrim { position: absolute; inset: 0; background: radial-gradient(80% 78% at 50% 44%, rgba(11,13,16,0.38), rgba(11,13,16,0.92) 86%); }
.sc { position: absolute; inset: 0; opacity: 0; }
.brand { position: absolute; left: 68px; top: 44px; display: flex; gap: 14px; align-items: center; z-index: 8; }
.brand .wm { font-size: 38px; }
.eq { position: absolute; right: 68px; top: 52px; display: flex; align-items: flex-end; gap: 5px; height: 28px; z-index: 8; }
.eq i { width: 4px; border-radius: 3px; background: var(--solana); opacity: 0.72; animation: eqPulse 0.9s ease-in-out infinite alternate; }
.eq i:nth-child(2) { animation-delay: 0.18s; }
.eq i:nth-child(3) { animation-delay: 0.36s; }
.eq i:nth-child(4) { animation-delay: 0.12s; }
.eq i:nth-child(5) { animation-delay: 0.28s; }
.sub { position: absolute; left: 50%; bottom: 38px; transform: translateX(-50%); width: max-content; max-width: 1580px; text-align: center; font-size: 31px; line-height: 1.32; color: #eceae2;
  background: rgba(11,13,16,0.88); border: 1px solid rgba(236,234,226,0.22); padding: 11px 28px; border-radius: 10px; z-index: 9; opacity: 0; box-shadow: 0 18px 48px rgba(0,0,0,0.65); }
.center { position: absolute; inset: 0; display: grid; place-items: center; align-content: center; gap: 28px; text-align: center; }
h2.serif { font-size: 112px; }
.kick { font-family: "JBM", monospace; font-size: 22px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--fg1); }

/* Sleek Browser Chrome */
.win { width: 1460px; height: 740px; border-radius: 18px; border: 1px solid rgba(236,234,226,0.22); background: rgba(14,18,24,0.96); box-shadow: 0 50px 130px rgba(0,0,0,0.82), 0 0 0 1px rgba(20,241,149,0.06); overflow: hidden; display: flex; flex-direction: column; text-align: left; position: relative; }
.win-bar { height: 56px; background: #10141b; border-bottom: 1px solid rgba(236,234,226,0.12); display: flex; align-items: center; justify-content: space-between; padding: 0 22px; flex: none; }
.win-dots { display: flex; gap: 9px; }
.win-dots i { width: 13px; height: 13px; border-radius: 50%; display: block; }
.win-dots .r { background: #ff5f57; } .win-dots .y { background: #febc2e; } .win-dots .g { background: #28c840; }
.win-url { font-family: "JBM", monospace; font-size: 19px; color: var(--fg1); background: #0a0d12; border: 1px solid rgba(236,234,226,0.1); padding: 7px 26px; border-radius: 8px; display: flex; align-items: center; gap: 10px; }
.lock-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--solana); box-shadow: 0 0 10px var(--solana); }
.win-pill { font-family: "JBM", monospace; font-size: 16px; color: var(--solana); border: 1px solid rgba(20,241,149,0.38); background: rgba(20,241,149,0.1); padding: 5px 14px; border-radius: 999px; }
.win-body { flex: 1; padding: 40px 48px; position: relative; overflow: hidden; }
.cursor { position: absolute; z-index: 20; filter: drop-shadow(0 6px 14px rgba(0,0,0,0.7)); pointer-events: none; }

/* Scene 2: Live Search Demo */
.s2-head { font-family: "NR", serif; font-size: 50px; margin-bottom: 22px; color: var(--fg); display: flex; justify-content: space-between; align-items: baseline; }
.s2-head span { font-family: "JBM", monospace; font-size: 19px; color: var(--solana); }
.searchbox { display: flex; align-items: center; background: #0b0d10; border: 2px solid var(--solana); border-radius: 14px; padding: 18px 26px; font-size: 32px; color: var(--fg); box-shadow: 0 0 32px rgba(20,241,149,0.14); margin-bottom: 28px; }
.typed { font-family: "JBM", monospace; color: var(--fg); display: inline-flex; align-items: center; overflow: hidden; white-space: nowrap; width: 0ch; border-right: 3px solid var(--solana); }
.s2-rows { display: grid; gap: 14px; }
.s2-row { display: grid; grid-template-columns: 260px 1fr auto; gap: 24px; align-items: center; padding: 20px 26px; border-radius: 12px; background: #161b23; border: 1px solid rgba(236,234,226,0.12); opacity: 0; }
.s2-row strong { font-family: "NR", serif; font-size: 32px; color: var(--fg); }
.s2-row span { font-size: 24px; color: var(--fg1); }
.s2-tag { font-family: "JBM", monospace; font-size: 16px; color: var(--solana); background: rgba(20,241,149,0.12); border: 1px solid rgba(20,241,149,0.3); padding: 5px 12px; border-radius: 999px; }

/* Scene 3: Live Decoder Demo */
.dec-label { font-family: "JBM", monospace; font-size: 18px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--fg2); margin-bottom: 14px; display: flex; justify-content: space-between; }
.dec-input { background: #0b0d10; border: 1px solid rgba(236,234,226,0.16); border-radius: 12px; padding: 22px 26px; font-size: 27px; color: var(--fg1); line-height: 1.45; margin-bottom: 30px; opacity: 0; }
.dec-out { background: #141922; border: 1px solid rgba(20,241,149,0.3); border-radius: 14px; padding: 34px 36px; font-size: 34px; line-height: 2.35; color: var(--fg); }
.tok { display: inline-flex; flex-direction: column; align-items: flex-start; vertical-align: baseline; margin: 0 4px; position: relative; }
.tok b { font-weight: 600; padding: 2px 10px; border-radius: 7px; border-bottom: 3px solid transparent; transition: all 0.2s; line-height: 1.25; }
.tok small { font-family: "JBM", monospace; font-size: 16px; line-height: 1.15; margin-top: 4px; opacity: 0; white-space: nowrap; }
.tok.ok b { color: #eceae2; }
.tok.warn b { color: #eceae2; }

/* Scene 4: Worth Checking Panel */
.chk-wrap { width: 1240px; text-align: left; }
.chk-panel { background: #131820; border: 2px solid var(--caution); border-radius: 18px; padding: 40px 48px; box-shadow: 0 36px 90px rgba(0,0,0,0.72), 0 0 60px rgba(245,158,11,0.1); }
.chk-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; }
.chk-head h3 { font-family: "NR", serif; font-size: 56px; color: var(--fg); }
.chk-safe { font-family: "JBM", monospace; font-size: 19px; color: var(--solana); background: rgba(20,241,149,0.1); border: 1px solid rgba(20,241,149,0.38); padding: 9px 18px; border-radius: 999px; }
.chk-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.chk-item { background: #0c1016; border: 1px solid rgba(236,234,226,0.14); border-radius: 14px; padding: 24px 28px; opacity: 0; }
.chk-item b { display: block; font-family: "JBM", monospace; font-size: 19px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--caution); margin-bottom: 8px; }
.chk-item p { font-size: 24px; line-height: 1.38; color: var(--fg1); }

/* Scene 5: Live Entry Card */
.entry-card { width: 1220px; background: #131820; border: 1px solid rgba(236,234,226,0.2); border-radius: 20px; padding: 52px 60px; text-align: left; box-shadow: 0 50px 120px rgba(0,0,0,0.78); }
.entry-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
.entry-word { font-family: "NR", serif; font-size: 98px; line-height: 1; color: var(--fg); }
.entry-word span { color: var(--caution); margin-left: 10px; }
.badge-risk { font-family: "JBM", monospace; font-size: 20px; color: var(--caution); border: 1px solid rgba(245,158,11,0.5); background: rgba(245,158,11,0.12); padding: 9px 20px; border-radius: 999px; }
.entry-meta { font-family: "JBM", monospace; font-size: 22px; color: var(--fg2); margin-bottom: 30px; }
.entry-def { font-size: 32px; line-height: 1.4; color: var(--fg); margin-bottom: 26px; }
.entry-quote { border-left: 4px solid var(--solana); padding: 12px 24px; font-family: "NR", serif; font-style: italic; font-size: 30px; color: var(--fg1); margin-bottom: 28px; }
.entry-tags { display: flex; gap: 14px; flex-wrap: wrap; }
.entry-tags span { font-family: "JBM", monospace; font-size: 18px; color: var(--solana); background: rgba(20,241,149,0.1); border: 1px solid rgba(20,241,149,0.28); padding: 8px 16px; border-radius: 999px; opacity: 0; }

/* Scene 6: Guide Deck */
.guides-grid { width: 1440px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; text-align: left; }
.gcard { background: #131820; border: 1px solid rgba(236,234,226,0.16); border-radius: 16px; padding: 28px 32px; opacity: 0; display: flex; flex-direction: column; gap: 10px; }
.gcard .gm { font-family: "JBM", monospace; font-size: 17px; color: var(--solana); display: flex; justify-content: space-between; text-transform: uppercase; letter-spacing: 0.08em; }
.gcard h4 { font-family: "NR", serif; font-size: 34px; color: var(--fg); line-height: 1.15; }
.gcard p { font-size: 21px; color: var(--fg1); line-height: 1.35; }
.gcard.wide { grid-column: span 2; flex-direction: row; justify-content: space-between; align-items: center; background: rgba(20,241,149,0.08); border-color: rgba(20,241,149,0.38); }

/* Scene 7: $SOLICON Holder Review & Auto-List Demo */
.hr-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.hr-head h3 { font-family: "NR", serif; font-size: 48px; color: var(--fg); }
.hr-status { position: relative; width: 260px; height: 48px; }
.hr-badge { position: absolute; inset: 0; display: grid; place-items: center; font-family: "JBM", monospace; font-size: 18px; font-weight: 500; border-radius: 999px; letter-spacing: 0.06em; }
.hr-pend { color: var(--caution); border: 1px solid rgba(245,158,11,0.5); background: rgba(245,158,11,0.12); }
.hr-live { color: #0b0d10; background: var(--solana); box-shadow: 0 0 36px rgba(20,241,149,0.55); opacity: 0; }
.hr-card { background: #161c25; border: 2px solid rgba(236,234,226,0.18); border-radius: 16px; padding: 34px 40px; }
.hr-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
.hr-word { font-family: "NR", serif; font-size: 56px; color: var(--fg); }
.hr-count { position: relative; width: 220px; height: 42px; font-family: "JBM", monospace; font-size: 26px; font-weight: 500; color: var(--solana); text-align: right; }
.hr-count span { position: absolute; right: 0; top: 0; opacity: 0; }
.hr-def { font-size: 27px; color: var(--fg1); margin-bottom: 24px; line-height: 1.38; }
.hr-bar { height: 18px; background: rgba(236,234,226,0.12); border-radius: 999px; overflow: hidden; margin-bottom: 30px; }
.hr-fill { height: 100%; width: 60%; background: linear-gradient(90deg, #0fa96f, var(--solana)); border-radius: 999px; box-shadow: 0 0 24px rgba(20,241,149,0.5); }
.hr-foot { display: flex; justify-content: space-between; align-items: center; }
.hr-note { font-family: "JBM", monospace; font-size: 20px; color: var(--fg2); }
.hr-btn { font-family: "PJS", sans-serif; font-weight: 600; font-size: 24px; background: var(--solana); color: #0b0d10; border: none; padding: 16px 34px; border-radius: 12px; box-shadow: 0 10px 30px rgba(20,241,149,0.3); }
.hr-toast { margin-top: 22px; background: rgba(20,241,149,0.12); border: 1px solid var(--solana); color: #eceae2; border-radius: 12px; padding: 18px 26px; font-size: 24px; opacity: 0; }
.hr-toast b { color: var(--solana); }

/* Scene 8: Diagonal Page-Turn Dark -> Light + Phone */
.s8-stage { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 60px; padding-bottom: 60px; }
.desk-wrap { width: 1080px; height: 640px; position: relative; border-radius: 18px; overflow: hidden; border: 1px solid rgba(236,234,226,0.24); box-shadow: 0 46px 120px rgba(0,0,0,0.8); }
.theme-layer { position: absolute; inset: 0; padding: 48px 54px; display: flex; flex-direction: column; justify-content: space-between; }
.theme-dark { background: #0d1117; color: #eceae2; }
.theme-light { background: #f4efe6; color: #161614; clip-path: polygon(0 0, 0 0, 0 0); }
.tl-head { display: flex; justify-content: space-between; align-items: center; }
.tl-tag { font-family: "JBM", monospace; font-size: 19px; padding: 7px 18px; border-radius: 999px; border: 1px solid currentColor; opacity: 0.75; }
.tl-title { font-family: "NR", serif; font-size: 68px; line-height: 1.05; }
.tl-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.tl-box { border-radius: 12px; padding: 24px; border: 1px solid rgba(128,128,128,0.28); }
.tl-box b { display: block; font-family: "NR", serif; font-size: 32px; margin-bottom: 6px; }
.phone { width: 320px; height: 640px; border-radius: 40px; border: 8px solid #1e242e; background: #0c1016; padding: 28px 22px; box-shadow: 0 46px 120px rgba(0,0,0,0.82); display: flex; flex-direction: column; gap: 18px; }
.phone-notch { width: 100px; height: 18px; background: #1e242e; border-radius: 999px; margin: 0 auto 8px; }
.phone-search { background: #161b23; border: 1px solid rgba(20,241,149,0.35); border-radius: 10px; padding: 12px 14px; font-family: "JBM", monospace; font-size: 15px; color: var(--fg1); }
.phone-card { background: #141922; border: 1px solid rgba(236,234,226,0.12); border-radius: 12px; padding: 18px; }
.phone-card strong { display: block; font-family: "NR", serif; font-size: 26px; color: var(--fg); margin-bottom: 4px; }
.phone-card span { font-size: 16px; color: var(--fg1); line-height: 1.35; display: block; }
.phone-off { margin-top: auto; text-align: center; font-family: "JBM", monospace; font-size: 14px; color: var(--solana); background: rgba(20,241,149,0.1); border: 1px solid rgba(20,241,149,0.32); padding: 10px; border-radius: 10px; }

@keyframes sc-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes sc-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes rise { from { opacity: 0; transform: translateY(34px); } to { opacity: 1; transform: none; } }
@keyframes pop { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: none; } }
@keyframes drift { from { transform: scale(1.02) translateX(0); } to { transform: scale(1.1) translateX(-2%); } }
@keyframes floatA { from { transform: translate(0,0); } to { transform: translate(80px, 60px); } }
@keyframes floatB { from { transform: translate(0,0); } to { transform: translate(-70px, -50px); } }
@keyframes eqPulse { from { height: 6px; } to { height: 26px; } }
@keyframes typeJito { from { width: 0ch; } to { width: 4ch; } }
@keyframes tokGreen { from { background: transparent; border-color: transparent; } to { background: rgba(20,241,149,0.16); border-color: #14f195; } }
@keyframes tokWarn { from { background: transparent; border-color: transparent; } to { background: rgba(245,158,11,0.18); border-color: #f59e0b; } }
@keyframes curS2 { 0% { opacity: 0; transform: translate(920px, 340px); } 18% { opacity: 1; transform: translate(260px, 128px); } 55% { opacity: 1; transform: translate(260px, 128px); } 82% { opacity: 1; transform: translate(240px, 286px); } 90% { transform: translate(240px, 286px) scale(0.86); } 100% { opacity: 1; transform: translate(240px, 286px); } }
@keyframes curS7 { 0% { opacity: 0; transform: translate(820px, 100px); } 30% { opacity: 1; transform: translate(1170px, 430px); } 40% { transform: translate(1170px, 430px) scale(0.84); } 52% { transform: translate(1170px, 430px); } 68% { transform: translate(1170px, 430px) scale(0.84); } 80% { opacity: 1; transform: translate(1170px, 430px); } 100% { opacity: 0; transform: translate(1170px, 430px); } }
@keyframes btnPress { 0% { transform: scale(1); } 40% { transform: scale(0.93); filter: brightness(1.18); } 100% { transform: scale(1); } }
@keyframes barFill { 0% { width: 60%; } 48% { width: 80%; } 100% { width: 100%; } }
@keyframes wipeLight { from { clip-path: polygon(0 0, 0 0, 0 0); } to { clip-path: polygon(0 0, 240% 0, 0 240%); } }
@keyframes flashCount { 0% { opacity: 0; transform: translateY(8px); } 18% { opacity: 1; transform: none; } 82% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-8px); } }
@keyframes holdCount { 0% { opacity: 0; transform: translateY(8px); } 25% { opacity: 1; transform: none; } 100% { opacity: 1; transform: none; } }

${sceneCss}
${subCss}

/* s1 */
.s1-logo { animation: ${A("s1-open", "pop", 0.65, 0.1)}; }
.s1-title { animation: ${A("s1-open", "rise", 0.65, 0.55)}; }
.s1-kick { animation: ${A("s1-open", "rise", 0.55, 0.95)}; }

/* s2 */
.s2-win { animation: ${A("s2-search", "pop", 0.6, 0.05)}; }
.s2-typed { animation: typeJito 0.9s steps(4, end) ${(S["s2-search"].start + 1.05).toFixed(3)}s both; }
.s2-cur { animation: curS2 3.8s cubic-bezier(.22,1,.36,1) ${(S["s2-search"].start + 0.3).toFixed(3)}s both; }
${[0, 1, 2, 3].map((i) => `.s2-r${i} { animation: ${A("s2-search", "rise", 0.45, 2.0 + i * 0.2)}; }`).join("\n")}
.s2-r0-hi { animation: ${A("s2-search", "rise", 0.45, 2.0)}, tokGreen 0.35s ease ${(S["s2-search"].start + 3.65).toFixed(3)}s forwards; }

/* s3 */
.s3-win { animation: ${A("s3-decoder", "pop", 0.55, 0.05)}; }
.s3-in { animation: ${A("s3-decoder", "rise", 0.45, 0.25)}; }
${["t0", "t1", "t2", "t3", "t4", "t5"].map((t, i) => `
.${t} b { animation: ${i >= 3 ? "tokWarn" : "tokGreen"} 0.32s ease ${(S["s3-decoder"].start + 1.05 + i * 0.52).toFixed(3)}s forwards; }
.${t} small { animation: ${A("s3-decoder", "rise", 0.3, 1.15 + i * 0.52)}; }`).join("\n")}

/* s4 */
.s4-panel { animation: ${A("s4-checks", "pop", 0.55, 0.05)}; }
${[0, 1, 2, 3].map((i) => `.s4-i${i} { animation: ${A("s4-checks", "rise", 0.48, 0.4 + i * 0.58)}; }`).join("\n")}

/* s5 */
.s5-card { animation: ${A("s5-entry", "pop", 0.6, 0.08)}; }
${[0, 1, 2, 3].map((i) => `.s5-tag${i} { animation: ${A("s5-entry", "rise", 0.4, 1.2 + i * 0.18)}; }`).join("\n")}

/* s6 */
${[0, 1, 2, 3, 4].map((i) => `.s6-c${i} { animation: ${A("s6-guides", "rise", 0.48, 0.18 + i * 0.34)}; }`).join("\n")}

/* s7 */
.s7-win { animation: ${A("s7-holders", "pop", 0.55, 0.05)}; }
.s7-cur { animation: curS7 4.2s cubic-bezier(.22,1,.36,1) ${(S["s7-holders"].start + 0.6).toFixed(3)}s both; }
.s7-btn { animation: btnPress 0.35s ease ${(S["s7-holders"].start + 2.25).toFixed(3)}s both, btnPress 0.35s ease ${(S["s7-holders"].start + 3.45).toFixed(3)}s both; }
.s7-fill { animation: barFill 1.5s cubic-bezier(.22,1,.36,1) ${(S["s7-holders"].start + 2.3).toFixed(3)}s both; }
.s7-c3 { animation: flashCount 1.4s ease ${(S["s7-holders"].start + 0.9).toFixed(3)}s both; }
.s7-c4 { animation: flashCount 1.15s ease ${(S["s7-holders"].start + 2.32).toFixed(3)}s both; }
.s7-c5 { animation: holdCount 0.45s ease ${(S["s7-holders"].start + 3.5).toFixed(3)}s both; }
.s7-pend { animation: sc-out 0.25s ease ${(S["s7-holders"].start + 3.65).toFixed(3)}s forwards; }
.s7-live { animation: ${A("s7-holders", "pop", 0.42, 3.7)}; }
.s7-toast { animation: ${A("s7-holders", "rise", 0.48, 3.9)}; }

/* s8 */
.s8-desk { animation: ${A("s8-themes", "rise", 0.6, 0.05)}; }
.s8-light { animation: wipeLight 1.3s cubic-bezier(.22,1,.36,1) ${(S["s8-themes"].start + 1.15).toFixed(3)}s both; }
.s8-phone { animation: ${A("s8-themes", "rise", 0.65, 0.45)}; }

/* s9 */
.s9-logo { animation: ${A("s9-close", "pop", 0.65, 0.08)}; }
.s9-title { animation: ${A("s9-close", "rise", 0.6, 0.45)}; }
.s9-url { font-size: 44px; color: var(--solana); letter-spacing: 0.08em; text-transform: none; animation: ${A("s9-close", "rise", 0.6, 0.72)}; }
.s9-note { animation: ${A("s9-close", "rise", 0.55, 0.98)}; font-size: 20px; }
</style></head><body>
<div class="bg"></div><div class="glow-a"></div><div class="glow-b"></div><div class="scrim"></div>
<div class="brand">${logo(54)}<span class="wm">Solicon</span></div>
<div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>

<!-- S1: Open -->
<div class="sc sc-s1-open"><div class="center">
  <div class="s1-logo" style="filter:drop-shadow(0 30px 70px rgba(0,0,0,0.85))">${logo(300)}</div>
  <h2 class="serif s1-title">Crypto slang, <em>in plain English.</em></h2>
  <div class="kick s1-kick">216 terms · Live decoder · 12 guides · $SOLICON</div>
</div></div>

<!-- S2: Live Search Demo -->
<div class="sc sc-s2-search"><div class="center">
  <div class="s2-win">${winChrome("solicon.site/dictionary", `
    <div class="cursor s2-cur">${cursorSvg}</div>
    <div class="s2-head">Dictionary <span>216 entries · 9 ecosystems</span></div>
    <div class="searchbox"><span style="color:var(--fg2);margin-right:16px">⌕</span><span class="typed s2-typed">jito</span></div>
    <div class="s2-rows">
      <div class="s2-row s2-r0 s2-r0-hi"><strong>jito tip</strong><span>Optional SOL tip to prioritize a transaction or bundle</span><span class="s2-tag">Solana Native</span></div>
      <div class="s2-row s2-r1"><strong>MEV</strong><span>Value extracted by reordering or inserting transactions</span><span class="s2-tag">Multi-Chain</span></div>
      <div class="s2-row s2-r2"><strong>priority fee</strong><span>Extra compute fee paid to land faster in a block</span><span class="s2-tag">Solana Native</span></div>
      <div class="s2-row s2-r3"><strong>sandwich</strong><span>Front-run + back-run attack around a swap</span><span class="s2-tag" style="color:var(--caution);border-color:rgba(245,158,11,0.4);background:rgba(245,158,11,0.1)">† Risk</span></div>
    </div>
  `)}</div>
</div></div>

<!-- S3: Live Word-by-Word Decoder Demo -->
<div class="sc sc-s3-decoder"><div class="center">
  <div class="s3-win">${winChrome("solicon.site/decoder", `
    <div class="dec-label"><span>Pasted post</span><span style="color:var(--solana)">100% local · runs in your browser</span></div>
    <div class="dec-input s3-in">Careful ser — always check the CA before you ape. That launch is 38% bundled (possible honeypot) and recruiting exit liquidity.</div>
    <div class="dec-label"><span>Word-by-word reading</span><span>Live inline glosses</span></div>
    <div class="dec-out">
      Careful <span class="tok ok t0"><b>ser</b><small style="color:var(--solana)">sir</small></span> — always check the
      <span class="tok ok t1"><b>CA</b><small style="color:var(--solana)">token address</small></span> before you
      <span class="tok ok t2"><b>ape</b><small style="color:var(--solana)">buy without research</small></span>.
      That launch is 38% <span class="tok warn t3"><b>bundled</b><small style="color:var(--caution)">insider launch buys</small></span>
      (possible <span class="tok warn t4"><b>honeypot</b><small style="color:var(--caution)">cannot sell</small></span>)
      and recruiting <span class="tok warn t5"><b>exit liquidity</b><small style="color:var(--caution)">late buyers dumped on</small></span>.
    </div>
  `)}</div>
</div></div>

<!-- S4: Worth Checking Panel -->
<div class="sc sc-s4-checks"><div class="center">
  <div class="chk-wrap">
    <div class="chk-panel s4-panel">
      <div class="chk-head">
        <h3>Worth checking</h3>
        <span class="chk-safe">Text never leaves your device</span>
      </div>
      <div class="chk-grid">
        <div class="chk-item s4-i0"><b>Addresses</b><p>Flags Solana, EVM, and Bitcoin addresses so you compare every character.</p></div>
        <div class="chk-item s4-i1"><b>Links</b><p>Warns that claim and mint links are the top wallet-drainer vector.</p></div>
        <div class="chk-item s4-i2"><b>Tickers</b><p>Reminds readers that tickers are not unique — anyone can copy one.</p></div>
        <div class="chk-item s4-i3"><b>Risk vocabulary</b><p>Highlights caution terms inline: bundled, honeypot, exit liquidity, rug pull.</p></div>
      </div>
    </div>
  </div>
</div></div>

<!-- S5: Live Dictionary Entry Card -->
<div class="sc sc-s5-entry"><div class="center">
  <div class="entry-card s5-card">
    <div class="entry-top">
      <div class="entry-word">rug pull<span>†</span></div>
      <span class="badge-risk">† Caution · Security &amp; Risk</span>
    </div>
    <div class="entry-meta">/rʌɡ pʊl/ · noun · Multi-Chain · also: rug, rugged, rugpull</div>
    <div class="entry-def">When a project’s developers or insiders abruptly drain liquidity, dump their supply, or abandon the contract, leaving holders with worthless tokens.</div>
    <div class="entry-quote">“Devs pulled the LP three minutes after launch — textbook rug pull.”</div>
    <div class="entry-tags">
      <span class="s5-tag0">honeypot</span>
      <span class="s5-tag1">exit liquidity</span>
      <span class="s5-tag2">burn LP</span>
      <span class="s5-tag3">bundled</span>
    </div>
  </div>
</div></div>

<!-- S6: Sourced Guides Deck -->
<div class="sc sc-s6-guides"><div class="center">
  <div class="kick" style="margin-bottom:6px">Encyclopedia · 12 short guides · primary sources cited</div>
  <div class="guides-grid">
    <div class="gcard s6-c0"><div class="gm"><span>Solana</span><span>4 min read</span></div><h4>Slots, Epochs &amp; Alpenglow</h4><p>How Solana keeps time and settles blocks fast.</p></div>
    <div class="gcard s6-c1"><div class="gm"><span>Solana</span><span>5 min read</span></div><h4>MEV, Jito Bundles &amp; Priority Fees</h4><p>How transaction ordering and tips work on chain.</p></div>
    <div class="gcard s6-c2"><div class="gm"><span>Memecoins</span><span>5 min read</span></div><h4>Anatomy of a Memecoin Launch</h4><p>Bonding curves, graduation, LP burns, and snipers.</p></div>
    <div class="gcard s6-c3"><div class="gm"><span>Ethereum &amp; Perps</span><span>4 min read</span></div><h4>Rollups, Blobs &amp; Funding Rates</h4><p>Why L2 fees dropped and how perpetual swaps stay pegged.</p></div>
    <div class="gcard wide s6-c4">
      <div><h4>Every guide lists its sources &amp; last-checked date.</h4><p>Read online or saved offline as a PWA — zero login required.</p></div>
      <span class="s2-tag" style="font-size:20px;padding:10px 22px">12 guides live</span>
    </div>
  </div>
</div></div>

<!-- S7: $SOLICON Holder Review & Auto-List Demo -->
<div class="sc sc-s7-holders"><div class="center">
  <div class="s7-win">${winChrome("solicon.site/token", `
    <div class="cursor s7-cur">${cursorSvg}</div>
    <div class="hr-head">
      <h3>$SOLICON holder review queue</h3>
      <div class="hr-status">
        <div class="hr-badge hr-pend s7-pend">PENDING REVIEW</div>
        <div class="hr-badge hr-live s7-live">✓ AUTO-LISTED</div>
      </div>
    </div>
    <div class="hr-card">
      <div class="hr-top">
        <div class="hr-word">trenches</div>
        <div class="hr-count">
          <span class="s7-c3">3 / 5 votes</span>
          <span class="s7-c4">4 / 5 votes</span>
          <span class="s7-c5">5 / 5 votes</span>
        </div>
      </div>
      <div class="hr-def">The fast-moving, high-risk arena of newly launched memecoins and micro-cap DEX pairs.</div>
      <div class="hr-bar"><div class="hr-fill s7-fill"></div></div>
      <div class="hr-foot">
        <span class="hr-note">Verified via Ed25519 signature + on-chain $SOLICON balance</span>
        <button class="hr-btn s7-btn">Approve entry</button>
      </div>
    </div>
    <div class="hr-toast s7-toast"><b>Listed automatically!</b> “trenches” hit 5/5 $SOLICON holder approvals and is now live in the dictionary.</div>
  `)}</div>
</div></div>

<!-- S8: Diagonal Page-Turn Dark -> Light + Phone -->
<div class="sc sc-s8-themes">
  <div class="s8-stage">
    <div class="desk-wrap s8-desk">
      <div class="theme-layer theme-dark">
        <div class="tl-head"><div class="lock">${logo(52)}<span class="wm" style="font-size:38px">Solicon</span></div><span class="tl-tag">Obsidian Terminal</span></div>
        <div class="tl-title">Crypto slang,<br><span style="color:#14f195;font-style:italic;font-weight:400">in plain English.</span></div>
        <div class="tl-row">
          <div class="tl-box"><b>216 Terms</b><span style="opacity:.7">Search across 9 chains</span></div>
          <div class="tl-box"><b>Offline PWA</b><span style="opacity:.7">Saved on your device</span></div>
        </div>
      </div>
      <div class="theme-layer theme-light s8-light">
        <div class="tl-head"><div class="lock">${logo(52)}<span class="wm" style="font-size:38px;color:#161614">Solicon</span></div><span class="tl-tag">Archival Folio</span></div>
        <div class="tl-title">Crypto slang,<br><span style="color:#0b6f4c;font-style:italic;font-weight:400">in plain English.</span></div>
        <div class="tl-row">
          <div class="tl-box"><b>216 Terms</b><span style="opacity:.7">Search across 9 chains</span></div>
          <div class="tl-box"><b>Offline PWA</b><span style="opacity:.7">Saved on your device</span></div>
        </div>
      </div>
    </div>
    <div class="phone s8-phone">
      <div class="phone-notch"></div>
      <div style="display:flex;align-items:center;gap:10px">${logo(34)}<span class="wm" style="font-size:26px">Solicon</span></div>
      <div class="phone-search">⌕ Look up 216 terms…</div>
      <div class="phone-card"><strong>jito tip</strong><span>Optional SOL tip to prioritize a bundle.</span></div>
      <div class="phone-card"><strong>rug pull <span style="color:var(--caution);display:inline">†</span></strong><span>Devs drain liquidity and abandon holders.</span></div>
      <div class="phone-card"><strong>decoder</strong><span>Paste a post, decode inline.</span></div>
      <div class="phone-off">● Saved for offline reading</div>
    </div>
  </div>
</div>

<!-- S9: Close -->
<div class="sc sc-s9-close"><div class="center">
  <div class="s9-logo" style="filter:drop-shadow(0 28px 64px rgba(0,0,0,0.85))">${logo(280)}</div>
  <h2 class="serif s9-title">Solicon</h2>
  <div class="kick s9-url">solicon.site</div>
  <div class="kick s9-note">$SOLICON · 216 terms · 12 guides · Holder-reviewed auto-listing</div>
</div></div>

${SCENES.map((s) => `<div class="sub sub-${s.id}">${esc(s.line)}</div>`).join("")}
</body></html>`;

const browser = await launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));

const frames = Math.round(TOTAL * FPS);
const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", BUILD + "motion.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((ok, fail) => ff.on("close", (c) => (c === 0 ? ok() : fail(new Error(`ffmpeg exited ${c}`)))));
const thumbAt = Math.round((S["s3-decoder"].start + S["s3-decoder"].dur - 1.0) * FPS);
for (let f = 0; f < frames; f++) {
  await page.evaluate((ms) => document.getAnimations().forEach((a) => { a.currentTime = ms; }), (f / FPS) * 1000);
  const jpg = await page.screenshot({ type: "jpeg", quality: 92 });
  if (!ff.stdin.write(jpg)) await new Promise((ok) => ff.stdin.once("drain", ok));
  if (f === thumbAt) await page.screenshot({ path: DIR + "thumb.jpg", type: "jpeg", quality: 88 });
  if (f % 150 === 0) console.log(`frame ${f}/${frames}`);
}
ff.stdin.end();
await done;
await browser.close();
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", DIR + "thumb.jpg", "-vf", "scale=320:-2", DIR + "thumb.jpg"]);
console.log(`motion.mp4: ${frames} frames, ${TOTAL.toFixed(1)} s`);
