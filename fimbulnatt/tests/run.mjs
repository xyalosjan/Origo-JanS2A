// Røyktest: kjører botten for alle overlevende og sjekker at simuleringen ikke kræsjer eller gir NaN.
import { execFileSync } from 'node:child_process';
import { SURV_ORDER } from '../src/data/survivors.js';
let ok = true;
for (const hero of SURV_ORDER) {
  let out;
  try { out = JSON.parse(execFileSync('node', ['tests/sim.mjs', hero, '240', '5'], { encoding: 'utf8' })); } catch (e) { console.log(hero, 'FEIL (kræsj)', String(e.stderr || e.message).slice(0, 400)); ok = false; continue; }
  const good = out.fin && out.t > 20 && out.kills > 3 && out.maxEnemies > 3;
  console.log(hero, good ? 'OK' : 'FEIL', JSON.stringify(out));
  if (!good) ok = false;
}
try { console.log(execFileSync('node', ['tests/features.mjs'], { encoding: 'utf8', stdio: 'pipe' })); console.log('features OK'); } catch (e) { console.log(String(e.stdout)); console.log('features FEIL', String(e.stderr).slice(0, 600)); ok = false; }
process.exit(ok ? 0 : 1);
