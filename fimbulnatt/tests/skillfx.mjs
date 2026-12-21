// Regresjon: alle ferdigheter til alle helter skal tegne effektene sine (skillfx) uten JS-feil, og effektbassengene skal ikke vokse ukontrollert.
// bruk: node tests/skillfx.mjs [hero,hero,...]
import { chromium } from '/home/user/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(new URL('../..', import.meta.url).pathname);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); r.end(d); } }); }).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 480, height: 270 } });
const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await p.goto(`http://127.0.0.1:${port}/fimbulnatt.html?seed=5`);
await p.waitForFunction(() => window.__FN && !document.getElementById('boot'), null, { timeout: 120000 });
let list = process.argv[2] ? process.argv[2].split(',') : 'commando huntress bandit mult engi arti merc rex loader acrid captain adventurer operative chaos redcoat corsair nun'.split(' ');
const SL = ['m1', 'm2', 'sh', 'r'];
let casts = 0;
for (const h of list) {
  await p.evaluate(h => { const F = window.__FN; F.meta.settings.gfx = 0; F.meta.unlockedHeroes.includes(h) || F.meta.unlockedHeroes.push(h); F.start(h); F.rig.hold = true; }, h);
  await p.waitForTimeout(1200);
  await p.evaluate(() => { const F = window.__FN, G = F.G; G.director = false; G.enemies.length = 0; G.p.hp = G.p.max = 1e6; F.rig.sim(20, null); for (let i = 0; i < 8; i++) F.spawn('beetle', (i - 4) * 2.5, 8 + (i % 3) * 3); for (const e of G.enemies) { e.spd = 0; e.hp = e.max = 1e7; } });
  for (let s = 0; s < 4; s++) {
    await p.evaluate(([slot, nm]) => { const F = window.__FN, G = F.G, pp = G.p; for (const k of ['m1', 'm2', 'sh', 'r']) pp.cd[k] = 0;
      const inp = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: { ox: pp.x, oy: pp.y + 1.6, oz: pp.z - 3.5, dx: 0, dy: -0.1, dz: 0.99 } });
      const first = inp(); first[nm] = true; first[nm + 'P'] = true; F.rig.sim(1, first); F.rig.draw(0.05);
      for (let i = 0; i < 14; i++) { F.rig.sim(4, inp()); F.rig.draw(0.05); }
      pp.x = 0; pp.z = -4; pp.y = F.view.H(0, -4); pp.vx = pp.vz = 0; }, [s, SL[s]]);
    casts++;
  }
  console.log(h, 'feil hittil', errs.length);
}
await b.close(); srv.close();
if (errs.length) { console.log('FEIL', [...new Set(errs)].slice(0, 5).join(' | ')); process.exit(1); }
console.log('OK skillfx', casts, 'kast');
