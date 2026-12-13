// Synthesised sound: no audio files. A tiny WebAudio kit — cast whoosh,
// plop, nibble ticks, the reel's ratchet, a catch chime arpeggio, and a
// soft dawn pad with birdsong chirps while you wait for a bite.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startPad();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;

function tone(freq, dur, type = "sine", vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, filterFreq, delay = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  filter.Q.value = 0.9;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  cast: () => noise(0.45, 0.16, 500, 0, 2400),
  plop: () => { tone(420, 0.18, "sine", 0.22, 110); noise(0.14, 0.1, 900); },
  nibble: () => tone(880, 0.07, "triangle", 0.1, 660),
  bite: () => { tone(1180, 0.12, "square", 0.08); tone(1560, 0.16, "square", 0.08, null, 0.1); },
  hook: () => { noise(0.2, 0.14, 1800, 0, 600); tone(300, 0.2, "triangle", 0.16, 520); },
  reelTick: () => tone(1900 + Math.random() * 300, 0.03, "square", 0.035),
  surge: () => noise(0.5, 0.13, 700, 0, 2400),
  snap: () => { noise(0.12, 0.25, 3200, 0, 500); tone(180, 0.4, "sawtooth", 0.1, 60, 0.03); },
  splash: () => noise(0.4, 0.18, 1100, 0, 500),
  coin: () => { tone(1320, 0.09, "square", 0.07); tone(1760, 0.18, "square", 0.07, null, 0.07); },
  buy: () => { tone(880, 0.1, "triangle", 0.14); tone(1174, 0.14, "triangle", 0.14, null, 0.09); tone(1568, 0.22, "triangle", 0.14, null, 0.18); },
  catchJingle: (rarity) => {
    const base = [523, 659, 784, 1046, 1318];
    const n = 3 + rarity;
    for (let i = 0; i < n; i++) tone(base[i], 0.34, "triangle", 0.16, null, i * 0.11);
    if (rarity >= 3) tone(2093, 0.7, "sine", 0.14, null, 0.55);
  },
  dayEnd: () => { [392, 523, 659].forEach((f, i) => tone(f, 0.6, "triangle", 0.14, null, i * 0.22)); },
  bird: () => {
    const f = 2400 + Math.random() * 1200;
    tone(f, 0.09, "sine", 0.045, f * 1.35);
    tone(f * 1.1, 0.08, "sine", 0.04, f * 0.9, 0.13);
  },
};

function startPad() {
  // Two detuned triangles on a slow dawn chord, very quiet, plus a
  // filtered-noise water wash. Birds are triggered from the game loop.
  const chord = [196, 246.9, 293.7];
  for (const f of chord) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = f;
    gain.gain.value = 0.016;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07 + Math.random() * 0.05;
    lfoGain.gain.value = 0.007;
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(master);
    osc.start();
    lfo.start();
  }
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = last * 0.96 + (Math.random() * 2 - 1) * 0.04; data[i] = last * 2.4; }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  src.connect(filter).connect(gain).connect(master);
  src.start();
}
