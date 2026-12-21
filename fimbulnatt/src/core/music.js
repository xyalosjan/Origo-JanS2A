// Prosedyrisk musikk: nordisk preg (kantele-plukk, nyckelharpe, rammetromme, taiko, kor). Temaet utledes av stage-id.
// Sequenceren planlegger noter fremover (lookahead) mot lydklokka, så den er uavhengig av bildefrekvens og kan rendres frakoblet.
import { A, clamp, mtof, hash, rng, osc, nz, voice, pluck, bow, pad, kick, tom, taiko, hat, snare } from './synth.js';

const MODES = { aeolian: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10] };
const PROGS = [[0, 5, 3, 4, 0, 5, 6, 4], [0, 3, 4, 0, 5, 3, 6, 4], [0, 6, 5, 4, 0, 6, 3, 4], [0, 4, 5, 3, 0, 4, 6, 6]];
const BPROGS = [[0, 0, 5, 4, 0, 0, 6, 4], [0, 1, 0, 4, 0, 5, 3, 4], [0, 0, 3, 4, 0, 0, 5, 6], [0, 6, 0, 5, 0, 4, 5, 1]];
const BPM = { menu: 56, play: 88, boss: 126, tele: 100, win: 74, lose: 58 };

export const M = {
  on: false, st: { mode: 'menu', stage: '', particles: '', inten: 0.3, duck: 0 }, th: null, L: null,
  bar: 0, step: 0, next: 0, bpm: 66, loop: 0, lastMode: '', cur: { inten: 0.3 }, started: false,
};

function theme(id, particles) {
  const h = hash(id || 'menu'); const r = rng(h); const isBoss = (id || '').startsWith('boss|');
  let mode = ['aeolian', 'dorian', 'phrygian'][h % 3];
  if (particles === 'snow' || particles === 'mist') mode = 'dorian';
  if (particles === 'embers' || particles === 'ash' || particles === 'sulfur') mode = 'phrygian';
  if (isBoss) mode = (h & 1) ? 'phrygian' : 'aeolian';
  const root = 36 + (h >>> 3) % 9 + (isBoss ? 0 : 0); // C2..G#2
  return { id, mode, scale: MODES[mode], root, prog: isBoss ? BPROGS[(h >>> 6) % BPROGS.length] : PROGS[(h >>> 6) % PROGS.length], seed: h, bpmOff: Math.floor(r() * 10) - 4 };
}

export function musicStart() {
  if (!A.ac || M.started) return; const ac = A.ac;
  const mk = () => { const g = ac.createGain(); g.gain.value = 0; g.connect(A.mus); return g; };
  M.L = { pad: mk(), bass: mk(), drum: mk(), pluck: mk(), bow: mk(), choir: mk() };
  M.L.pluck.connect(A.echo); M.L.bow.connect(A.echo);
  M.th = theme('menu', ''); M.next = ac.currentTime + 0.15; M.started = true; M.bar = 0; M.step = 0;
}

function targets(st) {
  const i = clamp(st.inten, 0, 1), m = st.mode;
  if (m === 'menu') return { pad: 0.8, bass: 0, drum: 0, pluck: 0.32, bow: 0.55, choir: 0.22 };
  if (m === 'win') return { pad: 0.9, bass: 0, drum: 0, pluck: 0.5, bow: 0.9, choir: 0.7 };
  if (m === 'lose') return { pad: 0.5, bass: 0, drum: 0, pluck: 0, bow: 0.3, choir: 0.2 };
  if (m === 'boss') return { pad: 0.45, bass: 1, drum: 1, pluck: 0.85, bow: 1, choir: 0.95 };
  if (m === 'tele') return { pad: 0.65, bass: 0.85, drum: 0.9, pluck: 0.6, bow: 0.5, choir: 0.45 };
  return { pad: 0.75 - i * 0.15, bass: clamp((i - 0.18) * 2.1, 0, 0.9), drum: clamp((i - 0.3) * 2.2, 0, 0.95), pluck: 0.3 + i * 0.45, bow: 0.15 + i * 0.35, choir: 0 };
}

export function musicSet(st) { Object.assign(M.st, st); }

// kalles ofte (f.eks. hver ramme). Planlegger noter til ac.currentTime + lookahead
export function musicTick() {
  if (!M.started || !A.ac) return; const ac = A.ac, now = ac.currentTime, st = M.st;
  // glatt intensitet
  M.cur.inten += (st.inten - M.cur.inten) * 0.04;
  const T = targets({ ...st, inten: M.cur.inten });
  for (const k in T) M.L[k].gain.setTargetAtTime(T[k] * (st.duck ? 0.55 : 1) * (st.mode === 'menu' ? 0.78 : st.mode === 'boss' ? 1.18 : 1), now, st.mode === 'boss' ? 0.5 : 1.2);
  M.musLpTarget = st.duck ? 650 : st.lowhp ? 1600 : 20000;
  A.musLp.frequency.setTargetAtTime(M.musLpTarget, now, 0.25);
  if (M.next < now - 0.4) M.next = now + 0.05;
  if (st.mode !== M.lastMode || wantId() !== M.th.id) onChange(now);
  else if (st.mode === 'boss' && (st.phase || 1) !== M.lastPhase) { M.lastPhase = st.phase || 1; const t0 = Math.max(now + 0.02, M.next); taiko(M.L.drum, t0, 1); taiko(M.L.drum, t0 + 0.2, 0.8); nz(M.L.drum, t0, 1.2, 0.18, 'bandpass', 300, 4000, 1, 0.9); }
  let guard = 0;
  while (M.next < now + 0.35 && guard++ < 64) schedule(M.next);
}

const wantId = () => (M.st.mode === 'boss' ? 'boss|' + (M.st.stage || 'x') : M.st.mode === 'menu' || M.st.mode === 'lose' && !M.st.stage ? 'menu' : (M.st.stage || 'menu'));
function onChange(now) {
  const st = M.st, prev = M.lastMode;
  if (wantId() !== M.th.id) {
    const id = wantId(); M.th = theme(id, st.particles); M.bar = 0; M.step = 0; M.next = Math.max(M.next, now + 0.1);
  }
  M.lastMode = st.mode; if (st.mode === 'boss') M.lastPhase = st.phase || 1;
  const t = Math.max(now + 0.02, M.next);
  if (st.mode === 'boss' && prev !== 'boss') { // lavt horn ved bosskamp
    const r = mtof(M.th.root + 12); const b = M.L.choir;
    osc(b, t, 'sawtooth', r, r * 0.99, 2.4, 0.5, 0.35); osc(b, t, 'sawtooth', r * 1.5, r * 1.49, 2.4, 0.3, 0.45); taiko(M.L.drum, t, 1);
  }
  if (st.mode === 'win' || st.mode === 'lose') M.bar = 0, M.step = 0;
}

function schedule(t) {
  const th = M.th, st = M.st, L = M.L, m = st.mode;
  const ph = st.phase || 1;
  const bpm = (BPM[m] || 88) + (m === 'play' ? th.bpmOff + Math.round(M.cur.inten * 8) : 0) + (m === 'boss' ? (ph - 1) * 12 + th.bpmOff : 0);
  const sd = 60 / bpm / 4, s = M.step, bar = M.bar, barLen = sd * 16;
  const sc = th.scale, deg = th.prog[bar % 8], r = rng(th.seed + (bar % 8) * 977 + (M.loop & 1) * 131 + s * 7);
  const nt = (d, o = 0) => th.root + sc[((d % 7) + 7) % 7] + 12 * (Math.floor(d / 7) + o);
  const I = clamp(M.cur.inten, 0, 1);
  const boss = m === 'boss', tele = m === 'tele';
  if (s === 0) {
    const ch = [deg, deg + 2, deg + 4];
    if (m !== 'lose') for (const d of ch) pad(L.pad, t, mtof(nt(d, 1)), barLen * 1.02, 0.07, boss ? 1500 : m === 'menu' ? 650 : 850);
    else for (const d of [deg, deg + 2]) pad(L.pad, t, mtof(nt(d, 0) - (d === deg ? 0 : 0)), barLen * 1.1, 0.09, 500);
    pad(L.pad, t, mtof(nt(deg, 0)), barLen * 1.02, 0.1, 500); // dronen under akkorden
    if (L.choir.gain.value > 0.03) { voice(L.choir, t, mtof(nt(deg, 2)), 0, barLen * 0.98, 0.16, 'ah', 0.5, 12); voice(L.choir, t, mtof(nt(deg + 4, 2)), 0, barLen * 0.98, 0.11, 'oh', 0.7, 9); }
    if (tele || boss) nz(L.drum, t, barLen * 0.95, 0.07 + I * 0.05, 'bandpass', 400, 3600, 0.9, barLen * 0.8);
    if (bar % 8 === 0 && (boss || tele)) taiko(L.drum, t, 0.9);
  }
  // bass
  if (L.bass.gain.value > 0.03 && m !== 'menu') {
    const pat = boss ? (ph >= 3 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] : [0, 2, 4, 6, 8, 10, 12, 14]) : [0, 3, 6, 8, 11, 14];
    if (pat.includes(s)) { const f = mtof(nt(deg, 0) - (s === 6 || s === 14 ? -7 : 0)); osc(L.bass, t, 'sawtooth', f, f * 0.995, sd * (boss ? 1.5 : 2.2), 0.2, 0.004); osc(L.bass, t, 'sine', f * 0.5, f * 0.5, sd * 2.4, 0.3, 0.006); }
  }
  // trommer
  if (L.drum.gain.value > 0.03) {
    if (m === 'menu') { if (s === 0 && bar % 2 === 0) tom(L.drum, t, 0.5, 70); }
    else {
      if (s === 0 || s === 8 || (boss && (s === 6 || s === 10)) || (!boss && s === 11 && I > 0.6)) kick(L.drum, t, boss ? 0.95 : 0.8);
      if (s === 4 || s === 12) { tom(L.drum, t, boss ? 0.8 : 0.55, boss ? 95 : 120); if (boss || tele) snare(L.drum, t, 0.18); }
      if ((s % 2 === 0 && I > 0.5) || (boss && ph >= 2)) hat(L.drum, t, 0.12 + (s % 4 === 2 ? 0.07 : 0), s === 14);
      if (boss && bar % 4 === 3 && s >= 12) taiko(L.drum, t, 0.6 + (s - 12) * 0.1);
    }
  }
  // kantele-arpeggio
  if (L.pluck.gain.value > 0.03) {
    const pr = m === 'menu' ? 0.11 : clamp(0.28 + I * 0.5 + (boss ? 0.2 : 0), 0, 0.85);
    if (r() < (s % 2 === 0 ? pr : pr * 0.35) && !(m === 'lose')) {
      const ct = [0, 2, 4, 7, 9, 11, 14]; let ix = ct[Math.floor(r() * (boss ? 7 : 6))];
      if (r() < 0.25) ix += 1;
      const o = (m === 'menu' ? 2 : 2); pluck(L.pluck, t, mtof(nt(deg + ix, o)), 1.4, 0.13);
    }
  }
  // bosskamp: tydelig messing-riff som skjærer gjennom resten
  if (boss && L.bow.gain.value > 0.04 && (s === 0 || s === 6 || s === 10 || s === 14)) {
    const f = mtof(nt(deg, 1) + (s === 6 || s === 14 ? 7 : 0) + (ph >= 2 ? 12 : 0)); osc(L.bow, t, 'sawtooth', f, f * 0.997, sd * 2.4, 0.16, 0.012); osc(L.bow, t, 'sawtooth', f * 2.005, f * 2, sd * 2, 0.07, 0.012);
  }
  // nyckelharpe-lead
  if (L.bow.gain.value > 0.04 && (s === 0 || s === 8) && m !== 'lose') {
    const ph = ((bar % 8) * 2 + (s ? 1 : 0));
    const mel = [4, 2, 3, 4, 6, 4, 2, 0, 4, 5, 6, 7, 6, 4, 3, 2];
    const d = mel[ph] + ((M.loop & 1) && ph % 4 === 3 ? 1 : 0);
    if (m === 'play' && r() < 0.5) return advance();
    bow(L.bow, t, mtof(nt(d, 1) + 12), sd * (s === 0 ? 8 : 7.5), m === 'menu' ? 0.13 : boss ? 0.2 : 0.12);
  }
  if (m === 'lose' && s === 0 && bar < 2) bow(L.bow, t + 0.6, mtof(nt(0, 1)), barLen * 0.9, 0.12);
  advance();
  function advance() { M.next = t + sd; M.step++; if (M.step >= 16) { M.step = 0; M.bar++; if (M.bar % 8 === 0) M.loop++; } }
}
