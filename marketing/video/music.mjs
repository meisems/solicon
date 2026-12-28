// Original upbeat electronic ad groove for the Solicon product-demo video (nothing sampled):
// D minor at 108 BPM (Dm – Bb – F – C). Warm stereo chord pad, punchy sidechain-feeling bassline,
// bright synth arpeggio hook, crisp kick on 1-2-3-4 (or energetic pattern), snappy clap on 2 & 4, and 16th-note hi-hats.
// Writes marketing/video/build/music.wav (48 kHz stereo, 16-bit).
import { mkdirSync, writeFileSync } from "node:fs";
import { ROOT } from "../brand.mjs";
import { TOTAL } from "./scenes.mjs";

const SR = 48000, BPM = 108, BEAT = 60 / BPM, BAR = BEAT * 4;
const N = Math.ceil((TOTAL + 0.5) * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

const CHORDS = [
  { root: 38, pad: [50, 53, 57, 62] }, // Dm
  { root: 46, pad: [53, 58, 62, 65] }, // Bb
  { root: 41, pad: [53, 57, 60, 65] }, // F
  { root: 48, pad: [55, 60, 64, 67] }, // C
];
const chordAt = (t) => CHORDS[Math.floor(t / (BAR * 2)) % CHORDS.length];
const bars = TOTAL / BAR;
const endFade = (t) => Math.max(0, Math.min(1, (TOTAL - t) / 3.0));
let seed = 42;
const noise = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 31 - 1; };

function add(i, l, r) { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } }

// 1. Warm stereo detuned pad throughout
for (let c = 0; c * BAR * 2 < TOTAL + BAR; c++) {
  const t0 = c * BAR * 2, dur = BAR * 2, { pad } = CHORDS[c % CHORDS.length];
  const s0 = Math.floor(t0 * SR), len = Math.floor((dur + 0.8) * SR);
  const phases = pad.flatMap((_, idx) => [(idx * 0.21) % 1, (idx * 0.43) % 1, (idx * 0.71) % 1]);
  let lpL = 0, lpR = 0;
  for (let k = 0; k < len; k++) {
    const t = k / SR, abs = t0 + t;
    const env = Math.min(1, t / 0.5) * (t > dur ? Math.max(0, 1 - (t - dur) / 0.8) : 1);
    const pump = 0.68 + 0.32 * Math.sin(Math.PI * ((abs / BEAT) % 1));
    let sl = 0, sr = 0;
    pad.forEach((m, n) => {
      [-9, 0, 8].forEach((cents, d) => {
        const f = hz(m) * 2 ** (cents / 1200);
        const ph = (phases[n * 3 + d] + f * t) % 1;
        const saw = (ph * 2 - 1) * 0.6 + (1 - 4 * Math.abs(ph - 0.5)) * 0.4;
        sl += saw * (d === 0 ? 0.65 : d === 1 ? 0.4 : 0.22);
        sr += saw * (d === 0 ? 0.22 : d === 1 ? 0.4 : 0.65);
      });
    });
    lpL += (sl - lpL) * 0.085; lpR += (sr - lpR) * 0.085;
    const g = 0.045 * env * pump * endFade(abs);
    add(s0 + k, lpL * g, lpR * g);
  }
}

// 2. Driving punchy synth bassline (eighth notes) from bar 1
for (let b = 0; b < bars; b++) {
  for (let e = 0; e < 8; e++) {
    const t0 = b * BAR + e * (BEAT / 2);
    if (t0 > TOTAL - 1.5) continue;
    const oct = e === 3 || e === 7 ? 12 : 0;
    const f = hz(chordAt(t0).root + oct);
    const s0 = Math.floor(t0 * SR), len = Math.floor(BEAT * 0.46 * SR);
    let lp = 0;
    for (let k = 0; k < len; k++) {
      const t = k / SR;
      const env = Math.min(1, t / 0.008) * Math.exp(-t * 6.2);
      const raw = Math.sin(2 * Math.PI * f * t) + 0.4 * ((f * t % 1) * 2 - 1);
      lp += (raw - lp) * (0.14 + 0.25 * Math.exp(-t * 14));
      const v = lp * 0.16 * env * (e % 2 === 1 ? 0.92 : 0.72) * endFade(t0 + t);
      add(s0 + k, v, v);
    }
  }
}

// 3. Bright catchy synth arpeggio hook (16th-note pulse with stereo delay)
for (let b = 1; b < bars; b++) {
  const order = [0, 1, 2, 3, 2, 3, 1, 2, 0, 2, 3, 1, 2, 3, 2, 1];
  for (let s = 0; s < 16; s++) {
    if (b < 2 && s % 2 === 1) continue;
    const t0 = b * BAR + s * (BEAT / 4);
    if (t0 > TOTAL - 1.8) continue;
    const notes = chordAt(t0).pad;
    const m = notes[order[s]] + (s % 4 === 3 ? 24 : 12);
    const f = hz(m), len = Math.floor(0.28 * SR);
    const vel = s % 4 === 0 ? 1 : s % 2 === 0 ? 0.78 : 0.56;
    for (const [delay, gain, pan] of [[0, 1, s % 2 ? 0.3 : 0.7], [BEAT * 0.75, 0.38, s % 2 ? 0.8 : 0.2]]) {
      const s0 = Math.floor((t0 + delay) * SR);
      for (let k = 0; k < len; k++) {
        const t = k / SR;
        const env = Math.min(1, t / 0.003) * Math.exp(-t * 10.5);
        const wave = Math.sin(2 * Math.PI * f * t) + 0.45 * Math.sin(4 * Math.PI * f * t) + 0.2 * Math.sin(6 * Math.PI * f * t);
        const v = wave * 0.048 * vel * gain * env * endFade(t0 + delay + t);
        add(s0 + k, v * (1 - pan) * 1.4, v * pan * 1.4);
      }
    }
  }
}

// 4. Drums: crisp four-on-the-floor kick + snappy clap on 2 & 4 + energetic 16th hi-hats
for (let b = 0; b < bars - 0.5; b++) {
  const drop = b >= 1;
  for (let beat = 0; beat < 4; beat++) {
    const t0 = b * BAR + beat * BEAT;
    if (t0 > TOTAL - 1.2) continue;

    // Kick
    if (drop || beat % 2 === 0) {
      const s0 = Math.floor(t0 * SR), len = Math.floor(0.28 * SR); let ph = 0;
      for (let k = 0; k < len; k++) {
        const t = k / SR;
        const f = 46 + 98 * Math.exp(-t * 36);
        ph += f / SR;
        const v = Math.tanh(Math.sin(2 * Math.PI * ph) * 1.35) * Math.exp(-t * 10.5) * 0.26 * endFade(t0 + t);
        add(s0 + k, v, v);
      }
    }

    // Clap on 2 & 4
    if (drop && (beat === 1 || beat === 3)) {
      const s0 = Math.floor(t0 * SR), len = Math.floor(0.16 * SR); let bp = 0, prev = 0;
      for (let k = 0; k < len; k++) {
        const t = k / SR;
        const burst = (t < 0.01 ? 1 : 0) + (t > 0.012 && t < 0.022 ? 0.9 : 0) + Math.exp(-t * 22);
        const n = noise(); const hp = n - prev; prev = n; bp += (hp - bp) * 0.45;
        const v = bp * burst * 0.08 * endFade(t0 + t);
        add(s0 + k, v * 0.92, v * 1.08);
      }
    }

    // 16th hi-hats
    if (drop) {
      for (let h = 0; h < 4; h++) {
        const th = t0 + h * (BEAT / 4);
        const open = h === 2;
        const s1 = Math.floor(th * SR), lenH = Math.floor((open ? 0.095 : 0.04) * SR); let prev = 0;
        for (let k = 0; k < lenH; k++) {
          const t = k / SR;
          const n = noise(); const hp = n - prev; prev = n;
          const decay = open ? 28 : 88;
          const accent = open ? 0.042 : h === 0 ? 0.016 : 0.022;
          const v = hp * Math.exp(-t * decay) * accent * endFade(th + t);
          add(s1 + k, v * (h % 2 ? 0.78 : 1.15), v * (h % 2 ? 1.15 : 0.78));
        }
      }
    }
  }
}

// Short fade-in (0.4s) so the beat hits fast, then normalize to -1.5 dBFS
for (let i = 0; i < Math.min(N, SR * 0.4); i++) { const g = i / (SR * 0.4); L[i] *= g; R[i] *= g; }
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const k = peak ? 0.84 / peak : 1;
const data = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * k)) * 32767), i * 4);
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * k)) * 32767), i * 4 + 2);
}
const head = Buffer.alloc(44);
head.write("RIFF", 0); head.writeUInt32LE(36 + data.length, 4); head.write("WAVE", 8); head.write("fmt ", 12);
head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(SR, 24);
head.writeUInt32LE(SR * 4, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write("data", 36); head.writeUInt32LE(data.length, 40);
mkdirSync(ROOT + "marketing/video/build", { recursive: true });
writeFileSync(ROOT + "marketing/video/build/music.wav", Buffer.concat([head, data]));
console.log(`music.wav: ${(N / SR).toFixed(1)} s, ${BPM} BPM, D minor (upbeat electronic groove)`);
