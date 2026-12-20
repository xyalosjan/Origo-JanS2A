// Enkel røyktest: kjører botten for begge helter og sjekker at simuleringen ikke kræsjer eller gir NaN.
import { execFileSync } from 'node:child_process';
let ok = true;
for (const hero of ['asa', 'eirik']) {
  const out = JSON.parse(execFileSync('node', ['tests/sim.mjs', hero, '300', '5'], { encoding: 'utf8' }));
  const good = Number.isFinite(out.t) && out.t > 20 && out.level >= 2 && out.maxEnemies > 10;
  console.log(hero, good ? 'OK' : 'FEIL', JSON.stringify(out));
  if (!good) ok = false;
}
process.exit(ok ? 0 : 1);
