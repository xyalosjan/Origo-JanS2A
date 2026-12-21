// Felles lydgrunnlag: Web Audio-grafen (master, effekt-, musikk- og ambiensbuss, romklang, ekko) og små syntesebyggeklosser.
// All lyd i spillet lages av disse. Ingen lydfiler brukes.
export const A = { ac: null, master: null, comp: null, sfx: null, mus: null, musLp: null, amb: null, rev: null, echo: null, echoDl: null, noise: null, vol: 0.5, musV: 0.5, sfxV: 0.5, offline: false };

// hovedvolum er kubisk: 50 % på slideren er omtrent -18 dB, så standarden ikke er for høy
export const masterGain = () => 0.4 * Math.pow(A.vol, 3);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
export const rand = (a, b) => a + Math.random() * (b - a);
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function makeImpulse(ac, secs, decay) {
  const n = Math.floor(ac.sampleRate * secs), buf = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c); let y = 0;
    for (let i = 0; i < n; i++) { const k = i / n, x = (Math.random() * 2 - 1) * Math.pow(1 - k, decay); y += (x - y) * (0.75 - 0.62 * k); d[i] = y * 1.6; }
  }
  return buf;
}

// bygger hele grafen på en AudioContext (ekte eller frakoblet for testing)
export function build(ctx, offline) {
  const ac = A.ac = ctx; A.offline = !!offline;
  const g = (v) => { const n = ac.createGain(); n.gain.value = v; return n; };
  A.master = g(masterGain()); A.comp = ac.createDynamicsCompressor();
  A.comp.threshold.value = -15; A.comp.knee.value = 14; A.comp.ratio.value = 5; A.comp.attack.value = 0.004; A.comp.release.value = 0.22;
  // myk begrenser til slutt, så ingenting kan klippe selv med alt skrudd opp
  const sh = ac.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) cv[i] = Math.tanh((i / 512 - 1) * 1.15) / Math.tanh(1.15) * 0.98; sh.curve = cv;
  A.master.connect(A.comp); A.comp.connect(sh); sh.connect(ac.destination);
  A.sfx = g(A.sfxV); A.sfx.connect(A.master);
  A.musLp = ac.createBiquadFilter(); A.musLp.type = 'lowpass'; A.musLp.frequency.value = 20000; A.musLp.Q.value = 0.4;
  A.mus = g(A.musV * 0.275); A.mus.connect(A.musLp); A.musLp.connect(A.master);
  A.amb = g(A.sfxV * 0.5); A.amb.connect(A.master);
  const conv = ac.createConvolver(); conv.buffer = makeImpulse(ac, 2.6, 2.4);
  A.rev = g(1); const revOut = g(0.85); A.rev.connect(conv); conv.connect(revOut); revOut.connect(A.master);
  const send = (bus, v) => { const s = g(v); bus.connect(s); s.connect(A.rev); };
  send(A.sfx, 0.2); send(A.mus, 0.32); send(A.amb, 0.12);
  // ekko for plukkede toner
  A.echo = g(1); A.echoDl = ac.createDelay(2); A.echoDl.delayTime.value = 0.36;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const fb = g(0.36), out = g(0.45);
  A.echo.connect(A.echoDl); A.echoDl.connect(lp); lp.connect(fb); fb.connect(A.echoDl); lp.connect(out); out.connect(A.mus); out.connect(A.rev);
  // delt hvitstøy
  const nb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; A.noise = nb;
  return A;
}

export function applyVolumes() {
  if (!A.ac) return; const t = A.ac.currentTime;
  A.master.gain.setTargetAtTime(masterGain(), t, 0.05); A.sfx.gain.setTargetAtTime(A.sfxV, t, 0.05); A.mus.gain.setTargetAtTime(A.musV * 0.275, t, 0.05); A.amb.gain.setTargetAtTime(A.sfxV * 0.5, t, 0.05);
}

// ---------- byggeklosser ----------
// oscillator med attack og eksponentiell utklinging. f2 gir glidning
export function osc(dst, t, type, f, f2, d, v, a = 0.004, det = 0) {
  const ac = A.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2 && f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  if (det) o.detune.value = det;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, v), t + Math.min(a, d * 0.5)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(dst); o.start(t); o.stop(t + d + 0.05); return g;
}
// filtrert støy. f2 gir filterglidning
export function nz(dst, t, d, v, type = 'lowpass', f = 1000, f2 = 0, q = 0.8, a = 0.003) {
  const ac = A.ac, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.noise; s.loop = true;
  fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (f2 && f2 !== f) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, v), t + Math.min(a, d * 0.5)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(dst); s.start(t, Math.random() * 2); s.stop(t + d + 0.05); return g;
}
const VOW = { ah: [800, 1150], oh: [450, 800], uh: [330, 650], ee: [300, 2300], eh: [530, 1840] };
// stemme: sagtann gjennom to formantfiltre. Brukes til monstre, kor og grynt
export function voice(dst, t, f0, f1, d, v, vowel = 'ah', a = 0.02, vib = 0) {
  const ac = A.ac, o = ac.createOscillator(), g = ac.createGain(), fm = VOW[vowel] || VOW.ah; o.type = 'sawtooth';
  o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(25, f1), t + d);
  if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.1; lg.gain.value = vib; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + d + 0.1); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, d * 0.45)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  for (const fr of fm) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = 5.5; const bg = ac.createGain(); bg.gain.value = fr === fm[0] ? 1 : 0.7; o.connect(b); b.connect(bg); bg.connect(g); }
  g.connect(dst); o.start(t); o.stop(t + d + 0.05); return g;
}
// plukket streng (kantele-aktig)
export function pluck(dst, t, f, d, v, bright = 1) {
  const ac = A.ac, g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 5.5 * bright), t); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.3), t + d * 0.8); lp.Q.value = 0.7;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g2 = ac.createGain(); o1.type = 'triangle'; o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f * 2.003; g2.gain.value = 0.35;
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(dst); o1.start(t); o2.start(t); o1.stop(t + d + 0.05); o2.stop(t + d + 0.05); return g;
}
// strøken tone (nyckelharpe-aktig): treg inngang, vibrato
export function bow(dst, t, f, d, v) {
  const ac = A.ac, g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(3200, f * 4.2); lp.Q.value = 0.9;
  const at = Math.min(0.35, d * 0.35), rl = Math.min(0.5, d * 0.4);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, t + d - rl); g.gain.linearRampToValueAtTime(0.0001, t + d);
  const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = 5.3; lg.gain.value = 9; lf.connect(lg);
  for (const det of [-6, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; lg.connect(o.detune); o.connect(lp); o.start(t); o.stop(t + d + 0.05); }
  lf.start(t); lf.stop(t + d + 0.05); lp.connect(g); g.connect(dst); return g;
}
// bred pad-tone med langsom inn- og utgang
export function pad(dst, t, f, d, v, cut = 900) {
  const ac = A.ac, g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.6;
  lp.frequency.setValueAtTime(cut * 0.55, t); lp.frequency.linearRampToValueAtTime(cut, t + d * 0.5); lp.frequency.linearRampToValueAtTime(cut * 0.6, t + d);
  const at = Math.min(1.3, d * 0.35), rl = Math.min(1.2, d * 0.35);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, t + d - rl); g.gain.linearRampToValueAtTime(0.0001, t + d);
  for (const [ty, det, m] of [['sawtooth', -9, 1], ['sawtooth', 9, 1], ['sine', 0, 0.8]]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = ty; o.frequency.value = f; o.detune.value = det; og.gain.value = m; o.connect(og); og.connect(lp); o.start(t); o.stop(t + d + 0.05); }
  lp.connect(g); g.connect(dst); return g;
}
// trommer
export function kick(dst, t, v = 0.8, low = 48) { osc(dst, t, 'sine', 125, low, 0.26, v, 0.002); nz(dst, t, 0.03, v * 0.25, 'lowpass', 2500, 0, 0.7, 0.001); }
export function tom(dst, t, v = 0.6, f = 110) { osc(dst, t, 'sine', f * 1.5, f * 0.62, 0.34, v, 0.002); nz(dst, t, 0.07, v * 0.35, 'bandpass', f * 3.2, 0, 1.2, 0.001); }
export function taiko(dst, t, v = 0.9) { osc(dst, t, 'sine', 95, 38, 0.7, v, 0.002); osc(dst, t, 'triangle', 190, 70, 0.28, v * 0.4, 0.002); nz(dst, t, 0.1, v * 0.4, 'lowpass', 1400, 400, 0.8, 0.001); }
export function hat(dst, t, v = 0.2, open = false) { nz(dst, t, open ? 0.16 : 0.035, v, 'highpass', 7200, 0, 0.8, 0.001); }
export function snare(dst, t, v = 0.5) { nz(dst, t, 0.17, v, 'bandpass', 1900, 900, 0.9, 0.001); osc(dst, t, 'triangle', 220, 150, 0.1, v * 0.5, 0.001); }
