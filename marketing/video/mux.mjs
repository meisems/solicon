// Mixes the Solicon animated product-demo video with prominent upbeat background music (build/music.wav)
// and crisp neural voiceover (voice/<scene>.mp3), gently ducking music under speech so both shine.
// Writes marketing/video/solicon.mp4.
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { ROOT } from "../brand.mjs";
import { SCENES, TOTAL, starts } from "./scenes.mjs";

const DIR = ROOT + "marketing/video/";
const MOTION = DIR + "build/motion.mp4";
const MUSIC = DIR + "build/music.wav";
if (!existsSync(MOTION)) throw new Error("No build/motion.mp4: run node marketing/video/render.mjs first.");
if (!existsSync(MUSIC)) throw new Error("No build/music.wav: run node marketing/video/music.mjs first.");
const LEAD = 0.22;
const t0 = starts();
const total = TOTAL.toFixed(3);

const args = ["-loglevel", "error", "-y", "-i", MOTION];
SCENES.forEach((s) => { const f = `${DIR}voice/${s.id}.mp3`; if (!existsSync(f)) throw new Error(`Missing voice/${s.id}.mp3: run voice.mjs`); args.push("-i", f); });
args.push("-i", MUSIC);
const nV = SCENES.length, music = 1 + nV;

const voice = SCENES.map((_, i) => { const ms = Math.round((t0[i] + LEAD) * 1000); return `[${i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.18,adelay=${ms}|${ms}[v${i}]`; });
const filter = [
  ...voice,
  `${SCENES.map((_, i) => `[v${i}]`).join("")}amix=inputs=${nV}:normalize=0,asplit=2[vo][key]`,
  // Prominent, energetic background music bed with gentle ducking under the voiceover
  `[${music}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.52[mus]`,
  `[mus][key]sidechaincompress=threshold=0.05:ratio=3.5:attack=20:release=380:makeup=1[bed]`,
  `[vo][bed]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.2:LRA=9,atrim=0:${total}[a]`,
].join(";");
args.push("-filter_complex", filter, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", total, "-movflags", "+faststart", DIR + "solicon.mp4");
execFileSync("ffmpeg", args, { stdio: "inherit" });
console.log(`solicon.mp4: ${TOTAL.toFixed(1)} s, ${nV} voice lines over upbeat music bed`);
