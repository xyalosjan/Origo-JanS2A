// Funksjonstest: artefakter, nye gjenstander og droner kjører uten feil og gir forventet effekt.
import { newRun, step, grantItem, pickCard, DT } from '../src/game/sim.js';
import { PACTS, SHRINES, ITEMS } from '../src/data/defs.js';
let ok = true; const say = (n, g, m) => { console.log(n, g ? 'OK' : 'FEIL', m || ''); if (!g) ok = false; };
function run(G, secs) {
  const inp = { mx: 0, mz: 0, interact: true };
  for (let i = 0; i < secs * 60 && G.state !== 'win' && G.state !== 'lose'; i++) {
    inp.mx = Math.cos(G.t * 0.4); inp.mz = Math.sin(G.t * 0.4); step(G, inp, DT); G.ev.length = 0;
    if (G.state === 'levelup') { if (G.cards) pickCard(G, 0); else G.state = 'play'; }
  }
}
const fin = G => [G.p.hp, G.p.x, G.p.z, G.kills, G.p.max].every(Number.isFinite);
for (const k of Object.keys(PACTS)) {
  const G = newRun(7, 'eirik', { pacts: { [k]: true } }); run(G, 200 + (k === 'eliter' ? 30 : 0));
  say('artefakt ' + k, fin(G) && G.t > 20, `t=${G.t.toFixed(0)} kills=${G.kills} fiender=${G.enemies.length} kister=${G.chests.length}`);
}
{ const G = newRun(9, 'asa', { pacts: Object.fromEntries(Object.keys(PACTS).map(k => [k, true])) }); run(G, 240); say('alle artefakter', fin(G)); }
{ const G = newRun(11, 'asa', {}); for (const id of ['medkit', 'skjoldgen', 'willowisp', 'scythe', 'skjoldgen']) grantItem(G, id);
  say('skjold', G.shMax > 0, 'shMax=' + G.shMax); G.shield = G.shMax; run(G, 120); say('nye gjenstander', fin(G) && G.kills > 20, `kills=${G.kills} hp=${G.p.hp.toFixed(0)}`); }
{ const G = newRun(13, 'eirik', {}); const drones = Object.keys(SHRINES).filter(k => SHRINES[k].drone);
  for (const k of drones) { const s = G.shrines.find(s => s.kind === k); say('dronekilde ' + k, !!s); }
  for (const k of drones) G.drones.push({ id: 900 + G.drones.length, type: SHRINES[k].drone, x: 0, z: 0, cd: 0.5, ang: G.drones.length });
  G.weapons.length = 0; run(G, 90); say('droner dreper', fin(G) && G.kills > 5, 'kills=' + G.kills + ' (uten våpen)'); }
{ const G = newRun(15, 'asa', {}); const s = G.shrines.find(s => s.kind === 'dgun'); G.p.x = s.x; G.p.z = s.z; G.silver = 99;
  const inp = { mx: 0, mz: 0, interact: true }; for (let i = 0; i < 120; i++) { step(G, inp, DT); G.ev.length = 0; }
  say('reparer drone', G.drones.length === 1 && s.used, 'droner=' + G.drones.length + ' sølv=' + G.silver); }
process.exit(ok ? 0 : 1);
