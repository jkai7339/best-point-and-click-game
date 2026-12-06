// 灯塔守夜人 · audio.js — one job: every sound, synthesized live with
// WebAudio. No audio files, no network: the game ships zero sound assets.
let ctx = null;
let master = null;
let wavesStarted = false;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
  return ctx;
}

// Call from the first user gesture; browsers block audio before one.
export function unlockAudio() {
  const c = ensureCtx();
  if (c && c.state === 'suspended') c.resume();
  startWaves();
}

function tone(freq, dur, type = 'sine', vol = 0.2, when = 0) {
  const c = ensureCtx();
  if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playClick() { tone(660, 0.07, 'triangle', 0.12); }
export function playPickup() { tone(523, 0.1, 'sine', 0.2); tone(784, 0.14, 'sine', 0.2, 0.08); }
export function playStep() { tone(180, 0.05, 'square', 0.05); }
export function playDoor() { tone(140, 0.25, 'sawtooth', 0.08); tone(90, 0.3, 'sawtooth', 0.08, 0.1); }
export function playFlint() { tone(2400, 0.05, 'square', 0.1); tone(1800, 0.06, 'square', 0.08, 0.05); }
export function playSuccess() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'sine', 0.2, i * 0.11));
}
export function playIgnite() {
  tone(220, 0.5, 'sawtooth', 0.12);
  tone(440, 0.7, 'sine', 0.18, 0.15);
  tone(880, 0.9, 'sine', 0.15, 0.35);
}

// Looping sea wash: filtered noise, very quiet, started once.
function startWaves() {
  const c = ensureCtx();
  if (!c || wavesStarted) return;
  wavesStarted = true;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const g = c.createGain();
  g.gain.value = 0.045;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(g.gain);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start();
  lfo.start();
}
