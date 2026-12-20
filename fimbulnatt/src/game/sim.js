// Ren simulering: ingen DOM og ingen three.js. Kjører i nettleser og i Node (tests/sim.mjs).
import { rngMake, clamp, pick, weighted } from '../core/util.js';
import { HEROES, WEAPONS, PASSIVES, ENEMIES, CHIEF, BOSS, SMIA, WORLD_R, xpToNext, armorRed, fscale, ITEMS, CHEST_TIERS, SHRINES, AFFIXES, PACTS } from '../data/defs.js';

export const DT = 1 / 60;
const CELL = 3;
const CAP_E = 450, CAP_P = 600, CAP_G = 300;
const TAU = Math.PI * 2;

export function newRun(seed, heroId, meta) {
  const rng = rngMake(seed);
  const hero = HEROES[heroId] || HEROES.asa;
  const G = {
    seed, rng, hero, heroId: hero.id, t: 0, tick: 0, state: 'play', result: null,
    p: { x: 0, z: 0, vx: 0, vz: 0, hp: hero.hp, max: hero.hp, fx: 0, fz: 1, inv: 0, dashT: 0, dashCd: 0, dx: 0, dz: 1, jy: 0, jv: 0, jcd: 0, qcd: 0, ecd: 0, ult: 0, buffT: 0, buff: null, huntT: 0, hurtT: 0, moving: false, revived: 0 },
    meta: meta || { smia: {} },
    enemies: [], projs: [], eprojs: [], gems: [], pickups: [], tele: [], traps: [], ev: [],
    weapons: [], passives: {}, level: 1, xp: 0, xpNext: xpToNext(1), kills: 0, silver: 0, nextId: 1,
    cards: null, pendingLevels: 0, rerolls: 2, banish: 2, banned: {}, banMode: false,
    spawnAcc: 0, chiefDone: false, stormOn: false, stormT: 0,
    varde: { state: 'hidden', x: 0, z: 0, hold: 0, charge: 0 }, boss: null, bossDead: false,
    trees: [], rocks: [], mods: null, aim: { x: 0, z: 1 }, noEnemyT: 0, unstick: 0,
    stats: { dmgDealt: 0, hits: 0, maxCombo: 0 },
    items: {}, itemLog: [], chests: [], shrines: [], opened: 0, wisUsed: 0, chestT: 0, eliteT: 0, mjT: 0, sbCd: 0, rk: 0, dashId: 0, denyT: 0,
    cardMode: null, cardTitle: '', infuse: 0, kc: 0, pred: 0, predT: 0, still: 0, lsAcc: 0, fights: [], pacts: Object.assign({}, (meta && meta.pacts) || {}),
    drones: [], shield: 0, shMax: 0, shT: 0, medT: 0,
  };
  G.heat = Object.keys(G.pacts).reduce((a, k) => a + (G.pacts[k] && PACTS[k] ? PACTS[k].heat : 0), 0);
  G.weapons.push(mkWeapon(hero.weapon));
  if (G.pacts.slekt) G.kin = pick(G.rng, ['draug', 'jernvarg', 'rotesopp', 'svartalv', 'bison', 'vulture']);
  genWorld(G);
  recalc(G, true);
  G.p.hp = G.p.max;
  return G;
}

function mkWeapon(id) { return { id, lvl: 1, evo: false, cd: 0.2, ang: 0, orbs: [] }; }

function genWorld(G) {
  const r = G.rng;
  for (let i = 0; i < 330; i++) {
    const a = r() * TAU, d = 9 + Math.sqrt(r()) * (WORLD_R + 12);
    G.trees.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, r: 0.45 + r() * 0.25, s: 0.8 + r() * 0.9, k: (r() * 3) | 0 });
  }
  for (let i = 0; i < 80; i++) {
    const a = r() * TAU, d = 8 + Math.sqrt(r()) * WORLD_R;
    G.rocks.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, r: 0.7 + r() * 0.8, s: 0.8 + r() * 0.8 });
  }
  // statisk hash for kollisjon
  const h = new Map();
  for (const o of G.trees.concat(G.rocks)) {
    const k = hkey(o.x, o.z, 6);
    let l = h.get(k); if (!l) h.set(k, l = []); l.push(o);
  }
  G.solid = h;
  for (let i = 0; i < (G.pacts.fattig ? 3 : 16); i++) { const q = freeSpot(G, 10, WORLD_R - 6, 0, 0); if (q) addChest(G, q[0], q[1], rollTier(G)); }
  for (const kind of ['dgun', 'dgun', 'dheal', 'dmis', 'dmis', 'dinc']) {
    const q = freeSpot(G, 12, WORLD_R - 8, 0, 0, 8); if (q) G.shrines.push({ id: G.nextId++, kind, x: q[0], z: q[1], used: false, hold: 0, uses: 0, fight: 0 });
  }
  for (const kind of ['blod', 'blod', 'lykke', 'lykke', 'kamp', 'kamp', 'visdom', 'visdom']) {
    const q = freeSpot(G, 16, WORLD_R - 8, 0, 0, 10); if (q) G.shrines.push({ id: G.nextId++, kind, x: q[0], z: q[1], used: false, hold: 0, uses: 0, fight: 0 });
  }
}
function nearSolid(G, x, z, rad) {
  const cx = Math.floor(x / 6), cz = Math.floor(z / 6);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const l = G.solid.get((cx + i + 600) * 2048 + (cz + j + 600)); if (!l) continue;
    for (const s of l) { const dx = x - s.x, dz = z - s.z, m = s.r + rad; if (dx * dx + dz * dz < m * m) return true; }
  }
  return false;
}
function freeSpot(G, d0, d1, cx, cz, sep) {
  for (let k = 0; k < 40; k++) {
    const a = G.rng() * TAU, d = d0 + G.rng() * (d1 - d0);
    const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (Math.hypot(x, z) > WORLD_R - 3 || nearSolid(G, x, z, 2.2)) continue;
    let ok = true;
    for (const c of G.chests) if ((c.x - x) ** 2 + (c.z - z) ** 2 < 36) { ok = false; break; }
    if (ok) for (const c of G.shrines) if ((c.x - x) ** 2 + (c.z - z) ** 2 < 100) { ok = false; break; }
    if (ok && sep && Math.hypot(x, z) < sep) ok = false;
    if (ok) return [x, z];
  }
  return null;
}
function rollTier(G) { const r = G.rng(); return r < 0.68 ? 0 : r < 0.93 ? 1 : 2; }
function addChest(G, x, z, tier, free) { const c = { id: G.nextId++, x, z, tier, free: !!free, open: false, t: 0 }; G.chests.push(c); return c; }
export function chestCost(G, c) {
  if (c.free) return 0;
  return Math.round(CHEST_TIERS[c.tier].cost * (1 + 0.32 * G.opened) * (1 - G.mods.chestDisc));
}
export function shrineCost(G, s) {
  if (SHRINES[s.kind].drone) return Math.round(SHRINES[s.kind].cost * (1 + 0.25 * G.drones.length) * (1 - G.mods.chestDisc));
  if (s.kind === 'lykke') return Math.round(10 * (1 + 0.35 * s.uses) * (1 - G.mods.chestDisc));
  if (s.kind === 'visdom') return Math.round(14 * (1 + 0.4 * G.wisUsed) * (1 - G.mods.chestDisc));
  return 0;
}
function rollItem(G, w, noLuck) {
  const L = noLuck ? 0 : G.mods.luck; let ww = w;
  if (L > 0) { ww = w.map((x, i) => x * (1 + L * i * 1.2)); const sum = ww.reduce((a, b) => a + b, 0) || 1; ww = ww.map(x => x / sum); }
  const rr = G.rng(); let acc = 0, rar = 0;
  for (let i = 0; i < ww.length; i++) { acc += ww[i]; if (rr < acc) { rar = i; break; } rar = i; }
  for (let r = rar; r >= 0; r--) {
    const c = Object.keys(ITEMS).filter(id => ITEMS[id].rar === r && !(ITEMS[id].uniq && G.items[id]));
    if (c.length) return pick(G.rng, c);
  }
  return 'jernring';
}
export function grantItem(G, id) {
  G.items[id] = (G.items[id] || 0) + 1; G.itemLog.push({ id, t: G.t });
  if (ITEMS[id].on) ITEMS[id].on(G, G.items[id]);
  recalc(G);
  ev(G, { k: 'item', id, rar: ITEMS[id].rar }); ev(G, { k: 'sfx', n: ITEMS[id].rar >= 2 ? 'level' : 'chest' });
}
// kasse-åpning: trekk gaver og lag rullebånd (visuelt) som ender på hver gave
export function startCase(G, title, w, pick) {
  const cards = [];
  for (let k = 0; k < 14 && cards.length < pick; k++) { const id = rollItem(G, w); if (!cards.some(c => c.id === id)) cards.push({ kind: 'item', id }); }
  const ids = Object.keys(ITEMS), vw = [0.52, 0.30, 0.14, 0.04];
  for (const c of cards) {
    const at = 38; c.at = at; c.strip = [];
    for (let i = 0; i < 46; i++) { if (i === at) { c.strip.push(c.id); continue; } let r = G.rng(), rar = 0, acc = 0; for (let j = 0; j < 4; j++) { acc += vw[j]; if (r < acc) { rar = j; break; } rar = j; } const pool = ids.filter(x => ITEMS[x].rar === rar); c.strip.push(pool[Math.floor(G.rng() * pool.length)]); }
    c.off = 0.18 + G.rng() * 0.64;
  }
  G.cards = cards; G.cardMode = 'item'; G.cardTitle = title; G.state = 'levelup'; G.banMode = false;
}
function openChest(G, c) {
  const T = CHEST_TIERS[c.tier]; c.open = true; c.t = 0; if (!c.free) G.opened++;
  ev(G, { k: 'chest', x: c.x, z: c.z, tier: c.tier });
  const pk = G.pacts.kommando ? 3 : T.pick;
  startCase(G, T.name + (pk > 1 ? ': velg en gave' : ''), T.w, pk);
}
const hkey = (x, z, c) => ((Math.floor(x / c) + 600) * 2048) + (Math.floor(z / c) + 600);

function pushOut(G, o, rad) {
  const cx = Math.floor(o.x / 6), cz = Math.floor(o.z / 6);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const l = G.solid.get((cx + i + 600) * 2048 + (cz + j + 600)); if (!l) continue;
    for (const s of l) {
      const dx = o.x - s.x, dz = o.z - s.z, m = s.r + rad, d2 = dx * dx + dz * dz;
      if (d2 < m * m) { const d = Math.sqrt(d2) || 0.001; o.x = s.x + dx / d * m; o.z = s.z + dz / d * m; }
    }
  }
}

// ---------- mods ----------
export const modDefaults = () => ({ dmg: 0, as: 0, area: 0, speed: 0, hp: 0, regen: 0, magnet: 0, armor: 0, crit: 0, proj: 0, xp: 0, dodge: 0, revive: 0, silver: 0, critMul: 0, bossDmg: 0, dashCd: 0,
  pierce: 0, pspd: 0, dur: 0, skillCd: 0, skillDmg: 0, ls: 0, luck: 0, kb: 0, thorns: 0, dr: 0, hiHp: 0, close: 0, low: 0, curse: 0, chestDisc: 0 });
export function recalc(G, init) {
  const m = modDefaults();
  const sm = G.meta.smia || {};
  for (const k in sm) if (SMIA[k]) SMIA[k].mod(sm[k], m);
  for (const k in G.passives) PASSIVES[k].mod(G.passives[k], m);
  for (const k in G.items) if (ITEMS[k] && ITEMS[k].mod) ITEMS[k].mod(G.items[k], m);
  const b = G.p.buffT > 0 && G.p.buff ? G.p.buff : null;
  const hunt = G.p.huntT > 0 ? 1 : 0;
  G.mods = {
    dmg: 1 + m.dmg, as: 1 + m.as + (b ? b.as : 0) + hunt + (G.items.ulveinstinkt ? (G.pred || 0) * 0.07 * G.items.ulveinstinkt : 0), area: 1 + m.area, speed: (1 + m.speed) * (1 + (b ? b.spd : 0)),
    hp: 1 + m.hp, regen: m.regen, magnet: 1 + m.magnet, armor: G.hero.armor + m.armor, crit: G.hero.crit + m.crit,
    proj: m.proj, xp: (1 + m.xp) * (1 + m.curse * 0.8), dodge: Math.min(0.6, m.dodge), revive: m.revive,
    silver: (1 + m.silver) * (1 + m.curse), critMul: 2 + m.critMul, bossDmg: m.bossDmg, dashCdM: 1 / (1 + m.dashCd),
    pierce: m.pierce, pspd: 1 + m.pspd, dur: 1 + m.dur, skillCd: Math.min(0.6, m.skillCd), skillDmg: m.skillDmg, ls: m.ls, luck: m.luck, kb: m.kb, thorns: m.thorns,
    dr: Math.min(0.6, m.dr), hiHp: m.hiHp, close: m.close, low: m.low, curse: m.curse, chestDisc: Math.min(0.5, m.chestDisc),
  };
  if (G.pacts.glass) { G.mods.dmg += 1.5; G.mods.hp = Math.max(0.15, G.mods.hp - 0.6); }
  if (G.items.scythe) G.mods.crit += 0.05 * G.items.scythe;
  const nm = Math.round(G.hero.hp * G.mods.hp + (G.infuse || 0));
  if (nm !== G.p.max) { const d = nm - G.p.max; G.p.max = nm; if (!init && d > 0) G.p.hp += d; G.p.hp = Math.min(G.p.hp, G.p.max); }
  G.shMax = G.items.skjoldgen ? Math.round(G.p.max * 0.08 * G.items.skjoldgen) : 0;
  if (G.shield > G.shMax) G.shield = G.shMax;
}

// ---------- vapenstatistikk ----------
export function wstats(G, w) {
  const d = WEAPONS[w.id], l = w.lvl, e = w.evo ? d.evo : null, M = G.mods;
  const proj = (d.type === 'proj' || d.type === 'frost' || d.type === 'lyn' || d.type === 'ravn') ? M.proj : 0;
  const lv = (l >= 3 ? 1 : 0) + (l >= 5 ? 1 : 0);
  return {
    dmg: d.dmg * (1 + 0.25 * (l - 1)) * (e ? e.dmg : 1) * M.dmg,
    cd: Math.max(0.12, d.cd * Math.pow(0.94, l - 1) / M.as),
    count: d.count + (d.cnt ? lv : 0) + (e && e.cnt ? e.cnt : 0) + proj,
    range: (d.range || 0) * (1 + (d.cnt ? 0 : 0.08 * lv)) * (e && e.range ? e.range : 1) * M.area,
    pierce: (d.pierce || 0) + (e && e.pierce ? e.pierce : 0) + (d.type === 'proj' ? M.pierce : 0),
    spread: e && e.spread ? e.spread : d.spread || 0.12,
    e,
  };
}

// ---------- hjelpere ----------
const ev = (G, o) => { if (G.ev.length < 3000) G.ev.push(o); };
export const minutes = G => G.t / 60;
function nearestEnemy(G, x, z, maxR, skip) {
  let best = null, bd = maxR * maxR;
  for (const e of G.enemies) {
    if (skip && skip.has && skip.has(e.id)) continue;
    const d = (e.x - x) ** 2 + (e.z - z) ** 2;
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function buildHash(G) {
  const h = new Map();
  for (const e of G.enemies) {
    const k = (Math.floor(e.x / CELL) + 600) * 2048 + (Math.floor(e.z / CELL) + 600);
    let l = h.get(k); if (!l) h.set(k, l = []); l.push(e);
  }
  G.hash = h;
}
function query(G, x, z, r, fn) {
  const c0x = Math.floor((x - r) / CELL), c1x = Math.floor((x + r) / CELL), c0z = Math.floor((z - r) / CELL), c1z = Math.floor((z + r) / CELL);
  for (let i = c0x; i <= c1x; i++) for (let j = c0z; j <= c1z; j++) {
    const l = G.hash.get((i + 600) * 2048 + (j + 600)); if (!l) continue;
    for (let n = 0; n < l.length; n++) fn(l[n]);
  }
}

function qr(G, x, z, r, fn) { const r2 = r * r; query(G, x, z, r, e => { if (!e.dead && (e.x - x) ** 2 + (e.z - z) ** 2 <= r2) fn(e); }); }

// ---------- skade ----------
export function damageEnemy(G, e, dmg, o) {
  if (e.dead) return;
  o = o || {};
  let d = dmg;
  let crit = false;
  if (!o.noCrit && G.rng() < G.mods.crit) { d *= G.mods.critMul; crit = true; }
  if (e.mark > 0) d *= 1.25;
  const IT = G.items, M = G.mods, P = G.p;
  if (crit && IT.scythe) P.hp = Math.min(P.max, P.hp + 4 * IT.scythe);
  if (M.bossDmg && (e.elite || e.boss)) d *= 1 + M.bossDmg;
  if (M.hiHp && e.hp > e.max * 0.9) d *= 1 + M.hiHp;
  if (M.close && (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 25) d *= 1 + M.close;
  if (M.low && P.hp < P.max * 0.5) d *= 1 + M.low;
  if (IT.helskyss && !e.elite && !e.boss && e.hp - d < e.max * (0.10 + 0.04 * (IT.helskyss - 1))) { d = e.hp + 1; }
  e.hp -= d; e.flash = 0.1;
  if (M.ls && G.lsAcc < P.max * 0.06) { const h = Math.min(d * M.ls, 3); P.hp = Math.min(P.max, P.hp + h); G.lsAcc += h; }
  if (crit && IT.ulveinstinkt) { G.predT = 3; if ((G.pred || 0) < 5) { G.pred = (G.pred || 0) + 1; recalc(G); } }
  G.stats.dmgDealt += d; G.stats.hits++;
  if (o.kb && !e.boss) { const dx = e.x - (o.sx ?? G.p.x), dz = e.z - (o.sz ?? G.p.z), l = Math.hypot(dx, dz) || 1; const kb = o.kb * (1 + M.kb) / (e.big ? 3 : 1); e.kx += dx / l * kb; e.kz += dz / l * kb; }
  if (o.burn) e.burn = Math.max(e.burn, 3 * M.dur), e.burnD = Math.max(e.burnD, dmg * 0.25);
  if (o.bleed) e.bleed = 3 * M.dur, e.bleedD = Math.max(e.bleedD, dmg * 0.2);
  if (o.frost) e.frost = Math.max(e.frost, o.frost * M.dur);
  if (o.stun && !e.boss) e.stun = Math.max(e.stun, o.stun);
  if (o.mark) e.mark = 6;
  if (!o.chain) {
    if (IT.flakniv && G.rng() < 0.12 * IT.flakniv) { e.bleed = 3 * M.dur; e.bleedD = Math.max(e.bleedD, d * 0.2); }
    if (IT.lynskaft && G.rng() < 0.12 * IT.lynskaft) {
      let n = 0; qr(G, e.x, e.z, 7, t => { if (n < 3 && t !== e && !t.dead) { n++; ev(G, { k: 'bolt', x: t.x, z: t.z, r: 1.3, col: '#9ad8ff' }); damageEnemy(G, t, d * 0.35 * IT.lynskaft, { chain: true, noCrit: true }); } });
    }
    if (crit && IT.brannmerke) { e.burn = Math.max(e.burn, 3 * M.dur); e.burnD = Math.max(e.burnD, d * 0.2); }
    if (IT.frostrune && G.rng() < 0.10 * IT.frostrune) e.frost = Math.max(e.frost, 2 * M.dur);
    if (crit && IT.torsgnist) {
      let n = 0;
      qr(G, e.x, e.z, 7, t => { if (n < 2 && t !== e && !t.dead) { n++; ev(G, { k: 'bolt', x: t.x, z: t.z, r: 1.6, col: '#ffe86a' }); damageEnemy(G, t, d * 0.4 * IT.torsgnist, { chain: true, noCrit: true }); } });
    }
  }
  ev(G, { k: 'dmg', x: e.x, z: e.z, v: Math.round(d), crit });
  if (e.hp <= 0) killEnemy(G, e);
}

function killEnemy(G, e) {
  if (e.dead) return; e.dead = true;
  G.kills++;
  G.p.ult = Math.min(100, G.p.ult + (e.elite ? 12 : 1));
  const def = e.def;
  dropGem(G, e.x, e.z, Math.max(1, Math.round(def.xp * (e.xpMul || 1))));
  const sm = G.mods.silver, IT = G.items, lk = 1 + G.mods.luck;
  if (!e.boss && G.rng() < 0.15 * sm * lk) G.pickups.push({ kind: 'silver', x: e.x + (G.rng() - 0.5), z: e.z + (G.rng() - 0.5), v: 1, life: 40 });
  if (e.affix) {
    for (let k = 0; k < 5; k++) G.pickups.push({ kind: 'silver', x: e.x + (G.rng() - 0.5) * 2, z: e.z + (G.rng() - 0.5) * 2, v: 1, life: 40 });
    if (!e.fight && G.rng() < 0.45) addChest(G, e.x, e.z, 1, true);
    if (e.fight) { const f = G.fights.find(f => f.id === e.fight); if (f && --f.left <= 0) { addChest(G, f.x, f.z, 1, true); ev(G, { k: 'banner', text: 'Kampskrinet er stilnet. Belønningen venter' }); G.fights.splice(G.fights.indexOf(f), 1); } }
  }
  if (IT.valhallkalk && ++G.kc % 4 === 0 && G.infuse < 100 * IT.valhallkalk) { G.infuse += IT.valhallkalk; recalc(G); G.p.hp = Math.min(G.p.max, G.p.hp + IT.valhallkalk); }
  if (IT.surtsflaske && G.rng() < 0.30) {
    const n = IT.surtsflaske, M = G.mods; ev(G, { k: 'ring', x: e.x, z: e.z, r: 3.5, col: '#ff7a2a', life: 0.35 });
    qr(G, e.x, e.z, 3.5 + n, t => { if (!t.dead && t !== e) { t.burn = Math.max(t.burn, 3 * M.dur); t.burnD = Math.max(t.burnD, (5 + G.level * 0.9) * M.dmg * n); } });
  }
  if (IT.willowisp && G.rng() < 0.33) {
    const n = IT.willowisp, dm = (30 + 5 * G.level) * G.mods.dmg * 2 * n; ev(G, { k: 'boom', x: e.x, z: e.z, r: 5, col: '#7ad8ff' });
    qr(G, e.x, e.z, 5, t => { if (!t.dead && t !== e) damageEnemy(G, t, dm, { noCrit: true, chain: true, kb: 3 }); });
  }
  if (!e.boss && G.pacts.ondskap && G.rng() < 0.3 && G.tele.length < 40) pushTele(G, { shape: 'circle', x: e.x, z: e.z, r: 2.2, dur: 1.1, dmg: 12 });
  if (!e.boss && G.pacts.sjel && G.rng() < 0.12 && G.enemies.length < CAP_E) spawnEnemy(G, 'myling', e.x, e.z);
  if (!e.boss && G.pacts.fattig && G.rng() < 0.02 * lk) addChest(G, e.x, e.z, G.rng() < 0.3 ? 1 : 0, true);
  if (IT.blodhorn && G.rng() < 0.06 * IT.blodhorn) { G.p.hp = Math.min(G.p.max, G.p.hp + G.p.max * 0.04); ev(G, { k: 'heal', x: e.x, z: e.z }); }
  if (IT.ragnarokhorn && ++G.rk % 25 === 0) {
    const dm = (50 + 6 * G.level) * G.mods.dmg;
    ev(G, { k: 'boom', x: G.p.x, z: G.p.z, r: 9 }); ev(G, { k: 'ring', x: G.p.x, z: G.p.z, r: 9, col: '#ffb040', life: 0.5 });
    qr(G, G.p.x, G.p.z, 9, t => { if (!t.dead && t !== e) damageEnemy(G, t, dm, { noCrit: true, chain: true, kb: 6 }); });
  }
  if (!e.boss && G.rng() < 0.012 * lk) G.pickups.push({ kind: 'heal', x: e.x, z: e.z, v: 0.12, life: 40 });
  if (e.chief) { addChest(G, e.x, e.z, 2, true); ev(G, { k: 'banner', text: 'Høvdingen slapp en gullkiste' }); }
  ev(G, { k: 'kill', x: e.x, z: e.z, big: !!e.elite, t: e.type });
  if (e.boss) { G.bossDead = true; winRun(G); }
}

function dropGem(G, x, z, v) {
  v *= G.t < 60 ? 1.1 : 0.8;
  if (G.gems.length >= CAP_G) { // slå sammen med nærmeste
    let b = null, bd = 1e9; for (const g of G.gems) { const d = (g.x - x) ** 2 + (g.z - z) ** 2; if (d < bd) { bd = d; b = g; } }
    if (b) { b.v += v; return; }
  }
  G.gems.push({ x: x + (G.rng() - 0.5) * 0.6, z: z + (G.rng() - 0.5) * 0.6, v, fly: false });
}

export function hurtPlayer(G, dmg, kind) {
  const p = G.p;
  if (G.state !== 'play') return false;
  if (p.inv > 0 || p.dashT > 0) return false;
  if (kind !== 'tele' && p.jy > 0.7) return false;
  if (G.rng() < G.mods.dodge) { ev(G, { k: 'dodge', x: p.x, z: p.z }); p.inv = 0.2; return false; }
  let d = dmg * (1 + 0.04 * minutes(G)) * G.hero.taken * (1 - armorRed(G.mods.armor));
  if (G.pacts.hard) d *= 1.25;
  d *= 1 - G.mods.dr;
  d = Math.max(1, Math.min(d, p.max * 0.35));
  G.shT = 0; if (G.items.medkit) G.medT = 1.5;
  if (G.shield > 0) { const ab = Math.min(G.shield, d); G.shield -= ab; d -= ab; }
  if (G.items.skjoldbrudd && G.sbCd <= 0) {
    G.sbCd = 2; const n = G.items.skjoldbrudd;
    ev(G, { k: 'ring', x: p.x, z: p.z, r: 5, col: '#9ad8ff', life: 0.35 });
    qr(G, p.x, p.z, 5, e => { if (!e.dead) damageEnemy(G, e, (30 + 5 * G.level) * G.mods.dmg * n, { noCrit: true, chain: true, kb: 9 }); });
  }
  if (G.mods.thorns) { const n = G.mods.thorns; ev(G, { k: 'ring', x: p.x, z: p.z, r: 3, col: '#c8d6e8', life: 0.25 }); qr(G, p.x, p.z, 3, e => { if (!e.dead) damageEnemy(G, e, (12 + 3 * G.level) * G.mods.dmg * n, { noCrit: true, chain: true, kb: 5 }); }); }
  p.hp -= d; p.inv = 0.6; p.hurtT = 0.25;
  ev(G, { k: 'hurt', v: Math.round(d), x: p.x, z: p.z, kind, src: G.curSrc });
  if (p.hp <= 0) {
    if (G.mods.revive > p.revived) {
      p.revived++; p.hp = p.max * 0.5; p.inv = 2.5;
      ev(G, { k: 'ring', x: p.x, z: p.z, r: 8, col: '#ffe08a', life: 0.6 }); ev(G, { k: 'sfx', n: 'level' });
      query(G, p.x, p.z, 8, e => { e.kx += (e.x - p.x) * 2; e.kz += (e.z - p.z) * 2; e.stun = 1; });
    } else loseRun(G);
  }
  return true;
}

function endRun(G, res) {
  if (G.state === 'win' || G.state === 'lose') return;
  G.state = res; G.result = { win: res === 'win', time: G.t, kills: G.kills, level: G.level, silver: G.silver, dust: 0 };
  const m = G.t / 60;
  G.result.heat = G.heat; G.result.items = Object.values(G.items).reduce((a, b) => a + b, 0);
  G.result.dust = Math.floor((G.kills / 8 + m * 6 + G.silver / 4 + (res === 'win' ? 120 : 0)) * (1 + 0.2 * G.heat));
  ev(G, { k: 'sfx', n: res === 'win' ? 'win' : 'lose' });
}
function winRun(G) { endRun(G, 'win'); }
function loseRun(G) { endRun(G, 'lose'); }

// ---------- spawning ----------
export function spawnEnemy(G, type, x, z, opt) {
  if (G.enemies.length >= CAP_E && !(opt && opt.force)) return null;
  const def = opt && opt.def || ENEMIES[type];
  const F = fscale(minutes(G));
  const e = {
    id: G.nextId++, type: def.id, def, model: def.model || def.id, x, z, vx: 0, vz: 0, kx: 0, kz: 0,
    hp: def.hp * F * (1 + G.mods.curse) * (opt && opt.hpMul || 1) * (G.pacts.tykk && !(opt && (opt.boss || opt.chief)) ? 1.25 * (1 + 0.03 * minutes(G)) : 1) * (G.pacts.flokk && !(opt && (opt.boss || opt.chief || opt.affix)) ? 0.5 : 1), max: 0, r: def.r * (def.scale > 1 ? 1 : 1), spd: def.spd * (0.92 + G.rng() * 0.16) * (G.pacts.rask ? 1.15 : 1) * (1 + G.mods.curse * 0.6), dmg: def.dmg,
    cd: 0.5 + G.rng(), st: 'move', stT: 0, face: 0, flash: 0, burn: 0, burnD: 0, bleed: 0, bleedD: 0, frost: 0, stun: 0, mark: 0, orbCd: 0,
    scale: def.scale || 1, elite: !!(opt && opt.elite), chief: !!(opt && opt.chief), boss: !!(opt && opt.boss), big: def.r > 1, ai: def.ai || 'chase', dead: false, phase: G.rng() * 6, age: 0,
  };
  e.max = e.hp;
  if (opt && opt.affix) {
    const A = AFFIXES[opt.affix]; e.affix = opt.affix; e.fight = opt.fight || 0; e.xpMul = 8; e.elite = true; e.scale *= 1.45; e.r *= 1.3; e.dmg *= 1.4; e.hp = e.max = e.hp * 6 * A.hp; e.big = true; e.fx = 1 + G.rng() * 2;
    if (opt.affix === 'jern') e.spd *= 0.8;
  }
  G.enemies.push(e);
  return e;
}

function spawnPos(G, minD, maxD) {
  const a = G.rng() * TAU, d = minD + G.rng() * (maxD - minD);
  let x = G.p.x + Math.cos(a) * d, z = G.p.z + Math.sin(a) * d;
  const l = Math.hypot(x, z); if (l > WORLD_R - 2) { x *= (WORLD_R - 2) / l; z *= (WORLD_R - 2) / l; }
  return [x, z];
}

function director(G, dt) {
  const t = G.t;
  const fl = (G.pacts.flokk ? 2 : 1) * (1 + G.mods.curse);
  const target = Math.min(CAP_E, (14 + 0.35 * t + 190 * (t / 600) * (t / 600) + (G.stormOn ? 160 : 0) + (G.varde.state === 'charging' ? 70 : 0)) * fl);
  if (G.varde.state === 'boss') return;
  const rate = (9 + t / 35 + (G.varde.state === 'charging' ? 6 : 0) + (G.stormOn ? 8 : 0)) * fl;
  G.spawnAcc += rate * dt;
  let n = 0;
  while (G.spawnAcc >= 1 && n < 6) {
    G.spawnAcc -= 1;
    if (G.enemies.length >= target) { G.spawnAcc = Math.min(G.spawnAcc, 2); break; }
    let avail = Object.values(ENEMIES).filter(d => t >= d.from && (!d.cap || G.enemies.filter(e => e.type === d.id).length < d.cap));
    if (G.pacts.slekt) { const k = avail.filter(d => d.id === G.kin); avail = k.length ? k : avail.filter(d => d.id === 'myling'); }
    const d = weighted(G.rng, avail, d => d.w * (d.id === 'myling' ? Math.max(0.35, 1 - t / 400) : 1));
    const [x, z] = spawnPos(G, 24, 32);
    if (d.id === 'myling' && G.rng() < 0.35) { for (let i = 0; i < 4; i++) spawnEnemy(G, 'myling', x + (G.rng() - 0.5) * 3, z + (G.rng() - 0.5) * 3); }
    else spawnEnemy(G, d.id, x, z);
    n++;
  }
  if (t >= (G.pacts.eliter ? 45 : 120)) {
    G.eliteT -= dt;
    if (G.eliteT <= 0) {
      G.eliteT = Math.max(24, 52 - t / 18) / (G.pacts.eliter ? 3 : 1);
      const tp = pick(G.rng, Object.values(ENEMIES).filter(d => t >= d.from && ['draug', 'jernvarg', 'skogtroll', 'bison'].includes(d.id)));
      const [x, z] = spawnPos(G, 20, 26);
      if (tp) { const af = pick(G.rng, Object.keys(AFFIXES)); spawnEnemy(G, tp.id, x, z, { affix: af, force: true }); ev(G, { k: 'banner', text: AFFIXES[af].name + ' elitefiende nærmer seg' }); ev(G, { k: 'sfx', n: 'bossroar' }); }
    }
  }
  if (!G.chiefDone && t >= 180) {
    G.chiefDone = true; const [x, z] = spawnPos(G, 22, 26);
    spawnEnemy(G, 'hovding', x, z, { def: CHIEF, elite: true, chief: true, force: true });
    ev(G, { k: 'banner', text: 'Billedronningen våkner' }); ev(G, { k: 'sfx', n: 'bossroar' });
  }
  if (G.varde.state === 'hidden' && t >= 240) {
    const a = G.rng() * TAU, d = 32 + G.rng() * 12;
    G.varde.x = clamp(G.p.x + Math.cos(a) * d, -WORLD_R + 14, WORLD_R - 14); G.varde.z = clamp(G.p.z + Math.sin(a) * d, -WORLD_R + 14, WORLD_R - 14);
    G.varde.state = 'idle'; ev(G, { k: 'banner', text: 'En varde brenner i det fjerne' });
  }
  if (!G.stormOn && t >= 420 && G.varde.state !== 'charging' && G.varde.state !== 'boss') {
    G.stormOn = true; ev(G, { k: 'banner', text: 'Fimbulstormen er over deg' }); ev(G, { k: 'sfx', n: 'bossroar' });
  }
}

// ---------- fiender ----------
function pushTele(G, t) { t.t = 0; t.id = G.nextId++; G.tele.push(t); ev(G, { k: 'sfx', n: 'tele' }); return t; }

function updateEnemies(G, dt) {
  const p = G.p, es = G.enemies;
  buildHash(G);
  for (let i = 0; i < es.length; i++) {
    const e = es[i]; if (e.dead) continue;
    // status
    e.age += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.cd > 0) e.cd -= dt;
    if (e.orbCd > 0) e.orbCd -= dt;
    if (e.mark > 0) e.mark -= dt;
    if (e.burn > 0) { e.burn -= dt; e.hp -= e.burnD * dt; if (e.hp <= 0) { killEnemy(G, e); continue; } }
    if (e.bleed > 0) { e.bleed -= dt; e.hp -= e.bleedD * dt; if (e.hp <= 0) { killEnemy(G, e); continue; } }
    if (e.frost > 0) e.frost -= dt;
    const dx = p.x - e.x, dz = p.z - e.z, dist = Math.hypot(dx, dz) || 0.001, nx = dx / dist, nz = dz / dist;
    if (e.affix && e.stun <= 0) {
      e.fx -= dt;
      if (e.affix === 'is' && dist < 6) p.slowT = 0.2;
      if (e.fx <= 0 && dist < 22) {
        if (e.affix === 'brann') { e.fx = 2.6; pushTele(G, { shape: 'circle', x: p.x + p.vx * 0.3, z: p.z + p.vz * 0.3, r: 2.3, dur: 1.0, dmg: 16, col: '#ff6a2a' }); }
        else if (e.affix === 'lyn') { e.fx = 3.2; pushTele(G, { shape: 'circle', x: p.x, z: p.z, r: 1.7, dur: 0.85, dmg: 24, col: '#f2e65a', bolt: true }); }
        else e.fx = 3;
      }
    }
    if (dist < 55) e.face = Math.atan2(nx, nz);
    let mx = 0, mz = 0, speed = e.spd * (e.frost > 0 ? 0.55 : 1) * (G.stormOn && !e.boss ? 1.25 : 1);
    if (e.stun > 0) { e.stun -= dt; speed = 0; }
    else switch (e.ai) {
      case 'charger':
        if (e.st === 'move') {
          mx = nx; mz = nz;
          if (dist < 9 && dist > 3.5 && e.cd <= 0) { e.st = 'wind'; e.stT = 0.7; e.dirx = nx; e.dirz = nz; pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: Math.atan2(nz, nx), len: 8, w: 1.6, dur: 0.7, dmg: 0, vis: true, owner: e.id }); }
        } else if (e.st === 'wind') { speed = 0; e.stT -= dt; e.face = Math.atan2(e.dirx, e.dirz); if (e.stT <= 0) { e.st = 'dash'; e.stT = 0.5; } }
        else if (e.st === 'dash') { mx = e.dirx; mz = e.dirz; speed = 12; e.stT -= dt; e.face = Math.atan2(e.dirx, e.dirz); if (e.stT <= 0) { e.st = 'move'; e.cd = 3 + G.rng() * 1.5; } }
        break;
      case 'shooter':
        if (e.st === 'move') {
          if (dist > 10) { mx = nx; mz = nz; } else if (dist < 6) { mx = -nx; mz = -nz; speed *= 0.8; } else { mx = -nz * 0.5; mz = nx * 0.5; speed *= 0.5; }
          if (dist < 15 && e.cd <= 0) { e.st = 'wind'; e.stT = 0.6; e.dirx = nx; e.dirz = nz; pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: Math.atan2(nz, nx), len: 10, w: 0.6, dur: 0.6, dmg: 0, vis: true, owner: e.id }); }
        } else { speed = 0; e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; e.cd = 3.4 + G.rng() * 1.2; fireE(G, e.x, e.z, e.dirx, e.dirz, 9, 10, 'bolt'); } }
        break;
      case 'bomber':
        if (e.st === 'move') {
          mx = nx; mz = nz;
          if (dist < 2.6) { e.st = 'fuse'; e.stT = 0.8; pushTele(G, { shape: 'circle', x: e.x, z: e.z, r: 3, dur: 0.8, dmg: 26, owner: e.id, killOwner: true }); }
        } else speed = 0;
        break;
      case 'thrower':
        mx = nx; mz = nz;
        if (dist > 5 && dist < 17 && e.cd <= 0) { e.cd = 5 + G.rng() * 1.5; pushTele(G, { shape: 'circle', x: p.x, z: p.z, r: 2.4, dur: 1.0, dmg: 28, fx: 'rock', from: [e.x, e.z] }); }
        if (dist < 6) speed *= 0.6;
        break;
      case 'chief':
        mx = nx; mz = nz;
        if (e.cd <= 0 && dist < 9) { e.cd = 4; pushTele(G, { shape: 'cone', x: e.x, z: e.z, ang: Math.atan2(nz, nx), r: 6, arc: 1.7, dur: 0.9, dmg: 32 }); }
        if (!e.summoned && e.hp < e.max * 0.5) { e.summoned = true; for (let k = 0; k < 8; k++) spawnEnemy(G, 'myling', e.x + Math.cos(k) * 2, e.z + Math.sin(k) * 2, { force: true }); ev(G, { k: 'sfx', n: 'bossroar' }); }
        break;
      case 'boss': bossAI(G, e, dt, nx, nz, dist); speed = 0; break;
      default: mx = nx; mz = nz;
    }
    if (e.ai === 'bomber' && e.st === 'fuse') { /* venter på telegraf */ }
    // flytt
    let vx = mx * speed + e.kx, vz = mz * speed + e.kz;
    e.kx *= Math.pow(0.001, dt); e.kz *= Math.pow(0.001, dt);
    if (e.boss) { vx += e.bvx || 0; vz += e.bvz || 0; }
    e.x += vx * dt; e.z += vz * dt;
    // separasjon
    if (!e.boss) {
      const cx = Math.floor(e.x / CELL), cz = Math.floor(e.z / CELL);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const l = G.hash.get((cx + a + 600) * 2048 + (cz + b + 600)); if (!l) continue;
        for (let n = 0; n < l.length; n++) {
          const o = l[n]; if (o === e) continue;
          const ddx = e.x - o.x, ddz = e.z - o.z, m = e.r + o.r, d2 = ddx * ddx + ddz * ddz;
          if (d2 < m * m && d2 > 0.0001) { const d = Math.sqrt(d2), pu = (m - d) * 0.35; e.x += ddx / d * pu; e.z += ddz / d * pu; }
        }
      }
      pushOut(G, e, e.r * 0.8);
    }
    const l = Math.hypot(e.x, e.z); if (l > WORLD_R) { e.x *= WORLD_R / l; e.z *= WORLD_R / l; }
    // kontakt
    if (dist < e.r + 0.45 && e.cd <= 0 && e.stun <= 0 && e.st !== 'fuse' && !(e.ai === 'boss')) {
      G.curSrc = e.type; if (hurtPlayer(G, e.dmg * (e.st === 'dash' ? 1.5 : 1), 'contact')) e.cd = 0.9; else e.cd = 0.25;
    }
    if (e.ai === 'boss' && dist < e.r + 0.5 && e.cd2 <= 0) { if (hurtPlayer(G, 18, 'contact')) e.cd2 = 1; }
  }
  // fjern døde
  let w = 0; for (let i = 0; i < es.length; i++) if (!es[i].dead) es[w++] = es[i]; es.length = w;
}

function fireE(G, x, z, dx, dz, spd, dmg, kind) {
  if (G.eprojs.length > 200) return;
  G.eprojs.push({ x, z, vx: dx * spd, vz: dz * spd, r: 0.35, dmg, life: 4, kind });
}

function bossAI(G, e, dt, nx, nz, dist) {
  const p2 = e.hp < e.max * 0.5;
  if (p2 && !e.p2) { e.p2 = true; e.cd = 0.8; ev(G, { k: 'banner', text: 'Steintitanen brøler' }); ev(G, { k: 'sfx', n: 'bossroar' }); ev(G, { k: 'shake', v: 0.6 }); for (let k = 0; k < 10; k++) spawnEnemy(G, 'draug', e.x + Math.cos(k * 0.63) * 5, e.z + Math.sin(k * 0.63) * 5, { force: true }); }
  e.cd2 = (e.cd2 || 0) - dt;
  e.bvx = 0; e.bvz = 0;
  if (e.st === 'charge') {
    e.stT -= dt; e.bvx = e.dirx * 15; e.bvz = e.dirz * 15;
    if (e.stT <= 0) { e.st = 'move'; e.cd = 1.4; }
    return;
  }
  if (e.st === 'cast') { e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; e.cd = p2 ? 1.0 : 1.7; if (e.next === 'charge') { e.st = 'charge'; e.stT = 0.55; } } return; }
  // gå mot spiller til 6 m
  if (dist > 6) { e.bvx = nx * e.spd * (p2 ? 1.3 : 1); e.bvz = nz * e.spd * (p2 ? 1.3 : 1); }
  if (e.cd > 0) return;
  const pats = p2 ? ['slam', 'rain', 'ring', 'charge', 'summon', 'rain'] : ['slam', 'rain', 'ring', 'charge', 'summon'];
  let pat = pats[e.pi = ((e.pi || 0) + 1) % pats.length];
  if (pat === 'summon' && G.enemies.length > 300) pat = 'ring';
  const a = Math.atan2(nz, nx);
  e.st = 'cast'; e.next = null; e.dirx = nx; e.dirz = nz;
  switch (pat) {
    case 'slam': e.stT = 1.2; pushTele(G, { shape: 'cone', x: e.x, z: e.z, ang: a, r: 10, arc: 1.5, dur: 1.1, dmg: 38 }); break;
    case 'rain': {
      e.stT = 1.0; const n = p2 ? 9 : 6;
      for (let i = 0; i < n; i++) { const [rx, rz] = i === 0 ? [G.p.x, G.p.z] : [G.p.x + (G.rng() - 0.5) * 12, G.p.z + (G.rng() - 0.5) * 12]; pushTele(G, { shape: 'circle', x: rx, z: rz, r: 2.4, dur: 1.2 + i * 0.12, dmg: 26 }); }
      break;
    }
    case 'ring': { e.stT = 0.7; const n = p2 ? 22 : 14; for (let i = 0; i < n; i++) { const aa = i / n * TAU + e.phase; fireE(G, e.x, e.z, Math.cos(aa), Math.sin(aa), 7, 14, 'bolt'); } ev(G, { k: 'sfx', n: 'boom' }); break; }
    case 'charge': e.stT = 1.0; e.next = 'charge'; pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: a, len: 15, w: 3.2, dur: 1.0, dmg: 40 }); break;
    case 'summon': e.stT = 1.0; for (let k = 0; k < 8; k++) spawnEnemy(G, 'myling', e.x + Math.cos(k * 0.78) * 3, e.z + Math.sin(k * 0.78) * 3, { force: true }); ev(G, { k: 'sfx', n: 'bossroar' }); break;
  }
  e.phase += 0.37;
}

// ---------- telegrafer og fiende-prosjektiler ----------
function updateTele(G, dt) {
  const p = G.p;
  for (let i = G.tele.length - 1; i >= 0; i--) {
    const t = G.tele[i]; t.t += dt;
    if (t.owner) { const o = G.enemies.find(e => e.id === t.owner); if (!o || o.dead) { G.tele.splice(i, 1); continue; } if (t.shape !== 'circle') { t.x = o.x; t.z = o.z; } else if (t.killOwner) { t.x = o.x; t.z = o.z; } }
    if (t.t < t.dur) continue;
    // løs opp
    let hit = false;
    if (t.dmg > 0) {
      const dx = p.x - t.x, dz = p.z - t.z;
      if (t.shape === 'circle') hit = dx * dx + dz * dz < (t.r + 0.35) ** 2;
      else if (t.shape === 'cone') { const d = Math.hypot(dx, dz); if (d < t.r + 0.35) { let da = Math.atan2(dz, dx) - t.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; hit = Math.abs(da) < t.arc / 2 || d < 1; } }
      else if (t.shape === 'line') { const c = Math.cos(t.ang), s = Math.sin(t.ang), lx = dx * c + dz * s, lz = -dx * s + dz * c; hit = lx > -0.3 && lx < t.len && Math.abs(lz) < t.w / 2 + 0.35; }
      if (hit) hurtPlayer(G, t.dmg, 'tele');
    }
    if (t.shape === 'circle' && t.dmg > 0) { ev(G, { k: 'boom', x: t.x, z: t.z, r: t.r }); }
    if (t.killOwner) { const o = G.enemies.find(e => e.id === t.owner); if (o) { o.hp = 0; killEnemy(G, o); } }
    G.tele.splice(i, 1);
  }
  for (let i = G.eprojs.length - 1; i >= 0; i--) {
    const b = G.eprojs[i]; b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
    if ((b.x - p.x) ** 2 + (b.z - p.z) ** 2 < (b.r + 0.4) ** 2) { hurtPlayer(G, b.dmg, 'proj'); b.life = 0; }
    if (b.life <= 0 || Math.hypot(b.x, b.z) > WORLD_R + 4) G.eprojs.splice(i, 1);
  }
}

// ---------- våpen ----------
function aimDir(G) { return G.aim; }

function weaponTick(G, w, dt) {
  const d = WEAPONS[w.id], s = wstats(G, w), p = G.p;
  if (d.type === 'orbit') { orbitTick(G, w, s, dt); return; }
  w.cd -= dt; if (w.cd > 0) return;
  const A = aimDir(G);
  const tgt = nearestEnemy(G, p.x, p.z, 22);
  switch (d.type) {
    case 'arc': {
      if (!tgt && G.enemies.length === 0) { w.cd = 0.15; return; }
      const a = Math.atan2(A.z, A.x);
      const dirs = d.both ? [a, a + Math.PI] : [a];
      for (const aa of dirs) {
        query(G, p.x, p.z, s.range + 1.5, e => {
          if (e.dead) return; const dx = e.x - p.x, dz = e.z - p.z, dd = Math.hypot(dx, dz);
          if (dd > s.range + e.r) return;
          let da = Math.atan2(dz, dx) - aa; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
          if (Math.abs(da) < d.arc / 2 || dd < 1) damageEnemy(G, e, s.dmg, { kb: d.kb, bleed: s.e && s.e.bleed, sx: p.x, sz: p.z });
        });
        ev(G, { k: 'arc', x: p.x, z: p.z, a: aa, range: s.range, arc: d.arc, col: d.col });
        if (s.e && s.e.wave) spawnProj(G, p.x, p.z, Math.cos(aa), Math.sin(aa), 16, s.dmg * 0.6, 99, 0.8, 'wave', d.col, 0.9);
        if (s.e && s.e.bleed) p.hp = Math.min(p.max, p.hp + 0.4);
      }
      ev(G, { k: 'sfx', n: 'swing' });
      break;
    }
    case 'proj': {
      if (!tgt) { w.cd = 0.15; return; }
      const base = d.type === 'proj' && d.id === 'kniv' ? Math.atan2(A.z, A.x) : Math.atan2(tgt.z - p.z, tgt.x - p.x);
      const n = s.count, sp = s.spread;
      for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * sp; spawnProj(G, p.x, p.z, Math.cos(a), Math.sin(a), d.speed, s.dmg, s.pierce, d.life, d.id === 'bue' ? 'arrow' : 'knife', d.col, 0.3); }
      ev(G, { k: 'sfx', n: 'shoot' });
      break;
    }
    case 'frost': {
      if (!tgt) { w.cd = 0.15; return; }
      const set = new Set();
      for (let i = 0; i < s.count; i++) {
        const t2 = nearestEnemy(G, p.x, p.z, 22, set) || tgt; set.add(t2.id);
        const a = Math.atan2(t2.z - p.z, t2.x - p.x);
        const pr = spawnProj(G, p.x, p.z, Math.cos(a), Math.sin(a), d.speed, s.dmg, 0, d.life, 'frost', d.col, 0.4);
        if (pr) { pr.aoe = s.range; pr.freeze = !!(s.e && s.e.freeze); }
      }
      ev(G, { k: 'sfx', n: 'shoot' });
      break;
    }
    case 'lyn': {
      if (G.enemies.length === 0) { w.cd = 0.15; return; }
      const cand = []; for (const e of G.enemies) if ((e.x - p.x) ** 2 + (e.z - p.z) ** 2 < d.reach * d.reach) cand.push(e);
      if (!cand.length) { w.cd = 0.15; return; }
      for (let i = 0; i < s.count; i++) {
        const t2 = cand[(G.rng() * cand.length) | 0], x = t2.x, z = t2.z;
        query(G, x, z, s.range + 1, e => { if (!e.dead && (e.x - x) ** 2 + (e.z - z) ** 2 < (s.range + e.r) ** 2) damageEnemy(G, e, s.dmg, { stun: 0.3 }); });
        ev(G, { k: 'bolt', x, z, r: s.range, col: d.col });
      }
      ev(G, { k: 'sfx', n: 'zap' });
      break;
    }
    case 'pulse': {
      query(G, p.x, p.z, s.range + 1, e => { if (!e.dead && (e.x - p.x) ** 2 + (e.z - p.z) ** 2 < (s.range + e.r) ** 2) damageEnemy(G, e, s.dmg, { kb: 1.5 }); });
      ev(G, { k: 'ring', x: p.x, z: p.z, r: s.range, col: d.col, life: 0.35 });
      if (s.e && s.e.heal) p.hp = Math.min(p.max, p.hp + s.e.heal);
      break;
    }
    case 'ravn': {
      if (!tgt) { w.cd = 0.2; return; }
      for (let i = 0; i < s.count; i++) {
        const a = G.rng() * TAU; const pr = spawnProj(G, p.x, p.z, Math.cos(a), Math.sin(a), d.speed, s.dmg, 0, d.life, 'ravn', d.col, 0.35);
        if (pr) { pr.homing = true; pr.mark = !!(s.e && s.e.mark); }
      }
      ev(G, { k: 'sfx', n: 'shoot' });
      break;
    }
    case 'trap': {
      if (G.enemies.length === 0) { w.cd = 0.3; return; }
      const maxT = 4 + (s.e ? 2 : 0);
      const n = 1 + (s.e ? 1 : 0);
      for (let i = 0; i < n; i++) if (G.traps.length < maxT) G.traps.push({ x: p.x + (G.rng() - 0.5) * 3, z: p.z + (G.rng() - 0.5) * 3, dmg: s.dmg, r: s.range, life: 14, spike: !!s.e });
      break;
    }
  }
  w.cd = s.cd;
}

function spawnProj(G, x, z, dx, dz, spd, dmg, pierce, life, kind, col, r) {
  if (G.projs.length >= CAP_P) return null;
  spd *= G.mods.pspd; const pr = { x, z, vx: dx * spd, vz: dz * spd, dmg, pierce, life, kind, col, r, hit: [] };
  G.projs.push(pr); ev(G, { k: 'fire', kind }); return pr;
}

function orbitTick(G, w, s, dt) {
  const p = G.p, d = WEAPONS[w.id];
  w.ang += dt * 2.6;
  const n = s.count, R = s.range;
  w.orbs.length = n;
  for (let i = 0; i < n; i++) {
    const a = w.ang + i / n * TAU, x = p.x + Math.cos(a) * R, z = p.z + Math.sin(a) * R;
    w.orbs[i] = { x, z };
    query(G, x, z, 1.4, e => { if (!e.dead && e.orbCd <= 0 && (e.x - x) ** 2 + (e.z - z) ** 2 < (0.75 + e.r) ** 2) { e.orbCd = 0.35; damageEnemy(G, e, s.dmg, { burn: true, kb: 1.2, sx: p.x, sz: p.z }); } });
  }
}

function updateProjs(G, dt) {
  for (let i = G.projs.length - 1; i >= 0; i--) {
    const b = G.projs[i];
    if (b.homing) {
      const t = nearestEnemy(G, b.x, b.z, 16);
      if (t) { const sp = Math.hypot(b.vx, b.vz), a = Math.atan2(b.vz, b.vx), ta = Math.atan2(t.z - b.z, t.x - b.x); let da = ta - a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const na = a + clamp(da, -6 * dt, 6 * dt); b.vx = Math.cos(na) * sp; b.vz = Math.sin(na) * sp; }
    }
    b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
    let dead = b.life <= 0;
    if (!dead) {
      query(G, b.x, b.z, 1.6, e => {
        if (dead || e.dead || b.hit.indexOf(e.id) >= 0) return;
        if ((e.x - b.x) ** 2 + (e.z - b.z) ** 2 < (e.r + b.r) ** 2) {
          if (b.aoe) { dead = true; return; }
          damageEnemy(G, e, b.dmg, { kb: 1.5, sx: b.x - b.vx * 0.05, sz: b.z - b.vz * 0.05, mark: b.mark });
          b.hit.push(e.id);
          if (b.pierce <= 0) dead = true; else b.pierce--;
        }
      });
    }
    if (dead && b.aoe) frostBurst(G, b);
    if (dead || Math.hypot(b.x, b.z) > WORLD_R + 4) G.projs.splice(i, 1);
  }
}
function frostBurst(G, b) {
  query(G, b.x, b.z, b.aoe + 1, e => { if (!e.dead && (e.x - b.x) ** 2 + (e.z - b.z) ** 2 < (b.aoe + e.r) ** 2) damageEnemy(G, e, b.dmg, { frost: 2.5, stun: b.freeze ? 1.2 : 0 }); });
  ev(G, { k: 'ring', x: b.x, z: b.z, r: b.aoe, col: '#8fd8ff', life: 0.35 });
}

function updateTraps(G, dt) {
  for (let i = G.traps.length - 1; i >= 0; i--) {
    const t = G.traps[i]; t.life -= dt; let snap = false;
    query(G, t.x, t.z, t.r + 1, e => { if (!snap && !e.dead && (e.x - t.x) ** 2 + (e.z - t.z) ** 2 < (t.r + e.r) ** 2) snap = true; });
    if (snap) {
      const rr = t.spike ? t.r * 1.6 : t.r;
      query(G, t.x, t.z, rr + 1, e => { if (!e.dead && (e.x - t.x) ** 2 + (e.z - t.z) ** 2 < (rr + e.r) ** 2) damageEnemy(G, e, t.dmg, { stun: 2, bleed: true, noCrit: false }); });
      ev(G, { k: 'ring', x: t.x, z: t.z, r: rr, col: '#b9b0a0', life: 0.3 }); ev(G, { k: 'sfx', n: 'boom' });
      G.traps.splice(i, 1);
    } else if (t.life <= 0) G.traps.splice(i, 1);
  }
}

// ---------- spiller ----------
function updatePlayer(G, inp, dt) {
  const p = G.p, M = G.mods;
  if (p.inv > 0) p.inv -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  if (p.slowT > 0) p.slowT -= dt;
  if (G.sbCd > 0) G.sbCd -= dt;
  if (G.shMax > 0) { G.shT += dt; if (G.shT >= 5 && G.shield < G.shMax) G.shield = Math.min(G.shMax, G.shield + G.shMax * 0.6 * dt); }
  if (G.medT > 0) { G.medT -= dt; if (G.medT <= 0 && G.items.medkit) { p.hp = Math.min(p.max, p.hp + (12 + 0.02 * p.max) * G.items.medkit); ev(G, { k: 'heal', x: p.x, z: p.z }); } }
  if (p.buffT > 0) { p.buffT -= dt; if (p.buffT <= 0) { p.buff = null; recalc(G); } }
  if (p.huntT > 0) { p.huntT -= dt; if (p.huntT <= 0) recalc(G); }
  if (p.qcd > 0) p.qcd -= dt; if (p.ecd > 0) p.ecd -= dt;
  if (p.dashCd > 0) p.dashCd -= dt; if (p.jcd > 0) p.jcd -= dt;
  p.hp = Math.min(p.max, p.hp + (M.regen + 0.15) * dt);
  G.lsAcc = Math.max(0, G.lsAcc - p.max * 0.06 * dt);
  if (G.predT > 0) { G.predT -= dt; if (G.predT <= 0 && G.pred) { G.pred = 0; recalc(G); } }
  if (inp.mx || inp.mz) G.still = 0; else G.still += dt;
  if (G.items.soppring && G.still > 1) p.hp = Math.min(p.max, p.hp + p.max * 0.02 * G.items.soppring * dt);
  let mx = inp.mx || 0, mz = inp.mz || 0; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  p.moving = ml > 0.05; p.vx = mx * G.hero.speed; p.vz = mz * G.hero.speed;
  if (p.moving) { p.fx = mx / Math.max(ml, 0.0001) * (ml > 1 ? 1 : 1); p.fz = mz / Math.max(ml, 0.0001); const fl = Math.hypot(p.fx, p.fz) || 1; p.fx /= fl; p.fz /= fl; }
  // dash
  if (inp.dash && p.dashCd <= 0 && p.dashT <= 0) {
    p.dashT = 0.18; p.dashId = ++G.dashId; p.dashCd = (G.hero.id === 'eirik' ? 1.8 : 2.2) * G.mods.dashCdM; p.inv = Math.max(p.inv, 0.25);
    p.dx = p.moving ? mx : p.fx; p.dz = p.moving ? mz : p.fz; const l = Math.hypot(p.dx, p.dz) || 1; p.dx /= l; p.dz /= l;
    ev(G, { k: 'sfx', n: 'dash' }); ev(G, { k: 'dash', x: p.x, z: p.z });
  }
  if (p.dashT > 0) {
    p.dashT -= dt; const sp = 5.5 / 0.18; p.x += p.dx * sp * dt; p.z += p.dz * sp * dt;
    const vv = G.items.valkyrjevinger;
    if (vv) qr(G, p.x, p.z, 2, e => { if (!e.dead && e.dashHit !== p.dashId) { e.dashHit = p.dashId; ev(G, { k: 'bolt', x: e.x, z: e.z, r: 1.2, col: '#bfe8ff' }); damageEnemy(G, e, (24 + 4 * G.level) * G.mods.dmg * vv, { noCrit: true, chain: true }); } });
  }
  else { const sp = G.hero.speed * M.speed * (p.slowT > 0 ? 0.65 : 1); p.x += mx * sp * dt; p.z += mz * sp * dt; }
  // hopp
  if (inp.jump && p.jcd <= 0 && p.jy <= 0.01) { p.jv = 7.2; p.jcd = 1.2; ev(G, { k: 'sfx', n: 'jump' }); }
  if (p.jy > 0 || p.jv > 0) { p.jv -= 20 * dt; p.jy += p.jv * dt; if (p.jy <= 0) { p.jy = 0; p.jv = 0; } }
  pushOut(G, p, 0.4);
  const l = Math.hypot(p.x, p.z); if (l > WORLD_R - 0.5) { p.x *= (WORLD_R - 0.5) / l; p.z *= (WORLD_R - 0.5) / l; }
  // sikte
  if (inp.aim) { const dx = inp.aim.x - p.x, dz = inp.aim.z - p.z, d = Math.hypot(dx, dz); if (d > 0.3) G.aim = { x: dx / d, z: dz / d }; }
  else {
    const t = nearestEnemy(G, p.x, p.z, 20);
    if (t) { const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 1; G.aim = { x: dx / d, z: dz / d }; } else G.aim = { x: p.fx, z: p.fz };
  }
  // ferdigheter
  if (inp.q && p.qcd <= 0) useSkill(G, G.hero.skills.q, 'q');
  if (inp.e && p.ecd <= 0) useSkill(G, G.hero.skills.e, 'e');
  if (inp.r && p.ult >= 100) { p.ult = 0; useSkill(G, G.hero.skills.r, 'r'); }
}

function useSkill(G, s, slot) {
  const p = G.p;
  const M = G.mods, cdm = 1 - M.skillCd, sdm = 1 + M.skillDmg;
  if (slot === 'q') p.qcd = s.cd * cdm; if (slot === 'e') p.ecd = s.cd * cdm;
  ev(G, { k: 'sfx', n: slot === 'r' ? 'bossroar' : 'boom' });
  if (s.kind === 'nova') {
    query(G, p.x, p.z, s.r + 1, e => { if (!e.dead && (e.x - p.x) ** 2 + (e.z - p.z) ** 2 < (s.r + e.r) ** 2) damageEnemy(G, e, s.dmg * G.mods.dmg * sdm, { kb: 7, stun: s.stun, sx: p.x, sz: p.z }); });
    ev(G, { k: 'ring', x: p.x, z: p.z, r: s.r, col: '#ffd86a', life: 0.5 }); ev(G, { k: 'shake', v: 0.4 });
    if (s.heal) p.hp = Math.min(p.max, p.hp + p.max * s.heal);
  } else if (s.kind === 'buff') {
    p.buff = { as: s.as, spd: s.spd }; p.buffT = s.dur * M.dur; if (s.resetDash) p.dashCd = 0; recalc(G);
    ev(G, { k: 'ring', x: p.x, z: p.z, r: 3, col: '#a7d18a', life: 0.4 });
  } else if (s.kind === 'volley') {
    for (let i = 0; i < s.n; i++) { const a = i / s.n * TAU; spawnProj(G, p.x, p.z, Math.cos(a), Math.sin(a), 20, s.dmg * G.mods.dmg * sdm, 3 + M.pierce, 0.9, 'arrow', '#a7d18a', 0.3); }
  } else if (s.kind === 'hunt') {
    p.huntT = s.dur * M.dur; recalc(G);
    query(G, p.x, p.z, s.r, e => { e.mark = 7; });
    ev(G, { k: 'ring', x: p.x, z: p.z, r: s.r, col: '#ff6a5a', life: 0.6 });
  }
}

// ---------- plukk ----------
function updatePickups(G, dt) {
  const p = G.p, mr = 4.5 * G.mods.magnet;
  for (let i = G.gems.length - 1; i >= 0; i--) {
    const g = G.gems[i], dx = p.x - g.x, dz = p.z - g.z, d2 = dx * dx + dz * dz;
    if (!g.fly && d2 < mr * mr) g.fly = true;
    if (g.fly) { const d = Math.sqrt(d2) || 0.001, sp = 14 + (1 - Math.min(1, d / mr)) * 8; g.x += dx / d * sp * dt; g.z += dz / d * sp * dt; }
    if (d2 < 0.5) { addXp(G, g.v); G.gems.splice(i, 1); ev(G, { k: 'sfx', n: 'gem' }); }
  }
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const k = G.pickups[i]; k.life -= dt; const dx = p.x - k.x, dz = p.z - k.z, d2 = dx * dx + dz * dz;
    if (k.kind !== 'chest' && d2 < mr * mr) { const d = Math.sqrt(d2) || 0.001; k.x += dx / d * 12 * dt; k.z += dz / d * 12 * dt; }
    const pr = k.kind === 'chest' ? 1.6 : 0.8;
    if (d2 < pr * pr) {
      if (k.kind === 'silver') { G.silver += k.v; ev(G, { k: 'sfx', n: 'gold' }); }
      else if (k.kind === 'heal') { p.hp = Math.min(p.max, p.hp + p.max * k.v); ev(G, { k: 'sfx', n: 'gold' }); }
      else if (k.kind === 'chest') { G.pendingLevels++; ev(G, { k: 'sfx', n: 'chest' }); ev(G, { k: 'banner', text: 'Kiste: gratis valg' }); }
      G.pickups.splice(i, 1);
    } else if (k.life <= 0) G.pickups.splice(i, 1);
  }
}

export function addXp(G, v) {
  G.xp += v * G.mods.xp;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpToNext(G.level); G.pendingLevels++; if (G.items.idunseple) G.p.hp = Math.min(G.p.max, G.p.hp + G.p.max * 0.15 * G.items.idunseple); }
}

// ---------- kort ----------
export function makeCards(G) {
  const r = G.rng, pool = [];
  const wn = G.weapons.length, pn = Object.keys(G.passives).length;
  for (const w of G.weapons) {
    const d = WEAPONS[w.id];
    if (w.evo) continue;
    if (w.lvl < 5) pool.push({ kind: 'wup', id: w.id, w: 10 });
    else if ((G.passives[d.evo.passive] || 0) >= 1) pool.push({ kind: 'evo', id: w.id, w: 100 });
  }
  if (wn < 6) for (const id in WEAPONS) if (!G.weapons.find(w => w.id === id)) pool.push({ kind: 'wnew', id, w: 6 });
  for (const id in PASSIVES) {
    const l = G.passives[id] || 0;
    if (l >= 5) continue;
    if (l === 0 && pn >= 8) continue;
    const need = G.weapons.some(w => !w.evo && WEAPONS[w.id].evo.passive === id && w.lvl >= 3) ? 2.2 : 1;
    pool.push({ kind: l ? 'pup' : 'pnew', id, w: (l ? 7 : 5) * need });
  }
  const ok = pool.filter(c => !G.banned[c.kind + c.id]);
  const out = [];
  const n = 3;
  while (out.length < n && ok.length) {
    const c = weighted(r, ok, c => c.w); out.push(c); ok.splice(ok.indexOf(c), 1);
  }
  if (!out.length) out.push({ kind: 'heal', id: 'heal' });
  return out;
}

export function openLevelUp(G) { G.cards = makeCards(G); G.state = 'levelup'; G.pendingLevels--; ev(G, { k: 'sfx', n: 'level' }); }

export function pickCard(G, idx) {
  if (G.state !== 'levelup' || !G.cards) return false;
  const c = G.cards[idx]; if (!c) return false;
  if (G.cardMode === 'item') { grantItem(G, c.id); G.cards = null; G.cardMode = null; G.state = 'play'; G.p.inv = Math.max(G.p.inv, 0.6); return true; }
  if (G.banMode) { G.banned[c.kind + c.id] = 1; G.banish--; G.banMode = false; G.cards = makeCards(G); return true; }
  if (c.kind === 'wup') G.weapons.find(w => w.id === c.id).lvl++;
  else if (c.kind === 'evo') G.weapons.find(w => w.id === c.id).evo = true;
  else if (c.kind === 'wnew') G.weapons.push(mkWeapon(c.id));
  else if (c.kind === 'pup' || c.kind === 'pnew') G.passives[c.id] = (G.passives[c.id] || 0) + 1;
  else if (c.kind === 'heal') G.p.hp = Math.min(G.p.max, G.p.hp + G.p.max * 0.3);
  recalc(G); G.cards = null; G.state = 'play'; G.p.inv = Math.max(G.p.inv, 0.6);
  return true;
}
export function rerollCards(G) { if (G.state === 'levelup' && !G.cardMode && G.rerolls > 0) { G.rerolls--; G.cards = makeCards(G); G.banMode = false; return true; } return false; }
export function skipCards(G) { if (G.state === 'levelup' && !G.cardMode) { G.cards = null; G.state = 'play'; G.p.hp = Math.min(G.p.max, G.p.hp + 5); return true; } return false; }
export function toggleBan(G) { if (G.state === 'levelup' && !G.cardMode && G.banish > 0) { G.banMode = !G.banMode; return true; } return false; }

// ---------- kister og altere ----------
function updateWorld(G, inp, dt) {
  const p = G.p;
  if (G.denyT > 0) G.denyT -= dt;
  for (let i = G.chests.length - 1; i >= 0; i--) {
    const c = G.chests[i];
    if (c.open) { c.t += dt; if (c.t > 6) G.chests.splice(i, 1); continue; }
    const d2 = (p.x - c.x) ** 2 + (p.z - c.z) ** 2;
    if (d2 < 2.2 * 2.2) {
      const cost = chestCost(G, c);
      if (G.silver >= cost) { G.silver -= cost; openChest(G, c); if (G.state !== 'play') return; }
      else if (G.denyT <= 0) { G.denyT = 1.5; ev(G, { k: 'deny', x: c.x, z: c.z, cost }); }
    }
  }
  // nye kister over tid
  G.chestT += dt;
  if (G.chestT > 60) {
    G.chestT = 0;
    if (G.chests.filter(c => !c.open).length < 18) { const q = freeSpot(G, 18, 38, p.x, p.z); if (q) { addChest(G, q[0], q[1], rollTier(G)); } }
  }
  for (const s of G.shrines) {
    if (s.used) continue;
    const d = Math.hypot(p.x - s.x, p.z - s.z);
    if (d < 3 && (inp.interact || G.autoInteract)) s.hold += dt; else s.hold = Math.max(0, s.hold - dt * 2);
    if (s.hold < 0.8) continue;
    s.hold = 0;
    if (SHRINES[s.kind].drone) {
      if (G.drones.length >= 6) { ev(G, { k: 'deny', x: s.x, z: s.z, cost: 0, text: 'Maks 6 droner' }); continue; }
      const cost = shrineCost(G, s);
      if (G.silver < cost) { ev(G, { k: 'deny', x: s.x, z: s.z, cost }); continue; }
      G.silver -= cost; s.used = true; G.drones.push({ id: G.nextId++, type: SHRINES[s.kind].drone, x: s.x, z: s.z, cd: 1, ang: G.drones.length * 1.7 });
      ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); ev(G, { k: 'banner', text: SHRINES[s.kind].name.replace('Ødelagt ', '') + ' reparert' });
      continue;
    }
    if (s.kind === 'blod') {
      if (p.hp < p.max * 0.5) { ev(G, { k: 'deny', x: s.x, z: s.z, cost: 0, text: 'For lite liv' }); continue; }
      p.hp -= p.max * 0.3; s.used = true; const v = Math.round(10 + 3 * minutes(G));
      for (let k = 0; k < v; k++) G.pickups.push({ kind: 'silver', x: s.x + (G.rng() - 0.5) * 3, z: s.z + (G.rng() - 0.5) * 3, v: 1, life: 60 });
      ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); ev(G, { k: 'banner', text: 'Blodet ble godtatt: sølv strømmer ut' });
    } else if (s.kind === 'lykke') {
      const cost = shrineCost(G, s);
      if (G.silver < cost) { ev(G, { k: 'deny', x: s.x, z: s.z, cost }); s.hold = 0; continue; }
      G.silver -= cost; s.uses++; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind });
      if (G.rng() < 0.45) { startCase(G, 'Sjanseskrinet smiler', [0.35, 0.4, 0.2, 0.05], 1); } else ev(G, { k: 'banner', text: 'Lykken snudde seg bort' });
      if (s.uses >= 3) s.used = true;
    } else if (s.kind === 'kamp') {
      s.used = true; const f = { id: s.id, left: 4, x: s.x, z: s.z }; G.fights.push(f); ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind });
      ev(G, { k: 'banner', text: 'Kampskrinet kaller på fire eliter' }); ev(G, { k: 'sfx', n: 'bossroar' });
      const kinds = Object.keys(AFFIXES);
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; spawnEnemy(G, k % 2 ? 'jernvarg' : 'draug', s.x + Math.cos(a) * 9, s.z + Math.sin(a) * 9, { affix: kinds[k], fight: s.id, force: true }); }
    } else if (s.kind === 'visdom') {
      const cost = shrineCost(G, s);
      if (G.silver < cost) { ev(G, { k: 'deny', x: s.x, z: s.z, cost }); continue; }
      G.silver -= cost; G.wisUsed++; s.used = true; G.pendingLevels++; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind });
    }
  }
  // Mjølnir-skår
  if (G.items.mjolnirskar) {
    G.mjT += dt;
    if (G.mjT >= 8) {
      G.mjT = 0; const n = G.items.mjolnirskar; const cand = [];
      qr(G, p.x, p.z, 16, e => { if (!e.dead) cand.push(e); });
      cand.sort((a, b) => (b.elite ? 1e6 : 0) + b.hp - ((a.elite ? 1e6 : 0) + a.hp));
      for (let k = 0; k < Math.min(3 * n, cand.length); k++) { const e = cand[k]; ev(G, { k: 'bolt', x: e.x, z: e.z, r: 2.4, col: '#ffe86a' }); damageEnemy(G, e, (90 + 10 * G.level) * G.mods.dmg, { noCrit: true, chain: true, stun: 0.6 }); }
      if (cand.length) ev(G, { k: 'shake', v: 0.5 });
    }
  }
}

// ---------- droner (allierte) ----------
function updateDrones(G, dt) {
  const p = G.p, M = G.mods, n = G.drones.length;
  for (let i = 0; i < n; i++) {
    const d = G.drones[i]; d.ang += dt * 0.9;
    const a = d.ang + i * TAU / n, tx = p.x + Math.cos(a) * (2.3 + (i % 2) * 0.5), tz = p.z + Math.sin(a) * (2.3 + (i % 2) * 0.5), k = Math.min(1, dt * 5);
    d.x += (tx - d.x) * k; d.z += (tz - d.z) * k; d.cd -= dt;
    if (d.cd > 0) continue;
    if (d.type === 'gun') {
      const t = nearestEnemy(G, d.x, d.z, 15); if (!t) { d.cd = 0.2; continue; }
      d.cd = 0.45 / Math.max(0.5, M.as); ev(G, { k: 'dshot', x: d.x, z: d.z, tx: t.x, tz: t.z, col: '#ffd24a' });
      damageEnemy(G, t, (6 + 1.3 * G.level) * M.dmg, { noCrit: true, chain: true, kb: 0.4, sx: d.x, sz: d.z });
    } else if (d.type === 'heal') {
      d.cd = 3.2; if (p.hp < p.max) { p.hp = Math.min(p.max, p.hp + 2 + p.max * 0.025); ev(G, { k: 'heal', x: p.x, z: p.z }); }
    } else if (d.type === 'mis') {
      const t = nearestEnemy(G, d.x, d.z, 20); if (!t) { d.cd = 0.3; continue; }
      d.cd = 3.2 / Math.max(0.5, M.as); ev(G, { k: 'dshot', x: d.x, z: d.z, tx: t.x, tz: t.z, col: '#ff7a5a' }); ev(G, { k: 'boom', x: t.x, z: t.z, r: 3, col: '#ff7a5a' });
      const dm = (32 + 5 * G.level) * M.dmg; qr(G, t.x, t.z, 3, o => { if (!o.dead) damageEnemy(G, o, dm, { noCrit: true, chain: true, kb: 3, sx: t.x, sz: t.z }); });
    } else if (d.type === 'inc') {
      d.cd = 0.5; const dm = (3 + 0.7 * G.level) * M.dmg;
      qr(G, d.x, d.z, 4.5, o => { if (!o.dead) { o.burn = Math.max(o.burn, 1.6); o.burnD = Math.max(o.burnD, dm); } });
    }
  }
}

// ---------- varde ----------
function updateVarde(G, inp, dt) {
  const v = G.varde, p = G.p;
  if (v.state === 'idle') {
    const d = Math.hypot(p.x - v.x, p.z - v.z);
    if (d < 3.2 && (inp.interact || G.autoInteract)) v.hold += dt; else v.hold = Math.max(0, v.hold - dt * 2);
    if (v.hold >= 1) { v.state = 'charging'; v.charge = 0; ev(G, { k: 'banner', text: 'Varden er tent. Hold ut i 60 sekunder' }); ev(G, { k: 'sfx', n: 'varde' }); G.stormOn = false; }
  } else if (v.state === 'charging') {
    const d = Math.hypot(p.x - v.x, p.z - v.z);
    v.inside = d < 14;
    if (v.inside) v.charge += dt;
    if (v.charge >= 60) {
      v.state = 'boss'; ev(G, { k: 'banner', text: 'Steintitanen stiger frem' }); ev(G, { k: 'sfx', n: 'bossroar' }); ev(G, { k: 'shake', v: 1 });
      let xp = 0; for (const e of G.enemies) { xp += e.def.xp; e.dead = true; } G.enemies.length = 0; G.tele.length = 0; G.eprojs.length = 0;
      addXp(G, xp * 0.5);
      const a = Math.atan2(v.z - p.z, v.x - p.x) || 0;
      G.boss = spawnEnemy(G, 'angerboda', v.x, v.z, { def: { ...BOSS, ai: 'boss' }, elite: true, boss: true, force: true, hpMul: 1 + 0.05 * minutes(G) });
      G.boss.hp = G.boss.max = BOSS.hp * (1 + 0.06 * minutes(G)); G.boss.cd = 1.5; G.boss.cd2 = 0;
    }
  }
}

// ---------- hovedsteg ----------
export function step(G, inp, dt = DT) {
  if (G.state === 'win' || G.state === 'lose') return;
  if (G.state === 'levelup') return;
  if (G.pendingLevels > 0) { openLevelUp(G); return; }
  G.tick++; G.t += dt;
  const p = G.p;
  // fjern fiender
  updatePlayer(G, inp, dt);
  if (G.state !== 'play') return;
  updateVarde(G, inp, dt);
  director(G, dt);
  updateEnemies(G, dt);
  for (const w of G.weapons) weaponTick(G, w, dt);
  updateProjs(G, dt);
  updateTraps(G, dt);
  updateDrones(G, dt);
  updateTele(G, dt);
  updatePickups(G, dt);
  updateWorld(G, inp, dt);
  if (G.state !== 'play') return;
  if (G.stormOn && G.t > 420) { G.stormT += dt; if (G.stormT >= 1) { G.stormT = 0; p.hp -= Math.max(1, p.max * 0.01); if (p.hp <= 0) loseRun(G); } }
  // frigjør hvis fastlåst (U holdt)
  if (inp.unstick) { G.unstick += dt; if (G.unstick > 2) { G.unstick = 0; p.x = 0; p.z = 0; p.inv = 1.5; } } else G.unstick = 0;
  if (G.pendingLevels > 0 && G.state === 'play') openLevelUp(G);
}

export function newRunSeed() { return (Math.random() * 4294967295) >>> 0; }
