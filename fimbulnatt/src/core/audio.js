// Lydmotor: romlig lyd (pan, avstand), våpenlyder per helt, ferdighetslyder, monster, plukk, UI, ambiens og musikk.
// Alt er syntetisert med Web Audio. Ingen lydfiler. Hendelser fra simuleringen er ren data, så lyd påvirker aldri spillogikken.
import { A, build, applyVolumes, clamp, mtof, rand, osc, nz, voice, pluck, bow, pad, kick, tom, taiko, hat, snare } from './synth.js';
import { musicStart, musicSet, musicTick } from './music.js';

const L = { on: false, x: 0, y: 0, z: 0, fx: 0, fz: 1 };
const last = {}; let started = false, vis = true, ambOn = null, ambNext = {}, hbT = 0, tpHum = null;
const cfg = { vol: 0.5, mus: 0.5, sfx: 0.5 };
let recent = [];

export function ctxReady() { return !!A.ac; }
export function initAudio(v, mus, sfxv) { setMix(v, mus, sfxv); ensure(); }
export function setVol(v) { cfg.vol = v; A.vol = v; applyVolumes(); }
export function setMix(v, m, s) { if (v != null) { cfg.vol = v; A.vol = v; } if (m != null) { cfg.mus = m; A.musV = m; } if (s != null) { cfg.sfx = s; A.sfxV = s; } applyVolumes(); }
export function setMusVol(v) { cfg.mus = v; A.musV = v; applyVolumes(); }
export function setSfxVol(v) { cfg.sfx = v; A.sfxV = v; applyVolumes(); }

function ensure() {
  if (started) { if (A.ac && A.ac.state === 'suspended' && !document.hidden) A.ac.resume(); return; }
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ac = new C({ latencyHint: 'interactive' });
    A.vol = cfg.vol; A.musV = cfg.mus; A.sfxV = cfg.sfx; build(ac, false); ambInit(); musicStart(); started = true;
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { started = false; }
}
// arm: første brukerhandling (klikk, tast eller trykk) starter lyden, som nettleserne krever
if (typeof window !== 'undefined') {
  const arm = () => { ensure(); if (started) for (const ev of ['pointerdown', 'keydown', 'touchstart']) window.removeEventListener(ev, arm, true); };
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(ev, arm, true);
  document.addEventListener('visibilitychange', () => { if (!A.ac) return; vis = !document.hidden; if (vis) A.ac.resume(); else A.ac.suspend(); });
}

// ---------- romlig plassering ----------
const PRI = { hit: 0, kill: 1, eshot: 0, step: 0, gun: 1, coin: 0, dshot: 0, bolt: 0, flame: 0 };
function route(x, y, z, vol) {
  if (x === undefined || !L.on) { if (vol === 1) return A.sfx; const g = A.ac.createGain(); g.gain.value = vol; g.connect(A.sfx); return g; }
  const dx = x - L.x, dy = (y == null ? L.y : y) - L.y, dz = z - L.z, d = Math.hypot(dx, dy, dz);
  if (d > 75) return null;
  const g = A.ac.createGain(), at = 1 / (1 + d / 7); g.gain.value = clamp(at * 1.35, 0.04, 1) * vol;
  let out = g;
  if (d > 12) { const lp = A.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.max(1500, 16000 / (1 + d / 14)); g.connect(lp); out = lp; }
  if (A.ac.createStereoPanner && d > 0.8) { const p = A.ac.createStereoPanner(); const rx = -L.fz, rz = L.fx; p.pan.value = clamp((dx * rx + dz * rz) / Math.max(d, 1), -1, 1) * 0.9; out.connect(p); p.connect(A.sfx); } else out.connect(A.sfx);
  return g;
}
function allow(n, minGap) {
  const now = performance.now(); if (last[n] && now - last[n] < minGap) return false; last[n] = now;
  recent = recent.filter(t => now - t < 500);
  if (recent.length > 34 && (PRI[n] === undefined ? 2 : PRI[n]) < 2) return false;
  recent.push(now); return true;
}
const GAP = { hit: 38, kill: 30, gun: 28, eshot: 55, step: 60, coin: 110, dshot: 90, bolt: 80, flame: 140, tick: 25, ui: 30, hover: 40, boom: 45, cast: 40 };

// ---------- lydbibliotek ----------
const gunLib = {
  pistol(d, t) { osc(d, t, 'square', 950, 210, 0.07, 0.2); nz(d, t, 0.06, 0.45, 'bandpass', 2600, 1200, 1, 0.001); osc(d, t, 'sine', 170, 60, 0.12, 0.35, 0.002); },
  revolver(d, t) { nz(d, t, 0.07, 0.6, 'highpass', 1800, 0, 0.8, 0.001); nz(d, t, 0.28, 0.5, 'lowpass', 3200, 280, 0.8, 0.001); osc(d, t, 'sine', 150, 42, 0.3, 0.6, 0.002); },
  rifle(d, t) { nz(d, t, 0.1, 0.5, 'highpass', 1500, 0, 0.8, 0.001); osc(d, t, 'sawtooth', 760, 110, 0.09, 0.18); osc(d, t, 'sine', 210, 62, 0.15, 0.4, 0.002); nz(d, t + 0.02, 0.2, 0.15, 'lowpass', 1200, 300, 0.7); },
  cannon(d, t) { osc(d, t, 'sine', 95, 28, 0.55, 0.85, 0.003); nz(d, t, 0.5, 0.6, 'lowpass', 1100, 100, 0.8, 0.002); osc(d, t, 'sawtooth', 220, 50, 0.2, 0.2); nz(d, t, 0.05, 0.5, 'highpass', 2000, 0, 0.8, 0.001); },
  blaster(d, t) { osc(d, t, 'square', 1900, 280, 0.14, 0.16); osc(d, t, 'sine', 950, 150, 0.18, 0.25); osc(d, t + 0.01, 'sawtooth', 3000, 600, 0.05, 0.05); },
  flint(d, t) { nz(d, t, 0.03, 0.4, 'bandpass', 4200, 0, 1.5, 0.001); nz(d, t + 0.04, 0.34, 0.6, 'lowpass', 2400, 260, 0.8, 0.001); osc(d, t + 0.04, 'sine', 110, 38, 0.35, 0.65, 0.002); },
  bow(d, t) { osc(d, t, 'triangle', 340, 110, 0.14, 0.3, 0.002); osc(d, t, 'sine', 680, 220, 0.1, 0.1); nz(d, t + 0.02, 0.12, 0.18, 'highpass', 3200, 5200, 0.8, 0.01); },
  orb(d, t) { osc(d, t, 'sine', 480, 1250, 0.22, 0.3, 0.01); osc(d, t, 'triangle', 760, 1900, 0.2, 0.15, 0.01); osc(d, t + 0.05, 'sine', 1900, 2500, 0.2, 0.08, 0.02); },
  staff(d, t) { nz(d, t, 0.26, 0.3, 'bandpass', 700, 2600, 1.4, 0.03); osc(d, t, 'sine', 220, 480, 0.24, 0.3, 0.01); osc(d, t, 'sawtooth', 110, 90, 0.2, 0.1); },
  blade(d, t) { nz(d, t, 0.17, 0.45, 'bandpass', 600, 3400, 1.1, 0.02); osc(d, t + 0.1, 'triangle', 1900, 1200, 0.1, 0.06); },
};
gunLib.default = gunLib.pistol;

const castLib = {
  melee(d, t) { nz(d, t, 0.16, 0.5, 'bandpass', 500, 3000, 1, 0.02); tom(d, t + 0.08, 0.5, 150); },
  strike(d, t) { nz(d, t, 0.15, 0.45, 'bandpass', 700, 3400, 1, 0.02); osc(d, t + 0.1, 'triangle', 1900, 900, 0.22, 0.2); nz(d, t + 0.1, 0.08, 0.3, 'highpass', 4000, 0, 1, 0.001); tom(d, t + 0.1, 0.5, 120); },
  slam(d, t) { nz(d, t, 0.25, 0.4, 'bandpass', 900, 200, 1, 0.05); taiko(d, t + 0.22, 0.95); nz(d, t + 0.22, 0.6, 0.45, 'lowpass', 900, 90, 0.7, 0.002); },
  rush(d, t) { nz(d, t, 0.35, 0.5, 'bandpass', 300, 2600, 1, 0.1); osc(d, t, 'sawtooth', 90, 260, 0.3, 0.2, 0.05); },
  evis(d, t) { for (let i = 0; i < 5; i++) { nz(d, t + i * 0.07, 0.09, 0.4, 'bandpass', 1500 + i * 400, 4500, 1.2, 0.005); osc(d, t + i * 0.07 + 0.03, 'triangle', 1700 + i * 150, 1000, 0.08, 0.12); } },
  dash(d, t) { nz(d, t, 0.24, 0.55, 'bandpass', 400, 2800, 0.9, 0.04); },
  leap(d, t) { osc(d, t, 'sine', 180, 520, 0.2, 0.3, 0.01); nz(d, t, 0.25, 0.4, 'bandpass', 500, 1800, 0.9, 0.03); },
  blink(d, t) { osc(d, t, 'sine', 2200, 260, 0.22, 0.3, 0.002); nz(d, t, 0.1, 0.3, 'highpass', 5000, 0, 1, 0.002); osc(d, t + 0.06, 'triangle', 1100, 1650, 0.3, 0.1, 0.01); },
  zone(d, t) { osc(d, t, 'sine', 110, 78, 0.9, 0.5, 0.15); nz(d, t, 0.8, 0.3, 'lowpass', 500, 220, 0.8, 0.2); osc(d, t, 'triangle', 330, 340, 0.8, 0.12, 0.2); },
  nova(d, t) { osc(d, t, 'sine', 620, 70, 0.5, 0.6, 0.002); nz(d, t, 0.45, 0.5, 'bandpass', 300, 4200, 0.9, 0.01); nz(d, t + 0.08, 0.5, 0.3, 'lowpass', 2000, 150, 0.8); },
  dome(d, t) { osc(d, t, 'sine', 220, 222, 1.0, 0.35, 0.2); osc(d, t, 'sine', 330, 332, 1.0, 0.25, 0.25); osc(d, t, 'triangle', 660, 664, 0.8, 0.1, 0.3); nz(d, t, 0.9, 0.12, 'bandpass', 1500, 800, 2, 0.3); },
  buff(d, t) { [392, 494, 587].forEach((f, i) => { osc(d, t + i * 0.07, 'triangle', f, f, 0.35, 0.22, 0.01); osc(d, t + i * 0.07, 'sine', f * 2, f * 2, 0.3, 0.1, 0.01); }); },
  beacon(d, t) { osc(d, t, 'triangle', 880, 880, 0.9, 0.3, 0.005); osc(d, t, 'sine', 1320, 1320, 0.8, 0.18, 0.005); osc(d, t, 'sine', 2210, 2210, 0.5, 0.08, 0.005); },
  smoke(d, t) { nz(d, t, 0.7, 0.45, 'lowpass', 2200, 300, 0.7, 0.03); osc(d, t, 'sine', 100, 55, 0.3, 0.3, 0.003); },
  epidemic(d, t) { for (let i = 0; i < 6; i++) osc(d, t + i * 0.05, 'sine', rand(180, 340), rand(500, 800), 0.09, 0.2, 0.005); osc(d, t, 'sawtooth', 85, 60, 0.4, 0.25, 0.03); nz(d, t, 0.4, 0.25, 'bandpass', 600, 300, 2, 0.05); },
  channel(d, t) { osc(d, t, 'sine', 330, 340, 0.6, 0.25, 0.1); osc(d, t, 'triangle', 495, 505, 0.6, 0.12, 0.12); nz(d, t, 0.5, 0.12, 'bandpass', 2000, 2600, 3, 0.1); },
  turret(d, t) { osc(d, t, 'square', 130, 70, 0.07, 0.25); osc(d, t + 0.1, 'square', 130, 70, 0.07, 0.25); nz(d, t, 0.06, 0.4, 'bandpass', 2400, 0, 1.5, 0.001); osc(d, t + 0.25, 'square', 1500, 1500, 0.07, 0.1); },
  mine(d, t) { tom(d, t, 0.45, 90); osc(d, t + 0.12, 'square', 1250, 1250, 0.05, 0.12); osc(d, t + 0.2, 'square', 1250, 1250, 0.05, 0.12); },
  snipe(d, t) { nz(d, t, 0.12, 0.7, 'highpass', 1800, 0, 0.8, 0.001); osc(d, t, 'sine', 300, 38, 0.5, 0.85, 0.002); nz(d, t, 0.6, 0.45, 'lowpass', 2600, 150, 0.8, 0.002); osc(d, t, 'sawtooth', 900, 100, 0.12, 0.2); },
  proj(d, t) { nz(d, t, 0.2, 0.4, 'bandpass', 900, 300, 1, 0.02); osc(d, t, 'sine', 160, 60, 0.22, 0.4, 0.003); },
  glaive(d, t) { for (let i = 0; i < 4; i++) nz(d, t + i * 0.06, 0.08, 0.3, 'bandpass', 2600 - i * 200, 0, 5, 0.005); osc(d, t, 'triangle', 900, 650, 0.3, 0.14, 0.01); },
  hook(d, t) { for (let i = 0; i < 5; i++) nz(d, t + i * 0.035, 0.03, 0.35, 'highpass', 3200, 0, 1, 0.001); tom(d, t + 0.2, 0.45, 110); },
};

const sfxLib = {
  hit(d, t, a) { const c = a.crit; nz(d, t, 0.05, 0.4, 'bandpass', rand(700, 1100), 0, 1.2, 0.001); osc(d, t, 'sine', 230, 85, 0.09, 0.35, 0.001); if (c) { osc(d, t, 'triangle', 1760, 2300, 0.14, 0.22, 0.001); nz(d, t, 0.04, 0.3, 'highpass', 5000, 0, 1, 0.001); } },
  kill(d, t, a) {
    const h = a.size || 1;
    if (h < 1.3) { voice(d, t, rand(380, 520), 150, 0.14, 0.35, 'eh', 0.005); nz(d, t, 0.08, 0.2, 'bandpass', 900, 0, 1, 0.002); }
    else if (h < 3) { voice(d, t, rand(150, 190), 65, 0.34, 0.5, 'uh', 0.01); nz(d, t, 0.2, 0.3, 'lowpass', 800, 200, 0.8, 0.002); osc(d, t, 'sine', 120, 45, 0.25, 0.4, 0.002); }
    else { voice(d, t, 90, 32, 0.9, 0.7, 'ah', 0.03); voice(d, t, 70, 28, 0.9, 0.5, 'uh', 0.05); nz(d, t, 0.7, 0.4, 'lowpass', 900, 90, 0.8, 0.002); osc(d, t, 'sine', 80, 26, 0.7, 0.6, 0.004); }
  },
  eshot(d, t, a) { if (a.big) { osc(d, t, 'sawtooth', 140, 55, 0.3, 0.3, 0.01); nz(d, t, 0.25, 0.3, 'lowpass', 900, 200, 0.8, 0.01); } else { osc(d, t, 'triangle', 620, 240, 0.14, 0.28, 0.002); nz(d, t, 0.08, 0.2, 'bandpass', 1800, 700, 1.2, 0.002); } },
  hurt(d, t) { osc(d, t, 'sine', 130, 48, 0.24, 0.6, 0.002); nz(d, t, 0.18, 0.4, 'lowpass', 700, 180, 0.8, 0.002); voice(d, t, 230, 120, 0.2, 0.25, 'oh', 0.01); },
  step(d, t, a) { const s = a.surf || 'dust', v = a.v || 0.5; if (s === 'snow') nz(d, t, 0.09, 0.28 * v, 'lowpass', 480, 220, 0.7, 0.01); else if (s === 'hard') { nz(d, t, 0.05, 0.4 * v, 'bandpass', 1400, 0, 1, 0.001); osc(d, t, 'sine', 120, 70, 0.06, 0.2 * v); } else { nz(d, t, 0.07, 0.35 * v, 'lowpass', rand(600, 1000), 300, 0.8, 0.003); osc(d, t, 'sine', 90, 55, 0.07, 0.22 * v); } },
  jump(d, t, a) { nz(d, t, 0.1, 0.22, 'bandpass', 500, 1500, 0.9, 0.01); osc(d, t, 'sine', 210, 360, 0.1, 0.12, 0.005); if (a.air) { nz(d, t, 0.18, 0.2, 'highpass', 2500, 6000, 0.8, 0.02); osc(d, t, 'triangle', 520, 900, 0.14, 0.1); } },
  land(d, t, a) { const v = clamp((a.v || 8) / 28, 0.15, 1); osc(d, t, 'sine', 110, 40, 0.22 + v * 0.2, 0.2 + v * 0.55, 0.002); nz(d, t, 0.14 + v * 0.1, 0.12 + v * 0.35, 'lowpass', 700, 160, 0.8, 0.002); },
  slide(d, t) { nz(d, t, 0.45, 0.28, 'bandpass', 900, 280, 0.9, 0.04); },
  walljump(d, t) { nz(d, t, 0.05, 0.3, 'bandpass', 1800, 0, 1, 0.001); nz(d, t + 0.03, 0.16, 0.3, 'bandpass', 500, 1700, 1, 0.01); osc(d, t, 'sine', 240, 440, 0.12, 0.14, 0.005); },
  mantle(d, t) { nz(d, t, 0.18, 0.25, 'bandpass', 420, 900, 0.8, 0.03); voice(d, t + 0.02, 200, 150, 0.16, 0.14, 'uh', 0.02); nz(d, t + 0.16, 0.07, 0.3, 'lowpass', 600, 0, 0.8, 0.002); },
  dodge(d, t) { nz(d, t, 0.2, 0.4, 'highpass', 1800, 4200, 0.8, 0.03); },
  dash(d, t) { nz(d, t, 0.22, 0.5, 'bandpass', 400, 2800, 0.9, 0.03); },
  pad(d, t) { osc(d, t, 'sine', 140, 720, 0.28, 0.45, 0.005); osc(d, t + 0.05, 'triangle', 280, 1100, 0.3, 0.15); nz(d, t, 0.2, 0.25, 'bandpass', 500, 2400, 1, 0.01); },
  down(d, t) { osc(d, t, 'sine', 120, 30, 0.9, 0.7, 0.003); nz(d, t, 0.8, 0.4, 'lowpass', 800, 80, 0.8); voice(d, t, 200, 70, 0.9, 0.3, 'oh', 0.05); },
  coin(d, t) { osc(d, t, 'triangle', 1760, 1760, 0.1, 0.12, 0.002); osc(d, t + 0.055, 'triangle', 2349, 2349, 0.16, 0.12, 0.002); },
  pick(d, t) { osc(d, t, 'sine', 660, 660, 0.25, 0.2, 0.004); osc(d, t + 0.06, 'sine', 880, 880, 0.3, 0.2, 0.004); osc(d, t + 0.12, 'sine', 1320, 1320, 0.4, 0.14, 0.004); },
  level(d, t) {
    [392, 494, 587, 784, 988].forEach((f, i) => { pluck(d, t + i * 0.085, f, 1.1, 0.22, 1.4); });
    [196, 247, 294].forEach(f => voice(d, t + 0.35, f * 2, 0, 1.5, 0.12, 'ah', 0.2, 10));
    osc(d, t + 0.4, 'triangle', 1568, 1568, 1.2, 0.1, 0.005); nz(d, t, 0.5, 0.1, 'highpass', 6000, 0, 1, 0.1);
  },
  item(d, t, a) {
    const r = a.rar || 0;
    if (r === 0) { pluck(d, t, 784, 0.7, 0.22); pluck(d, t + 0.09, 988, 0.8, 0.2); }
    else if (r === 1) { [659, 784, 988].forEach((f, i) => pluck(d, t + i * 0.08, f, 0.9, 0.24)); osc(d, t + 0.2, 'sine', 1976, 1976, 0.6, 0.06, 0.005); }
    else if (r === 2) { [523, 659, 784, 1047].forEach((f, i) => pluck(d, t + i * 0.08, f, 1.2, 0.25, 1.3)); [262, 330, 392].forEach(f => voice(d, t + 0.25, f * 2, 0, 1.4, 0.12, 'ah', 0.2, 9)); osc(d, t, 'sine', 131, 130, 1.4, 0.25, 0.005); }
    else { taiko(d, t, 0.8); [392, 494, 587, 784, 988, 1175].forEach((f, i) => pluck(d, t + 0.1 + i * 0.075, f, 1.6, 0.26, 1.5)); [196, 247, 294, 392].forEach(f => voice(d, t + 0.4, f * 2, 0, 2.2, 0.14, 'ah', 0.3, 11)); osc(d, t + 0.1, 'sine', 98, 96, 2.2, 0.3, 0.01); }
  },
  chest(d, t, a) { nz(d, t, 0.28, 0.3, 'bandpass', 300, 900, 4, 0.03); tom(d, t + 0.25, 0.5, 100); [1568, 1976, 2349].forEach((f, i) => osc(d, t + 0.3 + i * 0.06, 'triangle', f, f, 0.3, 0.1, 0.002)); if ((a.tier || 0) >= 1) { pluck(d, t + 0.32, 523, 1.0, 0.2); pluck(d, t + 0.4, 784, 1.0, 0.2); } },
  altar(d, t) { [110, 233, 331, 466].forEach((f, i) => osc(d, t, 'sine', f, f * 0.998, 2.0 - i * 0.3, 0.3 / (1 + i * 0.5), 0.004)); voice(d, t + 0.05, 130, 0, 1.4, 0.16, 'oh', 0.3, 8); nz(d, t, 0.15, 0.3, 'bandpass', 1500, 0, 2, 0.001); },
  deny(d, t) { osc(d, t, 'sawtooth', 190, 130, 0.13, 0.2); osc(d, t + 0.14, 'sawtooth', 160, 100, 0.18, 0.2); },
  tick(d, t) { osc(d, t, 'square', rand(1350, 1500), 1000, 0.03, 0.09, 0.001); },
  ui(d, t) { pluck(d, t, 660, 0.22, 0.2, 1); osc(d, t, 'square', 1400, 900, 0.025, 0.05, 0.001); },
  hover(d, t) { osc(d, t, 'sine', 1250, 1250, 0.04, 0.045, 0.002); },
  heal(d, t) { [660, 880, 1100].forEach((f, i) => osc(d, t + i * 0.07, 'sine', f, f * 1.01, 0.4, 0.16, 0.01)); },
  chime(d, t) { pluck(d, t, 988, 0.8, 0.2); pluck(d, t + 0.1, 1318, 0.9, 0.18); },
  tele(d, t) { osc(d, t, 'sawtooth', 110, 240, 0.45, 0.08, 0.1); nz(d, t, 0.4, 0.12, 'bandpass', 300, 1800, 1.5, 0.1); },
  varde(d, t) {
    const horn = (f, t0, dd) => { osc(d, t0, 'sawtooth', f, f * 1.005, dd, 0.3, 0.06); osc(d, t0, 'sawtooth', f * 2, f * 2.01, dd, 0.1, 0.08); };
    horn(110, t, 0.9); horn(165, t + 0.55, 0.9); horn(220, t + 1.1, 1.8); taiko(d, t + 1.1, 0.8); voice(d, t + 1.1, 220, 0, 1.8, 0.14, 'ah', 0.3, 10);
  },
  boom(d, t, a) { const r = clamp(a.r || 3, 1, 12), k = 0.4 + r * 0.08; nz(d, t, 0.2 + r * 0.05, 0.55, 'lowpass', 3000, 160, 0.8, 0.001); osc(d, t, 'sine', 120, 26, 0.35 + r * 0.06, 0.45 + k * 0.4, 0.002); nz(d, t, 0.05, 0.35, 'highpass', 2500, 0, 1, 0.001); if (r > 3) nz(d, t + 0.1, 0.9, 0.2, 'lowpass', 500, 80, 0.8, 0.05); },
  bossroar(d, t) { voice(d, t, 74, 36, 1.5, 0.55, 'ah', 0.12, 0); voice(d, t, 112, 52, 1.4, 0.4, 'uh', 0.14); voice(d, t, 56, 30, 1.6, 0.4, 'oh', 0.1); nz(d, t, 1.3, 0.35, 'lowpass', 500, 120, 0.8, 0.15); taiko(d, t + 0.08, 0.8); },
  bolt(d, t) { nz(d, t, 0.14, 0.4, 'highpass', 3000, 7000, 0.8, 0.001); osc(d, t, 'sawtooth', 240, 60, 0.12, 0.2); osc(d, t + 0.02, 'square', 1500, 400, 0.08, 0.1); },
  dshot(d, t) { osc(d, t, 'triangle', 1300, 650, 0.07, 0.12, 0.002); },
  flame(d, t) { nz(d, t, 0.2, 0.3, 'bandpass', 600, 1600, 0.8, 0.04); nz(d, t, 0.2, 0.2, 'lowpass', 400, 200, 0.7, 0.05); },
  stage(d, t) { nz(d, t, 1.4, 0.3, 'bandpass', 200, 3200, 1, 0.8); osc(d, t, 'sine', 60, 55, 1.4, 0.3, 0.4); },
  unlock(d, t) { [523, 659, 784, 1047, 1319].forEach((f, i) => pluck(d, t + i * 0.1, f, 1.6, 0.26, 1.5)); [262, 330, 392].forEach(f => voice(d, t + 0.3, f * 2, 0, 2, 0.13, 'ah', 0.3, 9)); },
  win(d, t) {
    [392, 494, 587, 784].forEach((f, i) => bow(d, t + i * 0.45, f, 1.3, 0.12));
    [196, 247, 294, 392].forEach(f => voice(d, t + 0.8, f * 2, 0, 3.4, 0.14, 'ah', 0.5, 11)); [98, 147].forEach(f => osc(d, t, 'sine', f, f, 3.5, 0.25, 0.2));
    [784, 988, 1175, 1568].forEach((f, i) => pluck(d, t + 1.3 + i * 0.15, f, 2.2, 0.2, 1.4)); taiko(d, t + 1.8, 0.8);
  },
  lose(d, t) { [220, 196, 165, 131].forEach((f, i) => voice(d, t + i * 0.55, f, f * 0.96, 1.2, 0.2, 'oh', 0.15, 8)); taiko(d, t, 0.8); taiko(d, t + 1.6, 0.9); osc(d, t, 'sine', 65, 40, 3.2, 0.35, 0.1); },
};
const sfxAlias = { gold: 'pick', swing: 'castmelee', shoot: 'gun', zap: 'bolt', gem: 'tick' };

function dispatch(n, d, t, a) {
  if (n === 'gun') (gunLib[a.w] || gunLib.default)(d, t, a);
  else if (n === 'cast') (castLib[a.s] || castLib.melee)(d, t, a);
  else if (sfxLib[n]) sfxLib[n](d, t, a);
}

// vanlig lyd uten posisjon (UI, stemmer i hodet)
export function sfx(n, a) { sfxAt(n, undefined, undefined, undefined, a); }
export function sfxAt(n, x, y, z, a) {
  if (!A.ac || !vis || A.ac.state !== 'running') return; a = a || {};
  if (sfxAlias[n]) { if (sfxAlias[n] === 'castmelee') { n = 'cast'; a = { s: 'melee' }; } else n = sfxAlias[n]; }
  if (!allow(n, GAP[n] === undefined ? 70 : GAP[n])) return;
  const d = route(x, y, z, a.vol || 1); if (!d) return;
  try { dispatch(n, d, A.ac.currentTime + 0.012, a); } catch (e) { /* lyd må aldri stoppe spillet */ }
}

// ---------- ambiens ----------
const AMB = {
  ash: { w: 0.28, fire: 0.5, rum: 0.55 }, dust: { w: 0.55, gust: 1 }, embers: { w: 0.3, fire: 0.75, rum: 0.5 }, mist: { w: 0.3, drip: 0.6 },
  pollen: { w: 0.2, bird: 0.7 }, snow: { w: 0.8, whis: 0.5 }, spores: { w: 0.16, bug: 0.8, drip: 0.3 }, sulfur: { w: 0.32, fire: 0.5, rum: 0.8 }, menu: { w: 0.22 },
};
let ambL = null;
function ambInit() {
  const ac = A.ac, mk = (type, f, q, v) => { const s = ac.createBufferSource(); s.buffer = A.noise; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(A.amb); s.start(0, Math.random() * 2); return { s, fl, g, v }; };
  const wind = mk('bandpass', 520, 0.6, 0.5), rum = mk('lowpass', 90, 0.7, 0.9), whis = mk('bandpass', 1700, 9, 0.12);
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 260; lfo.connect(lg); lg.connect(wind.fl.frequency); lfo.start();
  const lfo2 = ac.createOscillator(), lg2 = ac.createGain(); lfo2.frequency.value = 0.09; lg2.gain.value = 500; lfo2.connect(lg2); lg2.connect(whis.fl.frequency); lfo2.start();
  ambL = { wind, rum, whis };
}
function ambTick(key, particles) {
  if (!ambL) return; const ac = A.ac, t = ac.currentTime, c = AMB[particles] || AMB.menu;
  if (key !== ambOn) { ambOn = key; ambL.wind.g.gain.setTargetAtTime((c.w || 0) * ambL.wind.v, t, 1.5); ambL.rum.g.gain.setTargetAtTime((c.rum || 0) * ambL.rum.v, t, 1.5); ambL.whis.g.gain.setTargetAtTime((c.whis || 0) * ambL.whis.v, t, 1.5); }
  const now = performance.now(), due = (k, lo, hi) => { if (ambNext[k] === undefined) { ambNext[k] = now + rand(lo, hi); return false; } if (now > ambNext[k]) { ambNext[k] = now + rand(lo, hi); return true; } return false; };
  const ar = A.amb, tt = t + 0.02;
  if (c.fire && due('fire', 120, 700 / c.fire)) { nz(ar, tt, rand(0.01, 0.04), rand(0.1, 0.35) * c.fire, 'highpass', rand(2500, 6000), 0, 1, 0.001); if (Math.random() < 0.3) nz(ar, tt + 0.03, 0.06, 0.12, 'bandpass', rand(1500, 3000), 0, 3, 0.001); }
  if (c.drip && due('drip', 700, 3500 / c.drip)) { const f = rand(1100, 2200); osc(ar, tt, 'sine', f, f * 0.55, 0.12, 0.16 * c.drip, 0.002); }
  if (c.bird && due('bird', 2500, 9000 / c.bird)) { let f = rand(2200, 3200), tc = tt; for (let i = 0; i < Math.floor(rand(2, 5)); i++) { osc(ar, tc, 'sine', f, f * rand(1.1, 1.4), 0.08, 0.1 * c.bird, 0.005); tc += rand(0.09, 0.16); f *= rand(0.9, 1.15); } }
  if (c.bug && due('bug', 800, 3000)) { const f = rand(3600, 5200); for (let i = 0; i < 7; i++) osc(ar, tt + i * 0.045, 'sine', f, f, 0.03, 0.07 * c.bug, 0.003); }
  if (c.gust && due('gust', 6000, 15000)) { ambL.wind.g.gain.setTargetAtTime(0.9 * ambL.wind.v, t, 1.0); ambL.wind.g.gain.setTargetAtTime(c.w * ambL.wind.v, t + 2.5, 1.5); }
}

// ---------- per ramme ----------
// S = { x,y,z, fx,fz (lytterposisjon og blikkretning), mode: 'title'|'play'|'pause'|'end'|..., stage, particles, inten, boss, tele, hp (0..1), win, lose }
export function audioFrame(S) { try { audioFrame2(S); } catch (e) { if (!audioFrame.err) { audioFrame.err = 1; console.warn('sound:', e); } } }
function audioFrame2(S) {
  if (!A.ac || !vis) return; L.on = S.mode === 'play' || S.mode === 'levelup' || S.mode === 'pause'; L.x = S.x || 0; L.y = S.y || 0; L.z = S.z || 0; L.fx = S.fx || 0; L.fz = S.fz == null ? 1 : S.fz;
  let m = 'menu';
  if (S.mode === 'play' || S.mode === 'levelup' || S.mode === 'pause') m = S.boss ? 'boss' : S.tele ? 'tele' : 'play';
  if (S.mode === 'end') m = S.win ? 'win' : 'lose';
  musicSet({ mode: m, stage: S.stage || '', particles: S.particles || '', inten: S.inten == null ? 0.3 : S.inten, phase: S.bossHp == null ? 1 : S.bossHp < 0.33 ? 3 : S.bossHp < 0.66 ? 2 : 1, duck: S.mode === 'pause' || S.mode === 'levelup' ? 1 : 0, lowhp: S.hp != null && S.hp < 0.3 && S.mode === 'play' });
  musicTick();
  ambTick(m === 'menu' ? 'menu' : (S.stage || 'x'), m === 'menu' ? 'menu' : S.particles);
  const t = A.ac.currentTime;
  // teleporter-dur mens den lader
  if (S.tele && S.mode === 'play') {
    if (!tpHum) { const o1 = A.ac.createOscillator(), o2 = A.ac.createOscillator(), g = A.ac.createGain(), lp = A.ac.createBiquadFilter(); o1.type = 'sawtooth'; o2.type = 'sine'; o1.frequency.value = 55; o2.frequency.value = 110.4; lp.type = 'lowpass'; lp.frequency.value = 400; g.gain.value = 0; o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(A.sfx); o1.start(); o2.start(); tpHum = { o1, o2, g, lp }; }
    tpHum.g.gain.setTargetAtTime(0.1, t, 0.5); tpHum.o1.frequency.setTargetAtTime(55 + (S.tprog || 0) * 30, t, 0.3); tpHum.lp.frequency.setTargetAtTime(300 + (S.tprog || 0) * 900, t, 0.3);
  } else if (tpHum) { tpHum.g.gain.setTargetAtTime(0, t, 0.3); if (tpHum.g.gain.value < 0.002) { try { tpHum.o1.stop(); tpHum.o2.stop(); } catch (e) { /* ok */ } tpHum = null; } }
  // hjerteslag ved lite liv
  if (S.mode === 'play' && S.hp != null && S.hp < 0.3) {
    const now = performance.now(), gap = 450 + S.hp * 2400;
    if (now - hbT > gap) { hbT = now; const v = 0.35 + (0.3 - S.hp); osc(A.sfx, t + 0.01, 'sine', 62, 38, 0.16, v, 0.004); osc(A.sfx, t + 0.2, 'sine', 55, 34, 0.18, v * 0.75, 0.004); }
  }
}

// ---------- test (frakoblet rendering) ----------
export function _bootOffline(ctx) { build(ctx, true); ambInit(); musicStart(); started = true; vis = true; }
export const _lib = { gunLib, castLib, sfxLib };
export function _play(n, a, x, y, z, t0) { const d = route(x, y, z, 1); dispatch(n, d, t0, a || {}); }
export { musicTick, musicSet };
