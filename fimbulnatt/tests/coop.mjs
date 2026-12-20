// Test av delt verden uten nettleser: én vert og to gjester utveksler meldinger gjennom minnet.
// node tests/coop.mjs [sekunder] [seed]
import { newRun, step, pickCard, DT } from '../src/game/sim.js';
import { makeCoop } from '../src/game/coop.js';
import { botInput } from './bot.mjs';

const secs = +(process.argv[2] || 240), seed = +(process.argv[3] || 777);
const mkMeta = () => ({ smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm', pacts: {} });
const opts = role => ({ diff: 'rainstorm', noPacts: true, net: role });
const H = newRun(seed, 'commando', mkMeta(), opts('host'));
const guests = ['g1', 'g2'].map((id, i) => ({ id, G: newRun(seed, ['huntress', 'bandit'][i], mkMeta(), opts('guest')), inbox: [] }));
const hostInbox = [];
const wire = m => JSON.parse(JSON.stringify(m));
const hio = { me: () => 'host', send: (m, o) => { for (const g of guests) { if (o && ((o.to && o.to !== g.id) || o.except === g.id)) continue; g.inbox.push(wire(m)); } } };
const hc = makeCoop(H, 'host', hio); for (const g of guests) hc.addRemote(g.id, g.id);
for (const g of guests) makeCoop(g.G, 'guest', { me: () => g.id, send: m => hostInbox.push([g.id, wire(m)]) });

let stagesSeen = 0, errs = [], maxPup = 0, mism = 0;
const sameStage = () => guests.every(g => g.G.stageNo === H.stageNo && g.G.stage.id === H.stage.id);
for (let i = 0; i < secs * 60; i++) {
  const all = [H, ...guests.map(g => g.G)];
  if (all.every(G => G.state === 'win' || G.state === 'lose')) break;
  // nettverk: levér meldinger
  for (const g of guests) while (g.inbox.length) g.G.coop.guestMsg(g.G, g.inbox.shift());
  while (hostInbox.length) { const [id, m] = hostInbox.shift(); H.coop.hostMsg(H, id, m); }
  if (i % 6 === 0) for (const g of guests) { const p = g.G.p; H.coop.pos(g.id, { x: p.x, y: p.y, z: p.z, vx: p.vx, vz: p.vz, hp: p.hp / p.max, st: g.G.stage.id }); }
  try {
    for (const G of all) {
      if (G.state === 'win' || G.state === 'lose') continue;
      step(G, botInput(G, i), DT); G.coop.after(G);
      for (const e of G.ev) if (e.k === 'stage' && G === H) stagesSeen++;
      G.ev.length = 0;
      if (G.state === 'levelup') pickCard(G, 0);
    }
  } catch (e) { errs.push(e.stack.split('\n').slice(0, 3).join(' | ')); break; }
  maxPup = Math.max(maxPup, guests[0].G.enemies.length);
  if (i % 60 === 59 && !sameStage()) mism++;
}
const f = G => ({ st: G.state, stage: G.stageNo + ':' + G.stage.id, t: +G.t.toFixed(1), lvl: G.level, kills: G.kills, en: G.enemies.length, hp: Math.round(G.p.hp), dead: !!G.p.dead, tp: G.tp.state + ':' + Math.round(G.tp.charge * 100), silver: G.silver });
console.log(JSON.stringify({ host: f(H), g1: f(guests[0].G), g2: f(guests[1].G), stagesSeen, maxPup, mism, errs }));
