// scripts/generateSounds.js
const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SAMPLE_RATE = 22050;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

/* ================================================================ *
 *  Shared building blocks
 * ================================================================ */

// Play a single tone with optional harmonics into an output buffer.
function addTone(out, startSample, durationSec, freq, amp = 0.3, decayRate = 6, harmonic = 0.25) {
  const n = out.length;
  const end = Math.min(n, startSample + Math.floor(durationSec * SAMPLE_RATE));
  for (let i = startSample; i < end; i++) {
    const t = (i - startSample) / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.005);
    const env = attack * Math.exp(-t * decayRate);
    out[i] +=
      (Math.sin(2 * Math.PI * freq * t) +
        harmonic * Math.sin(2 * Math.PI * freq * 2 * t) +
        harmonic * 0.4 * Math.sin(2 * Math.PI * freq * 3 * t)) *
      env *
      amp;
  }
}

// Firework "pop": low thud + crackle + sparkle shimmer.
function addFireworkPop(out, startSample, pitch = 70, amp = 0.45) {
  const n = out.length;
  for (let i = startSample; i < n; i++) {
    const t = (i - startSample) / SAMPLE_RATE;
    const thud = Math.sin(2 * Math.PI * pitch * t) * Math.exp(-t * 14) * amp;
    const crackle = (Math.random() * 2 - 1) * Math.exp(-t * 22) * amp * 0.7;
    const sparkle =
      Math.sin(2 * Math.PI * (1500 + Math.random() * 1400) * t) *
      Math.exp(-t * 34) *
      amp *
      0.35;
    out[i] += thud + crackle + sparkle;
  }
}

/* ================================================================ *
 *  1. WATER POUR — flowing noise + rising glass bubbles
 *     Used when revealing a new word row.
 * ================================================================ */
function makeWaterPour(duration = 1.1) {
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);
  let lp = 0;
  let hp = 0;
  let prev = 0;
  let phase = 0;
  let bubbleFreq = 420;
  let bubbleAmp = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const white = Math.random() * 2 - 1;
    lp += 0.14 * (white - lp);
    hp = 0.92 * (hp + lp - prev);
    prev = lp;

    if (Math.random() < 0.00055) {
      bubbleFreq = 340 + Math.random() * 320 + t * 220;
      bubbleAmp = 0.25 + Math.random() * 0.2;
    }
    bubbleFreq *= 1.00045;
    bubbleAmp *= 0.9975;
    phase += (2 * Math.PI * bubbleFreq) / SAMPLE_RATE;

    const fadeIn = Math.min(1, t / 0.06);
    const fadeOut = Math.min(1, (duration - t) / 0.1);
    const env = fadeIn * fadeOut;

    out[i] = env * (hp * 0.65 + Math.sin(phase) * bubbleAmp);
  }
  return out;
}

/* ================================================================ *
 *  2. BALL DROP — crisp glassy tile tap
 *     Used when a wheel tile is selected.
 * ================================================================ */
function makeBallDrop() {
  const duration = 0.14;
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 30);
    const tone =
      0.55 * Math.sin(2 * Math.PI * 880 * t) +   // A5
      0.3 * Math.sin(2 * Math.PI * 1320 * t) +   // E6 (fifth)
      0.15 * Math.sin(2 * Math.PI * 1760 * t) +  // A6 (octave)
      0.15 * (Math.random() * 2 - 1) * Math.exp(-t * 160);
    out[i] = env * tone * 0.7;
  }
  return out;
}

/* ================================================================ *
 *  3. BONUS ACCEPT — soft rising "pop"
 *     Used for bonus word accepted / bonus jar added.
 * ================================================================ */
function makeBonusAccept() {
  const duration = 0.09;
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const f = 380 + (t / duration) * 300;      // rises 380 → 680 Hz
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    out[i] = Math.sin(phase) * Math.exp(-t * 34) * 0.5;
  }
  return out;
}

/* ================================================================ *
 *  4. WORD FOUND — WOW-style word-found chime
 *     Ascending major triad C-E-G with a soft echo tail.
 * ================================================================ */
function makeWordFound() {
  const notes = [523.25, 659.25, 783.99];      // C5, E5, G5
  const duration = 0.75;
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);

  notes.forEach((freq, idx) => {
    const start = Math.floor(idx * 0.09 * SAMPLE_RATE);
    addTone(out, start, 0.5, freq, 0.28, 7.5, 0.22);
  });

  // Soft trailing echo — gives the "ring"
  notes.forEach((freq, idx) => {
    const start = Math.floor((idx * 0.09 + 0.2) * SAMPLE_RATE);
    addTone(out, start, 0.45, freq, 0.11, 9, 0.1);
  });

  return out;
}

/* ================================================================ *
 *  5. LEVEL WIN — bright victory fanfare
 *     C-E-G-C arpeggio with final "ta-da" chord hit.
 * ================================================================ */
function makeWinFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C-E-G-C
  const duration = 1.2;
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);

  notes.forEach((freq, idx) => {
    const start = Math.floor(idx * 0.11 * SAMPLE_RATE);
    addTone(out, start, 0.85, freq, 0.24, 4.5, 0.3);
  });

  // Final chord hit for "tada" feel
  const chordStart = Math.floor(0.55 * SAMPLE_RATE);
  [523.25, 659.25, 783.99, 1046.5].forEach((freq) => {
    addTone(out, chordStart, 0.6, freq, 0.14, 5, 0.2);
  });

  return out;
}

/* ================================================================ *
 *  6. MILESTONE BURST — levels 10, 20, 30 …
 *     Rising arpeggio + 3 small firework pops.
 * ================================================================ */
function makeMilestoneBurst() {
  const duration = 1.3;
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);

  [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
    addTone(out, Math.floor(idx * 0.06 * SAMPLE_RATE), 0.5, freq, 0.22, 6, 0.25);
  });

  [0.08, 0.38, 0.72].forEach((t) =>
    addFireworkPop(out, Math.floor(t * SAMPLE_RATE), 92, 0.36)
  );

  return out;
}

/* ================================================================ *
 *  7. BIG MILESTONE — levels 50, 100, 200 …
 *     Triumphant chord progression + 5 firework pops.
 * ================================================================ */
function makeBigMilestone() {
  const duration = 2.4;
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);

  const chords = [
    [523.25, 659.25, 783.99],
    [587.33, 739.99, 880.0],
    [659.25, 830.61, 987.77],
    [783.99, 987.77, 1174.66],
  ];
  chords.forEach((chord, ci) => {
    const start = Math.floor(ci * 0.3 * SAMPLE_RATE);
    chord.forEach((freq) => addTone(out, start, 0.9, freq, 0.13, 3.6, 0.28));
  });

  [0.1, 0.35, 0.7, 1.1, 1.5].forEach((t, idx) =>
    addFireworkPop(out, Math.floor(t * SAMPLE_RATE), 65 + (idx % 3) * 14, 0.42)
  );

  return out;
}

/* ================================================================ *
 *  8. FINALE — Level 5000
 *     Orchestral fanfare + strings pad + 8 pops + bubbles.
 * ================================================================ */
function makeFinale() {
  const duration = 5.5;
  const n = Math.floor(SAMPLE_RATE * duration);
  const out = new Float32Array(n);

  // Brass melody
  const melody = [
    [0.0, 523.25, 0.5],
    [0.5, 659.25, 0.5],
    [1.0, 783.99, 0.5],
    [1.5, 1046.5, 0.9],
    [2.5, 783.99, 0.4],
    [2.9, 1046.5, 0.9],
    [3.9, 1318.51, 1.4],
  ];
  melody.forEach(([start, freq, len]) => {
    addTone(out, Math.floor(start * SAMPLE_RATE), len, freq, 0.2, 2.2, 0.35);
  });

  // Strings pad (C major)
  [261.63, 329.63, 392.0, 523.25].forEach((freq) => {
    for (let i = 0; i < n; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.min(1, t / 0.4) * Math.min(1, (duration - t) / 1.4);
      out[i] += Math.sin(2 * Math.PI * freq * t) * env * 0.055;
    }
  });

  // 8 firework pops
  [0.2, 0.55, 0.9, 1.35, 1.9, 2.5, 3.1, 3.75].forEach((t, idx) =>
    addFireworkPop(out, Math.floor(t * SAMPLE_RATE), 58 + (idx % 3) * 12, 0.45)
  );

  // Bubbles
  [0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2, 3.6, 4.0, 4.3].forEach((bt) => {
    const start = Math.floor(bt * SAMPLE_RATE);
    const baseFreq = 700 + Math.random() * 500;
    for (let i = start; i < n; i++) {
      const t = (i - start) / SAMPLE_RATE;
      const f = baseFreq + t * 700;
      const env = Math.exp(-t * 12);
      out[i] += Math.sin(2 * Math.PI * f * t) * env * 0.14;
    }
  });

  return out;
}

/* ================================================================ *
 *  Generate all 8 files
 * ================================================================ */
writeWav('water_pour.wav', makeWaterPour());
writeWav('ball_drop.wav', makeBallDrop());
writeWav('bonus_accept.wav', makeBonusAccept());
writeWav('word_found.wav', makeWordFound());
writeWav('level_win.wav', makeWinFanfare());
writeWav('milestone_burst.wav', makeMilestoneBurst());
writeWav('big_milestone.wav', makeBigMilestone());
writeWav('finale.wav', makeFinale());

console.log('Generated 8 WOW-style audio assets in assets/sounds/');