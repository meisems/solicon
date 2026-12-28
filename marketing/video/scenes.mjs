// The Solicon animated product-demo video ad: 9 scenes (1920x1080, 30 FPS).
// Durations come from voice/durations.json (measured by voice.mjs) plus a breath, with a floor.
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const SCENES = [
  { id: "s1-open", line: "Crypto slang, in plain English. This is Solicon.", min: 4.4 },
  { id: "s2-search", line: "Search two hundred and sixteen terms across nine ecosystems, in an instant.", min: 5.2 },
  { id: "s3-decoder", line: "Paste any crypto post, and watch every slang term decode word by word, right in your browser.", min: 6.2 },
  { id: "s4-checks", line: "Worth checking flags addresses, links, tickers, and risk vocabulary — and your text never leaves your device.", min: 6.2 },
  { id: "s5-entry", line: "Every entry carries pronunciation, chain context, real examples, and a dagger mark for risk.", min: 5.4 },
  { id: "s6-guides", line: "Twelve sourced guides explain slots, Jito bundles, memecoin launches, rollups, and perps.", min: 5.6 },
  { id: "s7-holders", line: "Suggest a new term — dollar Solicon holders review and approve it, and once it hits the vote threshold, it lists automatically.", min: 6.8 },
  { id: "s8-themes", line: "Archival paper by day, obsidian terminal by night — on desktop or phone, even offline.", min: 5.4 },
  { id: "s9-close", line: "Solicon. Crypto slang, in plain English. Live at solicon dot site.", min: 5.0 },
];

const DUR = fileURLToPath(new URL("./voice/durations.json", import.meta.url));
const spoken = existsSync(DUR) ? JSON.parse(readFileSync(DUR, "utf8")) : {};
for (const s of SCENES) s.dur = Math.max(s.min, (spoken[s.id] ?? 0) + 0.85);
export const TOTAL = SCENES.reduce((t, s) => t + s.dur, 0);
export const starts = () => { let t = 0; return SCENES.map((s) => { const at = t; t += s.dur; return at; }); };
