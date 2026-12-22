// Regresjon: å ta en gjenstand (hendelsen 'item') skal vise en toast uten JS-feil og uten å fryse tegningen.
import { chromium } from '/home/user/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(new URL('../..', import.meta.url).pathname);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.css') ? 'text/css' : 'application/octet-stream' }); r.end(d); } }); }).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 800, height: 450 } });
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
await p.goto(`http://127.0.0.1:${port}/fimbulnatt.html?seed=3`);
await p.waitForFunction(() => window.__FN && !document.getElementById('boot'), null, { timeout: 120000 });
await p.evaluate(() => window.__FN.start('commando'));
await p.waitForTimeout(2500);
await p.evaluate(() => { const F = window.__FN; F.G.ev.push({ k: 'item', id: 'jernring', rar: 1 }, { k: 'item', id: 'draupnir', rar: 2 }); });
await p.waitForFunction(() => document.querySelectorAll('#toasts .toast .tn').length >= 2, null, { timeout: 30000 });
const toasts = await p.locator('#toasts .toast .tn').allTextContents();
await p.evaluate(() => { const F = window.__FN, q = F.G.p, x = q.x, y = q.y, z = q.z; const E = F.G.ev;
  E.push({ k: 'altar', x, z, kind: 'dgun' }, { k: 'arc', x, y, z, ang: 0, r: 4, arc: 6.3, big: true }, { k: 'banner', text: 'Test', sub: 'under' }, { k: 'beam', x1: x, y1: y, z1: z, x2: x + 3, y2: y + 1, z2: z, col: '#fff', glaive: true }, { k: 'bolt', x, y, z, r: 1.2, col: '#bfe8ff' }, { k: 'boom', x, y, z, r: 4.5, col: '#f80' }, { k: 'cast', s: 'rifle', slot: 'm1', x, y, z }, { k: 'chest', x, y, z, tier: 1 }, { k: 'dash', x, y, z, blink: true }, { k: 'deny', x, z, cost: 50 }, { k: 'dmg', x, y: y + 1, z, v: 12, crit: true }, { k: 'dodge', x, z }, { k: 'down' }, { k: 'dshot', x, y, z, tx: x + 2, ty: y, tz: z, col: '#ffe08a' }, { k: 'eshot', x, y, z, kind: 'orb', big: false }, { k: 'fire', kind: 'bullet', x, y, z }, { k: 'flame', x, y, z, dx: 1, dz: 0, ang: 1, r: 5, col: '#f60', wide: false }, { k: 'gold', x, y, z, v: 5 }, { k: 'heal', x, z }, { k: 'hurt', v: 5, x, z, kind: 'melee' }, { k: 'jump', x, y, z }, { k: 'kill', x, y, z, big: true, t: 'beetle' }, { k: 'land', x, y, z, v: 20 }, { k: 'level', lvl: 3 }, { k: 'mantle', x, y, z }, { k: 'pad', x, y, z }, { k: 'ring', x, y, z, r: 12, col: '#0ff', life: 1.5 }, { k: 'sfx', n: 'boom' }, { k: 'shake', v: 0.3 }, { k: 'slide', x, y, z }, { k: 'smoke', x, y, z, r: 3 }, { k: 'walljump', x, y, z }); });
await p.waitForTimeout(3000);
await p.waitForFunction(() => window.__FN.G.ev.length === 0, null, { timeout: 30000 });
const evLeft = await p.evaluate(() => window.__FN.G.ev.length);
console.log('toasts', toasts, 'ev igjen', evLeft, 'feil', errs.length);
await b.close(); srv.close();
if (errs.length || new Set(toasts).size < 2) { console.log('FEIL', errs.slice(0, 3).join(' | ')); process.exit(1); }
console.log('OK itemtoast');
