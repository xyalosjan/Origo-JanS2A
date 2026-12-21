// Landemerker: finnes, er solide (spilleren går ikke gjennom), og ingen kister/teleporter/helligdommer ligger inni dem.
import { newRun, startStage, step, DT } from '../src/game/sim.js';
import { STAGE_LM } from '../src/data/landmarks.js';
const meta = { smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm' };
let bad = 0, made = 0, tot = 0;
const inBox = (L, x, z, m = 0) => { const dx = x - L.x, dz = z - L.z, c = Math.cos(L.rot), s = Math.sin(L.rot); const lx = dx * c + dz * s, lz = -dx * s + dz * c; return Math.abs(lx) < L.hx + m && Math.abs(lz) < L.hz + m; };
for (const id of Object.keys(STAGE_LM)) for (const seed of [3, 4, 5]) {
  const G = newRun(seed, 'commando', meta, { diff: 'rainstorm', noPacts: true });
  startStage(G, id); G.enemies.length = 0; G.director = false; tot++;
  if (!G.lm) continue; made++; const o = G.objs.find(q => q.kind === 'lm'); const L = { x: o.x, z: o.z, hx: o.hx, hz: o.hz, rot: o.rot, y0: G.lm.y0, h: G.lm.h };
  for (const c of G.chests) if (inBox(L, c.x, c.z)) { console.log('FEIL kiste i landemerke', id, seed); bad++; }
  for (const s of G.shrines) if (inBox(L, s.x, s.z)) { console.log('FEIL helligdom i landemerke', id, seed); bad++; }
  if (inBox(L, G.tp.x, G.tp.z, 4)) { console.log('FEIL teleporter i landemerke', id, seed); bad++; }
  // gå rett mot midten fra ti meter utenfor
  const a = 0.7 + seed; const d = Math.hypot(L.hx, L.hz) + 10;
  G.p.x = L.x + Math.cos(a) * d; G.p.z = L.z + Math.sin(a) * d; G.p.hp = G.p.max = 1e9;
  const boxes = G.objs.filter(q => q.kind === 'lmc'); if (!boxes.length) { console.log('FEIL ingen kollisjonsbokser', id); bad++; }
  let inside = 0;
  for (let i = 0; i < 60 * 8; i++) { const dx = L.x - G.p.x, dz = L.z - G.p.z, n = Math.hypot(dx, dz) || 1; step(G, { mx: dx / n, mz: dz / n, ax: dx / n, az: dz / n, cam: null }, DT); G.ev.length = 0; if (boxes.some(b => G.p.y < b.top - 0.8 && inBox(b, G.p.x, G.p.z, -0.15))) inside++; }
  if (inside > 0) { console.log('FEIL spiller kom inn i landemerke', id, seed, inside); bad++; }
}
console.log(`landemerker ${made}/${tot} laget`);
console.log(bad ? 'FEIL landmark' : 'OK landmark'); process.exit(bad ? 1 : 0);
