// Test av delt verden uten nettleser: én vert og flere gjester utveksler meldinger gjennom minnet, med forsinkelse og jitter.
// node tests/coop.mjs [scenario] [sekunder] [spillere] [seed]
//   scenario: base | revive | migrate | wipe | leave | bal
import { newRun, step, pickCard, hurtPlayer, DT } from '../src/game/sim.js';
import { makeCoop } from '../src/game/coop.js';
import { botInput } from './bot.mjs';

const scen = process.argv[2] || 'base', secs = +(process.argv[3] || 120), NP = +(process.argv[4] || 3), seed = +(process.argv[5] || 777);
const LAT = +(process.env.LAT || 5), JIT = +(process.env.JIT || 3); // ticks (1 tick = 16,7 ms)
const mkMeta = () => ({ smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm', pacts: {} });
const HEROES = ['commando', 'huntress', 'bandit', 'captain'];
const wire = m => JSON.parse(JSON.stringify(m));
let tick = 0, rnd = 12345; const rr = () => (rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

const nodes = [];
const mkNode = (id, role) => {
  const N = { id, role, hostId: role === 'guest' ? 'host' : null, up: true, q: [], G: null, out: [] };
  N.G = newRun(seed, HEROES[nodes.length % 4], mkMeta(), { diff: 'rainstorm', pacts: {}, net: role });
  N.io = {
    me: () => N.id,
    send: (m, o) => {
      o = o || {}; const targets = [];
      if (N.role === 'guest') { const h = nodes.find(x => x.id === N.hostId); if (h) targets.push(h); }
      else for (const x of nodes) { if (x === N || x.hostId !== N.id || (o.to && o.to !== x.id) || o.except === x.id) continue; targets.push(x); }
      for (const t of targets) { const lat = o.transient && rr() < 0.02 ? 1e9 : Math.max(1, LAT + Math.round((rr() - 0.5) * 2 * JIT)); t.q.push({ at: tick + lat, from: N.id, m: wire(m) }); }
    },
  };
  makeCoop(N.G, role, N.io);
  nodes.push(N); return N;
};
const H = mkNode('host', 'host');
for (let i = 1; i < NP; i++) { mkNode('g' + i, 'guest'); H.G.coop.addRemote('g' + i, 'g' + i); }
const handle = (N, f) => {
  const G = N.G;
  if (N.role === 'host') { if (f.m.k === 'p') G.coop.pos(f.from, f.m); else G.coop.hostMsg(G, f.from, f.m); }
  else G.coop.guestMsg(G, f.m);
};
const inputFor = (N, i) => { const o = botInput(N.G, i + nodes.indexOf(N) * 7); if (N.hold) Object.assign(o, N.hold(N.G)); return o; };
const posMsg = N => { const p = N.G.p; return { k: 'p', x: p.x, y: p.y, z: p.z, vx: p.vx, vz: p.vz, hp: p.hp / p.max, st: N.G.stage.id }; };
const matesFor = N => { // etterligner main.js: nedslåtte lagkamerater i samme bane
  N.G.mates = nodes.filter(x => x !== N && x.up && x.G.p.dead && x.G.stage.id === N.G.stage.id).map(x => ({ id: x.id === H.id && x.role === 'host' ? 'host' : x.id, name: x.id, x: x.G.p.x, y: x.G.p.y, z: x.G.p.z, dead: true }));
};
const deaths = {}, minHp = {}, stageAt = {}; const errs = []; let stageEvents = 0, revived = false, migrated = false, mism = 0, maxGap = 0;
const sameStage = () => nodes.filter(n => n.up).every(n => n.G.stageNo === nodes.find(x => x.up && x.role === 'host').G.stageNo);
const t0 = Date.now(); let stepMs = 0;
for (tick = 0; tick < secs * 60; tick++) {
  const live = nodes.filter(n => n.up);
  if (live.every(n => n.G.state === 'win' || n.G.state === 'lose')) break;
  for (const N of live) { N.q.sort((a, b) => a.at - b.at); while (N.q.length && N.q[0].at <= tick) handle(N, N.q.shift()); }
  // lagkameratenes posisjon til verten (10 Hz)
  if (tick % 6 === 0) for (const N of live) if (N.role === 'guest') { const h = nodes.find(x => x.id === N.hostId && x.up); if (h) h.q.push({ at: tick + LAT, from: N.id, m: wire(posMsg(N)) }); }
  // scenarier
  if (scen === 'revive' && tick === 60 * 30) { const g = nodes[1]; g.G.p.inv = 0; hurtPlayer(g.G, 99999, 'contact'); }
  if (scen === 'revive' && tick === 60 * 31) { const g = nodes[1]; const o = nodes[2] || H; o.hold = G => { const m = (G.mates || [])[0]; return m ? { e: true, eP: true, mx: 0, mz: 0, m1: false } : {}; }; o.G.p.x = g.G.p.x + 1; o.G.p.z = g.G.p.z; o.G.p.y = g.G.p.y; }
  if (scen === 'migrate' && tick === 60 * 40) { H.up = false; mkMig(); }
  if (scen === 'wipe' && tick === 60 * 30) for (const N of live) { N.G.p.inv = 0; N.G.p.hp = 1; hurtPlayer(N.G, 99999, 'contact'); }
  if (scen === 'leave' && tick === 60 * 30) { const g = nodes[nodes.length - 1]; g.up = false; H.G.coop.drop(g.id); }
  const tS = process.hrtime.bigint();
  try {
    for (const N of live) {
      const G = N.G; if (G.state === 'win' || G.state === 'lose') continue;
      matesFor(N); { const d = deaths[N.id] || (deaths[N.id] = { n: 0, was: false }); if (G.p.dead && !d.was) d.n++; d.was = !!G.p.dead; minHp[N.id] = Math.min(minHp[N.id] ?? 1, G.p.hp / G.p.max); if (N === H && !(G.stageNo in stageAt)) stageAt[G.stageNo] = Math.round(G.t); }
      step(G, inputFor(N, tick), DT); G.coop.after(G);
      for (const e of G.ev) if (e.k === 'stage' && N === H) stageEvents++;
      G.ev.length = 0;
      if (G.state === 'levelup') pickCard(G, 0);
    }
  } catch (e) { errs.push(e.stack.split('\n').slice(0, 4).join(' | ')); break; }
  stepMs += Number(process.hrtime.bigint() - tS) / 1e6;
  if (scen === 'revive' && !revived && nodes[1].up && nodes[1].G.t > 31 && !nodes[1].G.p.dead) revived = true;
  if (tick % 60 === 59 && !sameStage()) mism++;
}
function mkMig() { // etterligner main.js: første gjest overtar, de andre kobler til den
  const nh = nodes[1], others = nodes.filter(n => n.up && n !== nh);
  nh.role = 'host'; nh.id0 = nh.id; nh.hostId = null; nh.G.coop.promote(nh.G, others.map(o => ({ id: o.id, name: o.id })));
  for (const o of others) o.hostId = nh.id;
  migrated = true;
}
const f = N => ({ id: N.id, up: N.up, role: N.role, st: N.G.state, stage: N.G.stageNo + ':' + N.G.stage.id, t: +N.G.t.toFixed(1), lvl: N.G.level, kills: N.G.kills, en: N.G.enemies.length, hp: Math.round(N.G.p.hp), dead: !!N.G.p.dead, silver: N.G.silver, tp: N.G.tp.state });
const r = { scen, NP, LAT, JIT, nodes: nodes.map(f), stageEvents, mism, revived, migrated, deaths: Object.values(deaths).reduce((a, d) => a + d.n, 0), minHp: Object.values(minHp).map(v => +v.toFixed(2)), stageAt, msPerTick: +(stepMs / Math.max(1, tick)).toFixed(2), errs, wall: Math.round((Date.now() - t0) / 1000) };
console.log(JSON.stringify(r));
