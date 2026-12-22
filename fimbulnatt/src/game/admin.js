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
  ['dmg', 'Damage', [1, 2, 5, 10, 50], 'times'],
  ['as', 'Attack Speed', [1, 2, 3, 5], 'times'],
  ['spd', 'Movement Speed', [1, 1.5, 2, 3], 'times'],
  ['hp', 'Max Health', [1, 2, 5, 10], 'times'],
  ['crit', 'Critical Chance', [0, 0.25, 0.5, 1], 'extra'],
  ['armor', 'Armor', [0, 50, 200, 500], 'extra'],
  ['regen', 'Health Regeneration', [0, 5, 20, 100], 'per second'],
  ['proj', 'Additional Projectiles', [0, 1, 2, 4], 'extra'],
  ['luck', 'Luck', [0, 1, 3, 10], 'extra'],
  ['mag', 'Magnet Range', [1, 2, 5, 10], 'times'],
  ['rev', 'Extra Lives', [0, 1, 3, 10], 'extra'],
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
  ev(G, { k: 'banner', text: 'Admin Panel Used', sub: 'This run grants no rewards, unlocks, or leaderboard placement' });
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
  if (!admOK(G)) return 'The admin panel is unavailable in multiplayer and daily challenges';
  enable(G);
  const A = G.adm, p = G.p, n = +v;
  switch (a) {
    case 'tog': A[v] = !A[v]; if (v === 'fly' && !A.fly) p.vy = 0; recalc(G); return (A[v] ? 'Enabled: ' : 'Disabled: ') + v;
    case 'stat': { const [k, val] = String(v).split(':'); A[k] = +val; recalc(G); if (k === 'hp') p.hp = Math.min(p.max, Math.max(p.hp, p.max * 0.5)); return 'Set ' + k + ' to ' + val; }
    case 'speed': A.ts = n; return 'Game Speed ' + n + 'x';
    case 'heal': p.dead = false; p.hp = p.max; G.shield = G.shMax; return 'Full Health';
    case 'cd': for (const k in p.cd) p.cd[k] = 0; { const S = ['m1', 'm2', 'sh', 'r'], sks = G.skills || G.hero.skills; for (let i = 0; i < 4; i++) if (sks[i].stocks) { p.stk[S[i]] = sks[i].stocks; p.rch[S[i]] = 0; } } G.eqCd = 0; return 'Skills Ready';
    case 'lvl': { for (let i = 0; i < n; i++) addXp(G, (G.xpNext - G.xp) / G.mods.xp + 1e-6); p.hp = p.max; return 'Level ' + G.level; }
    case 'silver': G.silver += n; return '+' + n + ' gull';
    case 'equip': giveEquip(G, v, true); return EQUIP[v].name;
    case 'item': { const k = addItem(G, v.split(':')[0], +v.split(':')[1] || 1); return k ? '+' + k + ' ' + ITEMS[v.split(':')[0]].name : 'Cannot give more'; }
    case 'unitem': { const [id, c] = v.split(':'), cur = G.items[id] || 0, m = Math.min(cur, +c || 1); if (!m) return 'Has none'; G.items[id] = cur - m; if (!G.items[id]) delete G.items[id]; recalc(G); return '-' + m + ' ' + ITEMS[id].name; }
    case 'rar': { let c = 0; for (const id in ITEMS) if (ITEMS[id].rar === n) c += addItem(G, id, 1); return '+' + c + ' items'; }
    case 'clearitems': { for (const id of Object.keys(G.items)) delete G.items[id]; recalc(G); return 'All items removed'; }
    case 'randitems': { const ids = Object.keys(ITEMS).filter(id => ITEMS[id].rar < 4 && !(ITEMS[id].uniq && G.items[id])); let c = 0; for (let i = 0; i < n; i++) { c += addItem(G, ids[(G.rng() * ids.length) | 0], 1); } return '+' + c + ' random'; }
    case 'spawn': { const [id, cnt, aff] = String(v).split(':'), d = ENEMIES[id] || BOSSES[id]; if (!d) return 'Unknown enemy'; const isB = !!BOSSES[id]; let c = 0;
      for (let i = 0; i < Math.min(+cnt || 1, 60); i++) { const [x, z] = ringPos(G, isB ? 14 : 8, isB ? 22 : 16); const e = spawnEnemy(G, d, x, z, { boss: isB, force: true, affix: aff && AFFIXES[aff] ? aff : undefined }); if (e) { c++; if (isB && !G.boss) G.boss = e; } }
      return c + ' x ' + d.name; }
    case 'horde': { const ids = Object.keys(ENEMIES); let c = 0; for (let i = 0; i < n; i++) { const [x, z] = ringPos(G, 10, 24); if (spawnEnemy(G, ENEMIES[ids[(G.rng() * ids.length) | 0]], x, z, { force: true })) c++; } return c + ' enemies'; }
    case 'killall': { let c = 0; for (const e of G.enemies.slice()) if (!e.dead && (v === 'all' || !e.boss)) { killEnemy(G, e, {}); c++; } return c + ' killed'; }
    case 'clearshots': G.eprojs.length = 0; G.tele.length = 0; G.zones.length = 0; return 'Enemy projectiles and hazards removed';
    case 'next': advanceStage(G); return 'Next stage: ' + G.stage.name;
    case 'goto': { const st = STAGES[v]; if (!st) return 'Unknown stage'; G.stageNo = st.stage > 0 ? st.stage : Math.max(1, G.stageNo); startStage(G, v); return st.name; }
    case 'tp': { const t = G.tp; if (!t || t.state === 'none') return 'No teleporter here'; if (t.state === 'idle') activateTp(G); if (t.state === 'charging') { if (t.boss) killEnemy(G, t.boss, {}); t.bossDead = true; t.charge = 1; } return 'The teleporter completes when the game advances'; }
    case 'tpon': { const t = G.tp; if (!t || t.state !== 'idle') return 'The teleporter isn\'t ready to activate'; activateTp(G); return 'The teleporter has been activated'; }
    case 'warp': {
      if (v === 'tp') { if (!G.tp || G.tp.state === 'none') return 'No teleporter'; warp(G, G.tp.x + 4, G.tp.z); return 'At the teleporter'; }
      if (v === 'start') { warp(G, 0, 0); return 'At the start'; }
      if (v === 'chest') { const c = near(G, G.chests.filter(c => !c.open)); if (!c) return 'No chests'; warp(G, c.x + 2, c.z); return 'At the chest'; }
      if (v === 'shrine') { const s = near(G, G.shrines.filter(s => !s.used)); if (!s) return 'No shrines'; warp(G, s.x + 2.5, s.z); return 'At the shrine'; }
      if (v === 'boss') { const b = G.enemies.find(e => e.boss && !e.dead); if (!b) return 'No boss'; warp(G, b.x + 9, b.z); return 'At the boss'; }
      return '';
    }
    case 'chest': { const [x, z] = ringPos(G, 3, 5); addChest(G, x, z, +v, true); return CHEST_TIERS[+v].name + ' (free)'; }
    case 'shrine': { if (!SHRINES[v]) return ''; const [x, z] = ringPos(G, 4, 6); G.shrines.push({ id: G.nextId++, kind: v, x, z, y: H(x, z), used: false, uses: 0 }); return SHRINES[v].name; }
    case 'time': G.t = Math.max(0, G.t + n * 60); return 'Play Time ' + Math.floor(G.t / 60) + ' min';
    case 'mount': G.mountain = Math.max(0, (G.mountain || 0) + n); G.diffPct = Math.max(0, (G.diffPct || 0) + 10 * n); return 'Mountain Shrine: ' + G.mountain;
    case 'diff': G.diffId = v; G.diffVal = (DIFFS[v] || DIFFS.rainstorm).val; return 'Difficulty: ' + DIFFS[v].name;
    case 'credits': G.credits = Math.min(600, G.credits + n); return '+' + n + ' Director Credit';
    case 'stagesdone': G.stagesDone = Math.max(0, G.stagesDone + n); return 'Stages Completed: ' + G.stagesDone;
  }
  return '';
}

// info-linjer til systemfanen
export function admInfo(G) {
  const m = Math.floor(G.t / 60), s = Math.floor(G.t % 60);
  return [
    ['Survivor', G.hero.name], ['Stage', G.stage.name + ' (stage ' + G.stageNo + ')'], ['Play Time', m + ':' + String(s).padStart(2, '0')],
    ['Level', G.level], ['Gold', G.silver], ['Kills', G.kills], ['Enemies Alive', G.enemies.filter(e => !e.dead).length],
    ['Difficulty Multiplier', R(coeff(G)) + 'x'], ['Enemy Level', R(enemyLevel(G), 1)], ['Director Credit', Math.round(G.credits)],
    ['Items', Object.values(G.items).reduce((a, b) => a + b, 0)], ['Mountain Shrine', G.mountain || 0], ['Difficulty from Shrine', (G.diffPct || 0) + ' %'], ['Seed (seed)', G.seed],
    ['Position', R(G.p.x, 1) + ', ' + R(G.p.y, 1) + ', ' + R(G.p.z, 1)], ['Damage (base)', R(G.bd, 1)], ['Damage Multiplier', R(G.mods.dmg) + 'x'],
  ];
}
