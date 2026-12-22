// Opptak og kontroll av daglige runder. Simuleringen er deterministisk, så en daglig runde kan spilles av på nytt
// fra frø + inndata + kortvalg, og poengene sammenlignes med det som er oppgitt. Daglig modus bruker egne regler
// (ingen laboratorieoppgraderinger, ingen alternative ferdigheter, ingen artefakter), så oppsettet er likt for alle.
import { newRun, step, pickCard, forfeit, DT } from './sim.js';
import { dailySeed, dailyHero } from './meta2.js';

export const dailyOpts = key => ({ diff: 'rainstorm', stage: null, stageNo: 1, pacts: {}, noPacts: true, daily: key, net: null });
export const dailyMeta = () => ({ v: 2, smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm', alts: {}, sagas: {}, pacts: {}, log: { items: {}, kills: {}, bosses: {}, stages: {} } });

const FL = ['m1', 'm2', 'sh', 'r', 'jump', 'slide', 'unstick', 'm1P', 'shP', 'rP', 'jumpP', 'eP', 'qP', 'sprintT'];
const q = (v, s) => Math.round((+v || 0) * s) / s;
// avrunder inndata slik at det som spilles og det som tas opp er nøyaktig det samme
export function qin(o) {
  o.mx = q(o.mx, 1000); o.mz = q(o.mz, 1000); o.ax = q(o.ax, 1000); o.az = q(o.az, 1000);
  if (o.cam) { const c = o.cam; c.ox = q(c.ox, 100); c.oy = q(c.oy, 100); c.oz = q(c.oz, 100); c.dx = q(c.dx, 1000); c.dy = q(c.dy, 1000); c.dz = q(c.dz, 1000); }
  for (const k of FL) o[k] = !!o[k];
  return o;
}

const zz = v => ((v << 1) ^ (v >> 31)) >>> 0, unzz = u => (u >>> 1) ^ -(u & 1);
function put(a, u) { while (u >= 128) { a.push((u & 127) | 128); u = Math.floor(u / 128); } a.push(u); }
export function createRecorder() {
  const R = { inputs: [], picks: [], ff: 0, add(o) { R.inputs.push(o); }, pick(i) { R.picks.push(i); }, forfeit() { R.ff = 1; } };
  R.bytes = () => {
    const a = [1]; put(a, R.inputs.length); put(a, R.picks.length); a.push(R.ff); for (const p of R.picks) a.push(p);
    const pv = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const o of R.inputs) {
      let f = 0; FL.forEach((k, i) => { if (o[k]) f |= 1 << i; }); if (o.cam) f |= 1 << 14; put(a, f);
      const v = [Math.round(o.mx * 1000), Math.round(o.mz * 1000), Math.round(o.ax * 1000), Math.round(o.az * 1000)];
      if (o.cam) { const c = o.cam; v.push(Math.round(c.ox * 100), Math.round(c.oy * 100), Math.round(c.oz * 100), Math.round(c.dx * 1000), Math.round(c.dy * 1000), Math.round(c.dz * 1000)); }
      for (let i = 0; i < v.length; i++) { put(a, zz(v[i] - pv[i])); pv[i] = v[i]; }
    }
    return Uint8Array.from(a);
  };
  return R;
}
export function decodeBytes(u) {
  let p = 0; const get = () => { let r = 0, m = 1, b; do { b = u[p++]; r += (b & 127) * m; m *= 128; } while (b & 128); return r; };
  if (u[p++] !== 1) throw new Error('unknown format');
  const n = get(), np = get(), ff = u[p++], picks = []; for (let i = 0; i < np; i++) picks.push(u[p++]);
  if (n > 60 * 60 * 40) throw new Error('too long');
  const inputs = [], pv = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let k = 0; k < n; k++) {
    const f = get(), o = {}; FL.forEach((nm, i) => { o[nm] = !!(f & (1 << i)); });
    const m = f & (1 << 14) ? 10 : 4;
    for (let i = 0; i < m; i++) pv[i] += unzz(get());
    o.mx = pv[0] / 1000; o.mz = pv[1] / 1000; o.ax = pv[2] / 1000; o.az = pv[3] / 1000;
    o.cam = m === 10 ? { ox: pv[4] / 100, oy: pv[5] / 100, oz: pv[6] / 100, dx: pv[7] / 1000, dy: pv[8] / 1000, dz: pv[9] / 1000 } : null;
    inputs.push(o);
  }
  return { inputs, picks, ff };
}
async function pipe(u8, S) { const s = new Blob([u8]).stream().pipeThrough(new S('gzip')); return new Uint8Array(await new Response(s).arrayBuffer()); }
export const canPack = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
export async function pack(rec) {
  const z = await pipe(rec.bytes(), CompressionStream); let s = ''; for (let i = 0; i < z.length; i += 8192) s += String.fromCharCode.apply(null, z.subarray(i, i + 8192));
  return btoa(s);
}
export async function unpack(b64) { const s = atob(b64), z = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) z[i] = s.charCodeAt(i); return decodeBytes(await pipe(z, DecompressionStream)); }

// spiller av en daglig runde og returnerer poengene (eller null hvis opptaket er ugyldig)
export async function replayDaily(rp, onProgress) {
  const key = rp.date, hero = dailyHero(key), data = await unpack(rp.d);
  const G = newRun(dailySeed(key), hero, dailyMeta(), dailyOpts(key));
  let ci = 0, pi = 0, t0 = Date.now();
  while (G.state !== 'win' && G.state !== 'lose') {
    if (G.state === 'levelup') { if (pi >= data.picks.length) break; pickCard(G, data.picks[pi++]); continue; }
    if (ci >= data.inputs.length) { if (data.ff) forfeit(G); break; }
    step(G, data.inputs[ci++], DT);
    if ((ci & 1023) === 0 && Date.now() - t0 > 30) { if (onProgress) onProgress(ci / data.inputs.length); await new Promise(r => setTimeout(r, 0)); t0 = Date.now(); }
  }
  if (!G.result) return null;
  return { score: G.result.score, hero: G.heroId, win: G.result.win, stages: G.result.stages, t: Math.floor(G.t) };
}
