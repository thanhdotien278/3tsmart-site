// Synthesised background music: 120 BPM, one bar = 2 s, so every chapter boundary must be an even number of
// seconds to land on a downbeat (keep scene durations even). No samples or external libraries, and the result is
// byte-identical on every run (noise comes from an LCG with a fixed seed).
// Usage: node music.mjs [total_seconds] [cut,cut,...] [out.wav]
import { writeFileSync } from 'node:fs';

const DUR = Number(process.argv[2] || 30);
const CUTS = (process.argv[3] || '').split(',').filter(Boolean).map(Number);
const OUT = process.argv[4] || new URL('./clips/music.wav', import.meta.url).pathname;
const SR = 44100, N = Math.ceil(DUR * SR), BAR = 2, BEAT = .5;
const L = new Float32Array(N), R = new Float32Array(N), SEND = new Float32Array(N), DUCK = new Float32Array(N);
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
let seed = 20261210; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const BARS = Math.ceil(DUR / BAR);
const inBars = (b, a, z) => b >= a && b < z;
const lastBeat = BARS - 2; // last 2 bars: only pad + arp fading out

// Am – F – C – G; the last two bars resolve on C
const PROG = [
  { pad: [57, 60, 64], bass: 45 }, { pad: [57, 60, 65], bass: 41 },
  { pad: [55, 60, 64], bass: 48 }, { pad: [55, 59, 62], bass: 43 },
];
const chordAt = b => (b >= BARS - 2 ? PROG[2] : PROG[b % 4]);

function add(i, v, pan = .5, send = 0) {
  if (i < 0 || i >= N) return;
  L[i] += v * Math.cos(pan * Math.PI / 2); // constant-power pan: centre = 0.707 per channel
  R[i] += v * Math.sin(pan * Math.PI / 2);
  if (send) SEND[i] += v * send;
}

// Kick (4 beats per bar, from bar 1 to the end) + a sidechain-style envelope that ducks the pad
for (let b = 1; b < lastBeat; b++) for (let k = 0; k < 4; k++) {
  const t0 = b * BAR + k * BEAT, s0 = Math.round(t0 * SR);
  if (b === 1 && k < 3) continue; // the kick enters on the last beat of bar 1, right before the main groove
  let ph = 0;
  for (let j = 0; j < .42 * SR; j++) {
    const t = j / SR, f = 46 + 90 * Math.exp(-t / .028);
    ph += 2 * Math.PI * f / SR;
    const env = Math.min(1, t / .002) * Math.exp(-t / .17);
    add(s0 + j, Math.sin(ph) * env * .55);
    if (s0 + j < N) DUCK[s0 + j] = Math.max(DUCK[s0 + j], Math.exp(-t / .14));
  }
}

// Pad: decaying harmonics, two slightly detuned oscillators, ducked by the kick
for (let b = 0; b < BARS; b++) {
  const { pad } = chordAt(b), t0 = b * BAR, len = BAR + .45, s0 = Math.round(t0 * SR);
  for (const m of pad) for (const det of [-.0016, .0016]) {
    const f = hz(m) * (1 + det);
    for (let j = 0; j < len * SR; j++) {
      const t = j / SR, i = s0 + j; if (i >= N) break;
      const env = Math.min(1, t / .28) * (t > BAR ? Math.max(0, 1 - (t - BAR) / .45) : 1);
      let v = 0; for (let h = 1; h <= 6; h++) v += Math.sin(2 * Math.PI * f * h * t) / Math.pow(h, 1.7);
      v *= env * .034 * (1 - .38 * DUCK[i]);
      add(i, v, det < 0 ? .38 : .62, .5);
    }
  }
}

// Bass: off-beat eighth notes (bouncy), with long held notes at the start and end
for (let b = 0; b < BARS; b++) {
  const f = hz(chordAt(b).bass);
  const notes = (b < 2 || b >= lastBeat) ? [[0, BAR + .3, .9]] : [0, 1, 2, 3].map(k => [k * BEAT + .25, .22, .07]);
  for (const [off, len, tau] of notes) {
    const s0 = Math.round((b * BAR + off) * SR);
    for (let j = 0; j < len * SR; j++) {
      const t = j / SR;
      const env = Math.min(1, t / .006) * Math.exp(-t / tau) * Math.min(1, (len - t) / .02);
      add(s0 + j, (Math.sin(2 * Math.PI * f * t) + .3 * Math.sin(4 * Math.PI * f * t) + .08 * Math.sin(6 * Math.PI * f * t)) * env * .2);
    }
  }
}

// Arp: eighth notes over the chord, two octaves, alternating left/right
for (let b = 2; b < BARS; b++) {
  const p = chordAt(b).pad, seq = [p[0] + 12, p[1] + 12, p[2] + 12, p[0] + 24, p[2] + 12, p[1] + 12, p[2] + 12, p[1] + 24];
  const fade = b >= BARS - 2 ? Math.max(.2, 1 - (b - (BARS - 2) + .5) * .4) : 1;
  seq.forEach((m, k) => {
    const f = hz(m), s0 = Math.round((b * BAR + k * BEAT / 2) * SR);
    for (let j = 0; j < .5 * SR; j++) {
      const t = j / SR, env = Math.min(1, t / .003) * Math.exp(-t / .16) * Math.min(1, (.5 - t) / .02);
      const v = (Math.sin(2 * Math.PI * f * t) + .45 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / .05) + .2 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t / .03));
      add(s0 + j, v * env * .075 * fade, k % 2 ? .7 : .3, .35);
    }
  });
}

// Hi-hat: off-beats from bar 6; extra sixteenths through the middle of the video
function hat(t0, lvl, pan) {
  const s0 = Math.round(t0 * SR); let x1 = 0, x2 = 0;
  for (let j = 0; j < .07 * SR; j++) {
    const x = rnd(), y = x - 2 * x1 + x2; x2 = x1; x1 = x; // 2nd-order high-pass
    add(s0 + j, y * Math.exp(-j / SR / .022) * lvl, pan);
  }
}
for (let b = 6; b < lastBeat; b++) for (let k = 0; k < 4; k++) {
  hat(b * BAR + k * BEAT + .25, .05, .6);
  if (inBars(b * BAR, DUR * .5, DUR * .75)) { hat(b * BAR + k * BEAT, .022, .4); hat(b * BAR + k * BEAT + .375, .018, .45); }
}

// Short riser before every chapter boundary
for (const c of CUTS) {
  const len = .7, s0 = Math.round((c - len) * SR); let lp = 0;
  for (let j = 0; j < len * SR; j++) {
    const t = j / SR / len, a = .004 + .1 * t * t; lp += a * (rnd() - lp); // opening low-pass
    add(s0 + j, lp * t * t * Math.min(1, (len * SR - j) / (.02 * SR)) * 1.2, .5, .4);
  }
}

// Schroeder reverb (4 combs + 2 all-passes per channel)
function verb(input, off) {
  const out = new Float32Array(N);
  for (const d0 of [1557, 1617, 1491, 1422]) {
    const d = d0 + off, buf = new Float32Array(d); let idx = 0, lp = 0;
    for (let i = 0; i < N; i++) { const y = buf[idx]; lp = y * .6 + lp * .4; buf[idx] = input[i] + lp * .8; idx = (idx + 1) % d; out[i] += y * .25; }
  }
  for (const d0 of [225, 556]) {
    const d = d0 + off, buf = new Float32Array(d); let idx = 0;
    for (let i = 0; i < N; i++) { const b = buf[idx], y = -out[i] + b; buf[idx] = out[i] + b * .5; idx = (idx + 1) % d; out[i] = y; }
  }
  return out;
}
const vL = verb(SEND, 0), vR = verb(SEND, 23);
let peak = 0;
for (let i = 0; i < N; i++) { L[i] += vL[i] * .3; R[i] += vR[i] * .3; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }

// Normalise the peak to -3 dBFS, write a 16-bit stereo WAV
const g = .708 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4);
}
writeFileSync(OUT, buf);
console.log(`music: ${DUR}s -> ${OUT}`);
