// Fiendevariasjon: teller hvilke fiendetyper og elitetillegg regissøren velger per vanskelighetsgrad og banenummer.
// Spilleren står stille og fiendene fjernes hvert 4. sekund, slik at kreditter og tak oppfører seg som i en pågående runde.
import { newRun, step, DT } from '../src/game/sim.js';
const secs = +process.argv[2] || 240;
const meta = { smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm' };
const idle = { mx: 0, mz: 0, ax: 0, az: 1, cam: null };
for (const diff of ['rainstorm', 'monsoon', 'typhoon', 'ragnarok']) for (const sn of [1, 2, 3, 5, 8]) {
  const G = newRun(777 + sn, 'commando', meta, { diff }); G.stageNo = sn; G.stagesDone = sn - 1; G.t = 0;
  const seen = new WeakSet(), cnt = {}, aff = {}; let total = 0, elites = 0, heavy = 0;
  for (let i = 0; i < secs * 60; i++) {
    step(G, idle, DT); G.ev.length = 0; G.p.hp = G.p.max; if (G.state !== 'play') G.state = 'play';
    for (const e of G.enemies) if (!seen.has(e)) { seen.add(e); if (e.boss || e.def.stream) continue; const k = e.type || e.id; cnt[k] = (cnt[k] || 0) + 1; total++; if (e.def.cost >= 26) heavy++; if (e.affix) { elites++; aff[e.affix] = (aff[e.affix] || 0) + 1; } }
    if (i % 240 === 239) G.enemies.length = 0;
  }
  const ks = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
  const H = -ks.reduce((s, k) => s + (cnt[k] / total) * Math.log2(cnt[k] / total), 0);
  console.log(diff.padEnd(9), 'bane', sn, 'typer', String(ks.length).padStart(2), 'entropi', H.toFixed(2), 'tot', String(total).padStart(4), 'tunge', Math.round(heavy / total * 100) + '%', 'elite', elites, '(' + Object.keys(aff).length + ' tillegg) |', ks.slice(0, 4).map(k => k + ':' + Math.round(cnt[k] / total * 100) + '%').join(' '));
}
