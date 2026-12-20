// Tester utstyr, nye gjenstander, baneendringer og interaktive objekter: ingen NaN, ingen unntak.
import { newRun, step, spawnEnemy, grantItem, DT } from '../src/game/sim.js';
import { ENEMIES, ITEMS, EQUIP, MODIFIERS, SHRINES } from '../src/data/defs.js';
import { giveEquip, eqCdOf } from '../src/game/extras.js';
import { botInput } from './bot.mjs';
const meta = { smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm' };
let bad = 0;
const fresh = (seed = 99) => { const G = newRun(seed, 'commando', meta, { diff: 'rainstorm', noPacts: true }); G.enemies.length = 0; G.director = false; G.stage.peaceful = false; return G; };
const pack = G => { const ids = Object.keys(ENEMIES).slice(0, 6); ids.forEach((id, i) => spawnEnemy(G, ENEMIES[id], G.p.x + 8 + i * 2, G.p.z + (i % 2 ? 6 : -6), { force: true })); };
const run = (name, G, n, fn) => {
  let err = null; try {
    for (let i = 0; i < n; i++) { const inp = botInput(G, i); if (fn) fn(inp, i); step(G, inp, DT); G.ev.length = 0; if (G.p.hp < G.p.max * 0.3) G.p.hp = G.p.max; if (![G.p.x, G.p.y, G.p.z, G.p.hp].every(Number.isFinite)) { err = 'NaN spiller'; break; } for (const e of G.enemies) if (![e.x, e.y, e.z, e.hp].every(Number.isFinite)) { err = 'NaN fiende ' + e.id; break; } if (err) break; }
  } catch (x) { err = x.stack.split('\n').slice(0, 3).join(' | '); }
  console.log((err ? 'FEIL ' : 'ok   ') + name.padEnd(16), err || ''); if (err) bad++;
};
// utstyr: gi, bruk gjentatte ganger
for (const id of Object.keys(EQUIP)) {
  const G = fresh(); pack(G); giveEquip(G, id, true);
  if (G.equip !== id) { console.log('FEIL utstyr ikke gitt', id); bad++; continue; }
  let used = 0; const cd0 = () => G.eqCd;
  run('utstyr ' + id, G, 60 * 14, (inp, i) => { if (i % 30 === 5) inp.qP = true; if (G.eqCd > 0 && G.eqCd === G.eqMax) used++; if (i % 200 === 0 && G.enemies.length < 4) pack(G); });
  if (!(used > 0 || G.eqCd > 0)) { console.log('FEIL utstyret ble aldri brukt', id); bad++; } void cd0; void eqCdOf;
}
// gjenstander: tre kopier hver, kamp i 10 sekunder
for (const id of Object.keys(ITEMS)) {
  const G = fresh(); for (let i = 0; i < 3; i++) grantItem(G, id); pack(G);
  run('gjenstand ' + id, G, 60 * 8, (inp, i) => { if (i % 150 === 0 && G.enemies.length < 5) pack(G); });
}
// baneendringer
for (const id of Object.keys(MODIFIERS)) {
  const G = fresh(); G.modId = id; G.mv = MODIFIERS[id]; G.director = true; G.stage.peaceful = false;
  run('endring ' + id, G, 60 * 25);
}
// interaktive objekter: bruk hver type
for (const kind of ['utstyr', 'maane', 'skriver1', 'skriver2', 'kjel1', 'kjel2']) {
  const G = fresh(); G.silver = 9999; G.stageNo = 3; for (const id of ['stungren', 'fireworks', 'elixir', 'sticky', 'atg', 'bandolier', 'bottled', 'dagger', 'meathook']) for (let i = 0; i < 3; i++) grantItem(G, id);
  G.shrines.push({ id: G.nextId++, kind, x: G.p.x + 1, z: G.p.z, y: G.p.y, used: false, uses: 0 });
  const before = JSON.stringify(G.items) + G.equip;
  run('objekt ' + kind, G, 90, (inp, i) => { if (i === 5 || i === 40) inp.eP = true; });
  const sh = G.shrines[G.shrines.length - 1]; const changed = before !== JSON.stringify(G.items) + G.equip || G.caseOpen || G.cases || sh.used;
  if (!changed) { console.log('FEIL objektet gjorde ingenting', kind); bad++; }
}
if (bad) { console.log(bad, 'feil'); process.exit(1); } console.log('extras OK');
