// audio.js — tiny synthesized chimes for Twin Lanterns (no sound files).
// Every sound is a few WebAudio oscillators, created lazily on first use so
// the browser's autoplay rules are respected.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 7));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.36, 'triangle', 0.1);
}

export function playWrong() {
  tone(196, 0, 0.22, 'sawtooth', 0.07);
  tone(147, 0.08, 0.3, 'sawtooth', 0.07);
}

export function playHint() {
  tone(880, 0, 0.18, 'triangle', 0.12);
  tone(1174, 0.1, 0.26, 'triangle', 0.12);
}

export function playTick() {
  tone(1046, 0, 0.07, 'square', 0.045);
}

export function playWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.15));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.45, 'triangle', 0.13));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
