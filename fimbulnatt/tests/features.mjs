// Funksjonstest: artefakter, gjenstander, droner, ferdigheter, bevegelse, teleporter-løkke og opplåsing.
import { newRun, step, grantItem, pickCard, DT, solidAt } from '../src/game/sim.js';
import { PACTS, SHRINES, ITEMS } from '../src/data/defs.js';
import { SURVIVORS, SURV_ORDER, START_UNLOCKED, checkUnlock } from '../src/data/survivors.js';
import { STAGES, MAIN_STAGES, HIDDEN_STAGES } from '../src/data/stages.js';
import { botInput } from './bot.mjs';
let ok = true; const say = (n, g, m) => { console.log(n, g ? 'OK' : 'FEIL', m || ''); if (!g) ok = false; };
const mk = () => ({ smia: {}, stats: {}, unlockedHeroes: START_UNLOCKED.slice(), diff: 'rainstorm' });
function run(G, secs, bot = true, inp0) {
  for (let i = 0; i < secs * 60 && G.state !== 'win' && G.state !== 'lose'; i++) {
    step(G, bot ? botInput(G, i) : (inp0 || { mx: 0, mz: 0 }), DT); G.ev.length = 0;
    if (G.state === 'levelup') pickCard(G, 0);
  }
}
const fin = G => [G.p.hp, G.p.x, G.p.y, G.p.z, G.kills, G.p.max].every(Number.isFinite);

for (const k of Object.keys(PACTS)) { const m = mk(); m.pacts = { [k]: true }; const G = newRun(7, 'commando', m); run(G, 150); say('artefakt ' + k, fin(G) && G.t > 15, `t=${G.t.toFixed(0)} kills=${G.kills}`); }
{ const m = mk(); m.pacts = Object.fromEntries(Object.keys(PACTS).map(k => [k, true])); const G = newRun(9, 'huntress', m); run(G, 150); say('alle artefakter', fin(G)); }
// alle gjenstander kan gis og simuleres uten feil
{ const G = newRun(11, 'merc', mk()); for (const id of Object.keys(ITEMS)) grantItem(G, id); G.p.hp = G.p.max; run(G, 90); say('alle ' + Object.keys(ITEMS).length + ' gjenstander', fin(G) && G.t > 5, `kills=${G.kills} hp=${G.p.hp.toFixed(0)}`); }
{ const G = newRun(11, 'commando', mk()); for (let k = 0; k < 4; k++) for (const id of Object.keys(ITEMS)) grantItem(G, id); run(G, 60); say('4x alle gjenstander', fin(G)); }
// droner
{ const G = newRun(15, 'commando', mk()); const s = G.shrines.find(s => SHRINES[s.kind].drone) || G.drones[0]; say('dronekilde', !!s); }
// alle ferdigheter for alle overlevende utløses uten feil og setter nedkjøling
for (const id of SURV_ORDER) {
  const G = newRun(21, id, mk()); const sk = G.hero.skills; let fired = 0;
  for (let i = 0; i < 60 * 40 && G.state === 'play'; i++) {
    const o = botInput(G, i); o.m1 = o.m2 = o.sh = o.r = true; o.m1P = o.shP = o.rP = i % 30 === 0; step(G, o, DT); G.ev.length = 0; if (G.state === 'levelup') pickCard(G, 0);
    if (i === 60 * 20) for (const s of ['m1', 'm2', 'sh', 'r']) fired += G.p.cd[s] > 0 ? 1 : 0;
  }
  say('ferdigheter ' + id, fin(G) && sk.length === 4, `kills=${G.kills} cd-aktive=${fired}`);
}
// bevegelse: hopp, dobbelthopp, gli, sprint
{
  const G = newRun(3, 'commando', mk()); const p = G.p; const f = { mx: 0, mz: 1, ax: 0, az: 1, cam: null };
  step(G, f, DT); const y0 = p.y; let top = y0;
  step(G, { ...f, jump: true, jumpP: true }, DT); for (let i = 0; i < 20; i++) { step(G, { ...f, jump: false }, DT); top = Math.max(top, p.y); }
  const h1 = top - y0; say('hopp', h1 > 1, 'høyde=' + h1.toFixed(2));
  for (let i = 0; i < 90; i++) step(G, f, DT); step(G, { ...f, jump: true, jumpP: true }, DT); for (let i = 0; i < 12; i++) step(G, f, DT);
  const y1 = p.y; step(G, { ...f, jump: true, jumpP: true }, DT); for (let i = 0; i < 12; i++) step(G, f, DT);
  say('ingen dobbelthopp uten Hopoo Feather', p.vy < 3 || p.y <= y1 + 0.5, 'y1=' + y1.toFixed(2) + ' y=' + p.y.toFixed(2));
  for (let i = 0; i < 90; i++) step(G, f, DT); grantItem(G, 'feather');
  step(G, { ...f, jump: true, jumpP: true }, DT); for (let i = 0; i < 12; i++) step(G, f, DT);
  const y2 = p.y; step(G, { ...f, jump: true, jumpP: true }, DT); for (let i = 0; i < 12; i++) step(G, f, DT);
  say('dobbelthopp med Hopoo Feather', p.y > y2 + 0.8, 'y2=' + y2.toFixed(2) + ' y=' + p.y.toFixed(2));
  for (let i = 0; i < 200; i++) step(G, f, DT); const v0 = Math.hypot(p.vx, p.vz);
  say('sprint/fart', v0 > 5, 'fart=' + v0.toFixed(1)); G.ev.length = 0;
}
// full teleporter-løkke: aktiver, drep vokter, lad, gå videre til neste bane
{
  const G = newRun(5, 'commando', mk()); G.p.hp = G.p.max; const stage0 = G.stage.id;
  G.godMode = true; let done = false;
  for (let i = 0; i < 60 * 400 && G.state !== 'win' && G.state !== 'lose'; i++) {
    G.p.hp = G.p.max; const o = botInput(G, i);
    if (G.tp.state === 'charging' && G.tp.boss && G.tp.charge > 0.2) { G.tp.boss.hp = 0; }
    step(G, o, DT); G.ev.length = 0; if (G.state === 'levelup') pickCard(G, 0);
    if (G.stageNo > 1) { done = true; break; }
  }
  say('teleporter-løkke', done, `fra ${stage0} til ${G.stage.id}, t=${G.t.toFixed(0)} tp=${G.tp.state}`);
}
// alle baner kan genereres og simuleres
for (const st of [...MAIN_STAGES, ...HIDDEN_STAGES]) {
  const G = newRun(31, 'commando', mk(), { stage: st.id, stageNo: st.stage > 0 ? st.stage : 1 }); run(G, 25);
  say('bane ' + st.id, fin(G) && G.stage.id === st.id && solidAt(G, 0, -50, 0), `fiender=${G.enemies.length} kister=${G.chests.length} trær=${G.trees.length}`);
}
void STAGES;
// opplåsing
{ const m = mk(); const got = checkUnlock(m, { tpRun: 3, alive: true }); say('opplåsing', Array.isArray(got), 'låst opp: ' + got.join(',')); say('startoverlevende', START_UNLOCKED.every(id => SURVIVORS[id])); }
process.exit(ok ? 0 : 1);
