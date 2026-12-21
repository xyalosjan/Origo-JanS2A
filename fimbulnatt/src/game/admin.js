// Adminpanel (Shift+V i spillet, eller via Tab). Alt her endrer bare den pågående runden.
// Så snart en handling brukes, får runden egen kopi av lagringsdataene (G.meta) og blir merket G.cheat:
// da telles verken belønning, opplåsinger, loggbok eller topplister, og den ekte lagringen røres ikke.
import { ITEMS, ENEMIES, BOSSES, EQUIP, SHRINES, CHEST_TIERS, AFFIXES } from '../data/defs.js';
import { STAGES } from '../data/stages.js';
import { DIFFS } from '../data/stages.js';
import { H } from '../core/terrain.js';
import { ev, recalc, addXp, addChest, spawnEnemy, killEnemy, activateTp, advanceStage, startStage, coeff, enemyLevel } from './sim.js';
import { giveEquip } from './extras.js';

const TAU = Math.PI * 2;
export const ADM_DEF = () => ({ god: false, one: false, nocd: false, jumps: false, fly: false, nospawn: false, freeze: false, ts: 1, dmg: 1, as: 1, spd: 1, hp: 1, crit: 0, armor: 0, regen: 0, proj: 0, luck: 0, mag: 1, rev: 0 });
// tall-verdier med forslag (nøkkel, navn, forslag, forklaring)
export const ADM_STATS = [
  ['dmg', 'Skade', [1, 2, 5, 10, 50], 'ganger'],
  ['as', 'Angrepsfart', [1, 2, 3, 5], 'ganger'],
  ['spd', 'Bevegelsesfart', [1, 1.5, 2, 3], 'ganger'],
  ['hp', 'Maks liv', [1, 2, 5, 10], 'ganger'],
  ['crit', 'Krittsjanse', [0, 0.25, 0.5, 1], 'ekstra'],
  ['armor', 'Rustning', [0, 50, 200, 500], 'ekstra'],
  ['regen', 'Livsregenerering', [0, 5, 20, 100], 'per sekund'],
  ['proj', 'Ekstra prosjektiler', [0, 1, 2, 4], 'ekstra'],
  ['luck', 'Flaks', [0, 1, 3, 10], 'ekstra'],
  ['mag', 'Magnetrekkvidde', [1, 2, 5, 10], 'ganger'],
  ['rev', 'Ekstra liv', [0, 1, 3, 10], 'ekstra'],
];
export const ADM_SPEEDS = [0.25, 0.5, 1, 2, 3];
export const admOK = G => !!G && !G.net && !G.daily;

// kalles fra recalc: legger administratorverdiene oppå de vanlige
export function admMods(G) {
  const M = G.mods, a = G.adm;
  M.dmg *= a.dmg; M.as *= a.as; M.speed *= a.spd; M.hp *= a.hp; M.crit += a.crit; M.armor += a.armor; M.regen += a.regen;
  M.proj += a.proj; M.luck += a.luck; M.magnet *= a.mag; M.revive += a.rev; if (a.jumps) M.jumps = Math.max(M.jumps, 99);
}
// kalles hvert steg etter spillerbevegelsen
export function admTick(G, inp, dt) {
  const a = G.adm, p = G.p; if (!a) return;
  if (a.god && !p.dead) { p.hp = p.max; G.shield = Math.max(G.shield, G.shMax); }
  if (a.nocd) {
    for (const k in p.cd) p.cd[k] = 0;
    const sks = G.skills || G.hero.skills, S = ['m1', 'm2', 'sh', 'r'];
    for (let i = 0; i < 4; i++) if (sks[i] && sks[i].stocks) { p.stk[S[i]] = sks[i].stocks; p.rch[S[i]] = 0; }
    G.eqCd = 0;
  }
  if (a.fly && !p.dead && !p.hook && !p.evis) {
    const up = (inp.jump ? 1 : 0) - (inp.slide ? 1 : 0);
    p.y += up * 16 * dt; p.vy = 30 * dt; p.grounded = false; p.fall = 0; p.airT = 0; if (p.y < H(p.x, p.z)) p.y = H(p.x, p.z);
  }
}

function enable(G) {
  if (G.adm) return;
  G.adm = ADM_DEF(); G.cheat = true;
  G.meta = JSON.parse(JSON.stringify(G.meta)); // egen kopi: den ekte lagringen røres ikke
  ev(G, { k: 'banner', text: 'Adminpanel brukt', sub: 'Denne runden gir ingen belønning, opplåsing eller plass på topplistene' });
}
const ringPos = (G, r0, r1) => { const a = G.rng() * TAU, r = r0 + G.rng() * (r1 - r0); const x = G.p.x + Math.cos(a) * r, z = G.p.z + Math.sin(a) * r; return [x, z]; };
const near = (G, list) => { let b = null, bd = 1e9; for (const o of list) { const d = Math.hypot(o.x - G.p.x, o.z - G.p.z); if (d < bd) { bd = d; b = o; } } return b; };
const warp = (G, x, z) => { const p = G.p; p.x = x; p.z = z; p.y = Math.max(p.y, H(x, z)) + 0.2; p.vx = p.vz = p.vy = 0; p.dash = null; p.hook = null; p.inv = Math.max(p.inv, 1); };
const R = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

function addItem(G, id, n) {
  const d = ITEMS[id]; if (!d) return 0;
  let k = 0;
  for (let i = 0; i < n; i++) {
    if (d.uniq && G.items[id]) break;
    G.items[id] = (G.items[id] || 0) + 1; k++;
    if (d.on) d.on(G, G.items[id]);
  }
  if (k) { G.itemLog.push({ id, t: G.t }); recalc(G); ev(G, { k: 'item', id, rar: d.rar }); }
  return k;
}

// hovedinngang: returnerer en kort melding til panelet
export function admAct(G, a, v) {
  if (!admOK(G)) return 'Adminpanelet er ikke tilgjengelig i flerspiller og daglig utfordring';
  enable(G);
  const A = G.adm, p = G.p, n = +v;
  switch (a) {
    case 'tog': A[v] = !A[v]; if (v === 'fly' && !A.fly) p.vy = 0; recalc(G); return (A[v] ? 'Slått på: ' : 'Slått av: ') + v;
    case 'stat': { const [k, val] = String(v).split(':'); A[k] = +val; recalc(G); if (k === 'hp') p.hp = Math.min(p.max, Math.max(p.hp, p.max * 0.5)); return 'Satt ' + k + ' til ' + val; }
    case 'speed': A.ts = n; return 'Spillhastighet ' + n + 'x';
    case 'heal': p.dead = false; p.hp = p.max; G.shield = G.shMax; return 'Full helse';
    case 'cd': for (const k in p.cd) p.cd[k] = 0; { const S = ['m1', 'm2', 'sh', 'r'], sks = G.skills || G.hero.skills; for (let i = 0; i < 4; i++) if (sks[i].stocks) { p.stk[S[i]] = sks[i].stocks; p.rch[S[i]] = 0; } } G.eqCd = 0; return 'Ferdigheter klare';
    case 'lvl': { for (let i = 0; i < n; i++) addXp(G, (G.xpNext - G.xp) / G.mods.xp + 1e-6); p.hp = p.max; return 'Nivå ' + G.level; }
    case 'silver': G.silver += n; return '+' + n + ' gull';
    case 'equip': giveEquip(G, v, true); return EQUIP[v].name;
    case 'item': { const k = addItem(G, v.split(':')[0], +v.split(':')[1] || 1); return k ? '+' + k + ' ' + ITEMS[v.split(':')[0]].name : 'Kan ikke gi flere'; }
    case 'unitem': { const [id, c] = v.split(':'), cur = G.items[id] || 0, m = Math.min(cur, +c || 1); if (!m) return 'Har ingen'; G.items[id] = cur - m; if (!G.items[id]) delete G.items[id]; recalc(G); return '-' + m + ' ' + ITEMS[id].name; }
    case 'rar': { let c = 0; for (const id in ITEMS) if (ITEMS[id].rar === n) c += addItem(G, id, 1); return '+' + c + ' gjenstander'; }
    case 'clearitems': { for (const id of Object.keys(G.items)) delete G.items[id]; recalc(G); return 'Alle gjenstander fjernet'; }
    case 'randitems': { const ids = Object.keys(ITEMS).filter(id => ITEMS[id].rar < 4 && !(ITEMS[id].uniq && G.items[id])); let c = 0; for (let i = 0; i < n; i++) { c += addItem(G, ids[(G.rng() * ids.length) | 0], 1); } return '+' + c + ' tilfeldige'; }
    case 'spawn': { const [id, cnt, aff] = String(v).split(':'), d = ENEMIES[id] || BOSSES[id]; if (!d) return 'Ukjent fiende'; const isB = !!BOSSES[id]; let c = 0;
      for (let i = 0; i < Math.min(+cnt || 1, 60); i++) { const [x, z] = ringPos(G, isB ? 14 : 8, isB ? 22 : 16); const e = spawnEnemy(G, d, x, z, { boss: isB, force: true, affix: aff && AFFIXES[aff] ? aff : undefined }); if (e) { c++; if (isB && !G.boss) G.boss = e; } }
      return c + ' x ' + d.name; }
    case 'horde': { const ids = Object.keys(ENEMIES); let c = 0; for (let i = 0; i < n; i++) { const [x, z] = ringPos(G, 10, 24); if (spawnEnemy(G, ENEMIES[ids[(G.rng() * ids.length) | 0]], x, z, { force: true })) c++; } return c + ' fiender'; }
    case 'killall': { let c = 0; for (const e of G.enemies.slice()) if (!e.dead && (v === 'all' || !e.boss)) { killEnemy(G, e, {}); c++; } return c + ' drept'; }
    case 'clearshots': G.eprojs.length = 0; G.tele.length = 0; G.zones.length = 0; return 'Fiendeskudd og farer fjernet';
    case 'next': advanceStage(G); return 'Neste bane: ' + G.stage.name;
    case 'goto': { const st = STAGES[v]; if (!st) return 'Ukjent bane'; G.stageNo = st.stage > 0 ? st.stage : Math.max(1, G.stageNo); startStage(G, v); return st.name; }
    case 'tp': { const t = G.tp; if (!t || t.state === 'none') return 'Ingen teleporter her'; if (t.state === 'idle') activateTp(G); if (t.state === 'charging') { if (t.boss) killEnemy(G, t.boss, {}); t.bossDead = true; t.charge = 1; } return 'Teleporteren fullføres når spillet går videre'; }
    case 'tpon': { const t = G.tp; if (!t || t.state !== 'idle') return 'Teleporteren er ikke klar til å aktiveres'; activateTp(G); return 'Teleporteren er aktivert'; }
    case 'warp': {
      if (v === 'tp') { if (!G.tp || G.tp.state === 'none') return 'Ingen teleporter'; warp(G, G.tp.x + 4, G.tp.z); return 'Ved teleporteren'; }
      if (v === 'start') { warp(G, 0, 0); return 'Ved start'; }
      if (v === 'chest') { const c = near(G, G.chests.filter(c => !c.open)); if (!c) return 'Ingen kister'; warp(G, c.x + 2, c.z); return 'Ved kista'; }
      if (v === 'shrine') { const s = near(G, G.shrines.filter(s => !s.used)); if (!s) return 'Ingen alter'; warp(G, s.x + 2.5, s.z); return 'Ved alteret'; }
      if (v === 'boss') { const b = G.enemies.find(e => e.boss && !e.dead); if (!b) return 'Ingen boss'; warp(G, b.x + 9, b.z); return 'Ved bossen'; }
      return '';
    }
    case 'chest': { const [x, z] = ringPos(G, 3, 5); addChest(G, x, z, +v, true); return CHEST_TIERS[+v].name + ' (gratis)'; }
    case 'shrine': { if (!SHRINES[v]) return ''; const [x, z] = ringPos(G, 4, 6); G.shrines.push({ id: G.nextId++, kind: v, x, z, y: H(x, z), used: false, uses: 0 }); return SHRINES[v].name; }
    case 'time': G.t = Math.max(0, G.t + n * 60); return 'Spilltid ' + Math.floor(G.t / 60) + ' min';
    case 'mount': G.mountain = Math.max(0, (G.mountain || 0) + n); G.diffPct = Math.max(0, (G.diffPct || 0) + 10 * n); return 'Fjellalter: ' + G.mountain;
    case 'diff': G.diffId = v; G.diffVal = (DIFFS[v] || DIFFS.rainstorm).val; return 'Vanskelighet: ' + DIFFS[v].name;
    case 'credits': G.credits = Math.min(600, G.credits + n); return '+' + n + ' direktørkreditt';
    case 'stagesdone': G.stagesDone = Math.max(0, G.stagesDone + n); return 'Fullførte baner: ' + G.stagesDone;
  }
  return '';
}

// info-linjer til systemfanen
export function admInfo(G) {
  const m = Math.floor(G.t / 60), s = Math.floor(G.t % 60);
  return [
    ['Overlevende', G.hero.name], ['Bane', G.stage.name + ' (trinn ' + G.stageNo + ')'], ['Spilltid', m + ':' + String(s).padStart(2, '0')],
    ['Nivå', G.level], ['Gull', G.silver], ['Drepte', G.kills], ['Fiender i live', G.enemies.filter(e => !e.dead).length],
    ['Vanskelighetsfaktor', R(coeff(G)) + 'x'], ['Fiendenivå', R(enemyLevel(G), 1)], ['Direktørkreditt', Math.round(G.credits)],
    ['Gjenstander', Object.values(G.items).reduce((a, b) => a + b, 0)], ['Fjellalter', G.mountain || 0], ['Vanskelighet fra alter', (G.diffPct || 0) + ' %'], ['Frø (seed)', G.seed],
    ['Posisjon', R(G.p.x, 1) + ', ' + R(G.p.y, 1) + ', ' + R(G.p.z, 1)], ['Skade (grunn)', R(G.bd, 1)], ['Skadefaktor', R(G.mods.dmg) + 'x'],
  ];
}
