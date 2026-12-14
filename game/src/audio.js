/* Starwhale Harbour — procedural WebAudio sound effects (no audio files). */
"use strict";
/* ---------- procedural audio (WebAudio, no files) ---------- */
let AC = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  if (AC && AC.state === "suspended") AC.resume();
  return AC;
}
function tone(freq, dur, type, vol, slideTo, delay) {
  if (G.muted) return;
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, vol, freq) {
  if (G.muted) return;
  const ac = audio(); if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 900;
  const g = ac.createGain(); g.gain.value = vol || 0.15;
  src.connect(f).connect(g).connect(ac.destination); src.start();
}
const sfx = {
  cast()  { noiseBurst(0.35, 0.10, 1400); tone(320, 0.3, "sine", 0.05, 720); },
  plop()  { tone(420, 0.18, "sine", 0.14, 120); noiseBurst(0.12, 0.08, 600); },
  bite()  { tone(1180, 0.12, "square", 0.07); tone(1560, 0.16, "square", 0.07, null, 0.1); },
  hook()  { tone(240, 0.16, "triangle", 0.16, 520); noiseBurst(0.15, 0.12, 800); },
  reel()  { tone(1900 + Math.random() * 500, 0.03, "square", 0.025); },
  snap()  { noiseBurst(0.2, 0.2, 2400); tone(900, 0.25, "sawtooth", 0.08, 140); },
  escape(){ tone(520, 0.35, "sine", 0.1, 180); },
  coin()  { tone(1320, 0.1, "square", 0.06); tone(1760, 0.18, "square", 0.06, null, 0.08); },
  buy()   { tone(880, 0.1, "triangle", 0.12); tone(1174, 0.12, "triangle", 0.12, null, 0.09); tone(1568, 0.2, "triangle", 0.12, null, 0.18); },
  deny()  { tone(196, 0.2, "square", 0.07, 147); },
  catchJingle(rarity) {
    const base = [523, 587, 659, 784][rarity] || 523;
    [0, 4, 7, 12].forEach((semi, i) =>
      tone(base * Math.pow(2, semi / 12), 0.28, "triangle", 0.13, null, i * 0.11));
  },
  skyEvent() { [784,988,1175,1568].forEach((f,i)=>tone(f,0.32,"sine",0.12,null,i*0.13)); },
  journal() { tone(659,0.14,"triangle",0.1); tone(988,0.2,"triangle",0.1,null,0.09); },
  fanfare() { [523,659,784,1046,784,1046].forEach((f,i)=>tone(f,0.34,"triangle",0.13,null,i*0.14)); },
};

