// Ren simulering: ingen DOM og ingen three.js. Kjører i nettleser og i Node (tests/sim.mjs).
// Tredjepersons-skytter etter Risk of Rain 2: baner med teleporter, direktør, overlevende med fire ferdigheter, parkour.
import { buildSkills } from '../data/alts.js';
import { rngMake, clamp, pick, weighted } from '../core/util.js';
import { tickExtras, onHit, onKill, onHurt, onOpen, stageReset, pickModifier, useExtraShrine, useEquip, pickLunar } from './extras.js';
import { SCROLLS, scrollCandidates } from '../data/scrolls.js';
import { ENEMIES, BOSSES, SMIA, xpToNext, armorRed, ITEMS, CHEST_TIERS, SHRINES, AFFIXES, PRESTIGE, PACTS, MODIFIERS, claimSagas } from '../data/defs.js';
import { SURVIVORS, checkUnlock } from '../data/survivors.js';
import { STAGES, STAGE_POOL, DIFFS } from '../data/stages.js';
import { PROPSETS, PROP_KINDS } from '../data/props.js';
import { STAGE_LM } from '../data/landmarks.js';
import { LM_COL } from '../data/landmarkCol.js';
import { LM_DIMS } from '../data/landmarkDims.js';
import { H, T, setTerrain, liquidAt, surfAt, caveCeil, caveRw, caveBlock, roofAt } from '../core/terrain.js';
import { logSee, bump, bumpHero, submitScore, scoreOf, winLb } from './meta2.js';
import '../data/quests.js';
import { admMods, admTick } from './admin.js';

export const DT = 1 / 60;
const CELL = 3;
const CAP_E = 300, CAP_P = 500, CAP_HARD = 4000;
const capE = G => ((DIFFS[G.diffId] || {}).nocap ? CAP_HARD : CAP_E);
const TAU = Math.PI * 2;
const CLIMB = 12, GRAV = 30, JUMP_V = 13, STEP = 0.62, EYE = 1.5;
export const TP_R = 34;

// ---------- oppstart ----------
export function newRun(seed, heroId, meta, opts = {}) {
  const rng = rngMake(seed);
  const hero = SURVIVORS[heroId] || SURVIVORS.commando;
  meta = meta || { smia: {}, stats: {}, unlockedHeroes: [] };
  meta.stats = meta.stats || {};
  const diffId = opts.diff || meta.diff || 'rainstorm';
  const G = {
    seed, rng, hero, heroId: hero.id, endless: !!opts.endless, daily: opts.daily || 0, fair: !!opts.daily, diffId, diffVal: (DIFFS[diffId] || DIFFS.rainstorm).val, t: 0, stageT: 0, tick: 0, state: 'play', result: null,
    p: {
      x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, hp: 1, max: 1, inv: 0, hurtT: 0, fx: 0, fz: 1, grounded: true, coyote: 0, jumps: 0, wj: 0, sprint: false, sprintOff: false, slide: 0, slideCd: 0,
      cd: { m1: 0, m2: 0, sh: 0, r: 0 }, stk: {}, rch: {}, shotQ: [], combo: 0, comboT: 0, chg: null, chan: null, dash: null, rush: null, hook: null, evis: null, slam: false, leap: null,
      cloakT: 0, buffT: 0, buff: null, slowT: 0, revived: 0, atkT: 0, wall: null, mantleCd: 0, safeX: 0, safeZ: 0, safeT: 0, fall: 0, moving: false, jy: 0, hover: 0, liquid: null, airT: 0,
    },
    meta, enemies: [], projs: [], eprojs: [], pickups: [], tele: [], zones: [], mines: [], domes: [], chains: [], ev: [], drones: [],
    level: 1, xp: 0, xpNext: xpToNext(1), kills: 0, silver: 0, nextId: 1, bd: hero.dmg,
    stageNo: opts.stageNo || 1, stageBias: opts.stage ? Math.max(0, (opts.stageNo || 1) - 1) * 0.5 : 0, stagesDone: 0, tpRun: 0, credits: 0, goNext: false, pendingCases: 0, opened: 0, mountain: 0,
    mods: null, aim: { x: 0, z: 1 }, aim3: null, aimTick: -1, unstick: 0, stats: { dmgDealt: 0, hits: 0, maxCombo: 0 },
    items: {}, itemLog: [], chests: [], shrines: [], fights: [], prompt: null, lsAcc: 0, kc: 0, rk: 0, pred: 0, predT: 0, still: 0, medT: 0, sbCd: 0,
    cards: null, cardMode: null, scrolls: {}, banned: {}, scUsed: { re: 0, ban: 0, skip: 0 }, pendingScrolls: 0, diffPct: 0, cardTitle: '', infuse: 0, shield: 0, shMax: 0, shT: 0, denyT: 0, mjT: 0, newUnlocks: [], pacts: opts.pacts ? Object.assign({}, opts.pacts) : opts.noPacts ? {} : Object.assign({}, meta.pacts || {}), mates: [], revT: 0, revId: null,
    flagRealm: opts.stage || null, pick: opts.stage || null, solid: new Map(), spawnT: 0, bossCase: 0,
    net: opts.net || null, coop: null, tgt: null,
    equip: null, eqCd: 0, eqMax: 1, later: [], mv: {}, modId: null,
  };
  if (G.net === 'guest') G.nextId = 5000000;
  G.heat = Object.keys(G.pacts).reduce((a, k) => a + (G.pacts[k] && PACTS[k] ? PACTS[k].heat : 0), 0);
  if (G.pacts.slekt) G.kin = pick(G.rng, ['beetle', 'lemurian', 'wisp', 'imp', 'bison', 'vulture']);
  recalc(G, true);
  G.p.hp = G.p.max;
  startStage(G, opts.stage || null);
  return G;
}

// ---------- vanskelighet ----------
export function coeff(G) {
  const tf = 0.0506 * G.diffVal;
  return (1 + tf * (G.t / 60)) * Math.pow((DIFFS[G.diffId] || DIFFS.rainstorm).stg || 1.15, G.stagesDone + (G.stageBias || 0)) * (1 + 0.01 * (G.diffPct || 0)) * (G.fair ? 1 : 1 + PRESTIGE.hard * ((G.meta && G.meta.prestige) || 0));
}
export const enemyLevel = G => 1 + (coeff(G) - 1) / 0.33;

// ---------- bane ----------
function pickStage(G, no) {
  const grp = no <= 5 ? no : ((no - 1) % 5) + 1;
  const pool = STAGE_POOL[grp];
  return STAGES[pick(G.rng, pool)];
}

export function startStage(G, forced) {
  // Banevalg og kartoppsett bruker egen deterministisk rng per trinn, slik at alle spillere i en flerspillerøkt får samme bane
  const mainRng = G.rng; G.rng = rngMake(((G.seed >>> 0) ^ Math.imul(G.stageNo + 1, 2654435761)) >>> 0);
  try { startStage0(G, forced); } finally { G.rng = mainRng; }
}
function startStage0(G, forced) {
  const st = forced ? STAGES[forced] : ((G.stageNo === 6 && !G.endless) ? STAGES.commencement : pickStage(G, G.stageNo));
  G.stage = st; logSee(G, 'stages', st.id); G.stageT = 0; G.R = st.R;
  pickModifier(G, st); stageReset(G);
  setTerrain(st, (G.seed + G.stageNo * 7919) >>> 0);
  G.trees = []; G.rocks = []; G.props = []; G.lm = null; G.objs = []; G.pads = []; G.chests = []; G.shrines = []; G.solid = new Map();
  G.enemies.length = 0; G.projs.length = 0; G.eprojs.length = 0; G.tele.length = 0; G.zones.length = 0; G.mines.length = 0; G.domes.length = 0; G.chains.length = 0; G.pickups.length = 0; G.fights.length = 0;
  G.drones = G.drones.filter(d => d.type !== 'turret');
  G.credits = 40 + 10 * coeff(G); G.spawnT = 0;
  { const nid = G.nextId; G.nextId = 1000000 + G.stageNo * 10000; genStageWorld(G); G.nextId = G.net === 'guest' ? Math.max(nid, 5000000) : nid; }
  const p = G.p;
  if (p.dead) { p.dead = false; p.hp = Math.max(1, p.max * 0.5); }
  p.x = 0; p.z = 0; p.y = H(0, 0); p.vx = p.vz = p.vy = 0; p.grounded = true; p.safeX = 0; p.safeZ = 0; p.dash = null; p.hook = null; p.evis = null; p.slam = false; p.chan = null; p.rush = null; p.shotQ.length = 0; p.inv = 1.5;
  G.drones.forEach((d, i) => { d.x = 0; d.z = 0; });
  if (st.final && G.net !== 'guest') { // Mithrix venter i arenaen
    const m = spawnEnemy(G, BOSSES.mithrix, 0, -26, { boss: true, force: true });
    m.hp = m.max = BOSSES.mithrix.hp * (1 + 0.3 * (enemyLevel(G) - 1)); m.cd = 3; m.final = true; G.boss = m;
    ev(G, { k: 'banner', text: 'Mithrix awaits in the arena' });
  } else if (st.final) ev(G, { k: 'banner', text: 'Mithrix awaits in the arena' });
  G.wv = null; G.waveSpd = 1;
  G.tp = G.tp0 = { x: 0, z: 0, y: 0, state: st.final ? 'none' : 'idle', charge: 0, inside: false, boss: null, bossDead: false, r: TP_R, t: 0 };
  if (!st.final) {
    const q = freeSpot(G, st.R * 0.5, st.R * 0.85, 0, 0, 40, true);
    if (q) { G.tp.x = q[0]; G.tp.z = q[1]; } else { G.tp.x = st.R * 0.6; G.tp.z = 0; }
    G.tp.y = H(G.tp.x, G.tp.z); flattenCheck(G);
  }
  ev(G, { k: 'stage', id: st.id, no: G.stageNo });
  ev(G, { k: 'banner', text: st.name, sub: G.modId ? st.quote + '  |  Stage change: ' + MODIFIERS[G.modId].name + '. ' + MODIFIERS[G.modId].desc : st.quote });
}
function flattenCheck() { /* teleporteren settes på flatt sted via freeSpot */ }

function cellKey(x, z) { return (Math.floor(x / 6) + 600) * 2048 + (Math.floor(z / 6) + 600); }
function addSolid(G, o) {
  let hx = o.hx != null ? o.hx : o.r, hz = o.hz != null ? o.hz : o.r;
  if (o.hx != null && o.rot) { const c = Math.abs(Math.cos(o.rot)), sn = Math.abs(Math.sin(o.rot)), ex = c * hx + sn * hz, ez = sn * hx + c * hz; hx = ex; hz = ez; }
  for (let i = Math.floor((o.x - hx) / 6); i <= Math.floor((o.x + hx) / 6); i++) for (let j = Math.floor((o.z - hz) / 6); j <= Math.floor((o.z + hz) / 6); j++) {
    const k = (i + 600) * 2048 + (j + 600); let l = G.solid.get(k); if (!l) G.solid.set(k, l = []); l.push(o);
  }
}
function addObj(G, o) { G.objs.push(o); if (!o.deco) addSolid(G, o); return o; }
const liquidHere = (x, z) => liquidAt(x, z);
function grad(x, z) { return Math.hypot(H(x + 1, z) - H(x - 1, z), H(x, z + 1) - H(x, z - 1)) / 2; }

// Hvor høyt og lavt bakken ligger under et fotavtrykk. Brukes til å sette ting ned i bakken i stedet for å la dem sveve.
function span(x, z, r) {
  let lo = H(x, z), hi = lo;
  const ring = (rad, n, off) => { for (let i = 0; i < n; i++) { const a = off + i / n * TAU, h = H(x + Math.cos(a) * rad, z + Math.sin(a) * rad); if (h < lo) lo = h; if (h > hi) hi = h; } };
  ring(r, 10, 0); if (r > 1.6) ring(r * 0.5, 6, 0.4);
  return { lo, hi };
}
function spanBox(x, z, hx, hz) {
  let lo = 1e9, hi = -1e9;
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const h = H(x + a * hx / 2, z + b * hz / 2); if (h < lo) lo = h; if (h > hi) hi = h; }
  return { lo, hi };
}

// landemerke: ett stort monument per bane. Egen tilfeldighetsstrøm, så resten av banen blir lik som før.
function placeLandmark(G, st, R) {
  G.lm = null;
  const k = STAGE_LM[st.id], d = k && LM_DIMS[k]; if (!d || R < 140 || st.final || st.peaceful) return;
  const q = rngMake((G.seed + 4093 * (G.stageNo + 1) + 17) >>> 0), [w, dp, h, cx, cz] = d, big = Math.max(w, dp);
  for (let t = 0; t < 120; t++) {
    const a = q() * TAU, dist = (R * 0.32) + q() * (R - 40 - R * 0.32), x = Math.cos(a) * dist, z = Math.sin(a) * dist;
    if (Math.hypot(x, z) < big + 34 || Math.hypot(x, z) > R - big * 0.6 - 10 || liquidHere(x, z)) continue;
    const sp = span(x, z, big * 0.75); if (sp.hi - sp.lo > (t < 60 ? 3.2 : 6)) continue;
    let bad = false; for (let i = 0; i < 12 && !bad; i++) { const aa = i / 12 * TAU; if (liquidHere(x + Math.cos(aa) * big * 0.8, z + Math.sin(aa) * big * 0.8)) bad = true; }
    if (bad || nearCaveRaw(G, x, z, big + 10)) continue;
    const rot = q() * TAU, ph = -rot, ox = cx * Math.cos(ph) + cz * Math.sin(ph), oz = -cx * Math.sin(ph) + cz * Math.cos(ph), y0 = sp.lo;
    G.lm = { k, x, z, rot, y0, rad: big, w, dp, h };
    addObj(G, { kind: 'lm', x: x + ox, z: z + oz, hx: Math.max(2.5, w * 0.5), hz: Math.max(2.5, dp * 0.5), rot, y0: y0 - 3, top: y0 + h * 0.7, land: false, deco: true }); // grov boks: bare til plassering og tester
    // faktisk kollisjon: bokser utledet fra modellen, slik at ringer, buer og porter er åpne og ingenting er usynlig vegg
    const cph = -rot, cc = Math.cos(cph), cs = Math.sin(cph);
    for (const [bx0, bz0, bx1, bz1, bt] of LM_COL[k] || []) {
      const mx = (bx0 + bx1) / 2, mz = (bz0 + bz1) / 2;
      const wx = x + mx * cc + mz * cs, wz = z + (-mx * cs + mz * cc), hb = Math.max(bt, 3.5);
      // toppen følger terrenget slik at man aldri kan gå opp på en skjult boks langs en skråning
      addObj(G, { kind: 'lmc', x: wx, z: wz, hx: (bx1 - bx0) / 2, hz: (bz1 - bz0) / 2, rot, y0: y0 - 3, top: Math.max(y0 + (sp.hi - sp.lo) + hb, H(wx, wz) + hb), land: false });
    }
    return;
  }
}
const nearLm = (G, x, z, m) => !!G.lm && (x - G.lm.x) ** 2 + (z - G.lm.z) ** 2 < (G.lm.rad + m) ** 2;
function genStageWorld(G) {
  const r = G.rng, st = G.stage, R = st.R;
  const rnd = (a, b) => a + r() * (b - a);
  const place = (d0, d1) => { const a = r() * TAU, d = d0 + Math.sqrt(r()) * (d1 - d0); return [Math.cos(a) * d, Math.sin(a) * d]; };
  // huler først, slik at trær, steiner og rekvisitter holder seg unna
  G.caves = []; G.glowX = []; G.stoneCaves = [];
  genCaves(G); genStoneCaves(G);
  placeLandmark(G, st, R);
  // trær
  const pset = PROPSETS[st.id] || null; G.rockSet = pset && pset.rock || null;
  for (let i = 0, tn = Math.round(st.trees.n * (pset && pset.tm || 1)); i < tn; i++) {
    for (let tr = 0; tr < 4; tr++) {
      const [x, z] = place(9, R - 10); if (liquidHere(x, z) || grad(x, z) > 0.9 || nearCave(G, x, z, 1.5)) continue;
      const s = (0.8 + r() * 0.9) * st.trees.s, rt = 0.35 + 0.18 * s, sp = span(x, z, rt); if (sp.hi - sp.lo > 1.1) continue;
      const y0 = sp.lo + 0.08;
      const t = { x, z, r: rt, s, k: (r() * 3) | 0, y0, top: y0 + 90, land: false, kind: 'tree' };
      G.trees.push(t); addSolid(G, t); break;
    }
  }
  // steiner (kan stå på)
  for (let i = 0; i < st.rocks; i++) {
    for (let tr = 0; tr < 5; tr++) {
      const [x, z] = place(8, R - 8); if (liquidHere(x, z) || nearCave(G, x, z, 1.5)) continue;
      const s = 0.9 + r() * r() * 3.2, rr = 0.9 * s, sp = span(x, z, rr); if (sp.hi - sp.lo > 0.5 + 0.5 * rr) continue;
      const y0 = Math.min(H(x, z), sp.lo + 0.3) - 0.25, hgt = 1.0 * s + 0.2 + (H(x, z) - 0.25 - y0) * 0.8;
      const o = { x, z, r: rr, s, y0, hgt, top: y0 + hgt, land: true, kind: 'rock', rot: r() * TAU, lr: rr * 0.78 };
      G.rocks.push(o); addSolid(G, o); break;
    }
  }
  // miljørekvisitter (Hyper3D-modeller) etter banens tema
  if (pset) for (const [kind, n0] of pset.p) {
    const pk = PROP_KINDS[kind], cnt = Math.round(n0 * clamp(R * R / (190 * 190), 0.35, 1.4));
    for (let i = 0; i < cnt; i++) {
      for (let tr = 0; tr < 4; tr++) {
        const [x, z] = place(7, R - 8); if (liquidHere(x, z) || grad(x, z) > 0.8 || nearSolid(G, x, z, pk.r + 1.2) || nearCave(G, x, z, 1.5)) continue;
        const s = pk.s[0] + r() * (pk.s[1] - pk.s[0]), rr = pk.r * s, sp = span(x, z, rr * 1.15); if (sp.hi - sp.lo > Math.min(1.5, 0.35 + 0.45 * rr)) continue;
        const y0 = sp.lo - 0.06, rot = r() * TAU;
        const cr = (pk.cr || pk.r) * s, o = { x, z, r: cr, s, y0, k: kind, rot, kind: 'prop', land: pk.m === 'lav', hgt: pk.h * s, top: pk.m === 'lav' ? y0 + pk.h * s * 0.8 : y0 + pk.h * s, lr: cr * 0.75 };
        G.props.push(o); if (pk.m !== 'pynt') addSolid(G, o); break;
      }
    }
  }
  // mesaer med hoppeputer, trapper og kister på toppen
  for (let i = 0; i < st.mesas; i++) {
    let x = 0, z = 0, hx = 0, hz = 0, h = 0, lo = 0, hi = 0, okm = false;
    for (let tr = 0; tr < 10 && !okm; tr++) {
      [x, z] = place(22, R - 22); if (liquidHere(x, z) || nearCave(G, x, z, 12)) continue;
      hx = rnd(4, 8); hz = rnd(4, 8); h = rnd(3.2, 7.5);
      const sp = spanBox(x, z, hx * 2, hz * 2); lo = sp.lo; hi = sp.hi; okm = hi - lo < 4.5;
    }
    if (!okm) continue;
    const top = hi + h;
    addObj(G, { x, z, hx, hz, y0: lo - 1.2, top, land: true, kind: 'mesa', rot: 0 });
    const toward = Math.atan2(-z, -x);
    const sx = x + Math.cos(toward) * (hx + 3.2), sz = z + Math.sin(toward) * (hz + 3.2);
    if (h > 4.4) { // for høy: hoppeplate foran
      G.pads.push({ x: sx, z: sz, r: 1.7, tx: x, tz: z, ty: top, y: H(sx, sz) });
    } else { // trapp
      const hs = H(sx, sz), sb = spanBox(sx, sz, 3.6, 3.6); addObj(G, { x: sx, z: sz, hx: 1.8, hz: 1.8, y0: Math.min(hs, sb.lo) - 1, top: hs + h * 0.5, land: true, kind: 'step', rot: 0 });
    }
    if (r() < 0.8) { const c = addChest(G, x + rnd(-hx * 0.5, hx * 0.5), z + rnd(-hz * 0.5, hz * 0.5), r() < 0.35 ? 1 : 0, false, top); if (c) c.top = true; }
  }
  // parkour-kjeder: runde steinsøyler som stiger ca. 1,7 m per hopp (≈ 6,6 m mellom midtpunktene), med kiste og hoppeplate tilbake på toppen
  const nCh = st.final ? 0 : Math.round(R / 45);
  for (let c = 0; c < nCh; c++) for (let tryC = 0; tryC < 4; tryC++) {
    const [sx, sz] = place(26, R - 40), a0 = r() * TAU, cnt = 5 + ((r() * 4) | 0);
    let x = sx, z = sz, ang = a0, top0 = null, last = null; const made = [];
    for (let i = 0; i < cnt; i++) {
      if (Math.hypot(x, z) > R - 16 || liquidHere(x, z) || nearSolid(G, x, z, 2.4) || nearCave(G, x, z, 3)) break;
      const gy = H(x, z); if (top0 == null) top0 = gy + 2.2; const top = top0 + i * 1.7;
      if (top < gy + 1.2) break;
      const last_i = i === cnt - 1, rr = last_i ? 3.0 : 1.9, sp = span(x, z, rr); if (sp.hi - sp.lo > 3.4) break;
      made.push({ x, z, r: rr, y0: Math.min(gy, sp.lo) - 1.2, top, land: true, kind: 'pillar', big: true, chain: true });
      ang += (r() - 0.5) * 0.9; x += Math.cos(ang) * 6.6; z += Math.sin(ang) * 6.6;
    }
    if (made.length >= 4) { for (const o of made) last = addObj(G, o); const ch = addChest(G, last.x, last.z, made.length >= 6 ? 1 : 0, false, last.top); if (ch) ch.top = true; break; }
  }
  // ruiner: søyler, murer og trinn
  for (let i = 0; i < st.ruins; i++) {
    const [cx, cz] = place(14, R - 12); if (liquidHere(cx, cz) || nearCave(G, cx, cz, 9)) continue;
    const n = 3 + ((r() * 4) | 0);
    for (let k = 0; k < n; k++) for (let tr = 0; tr < 3; tr++) {
      const x = cx + rnd(-6, 6), z = cz + rnd(-6, 6), yc = H(x, z), t = r();
      if (t < 0.4) { const rp = rnd(0.6, 1.0), hh = rnd(2.5, 6.5), sp = span(x, z, rp); if (sp.hi - sp.lo > 1.8) continue; addObj(G, { x, z, r: rp, y0: Math.min(yc, sp.lo) - 0.5, top: yc - 0.5 + hh, land: true, kind: 'pillar' }); break; }
      else if (t < 0.75) { const wide = r() < 0.5, hx = wide ? rnd(1.8, 3.2) : 0.5, hz = wide ? 0.5 : rnd(1.8, 3.2), hh = rnd(1.3, 3.4), sb = spanBox(x, z, hx * 2, hz * 2); if (sb.hi - sb.lo > 2.2) continue; addObj(G, { x, z, hx, hz, y0: Math.min(yc, sb.lo) - 0.5, top: yc - 0.5 + hh, land: true, kind: 'wall' }); break; }
      else { const hx = rnd(1.2, 2), hz = rnd(1.2, 2), hh = rnd(0.8, 2.0), sb = spanBox(x, z, hx * 2, hz * 2); if (sb.hi - sb.lo > 1.6) continue; addObj(G, { x, z, hx, hz, y0: Math.min(yc, sb.lo) - 0.5, top: yc - 0.5 + hh, land: true, kind: 'step' }); break; }
    }
  }
  // buer: to høye søyler og en overligger (kan ikke nås)
  for (let i = 0; i < st.arches; i++) {
    let x = 0, z = 0, a = 0, x1 = 0, z1 = 0, x2 = 0, z2 = 0, s1 = null, s2 = null, oka = false; const d = 7.5;
    for (let tr = 0; tr < 6 && !oka; tr++) {
      [x, z] = place(18, R - 18); a = r() * Math.PI; if (nearCave(G, x, z, 12)) continue;
      x1 = x + Math.cos(a) * d; z1 = z + Math.sin(a) * d; x2 = x - Math.cos(a) * d; z2 = z - Math.sin(a) * d;
      s1 = span(x1, z1, 1.6); s2 = span(x2, z2, 1.6); oka = !liquidHere(x1, z1) && !liquidHere(x2, z2) && s1.hi - s1.lo < 2.6 && s2.hi - s2.lo < 2.6 && Math.abs(H(x1, z1) - H(x2, z2)) < 5;
    }
    if (!oka) continue;
    const hh = rnd(12, 17), yb = Math.max(H(x1, z1), H(x2, z2)) + hh - 1;
    for (const [px, pz, sp] of [[x1, z1, s1], [x2, z2, s2]]) addObj(G, { x: px, z: pz, r: 1.6, y0: sp.lo - 1, top: yb + 0.4, land: true, kind: 'pillar', big: true });
    addObj(G, { x, z, hx: d + 1.6, hz: 1.7, y0: yb, top: yb + 2.4, land: false, kind: 'lintel', rot: a, deco: true });
  }
  // kister
  const nSmall = st.peaceful || st.stage === 0 ? 5 : 9;
  if (!st.final) {
    for (let i = 0; i < (G.pacts.fattig ? 2 : nSmall); i++) { const q = freeSpot(G, 10, R - 8, 0, 0); if (q) addChest(G, q[0], q[1], 0); }
    for (let i = 0; i < 2; i++) { if (G.pacts.fattig) break; const q = freeSpot(G, 14, R - 8, 0, 0); if (q && r() < 0.8) addChest(G, q[0], q[1], 1); }
    if (r() < 0.35 && !G.pacts.fattig) { const q = freeSpot(G, 20, R - 8, 0, 0); if (q) addChest(G, q[0], q[1], 2); }
    const dr = ['dgun', 'dheal', 'dmis', 'dinc', 'dgun', 'dmis'];
    for (let i = 0; i < 3; i++) { const q = freeSpot(G, 12, R - 8, 0, 0, 8); if (q) G.shrines.push({ id: G.nextId++, kind: pick(r, dr), x: q[0], z: q[1], y: H(q[0], q[1]), used: false, uses: 0 }); }
    const sh = ['blod', 'lykke', 'kamp', 'kamp', 'lykke', 'blod'];
    for (let i = 0; i < 4; i++) { const q = freeSpot(G, 16, R - 8, 0, 0, 10); if (q) G.shrines.push({ id: G.nextId++, kind: sh[i + ((r() * 2) | 0)] || 'lykke', x: q[0], z: q[1], y: H(q[0], q[1]), used: false, uses: 0 }); }
    // utstyrstønner, printere, kjeler, månekapsler og skjulte skatter
    const addSh = (kind, d0, d1) => { const q = freeSpot(G, d0, d1, 0, 0, 10); if (q) G.shrines.push({ id: G.nextId++, kind, x: q[0], z: q[1], y: H(q[0], q[1]), used: false, uses: 0 }); };
    for (let i = 0; i < 1 + (r() < 0.4 ? 1 : 0); i++) addSh('utstyr', 14, R - 8);
    addSh('storm', 16, R - 8); addSh('berg', 16, R - 8); if (G.stageNo >= 2 || r() < 0.5) addSh('dyp', 22, R - 8);
    if (r() < 0.7) addSh(r() < 0.6 ? 'skriver1' : 'skriver2', 14, R - 8);
    if (r() < 0.6) addSh(r() < 0.65 ? 'kjel1' : 'kjel2', 14, R - 8);
    if (G.stageNo >= 2 && r() < 0.55) addSh('maane', 20, R - 8);
    if (r() < 0.7 && !G.pacts.fattig) { const q = freeSpot(G, Math.max(20, R - 20), R - 6, 0, 0, 8); if (q) { const c = addChest(G, q[0], q[1], 1, true); c.secret = true; } }
  }
}
function nearCave(G, x, z, m) {
  if (nearLm(G, x, z, m)) return true;
  return nearCaveRaw(G, x, z, m);
}
function nearCaveRaw(G, x, z, m) {
  for (const c of G.stoneCaves || []) if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + m) ** 2) return true;
  for (const c of G.caves) {
    if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + m) ** 2) return true;
    for (const q of c.ramp) if ((x - q[0]) ** 2 + (z - q[1]) ** 2 < (8 + m) ** 2) return true;
  }
  return false;
}
// Steinhuler: en ring av steinmurer med åpninger og et tak av heller. Står på flat mark, ved siden av hulene som er skåret inn i fjellene.
function genStoneCaves(G) {
  const st = G.stage, R = st.R; if (st.final || st.peaceful || R < 90) return;
  const cr = rngMake(((G.seed >>> 0) ^ Math.imul(G.stageNo + 11, 40503) ^ 0x51ed2701) >>> 0);
  const rd = (a, b) => a + cr() * (b - a);
  const n = st.scaves != null ? st.scaves : (R >= 150 ? 2 : 1);
  const pset = PROPSETS[st.id], rs = pset && pset.rock;
  const cols = st.glow ? [st.glow] : rs === 'lava' ? ['#ff7a2a', '#ffb040'] : rs === 'ice' ? ['#6fe0ff', '#9ad0ff'] : ['#b060ff', '#40e0d0', '#6aff9a'];
  for (let c = 0; c < n; c++) for (let tr = 0; tr < 40; tr++) {
    const Rc = st.cavern ? rd(12.5, 16) : rd(10, 13.5);
    const a = cr() * TAU, d = rd(Math.min(28, R * 0.32), R - Rc - 14), x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (R - Math.hypot(x, z) < Rc + 12 || liquidHere(x, z)) continue;
    let wet = false; for (let q = 0; q < 12; q++) if (liquidHere(x + Math.cos(q / 12 * TAU) * (Rc + 3), z + Math.sin(q / 12 * TAU) * (Rc + 3))) wet = true;
    if (wet) continue;
    if (T.dips.some(o => Math.hypot(o.x - x, o.z - z) < o.rb + Rc + 8 || (o.ln || []).some(L => { for (let dd = 0; dd <= L.Lh; dd += 6) if (Math.hypot(o.x + Math.cos(L.a) * dd - x, o.z + Math.sin(L.a) * dd - z) < Rc + 12) return true; return false; })) || T.peaks.some(q => Math.hypot(q.x - x, q.z - z) < q.rad + Rc + 4)) continue;
    const sp = span(x, z, Rc + 2); if (sp.hi - sp.lo > 3.2) continue;
    if (G.stoneCaves.some(o => Math.hypot(o.x - x, o.z - z) < o.r + Rc + 22)) continue;
    const top = sp.hi + rd(7.6, 9.4), segs = 10 + ((cr() * 3) | 0), arc = TAU / segs, a0 = cr() * TAU;
    const gaps = new Set(), ng = 2 + (cr() < 0.4 ? 1 : 0);
    for (let g = 0; g < 40 && gaps.size < ng; g++) { const gi = (cr() * segs) | 0; if (!gaps.has(gi) && !gaps.has((gi + 1) % segs) && !gaps.has((gi + segs - 1) % segs)) gaps.add(gi); }
    const cave = { x, z, r: Rc + 3, rc: Rc, y: sp.hi, top, col: pick(cr, cols), gaps: [] };
    for (let i = 0; i < segs; i++) {
      const ang = a0 + (i + 0.5) * arc, wx = x + Math.cos(ang) * Rc, wz = z + Math.sin(ang) * Rc;
      if (gaps.has(i)) { cave.gaps.push(ang); continue; }
      const hx = Rc * Math.sin(arc / 2) * 1.08 + 0.5, hz = rd(1.7, 2.5), sb = spanBox(wx, wz, hx * 2, hz * 2);
      addObj(G, { x: wx, z: wz, hx, hz, y0: sb.lo - 1.5, top: top + rd(-1.6, 1.1), land: true, kind: 'wall', cave: true, rot: ang + Math.PI / 2 });
    }
    const rot0 = cr() * Math.PI, nStr = Rc < 12.8 ? 3 : 4, step = 8.4, hz = 3.9;
    for (let i = 0; i < nStr; i++) {
      const off = (i - (nStr - 1) / 2) * step; if (Math.abs(off) > Rc - 1) continue;
      const L = Math.sqrt(Rc * Rc - off * off) + 1.9, cx0 = x + Math.cos(rot0 + Math.PI / 2) * off, cz0 = z + Math.sin(rot0 + Math.PI / 2) * off, ty = top + rd(-0.3, 0.9);
      const pieces = cr() < 0.5 ? [[-L * 0.55, L * 0.45], [L * 0.62, L * 0.38]] : [[0, L]];
      for (const [mid, hl] of pieces) {
        const px = cx0 + Math.cos(rot0) * mid, pz = cz0 + Math.sin(rot0) * mid;
        G.objs.push({ x: px, z: pz, hx: hl, hz, y0: ty - 0.4, top: ty + rd(1.7, 2.6), land: false, kind: 'lintel', cave: true, rot: rot0, deco: true });
      }
    }
    const nGl = 8 + ((cr() * 4) | 0);
    for (let i = 0; i < nGl; i++) {
      const aa = cr() * TAU, dd = i < nGl - 3 ? Rc - rd(1.6, 3.0) : rd(3, Rc * 0.55), gx = x + Math.cos(aa) * dd, gz = z + Math.sin(aa) * dd;
      if (nearSolid(G, gx, gz, -0.4) || liquidHere(gx, gz)) continue;
      G.glowX.push({ x: gx, z: gz, y: span(gx, gz, 0.9).lo - 0.3, s: rd(0.8, 1.7), rot: cr() * TAU, col: cave.col, cave: -2 });
    }
    for (let i = 0; i < 2; i++) {
      const pk = PROP_KINDS.crystal, aa = cr() * TAU, dd = Rc - 3.4, px = x + Math.cos(aa) * dd, pz = z + Math.sin(aa) * dd, s = rd(1.0, 1.5), rr = pk.r * s, ps = span(px, pz, rr * 1.15);
      if (nearSolid(G, px, pz, rr + 1) || ps.hi - ps.lo > 1.2) continue;
      const o = { x: px, z: pz, r: rr, s, y0: ps.lo - 0.06, k: 'crystal', rot: cr() * TAU, kind: 'prop', land: false, hgt: pk.h * s, top: ps.lo + 90, lr: rr * 0.75, glow: cave.col };
      G.props.push(o); addSolid(G, o);
    }
    for (let i = 0; i < 3; i++) {
      const aa = cr() * TAU, dd = i ? rd(3.5, Rc * 0.6) : rd(0, 2), q = [x + Math.cos(aa) * dd, z + Math.sin(aa) * dd];
      if (nearSolid(G, q[0], q[1], 1.6)) continue;
      const ch = addChest(G, q[0], q[1], i === 0 ? 1 : 0, false, span(q[0], q[1], 1).hi); if (ch) ch.cave = true;
    }
    G.stoneCaves.push(cave); break;
  }
}
// Huler er en del av terrengen (se buildCaves i core/terrain.js): kammer under et stort fjell og innganger skåret inn fra foten av fjellet.
// Her legger vi bare på innhold (krystaller, kister) og usynlige søyler som gjør fjellet fast over og rundt hulrommet. Egen rng, så resten av banen ikke endres.
function genCaves(G) {
  const st = G.stage, R = st.R; if (st.final) return;
  const cr = rngMake(((G.seed >>> 0) ^ Math.imul(G.stageNo + 7, 40503) ^ 0x9e3779b1) >>> 0);
  const rd = (a, b) => a + cr() * (b - a);
  const pset = PROPSETS[st.id], rs = pset && pset.rock;
  const cols = st.glow ? [st.glow] : rs === 'lava' ? ['#ff7a2a', '#ffb040'] : rs === 'ice' ? ['#6fe0ff', '#9ad0ff'] : ['#b060ff', '#40e0d0', '#6aff9a'];
  for (const cave of T.dips) {
    const { x, z, rc: Rc, rm, fy, ly, se } = cave, ramp = [];
    for (const ga of cave.ea) for (let dd = Rc; dd <= se + 4; dd += 5) ramp.push([x + Math.cos(ga) * dd, z + Math.sin(ga) * dd]);
    for (const L of cave.ln || []) for (let dd = Rc; dd <= L.Lh; dd += 5) ramp.push([x + Math.cos(L.a) * dd, z + Math.sin(L.a) * dd]);
    Object.assign(cave, { r: Rc * 1.2 + 5, y: fy, top: ly, col: pick(cr, cols), roof: [], gaps: cave.ea, ramp, idx: G.caves.length });
    const inside = (px, pz, m) => { const th = Math.atan2(pz - z, px - x); return Math.hypot(px - x, pz - z) < caveRw(cave, px, pz, th) - m; };
    // glødende krystaller langs innsiden og litt på gulvet, to av de svarte krystallsteinene og kister
    const nGl = 16 + ((cr() * 6) | 0);
    for (let i = 0; i < nGl; i++) {
      const aa = cr() * TAU, rw = caveRw(cave, x + Math.cos(aa) * Rc, z + Math.sin(aa) * Rc, aa), dd = i < nGl - 4 ? rw - rd(2.2, 4.0) : rd(3, rw * 0.6), gx = x + Math.cos(aa) * dd, gz = z + Math.sin(aa) * dd;
      if (!inside(gx, gz, 1.4) || liquidHere(gx, gz)) continue;
      G.glowX.push({ x: gx, z: gz, y: H(gx, gz) - 0.3, s: rd(0.8, 1.9), rot: cr() * TAU, col: cave.col, cave: cave.idx });
    }
    // glødende krystaller langs inngangene, så åpningene er lette å se utenfra
    for (const ga of cave.ea) for (let dd = Rc + 6; dd < se - 2; dd += rd(6, 9)) {
      const side = cr() < 0.5 ? -1 : 1, off = side * rd(3.2, cave.hw + 1.2), gx = x + Math.cos(ga) * dd - Math.sin(ga) * off, gz = z + Math.sin(ga) * dd + Math.cos(ga) * off;
      if (liquidHere(gx, gz) || H(gx, gz) > fy + 5.5) continue;
      G.glowX.push({ x: gx, z: gz, y: H(gx, gz) - 0.3, s: rd(0.9, 1.7), rot: cr() * TAU, col: cave.col, cave: cave.idx });
    }
    // lys langs tunnelene under bakken
    for (const L of cave.ln || []) for (let dd = Rc + 5; dd < L.Lh - 1; dd += rd(5, 8)) {
      const side = cr() < 0.5 ? -1 : 1, off = side * rd(2.6, L.hw - 0.6), gx = x + Math.cos(L.a) * dd - Math.sin(L.a) * off, gz = z + Math.sin(L.a) * dd + Math.cos(L.a) * off;
      if (liquidHere(gx, gz)) continue; G.glowX.push({ x: gx, z: gz, y: H(gx, gz) - 0.3, s: rd(0.8, 1.5), rot: cr() * TAU, col: cave.col, cave: cave.idx });
    }
    for (let i = 0; i < 3; i++) {
      const pk = PROP_KINDS.crystal, aa = cr() * TAU, rw = caveRw(cave, x + Math.cos(aa) * Rc, z + Math.sin(aa) * Rc, aa), dd = rw - rd(4.8, 7), px = x + Math.cos(aa) * dd, pz = z + Math.sin(aa) * dd, s = rd(1.0, 1.6), rr = pk.r * s, ps = span(px, pz, rr * 1.15);
      if (!inside(px, pz, 3) || nearSolid(G, px, pz, rr + 1) || ps.hi - ps.lo > 1.2) continue;
      const o = { x: px, z: pz, r: rr, s, y0: ps.lo - 0.06, k: 'crystal', rot: cr() * TAU, kind: 'prop', land: false, hgt: pk.h * s, top: ps.lo + 90, lr: rr * 0.75, glow: cave.col };
      G.props.push(o); addSolid(G, o);
    }
    // skattekammer: en stor kiste i midten (av og til en legendarisk), en ring av små kister og noe å bruke dem på
    const rwAt = aa => caveRw(cave, x + Math.cos(aa) * Rc, z + Math.sin(aa) * Rc, aa);
    const spots = [{ aa: 0, dd: 0, tier: cr() < (cave.sat ? 0.6 : 0.35) ? 2 : 1 }];
    const nSm = 4 + ((cr() * 3) | 0), a1 = cr() * TAU;
    for (let k = 0; k < nSm; k++) { const aa = a1 + k * TAU / nSm + rd(-0.25, 0.25); spots.push({ aa, dd: rwAt(aa) * rd(0.5, 0.7), tier: k === 0 && cr() < 0.5 ? 1 : 0 }); }
    for (const sp of spots) {
      const q = [x + Math.cos(sp.aa) * sp.dd + (sp.dd ? 0 : rd(-1.5, 1.5)), z + Math.sin(sp.aa) * sp.dd + (sp.dd ? 0 : rd(-1.5, 1.5))];
      if (!inside(q[0], q[1], 3) || nearSolid(G, q[0], q[1], 1.6)) continue;
      const ch = addChest(G, q[0], q[1], sp.tier, false, H(q[0], q[1])); if (ch) ch.cave = true;
    }
    if (!G.pacts.fattig) {
      const kinds = ['utstyr', cr() < 0.6 ? 'skriver1' : 'skriver2', cr() < 0.65 ? 'kjel1' : 'kjel2', 'blod']; const nSh = 2 + (cr() < 0.5 ? 1 : 0);
      for (let k = 0, a2 = cr() * TAU; k < nSh; k++) {
        const aa = a2 + k * TAU / nSh + 0.6, dd = rwAt(aa) * 0.38, q = [x + Math.cos(aa) * dd, z + Math.sin(aa) * dd];
        if (!inside(q[0], q[1], 3) || nearSolid(G, q[0], q[1], 1.8) || G.shrines.some(o => Math.hypot(o.x - q[0], o.z - q[1]) < 3)) continue;
        G.shrines.push({ id: G.nextId++, kind: kinds[k], x: q[0], z: q[1], y: H(q[0], q[1]), used: false, uses: 0, cave: true });
      }
    }
    // usynlige søyler som gjør fjellet fast: toppen følger fjellflaten, undersiden følger taket der det er hule
    const CS = 1.8, N = Math.ceil(rm / CS) + 1, SM = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]];
    for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
      const cx = x + i * CS, cz = z + j * CS; if (Math.hypot(i * CS, j * CS) > rm - 0.4) continue;
      const top = surfAt(cx, cz) + 0.04; let C = Infinity, Cm = Infinity;
      for (const [sa, sb] of SM) { const q = caveCeil(cave, cx + sa * CS * 0.5, cz + sb * CS * 0.5); if (q < Cm) Cm = q; }
      C = caveCeil(cave, cx, cz); if (C === Infinity) C = Cm;
      if (C === Infinity || C >= top) continue; const y0 = Math.min(C, top - 0.4);
      addObj(G, { x: cx, z: cz, hx: CS / 2 + 0.04, hz: CS / 2 + 0.04, y0, top, land: true, kind: 'cell', cave: true, roof: true });
    }
    G.caves.push(cave);
  }
  // åpne kamre: i en hule-bane står krystallklynger også ute i det åpne
  if (st.cavern) {
    const cols2 = cols;
    for (let i = 0, N = Math.round(R * 0.6); i < N; i++) for (let tr = 0; tr < 4; tr++) {
      const a = cr() * TAU, d = 8 + Math.sqrt(cr()) * (R - 16), x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (liquidHere(x, z) || grad(x, z) > 0.9 || nearSolid(G, x, z, 1.2)) continue;
      G.glowX.push({ x, z, y: span(x, z, 1.2).lo - 0.3, s: rd(0.9, 2.2), rot: cr() * TAU, col: pick(cr, cols2), cave: -1 }); break;
    }
  }
}

function nearSolid(G, x, z, rad) {
  const l0 = G.solid; const cx = Math.floor(x / 6), cz = Math.floor(z / 6);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const l = l0.get((cx + i + 600) * 2048 + (cz + j + 600)); if (!l) continue;
    for (const s of l) { if (inFoot(s, x, z, rad)) return true; }
  }
  return false;
}
function inFoot(s, x, z, m) {
  const dx = x - s.x, dz = z - s.z;
  if (s.hx != null) { if (s.rot) { const c = Math.cos(-s.rot), sn = Math.sin(-s.rot), lx = dx * c - dz * sn, lz = dx * sn + dz * c; return Math.abs(lx) < s.hx + m && Math.abs(lz) < s.hz + m; } return Math.abs(dx) < s.hx + m && Math.abs(dz) < s.hz + m; }
  const rr = (s.lr && m < 0.5 ? s.lr : s.r) + m; return dx * dx + dz * dz < rr * rr;
}
function freeSpot(G, d0, d1, cx, cz, sep, flat) {
  for (let k = 0; k < 60; k++) {
    const a = G.rng() * TAU, d = d0 + G.rng() * (d1 - d0);
    const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
    if (Math.hypot(x, z) > G.R - 8 || nearSolid(G, x, z, 2.4) || nearLm(G, x, z, 3) || liquidHere(x, z) || grad(x, z) > (flat ? 0.12 : 0.3)) continue;
    { const sp = span(x, z, 1.6); if (sp.hi - sp.lo > (flat ? 0.3 : 0.45)) continue; }
    let ok = true;
    if (flat) { const h0 = H(x, z); for (let q = 0; q < 8; q++) if (Math.abs(H(x + Math.cos(q * 0.785) * 16, z + Math.sin(q * 0.785) * 16) - h0) > 3.2) { ok = false; break; } }
    for (const c of G.chests) if ((c.x - x) ** 2 + (c.z - z) ** 2 < 49) { ok = false; break; }
    if (ok) for (const c of G.shrines) if ((c.x - x) ** 2 + (c.z - z) ** 2 < 100) { ok = false; break; }
    if (ok && sep && Math.hypot(x, z) < sep) ok = false;
    if (ok) return [x, z];
  }
  return null;
}
export function addChest(G, x, z, tier, free, y) {
  const c = { id: G.nextId++, x, z, y: y != null ? y : H(x, z), tier, free: !!free, open: false, t: 0 }; G.chests.push(c); return c;
}

// ---------- priser ----------
export const costMul = G => Math.pow(coeff(G), 1.25);
export function chestCost(G, c) {
  if (c.free) return 0;
  return Math.max(1, Math.round(CHEST_TIERS[c.tier].cost * costMul(G) * (1 - G.mods.chestDisc)));
}
export function shrineCost(G, s) {
  const d = SHRINES[s.kind];
  if (d.drone) return Math.round(d.cost * (1 - G.mods.chestDisc));
  if (d.scale) return Math.max(1, Math.round(d.cost * costMul(G) * (1 - G.mods.chestDisc)));
  if (s.kind === 'lykke') return Math.max(1, Math.round(17 * costMul(G) * (1 + 0.5 * s.uses) * (1 - G.mods.chestDisc)));
  return 0;
}

// ---------- gjenstander ----------
export function rollItem(G, w, noLuck) {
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
  G.items[id] = (G.items[id] || 0) + 1; G.itemLog.push({ id, t: G.t }); logSee(G, 'items', id); bump(G, 'itemsTotal');
  if (ITEMS[id].on) ITEMS[id].on(G, G.items[id]);
  recalc(G);
  ev(G, { k: 'item', id, rar: ITEMS[id].rar }); ev(G, { k: 'sfx', n: ITEMS[id].rar >= 2 ? 'level' : 'chest' });
}
// kasse-åpning: trekk gaver og lag rullebånd (visuelt) som ender på hver gave
export function startCase(G, title, w, pk, lunar) {
  const cards = [];
  for (let k = 0; k < 14 && cards.length < pk; k++) { const id = lunar ? pickLunar(G) : rollItem(G, w); if (!cards.some(c => c.id === id)) cards.push({ kind: 'item', id }); }
  const ids = Object.keys(ITEMS), vw = [0.52, 0.30, 0.14, 0.04];
  for (const c of cards) {
    const at = 38; c.at = at; c.strip = [];
    for (let i = 0; i < 46; i++) { if (i === at) { c.strip.push(c.id); continue; } let r = G.rng(), rar = 0, acc = 0; for (let j = 0; j < 4; j++) { acc += vw[j]; if (r < acc) { rar = j; break; } rar = j; } const pool = ids.filter(x => ITEMS[x].rar === (lunar ? 4 : rar)); c.strip.push(pool[Math.floor(G.rng() * pool.length)]); }
    c.off = 0.18 + G.rng() * 0.64;
  }
  G.cards = cards; G.cardMode = 'item'; G.cardTitle = title; G.state = 'levelup';
}
function openChest(G, c) {
  const Tt = CHEST_TIERS[c.tier]; c.open = true; c.t = 0; if (!c.free) G.opened++; bump(G, 'chests');
  ev(G, { k: 'chest', x: c.x, y: c.y, z: c.z, tier: c.tier });
  if (c.secret) { G.meta.stats.secrets = (G.meta.stats.secrets || 0) + 1; ev(G, { k: 'banner', text: 'Hidden treasure found', sub: 'Total ' + G.meta.stats.secrets }); }
  onOpen(G);
  const pk = G.pacts.kommando ? 3 : Tt.pick;
  startCase(G, Tt.name + (pk > 1 ? ': choose a gift' : ''), Tt.w, pk);
}
// ---------- skriftruller (valg ved hvert nivå) ----------
export function grantScroll(G, id) {
  G.scrolls[id] = (G.scrolls[id] || 0) + 1; recalc(G);
  ev(G, { k: 'sfx', n: 'level' }); ev(G, { k: 'banner', text: SCROLLS[id].name + ' level ' + G.scrolls[id], sub: SCROLLS[id].at(G.scrolls[id]) });
}
function rollScrolls(G, n, avoid) {
  const ok = k => !G.banned[k], pool = scrollCandidates(G.scrolls).filter(ok), out = [];
  const fresh = pool.filter(k => !(avoid && avoid.includes(k))), rest = pool.filter(k => avoid && avoid.includes(k));
  for (const src of [fresh, rest]) while (out.length < n && src.length) out.push(src.splice((G.rng() * src.length) | 0, 1)[0]);
  return out;
}
// Omkast, forby og hopp over: 3 av hver per runde (+1 per nivå av laboratorieoppgraderingen). Koder i opptaket: 200 omkast, 201 hopp over, 210+i forby kort i.
export const SC_BASE = 3, A_REROLL = 200, A_SKIP = 201, A_BAN = 210;
export const scLeft = (G, k) => Math.max(0, SC_BASE + ((G.mods && G.mods.rr) | 0) - (G.scUsed[k] | 0));
function scrollAction(G, idx) {
  if (G.cardMode !== 'scroll') return false;
  const mk = ids => ids.map(id => ({ kind: 'scroll', id, lvl: G.scrolls[id] || 0 }));
  if (idx === A_REROLL) {
    if (scLeft(G, 're') <= 0) return false;
    const ids = rollScrolls(G, 3, G.cards.map(c => c.id)); if (!ids.length) return false;
    G.scUsed.re++; G.cards = mk(ids); return true;
  }
  if (idx === A_SKIP) {
    if (scLeft(G, 'skip') <= 0) return false;
    G.scUsed.skip++; G.cards = null; G.cardMode = null; G.state = 'play'; G.p.inv = Math.max(G.p.inv, 0.6); return true;
  }
  const i = idx - A_BAN; if (i < 0 || i > 3 || !G.cards[i] || scLeft(G, 'ban') <= 0) return false;
  G.banned[G.cards[i].id] = 1; G.scUsed.ban++;
  const keep = G.cards.filter((c, j) => j !== i), more = rollScrolls(G, 1, G.cards.map(c => c.id));
  G.cards = keep.concat(mk(more.slice(0, 1)));
  if (!G.cards.length) { G.cards = null; G.cardMode = null; G.state = 'play'; G.p.inv = Math.max(G.p.inv, 0.6); }
  return true;
}
function autoScroll(G) { const o = rollScrolls(G, 1); if (o.length) grantScroll(G, o[0]); }
function startScrolls(G) {
  const ids = rollScrolls(G, 3);
  if (!ids.length) { const g = 20 + G.level * 6; G.silver += g; ev(G, { k: 'banner', text: 'All rolls are maxed out', sub: '+' + g + ' gull' }); return false; }
  G.cards = ids.map(id => ({ kind: 'scroll', id, lvl: G.scrolls[id] || 0 })); G.cardMode = 'scroll'; G.cardTitle = 'Level ' + G.level + ': choose a scroll'; G.state = 'levelup';
  return true;
}
export function pickCard(G, idx) {
  if (G.state !== 'levelup' || !G.cards) return false;
  if (idx >= A_REROLL) return scrollAction(G, idx);
  const c = G.cards[idx]; if (!c) return false;
  if (c.kind === 'scroll') { grantScroll(G, c.id); G.cards = null; G.cardMode = null; G.state = 'play'; G.p.inv = Math.max(G.p.inv, 0.6); return true; }
  if (ITEMS[c.id].rar === 4) G.meta.stats.lunars = (G.meta.stats.lunars || 0) + 1;
  grantItem(G, c.id); G.cards = null; G.cardMode = null; G.state = 'play'; G.p.inv = Math.max(G.p.inv, 0.6);
  return true;
}
export const skipCards = () => false; export const rerollCards = () => false; export const toggleBan = () => false;

// ---------- mods ----------
export const modDefaults = () => ({ dmg: 0, as: 0, area: 0, speed: 0, hp: 0, regen: 0, magnet: 0, armor: 0, crit: 0, proj: 0, xp: 0, dodge: 0, revive: 0, silver: 0, critMul: 0, bossDmg: 0, dashCd: 0,
  pierce: 0, tpT: 0, pspd: 0, dur: 0, skillCd: 0, skillDmg: 0, ls: 0, luck: 0, kb: 0, thorns: 0, dr: 0, hiHp: 0, close: 0, low: 0, curse: 0, chestDisc: 0, jumps: 0, quail: 0, psize: 0, rr: 0 });
export function recalc(G, init) {
  { const ns = buildSkills(G.hero, G.fair ? null : G.meta, G.items); if (!G.skills || G.skills.sig !== ns.sig) {
    if (G.skills && !init) for (let i = 0; i < 4; i++) if (ns[i].evo && !(G.skills[i] && G.skills[i].evo)) ev(G, { k: 'banner', text: 'Evolution: ' + ns[i].n, sub: ns[i].evo + ' enhances your skill' });
    G.skills = ns; } }
  const m = modDefaults();
  const sm = G.fair ? {} : (G.meta.smia || {});
  for (const k in sm) if (SMIA[k]) SMIA[k].mod(sm[k], m);
  { const pr = G.fair ? 0 : (G.meta.prestige || 0); if (pr) { m.dmg += PRESTIGE.dmg * pr; m.hp += PRESTIGE.hp * pr; m.xp += PRESTIGE.xp * pr; m.speed += PRESTIGE.speed * pr; m.crit += PRESTIGE.crit * pr; m.silver += PRESTIGE.silver * pr; for (const r of PRESTIGE.revive) if (pr >= r) m.revive += 1; } }
  for (const k in G.items) if (ITEMS[k] && ITEMS[k].mod) ITEMS[k].mod(G.items[k], m);
  for (const k in G.scrolls) if (SCROLLS[k]) SCROLLS[k].mod(G.scrolls[k], m);
  const b = G.p.buffT > 0 && G.p.buff ? G.p.buff : null, hero = G.hero, L = G.level - 1;
  G.bd = hero.dmg + hero.dmgL * L;
  G.mods = {
    dmg: 1 + m.dmg, as: 1 + m.as + (b ? b.as || 0 : 0) + (G.items.ulveinstinkt ? (G.pred || 0) * 0.07 * G.items.ulveinstinkt : 0), area: 1 + m.area, speed: (1 + m.speed) * (1 + (b ? b.speed || 0 : 0)),
    hp: 1 + m.hp, regen: m.regen + hero.regen + hero.regenL * L, magnet: 1 + m.magnet, armor: hero.armor + m.armor + (b ? b.armor || 0 : 0), crit: 0.01 + m.crit,
    proj: m.proj, xp: (1 + m.xp) * (1 + m.curse * 0.8), dodge: Math.min(0.6, m.dodge), revive: m.revive,
    silver: (1 + m.silver) * (1 + m.curse), critMul: 2 + m.critMul, bossDmg: m.bossDmg, dashCdM: 1 / (1 + m.dashCd),
    pierce: m.pierce, tpT: m.tpT, rr: m.rr, pspd: 1 + m.pspd, dur: 1 + m.dur, skillCd: Math.min(0.6, m.skillCd), skillDmg: m.skillDmg, ls: m.ls, luck: m.luck, kb: m.kb, thorns: m.thorns,
    dr: Math.min(0.6, m.dr), hiHp: m.hiHp, close: m.close, low: m.low, curse: m.curse, chestDisc: Math.min(0.5, m.chestDisc), jumps: m.jumps, quail: m.quail, psize: 1 + m.psize,
  };
  if (G.items.transcend) G.mods.hp = Math.max(0.2, G.mods.hp - 0.5 * G.items.transcend);
  if (G.jadeT > 0) G.mods.armor += 300;
  if (G.critT > 0) G.mods.crit += 1;
  if (G.opusT > 0) { G.mods.as += 0.6; G.mods.speed *= 1.25; }
  if (G.bsT > 0) { G.mods.as += 1.0; G.mods.skillCd = 0.6; }
  if (G.items.delicate && !G.wBroke) G.mods.dmg += 0.2 * G.items.delicate;
  G.mods.speed = Math.max(0.25, G.mods.speed);
  if (G.pacts.glass) { G.mods.dmg += 1.5; G.mods.hp = Math.max(0.15, G.mods.hp - 0.6); }
  if (G.items.scythe) G.mods.crit += 0.05 * G.items.scythe;
  if (G.adrT > 0 && G.items.adrenalin) G.mods.as += 0.4 * G.items.adrenalin;
  if (G.hornT > 0 && G.items.jaktrop) G.mods.speed *= 1 + 0.2 * G.items.jaktrop;
  if (G.calm && G.items.dommedagsur) G.mods.dmg += 0.8 * G.items.dommedagsur;
  if (G.adm) admMods(G);
  const nm = Math.round((hero.hp + hero.hpL * L) * G.mods.hp + (G.infuse || 0));
  if (nm !== G.p.max) { const d = nm - G.p.max; G.p.max = nm; if (!init && d > 0) G.p.hp += d; G.p.hp = Math.min(G.p.hp, G.p.max); }
  G.shMax = (G.items.skjoldgen ? Math.round(G.p.max * 0.08 * G.items.skjoldgen) : 0) + (G.items.topaz ? Math.round(G.p.max * 0.08 * G.items.topaz) : 0) + (G.items.skjoldkrans ? Math.round(G.p.max * 0.06 * G.items.skjoldkrans) : 0) + (G.items.transcend ? Math.round(G.p.max * 1.5 * Math.min(2, G.items.transcend)) : 0);
  if (G.shield > G.shMax) G.shield = G.shMax;
}

// ---------- hjelpere ----------
export const ev = (G, o) => { if (G.ev.length < 3000) G.ev.push(o); };
export const minutes = G => G.t / 60;
// ---------- flerspiller: mål, skade og globale bannere ----------
function targets(G) {
  const a = []; if (!G.p.dead) a.push(G.p);
  if (G.coop && G.coop.remotes) for (const r of G.coop.remotes.values()) if (r.alive) a.push(r);
  return a;
}
function pickTarget(G, x, z) {
  let b = null, bd = 1e18;
  for (const t of targets(G)) { const d = (t.x - x) ** 2 + (t.z - z) ** 2; if (d < bd) { bd = d; b = t; } }
  return b || G.p;
}
function hurtAt(G, p, dmg, kind, nx, nz) {
  if (p.remote) return G.coop.hurtRemote(G, p, dmg, kind, G.curSrc, (nx || 0) * 7, (nz || 0) * 7);
  return hurtPlayer(G, dmg, kind);
}
export function gban(G, text, sub, roar) {
  ev(G, { k: 'banner', text, sub });
  if (roar) { ev(G, { k: 'sfx', n: 'bossroar' }); ev(G, { k: 'shake', v: 0.7 }); }
  if (G.net === 'host' && G.coop) G.coop.banner(text, sub, !!roar);
}
export function nearestEnemy(G, x, z, maxR, skip) {
  let best = null, bd = maxR * maxR;
  for (const e of G.enemies) {
    if (e.dead) continue; if (skip && skip.has && skip.has(e.id)) continue;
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
export function qr(G, x, z, r, fn) { const r2 = r * r; query(G, x, z, r, e => { if (!e.dead && (e.x - x) ** 2 + (e.z - z) ** 2 <= r2) fn(e); }); }

// ---------- terreng og kollisjon ----------
// høyeste flate under føttene: terreng eller toppen av noe man kan stå på (maks STEP over føttene)
export function surfaceAt(G, x, z, y) {
  let h = H(x, z);
  const l = G.solid.get(cellKey(x, z));
  if (l) for (let i = 0; i < l.length; i++) { const s = l[i]; if (!s.land || s.top > y + STEP || s.top <= h) continue; if (inFoot(s, x, z, 0.0)) h = s.top; }
  return h;
}
// skyv ut av faste ting. y: føttenes høyde (udefinert = fiende på bakken). Returnerer siste treffede objekt.
function pushOut(G, o, rad, y) {
  const cx = Math.floor(o.x / 6), cz = Math.floor(o.z / 6); let hit = null;
  const yy = y == null ? H(o.x, o.z) : y;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    const l = G.solid.get((cx + i + 600) * 2048 + (cz + j + 600)); if (!l) continue;
    for (const s of l) {
      if (s.top <= yy + STEP || s.y0 > yy + (s.roof ? 0.05 : 1.9)) continue;
      if (s.hx != null) {
        const dx = o.x - s.x, dz = o.z - s.z; let c = 1, sn = 0;
        if (s.rot) { c = Math.cos(-s.rot); sn = Math.sin(-s.rot); }
        const lx = dx * c - dz * sn, lz = dx * sn + dz * c, px = s.hx + rad - Math.abs(lx), pz = s.hz + rad - Math.abs(lz);
        if (px > 0 && pz > 0) {
          let nlx = 0, nlz = 0;
          if (px < pz) nlx = Math.sign(lx || 1) * px; else nlz = Math.sign(lz || 1) * pz;
          const c2 = Math.cos(s.rot || 0), s2 = Math.sin(s.rot || 0);
          o.x += nlx * c2 - nlz * s2; o.z += nlx * s2 + nlz * c2; hit = s; o.wx = (nlx * c2 - nlz * s2); o.wz = (nlx * s2 + nlz * c2);
        }
      } else {
        const dx = o.x - s.x, dz = o.z - s.z, m = s.r + rad, d2 = dx * dx + dz * dz;
        if (d2 < m * m) { const d = Math.sqrt(d2) || 0.001; o.x = s.x + dx / d * m; o.z = s.z + dz / d * m; hit = s; o.wx = dx / d; o.wz = dz / d; }
      }
    }
  }
  return hit;
}

// ---------- skade ----------
export function damageEnemy(G, e, dmg, o) {
  if (e.dead || e.st === 'hide') return;
  o = o || {};
  const pre = e.puppet ? [e.burn, e.bleed, e.frost, e.stun, e.mark, e.kx, e.kz] : null;
  let d = G.adm && G.adm.one ? 1e9 : dmg;
  let crit = false;
  if (!o.noCrit && G.rng() < G.mods.crit + (o.crit || 0)) { d *= G.mods.critMul; crit = true; }
  if (e.mark > 0) d *= 1.25;
  const IT = G.items, M = G.mods, P = G.p;
  if (crit && IT.scythe) P.hp = Math.min(P.max, P.hp + 4 * IT.scythe);
  if (M.bossDmg && (e.elite || e.boss)) d *= 1 + M.bossDmg;
  if (M.hiHp && e.hp > e.max * 0.9) d *= 1 + M.hiHp;
  if (M.close && (e.x - P.x) ** 2 + (e.z - P.z) ** 2 < 25) d *= 1 + M.close;
  if (M.low && P.hp < P.max * 0.5) d *= 1 + M.low;
  if (IT.helskyss && !e.elite && !e.boss && e.hp - d < e.max * (0.10 + 0.04 * (IT.helskyss - 1))) { d = e.hp + 1; }
  if (e.def.ai === 'guard') { const sx = o.sx ?? P.x, sz = o.sz ?? P.z, fx = Math.sin(e.face), fz = Math.cos(e.face), l = Math.hypot(sx - e.x, sz - e.z) || 1; if (((sx - e.x) * fx + (sz - e.z) * fz) / l > 0.3) { d *= 0.35; ev(G, { k: 'ring', x: e.x + fx * 1.2, y: e.y + 1.6, z: e.z + fz * 1.2, r: 0.9, col: '#c8d4e8', life: 0.12 }); } }
  e.hp -= d; e.flash = 0.1; e.hurtT = 4;
  if (M.ls && G.lsAcc < P.max * 0.06) { const h = Math.min(d * M.ls, 3); P.hp = Math.min(P.max, P.hp + h); G.lsAcc += h; }
  if (o.heal) P.hp = Math.min(P.max, P.hp + d * o.heal);
  if (crit && IT.ulveinstinkt) { G.predT = 3; if ((G.pred || 0) < 5) { G.pred = (G.pred || 0) + 1; recalc(G); } }
  G.stats.dmgDealt += d; G.stats.hits++;
  if (o.kb && !e.boss) { const dx = e.x - (o.sx ?? G.p.x), dz = e.z - (o.sz ?? G.p.z), l = Math.hypot(dx, dz) || 1; const kb = o.kb * (1 + M.kb) / (e.big ? 3 : 1); e.kx += dx / l * kb; e.kz += dz / l * kb; }
  if (o.burn) e.burn = Math.max(e.burn, 3 * M.dur), e.burnD = Math.max(e.burnD, dmg * 0.25);
  if (o.bleed) e.bleed = 3 * M.dur, e.bleedD = Math.max(e.bleedD, dmg * 0.2);
  if (o.poison) e.bleed = 4 * M.dur, e.bleedD = Math.max(e.bleedD, dmg * 0.3);
  if (o.frost) e.frost = Math.max(e.frost, o.frost * M.dur);
  if (o.stun && !(e.boss && !o.rootOk)) e.stun = Math.max(e.stun, o.stun);
  if (o.mark) e.mark = 6;
  if (!o.chain) {
    const bd = G.bd * M.dmg;
    if (IT.flakniv && G.rng() < 0.12 * IT.flakniv) { e.bleed = 3 * M.dur; e.bleedD = Math.max(e.bleedD, d * 0.2); }
    if (IT.lynskaft && G.rng() < 0.12 * IT.lynskaft) {
      let n = 0; qr(G, e.x, e.z, 7, t => { if (n < 3 && t !== e && !t.dead) { n++; ev(G, { k: 'bolt', x: t.x, y: t.y, z: t.z, r: 1.3, col: '#9ad8ff' }); damageEnemy(G, t, bd * 0.8 * IT.lynskaft, { chain: true, noCrit: true }); } });
    }
    if (crit && IT.brannmerke) { e.burn = Math.max(e.burn, 3 * M.dur); e.burnD = Math.max(e.burnD, d * 0.2); }
    if (IT.frostrune && G.rng() < 0.10 * IT.frostrune) e.frost = Math.max(e.frost, 2 * M.dur);
    if (crit && IT.torsgnist) {
      let n = 0;
      qr(G, e.x, e.z, 7, t => { if (n < 2 && t !== e && !t.dead) { n++; ev(G, { k: 'bolt', x: t.x, y: t.y, z: t.z, r: 1.6, col: '#ffe86a' }); damageEnemy(G, t, d * 0.4 * IT.torsgnist, { chain: true, noCrit: true }); } });
    }
  }
  if (!o.chain) onHit(G, e, d);
  ev(G, { k: 'dmg', x: e.x, y: e.y + e.h, z: e.z, v: Math.round(d), crit });
  if (pre && G.coop) G.coop.hit(G, e, d, pre);
  if (e.hp <= 0) killEnemy(G, e, o);
}

// skade fra en gjest (verten bruker den): gjesten har allerede regnet ut tallet med sine egne gjenstander
const cl = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
export function remoteHit(G, e, m, by) {
  if (!e || e.dead || G.net !== 'host') return;
  const d = cl(m.d, 0, 1e7);
  e.hp -= d; e.flash = 0.1; e.hurtT = 4;
  if (!e.boss) { e.kx += cl(m.kx, -40, 40); e.kz += cl(m.kz, -40, 40); }
  if (m.b) { e.burn = Math.max(e.burn, cl(m.b[0], 0, 12)); e.burnD = Math.max(e.burnD, cl(m.b[1], 0, 1e6)); }
  if (m.bl) { e.bleed = Math.max(e.bleed, cl(m.bl[0], 0, 12)); e.bleedD = Math.max(e.bleedD, cl(m.bl[1], 0, 1e6)); }
  if (m.fr) e.frost = Math.max(e.frost, cl(m.fr, 0, 12));
  if (m.st && !e.boss) e.stun = Math.max(e.stun, cl(m.st, 0, 6));
  if (m.mk) e.mark = 6;
  if (e.hp <= 0) killEnemy(G, e, { remote: true, by });
}

function fightDone(G, e) {
  if (!e.affix || G.net === 'guest' || !e.fight) return;
  const f = G.fights.find(f => f.id === e.fight);
  if (f && --f.left <= 0) { const nc = addChest(G, f.x, f.z, 1, true); if (G.coop) G.coop.chest(nc); gban(G, 'The battle chest has been silenced. A chest awaits'); G.fights.splice(G.fights.indexOf(f), 1); }
}
export function killEnemy(G, e, o) {
  if (e.dead) return; e.dead = true;
  const rem = !!(o && o.remote), gst = G.net === 'guest';
  if (e.affix === 'bombe' && !gst) pushTele(G, { shape: 'circle', x: e.x, z: e.z, r: 4.2, dur: 0.9, dmg: e.dmg * 1.2, col: '#ffa63a' });
  const def = e.def, co = coeff(G);
  const sm = G.mods.silver, IT = G.items, lk = 1 + G.mods.luck;
  const mv = G.mv || {}, xpv = def.cost * 0.9 * Math.pow(co, 0.9) * (e.affix ? 3 : 1) * (e.boss ? 0.3 : 1) * (mv.xp || 1);
  if (!rem) {
    G.kills++; logSee(G, 'kills', e.type); if (e.boss) { logSee(G, 'bosses', e.type); bump(G, 'bosses'); } else if (e.elite || e.affix) bump(G, 'elites');
    const gold = Math.max(1, Math.round(def.cost * 0.5 * co * (e.affix ? 4 : 1) * sm * (e.boss ? 0.5 : 1) * (mv.gold || 1)));
    G.silver += gold; ev(G, { k: 'gold', x: e.x, y: e.y + 1, z: e.z, v: gold });
    addXp(G, xpv);
    if (G.p.evis && G.p.evis.reset) G.p.evis.reset = false;
    if (o && o.resetSkill) { G.p.cd.r = 0; }
  } else addXp(G, xpv);
  const pactDrops = () => {
    if (e.boss) return;
    if (G.pacts.ondskap && G.rng() < 0.3 && G.tele.length < 40) pushTele(G, { shape: 'circle', x: e.x, z: e.z, r: 2.2, dur: 1.1, dmg: e.dmg * 0.6 });
    if (G.pacts.sjel && G.rng() < 0.12 && G.enemies.length < capE(G)) spawnEnemy(G, ENEMIES.wisp, e.x, e.z);
    if (G.pacts.fattig && G.rng() < 0.02 * lk) addChest(G, e.x, e.z, G.rng() < 0.3 ? 1 : 0, true);
  };
  if (G.coop) G.coop.killed(G, e, xpv, rem ? o.by : null);
  if (rem) { pactDrops(); fightDone(G, e); ev(G, { k: 'kill', x: e.x, y: e.y, z: e.z, big: !!(e.elite || e.boss), t: e.type }); if (e.tpBoss) { G.tp.bossDead = true; G.bossCase += 1 + G.mountain + (e.def.loot || 0) + ((G.diffPct || 0) >= 30 ? 1 : 0); gban(G, e.name + ' is defeated'); } if (e.final) { G.bossDead = true; finalWin(G); } return; }
  fightDone(G, e);
  if (IT.valhallkalk && ++G.kc % 4 === 0 && G.infuse < 100 * IT.valhallkalk) { G.infuse += IT.valhallkalk; recalc(G); G.p.hp = Math.min(G.p.max, G.p.hp + IT.valhallkalk); }
  if (IT.surtsflaske && G.rng() < 0.30) {
    const n = IT.surtsflaske, M = G.mods; ev(G, { k: 'ring', x: e.x, y: e.y, z: e.z, r: 3.5, col: '#ff7a2a', life: 0.35 });
    qr(G, e.x, e.z, 3.5 + n, t => { if (!t.dead && t !== e) { t.burn = Math.max(t.burn, 3 * M.dur); t.burnD = Math.max(t.burnD, G.bd * 0.5 * M.dmg * n); } });
  }
  if (IT.willowisp && G.rng() < 0.33) {
    const n = IT.willowisp, dm = G.bd * G.mods.dmg * 2.5 * n; ev(G, { k: 'boom', x: e.x, y: e.y, z: e.z, r: 5, col: '#7ad8ff' });
    qr(G, e.x, e.z, 5, t => { if (!t.dead && t !== e) damageEnemy(G, t, dm, { noCrit: true, chain: true, kb: 3 }); });
  }
  if (!gst) pactDrops();
  onKill(G, e);
  if (IT.blodhorn && G.rng() < 0.06 * IT.blodhorn) { G.p.hp = Math.min(G.p.max, G.p.hp + G.p.max * 0.04); ev(G, { k: 'heal', x: e.x, z: e.z }); }
  if (IT.ragnarokhorn && ++G.rk % 25 === 0) {
    const dm = G.bd * 6 * G.mods.dmg;
    ev(G, { k: 'boom', x: G.p.x, y: G.p.y, z: G.p.z, r: 9 }); ev(G, { k: 'ring', x: G.p.x, y: G.p.y, z: G.p.z, r: 9, col: '#ffb040', life: 0.5 });
    qr(G, G.p.x, G.p.z, 9, t => { if (!t.dead && t !== e) damageEnemy(G, t, dm, { noCrit: true, chain: true, kb: 6 }); });
  }
  if (!e.boss && G.rng() < 0.012 * lk) G.pickups.push({ kind: 'heal', x: e.x, z: e.z, y: e.y, v: 0.12, life: 40 });
  ev(G, { k: 'kill', x: e.x, y: e.y, z: e.z, big: !!(e.elite || e.boss), t: e.type });
  if (e.tpBoss && !gst) {
    G.tp.bossDead = true; G.bossCase += 1 + G.mountain + (e.def.loot || 0) + ((G.diffPct || 0) >= 30 ? 1 : 0); gban(G, e.name + ' is defeated');
  }
  if (e.final && !gst) { G.bossDead = true; finalWin(G); }
}

export function hurtPlayer(G, dmg, kind) {
  const p = G.p;
  if (G.state !== 'play' || p.dead) return false;
  if (G.adm && G.adm.god) return false;
  if (p.inv > 0) return false;
  if (p.dash && p.dash.inv > 0) return false;
  if (G.rng() < G.mods.dodge) { ev(G, { k: 'dodge', x: p.x, z: p.z }); p.inv = 0.2; return false; }
  let d = dmg * (1 - armorRed(G.mods.armor));
  if (G.pacts.hard) d *= 1.25;
  d *= 1 - G.mods.dr;
  d = Math.max(1, Math.min(d, p.max * ((DIFFS[G.diffId] || DIFFS.rainstorm).cap || 0.7)));
  G.shT = 0; if (G.items.medkit) G.medT = 1.5;
  if (G.shield > 0) { const ab = Math.min(G.shield, d); G.shield -= ab; d -= ab; }
  if (G.items.skjoldbrudd && G.sbCd <= 0) {
    G.sbCd = 2; const n = G.items.skjoldbrudd;
    ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 5, col: '#9ad8ff', life: 0.35 });
    qr(G, p.x, p.z, 5, e => { if (!e.dead) damageEnemy(G, e, G.bd * 3 * G.mods.dmg * n, { noCrit: true, chain: true, kb: 9 }); });
  }
  if (G.mods.thorns) { const n = G.mods.thorns; ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 3, col: '#c8d6e8', life: 0.25 }); qr(G, p.x, p.z, 3, e => { if (!e.dead) damageEnemy(G, e, G.bd * 1.2 * G.mods.dmg * n, { noCrit: true, chain: true, kb: 5 }); }); }
  p.hp -= d; p.inv = kind === 'lava' ? 0 : 0.25; p.hurtT = 0.25;
  onHurt(G);
  ev(G, { k: 'hurt', v: Math.round(d), x: p.x, z: p.z, kind, src: G.curSrc });
  if (p.hp <= 0) {
    if (G.mods.revive > p.revived) {
      p.revived++; p.hp = p.max * 0.5; p.inv = 2.5;
      ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 8, col: '#ffe08a', life: 0.6 }); ev(G, { k: 'sfx', n: 'level' });
      query(G, p.x, p.z, 8, e => { e.kx += (e.x - p.x) * 2; e.kz += (e.z - p.z) * 2; e.stun = 1; });
    } else if (G.net) downPlayer(G); else loseRun(G);
  }
  return true;
}

function downPlayer(G) {
  const p = G.p; p.dead = true; p.hp = 0; p.vx = p.vz = 0; p.dash = null; p.hook = null; p.chan = null; p.rush = null;
  ev(G, { k: 'down' }); ev(G, { k: 'banner', text: 'You fell', sub: 'Your teammates can still make it. You\'ll get back up on the next stage' });
  if (G.coop) G.coop.down(G);
}
export function revivePlayer(G, frac) {
  const p = G.p; if (!p.dead) return false;
  p.dead = false; p.hp = Math.max(1, p.max * (frac || 0.5)); p.inv = Math.max(p.inv, 3); p.vx = p.vz = 0;
  ev(G, { k: 'banner', text: 'You\'re back up', sub: 'A teammate helped you back to your feet' }); ev(G, { k: 'sfx', n: 'chest' });
  return true;
}
export const netEnd = (G, res) => endRun(G, res === 'win' ? 'win' : 'lose');
function endRun(G, res) {
  if (G.state === 'win' || G.state === 'lose') return;
  G.state = res;
  const st = G.meta.stats; st.runs = (st.runs || 0) + 1; st.kills = (st.kills || 0) + G.kills; bumpHero(G, 'heroRuns'); bump(G, 'shrines', G.shrines.filter(x => x.used).length); st.maxLevel = Math.max(st.maxLevel || 0, G.level);
  if (res === 'win') { st.wins = (st.wins || 0) + 1; bumpHero(G, 'heroWins'); const wd = st.winsDiff || (st.winsDiff = {}); wd[G.diffId] = (wd[G.diffId] || 0) + 1; }
  if (G.endless) { st.endlessRuns = (st.endlessRuns || 0) + 1; st.endlessBest = Math.max(st.endlessBest || 0, G.stagesDone); }
  if (G.daily) { st.dailyRuns = (st.dailyRuns || 0) + 1; if (res === 'win') st.dailyWins = (st.dailyWins || 0) + 1; }
  const lbScore = G.net ? 0 : submitScore(G.meta, G, res);
  st.bestTime = Math.max(st.bestTime || 0, Math.floor(G.t));
  const got = checkUnlock(G.meta, { tpRun: G.tpRun, alive: res === 'win' || true });
  for (const id of got) G.newUnlocks.push(id);
  G.result = { win: res === 'win', time: G.t, kills: G.kills, level: G.level, silver: G.silver, dust: 0, stages: G.stagesDone, stageName: G.stage.name, unlocked: G.newUnlocks.slice(), diff: G.diffId, realm: !!G.flagRealm, endless: G.endless, cwin: !!G.cwin, daily: G.daily, score: lbScore };
  const m = G.t / 60;
  G.result.cheat = !!G.cheat;
  G.result.heat = G.heat; G.result.items = Object.values(G.items).reduce((a, b) => a + b, 0);
  G.result.dust = Math.floor((G.kills / 20 + m * 2.5 + 90 * Math.log(1 + G.silver / 9000) + G.stagesDone * 25 + (res === 'win' || G.cwin ? 120 : 0)) * (1 + 0.1 * G.heat) * ((DIFFS[G.diffId] || {}).dust || 1) * (G.fair ? 1 : 1 + PRESTIGE.dust * ((G.meta && G.meta.prestige) || 0)));
  { const sg = claimSagas(G.meta); G.result.sagas = sg.got; G.result.dust += sg.dust; G.result.sagaDust = sg.dust; }
  if (G.cheat) { G.result.dust = 0; G.result.sagas = []; G.result.sagaDust = 0; G.result.unlocked = []; G.result.score = 0; }
  ev(G, { k: 'sfx', n: res === 'win' ? 'win' : 'lose' });
}
function winRun(G) { endRun(G, 'win'); }
// Mithrix er død. I vanlige solorunder får spilleren velge: avslutt med seier, eller fortsett i endeløs modus.
function finalWin(G) {
  if (G.endless || G.daily || G.net) { winRun(G); return; }
  G.state = 'victory'; ev(G, { k: 'sfx', n: 'win' });
}
export function victoryEnd(G) { if (G.state !== 'victory') return; G.state = 'play'; winRun(G); }
export function victoryContinue(G) {
  if (G.state !== 'victory') return;
  const st = G.meta.stats; st.wins = (st.wins || 0) + 1; bumpHero(G, 'heroWins'); const wd = st.winsDiff || (st.winsDiff = {}); wd[G.diffId] = (wd[G.diffId] || 0) + 1;
  winLb(G.meta, G);
  G.cwin = true; G.endless = true; G.state = 'play'; G.bossDead = false; G.p.inv = Math.max(G.p.inv, 3);
  advanceStage(G);
  ev(G, { k: 'banner', text: 'Endless Mode', sub: 'No final boss. Stages repeat and grow increasingly difficult' });
}
function loseRun(G) { endRun(G, 'lose'); }

// ---------- spawning ----------
export function spawnEnemy(G, def, x, z, opt) {
  opt = opt || {};
  if (G.enemies.length >= capE(G) && !opt.force) return null;
  const lvl = enemyLevel(G), DF = DIFFS[G.diffId] || DIFFS.rainstorm, hs = (1 + 0.3 * (lvl - 1)) * DF.hp, ds = (1 + 0.2 * (lvl - 1) * DF.lvl + 0.012 * DF.late * Math.pow(Math.max(0, lvl - 3), 1.5)) * DF.dmg;
  const mv = G.mv || {};
  const hp = def.hp * hs * (mv.hp || 1) * (1 + G.mods.curse) * (opt.hpMul || 1) * (G.pacts.tykk && !opt.boss ? 1.25 : 1) * (G.pacts.flokk && !(opt.boss || opt.affix) ? 0.5 : 1) * (opt.boss || !G.coop ? 1 : 1 + 0.2 * (Math.max(1, G.coop.nPlayers) - 1));
  const gy = H(x, z);
  const e = {
    id: G.nextId++, type: def.id, name: def.name, def, model: def.model || def.id, x, z, y: gy + (def.fly ? 3.2 : 0), gy, vx: 0, vz: 0, kx: 0, kz: 0,
    hp, max: hp, r: def.r, hr: Math.max(def.r, def.fly ? 1.0 : (def.h < 2.2 ? 0.8 : 0)), spd: def.spd * (0.94 + G.rng() * 0.12) * (G.pacts.rask ? 1.15 : 1) * (1 + G.mods.curse * 0.6) * (mv.spd || 1) * DF.spd, dmg: def.dmg * ds * (mv.dmg || 1),
    h: def.h || 1.8, cd: 0.8 + G.rng() * 1.5, cd2: 0, st: 'move', stT: 0, face: 0, flash: 0, burn: 0, burnD: 0, bleed: 0, bleedD: 0, frost: 0, stun: 0, mark: 0, hurtT: 0, blk: 0,
    scale: def.scale || 1, elite: !!opt.elite, boss: !!opt.boss, tpBoss: !!opt.tpBoss, big: def.r > 1, ai: def.ai || 'chase', dead: false, phase: G.rng() * 6, age: 0, lvl,
  };
  if (opt.affix) {
    const A = AFFIXES[opt.affix]; e.affix = opt.affix; e.fight = opt.fight || 0; e.elite = true; e.scale *= 1.3; e.r *= 1.2; e.h *= 1.25; e.dmg *= 1.6; e.hp = e.max = e.hp * 4 * A.hp; e.big = true; e.fx = 1 + G.rng() * 2;
    if (opt.affix === 'jern') e.spd *= 0.85;
    if (opt.affix === 'rask') e.spd *= 1.45;
  }
  if (G.waveSpd > 1 && !opt.boss) e.spd *= G.waveSpd;
  G.enemies.push(e);
  return e;
}

function spawnPos(G, minD, maxD, tg) {
  const R = G.R - 8, P = tg || G.p;
  for (let k = 0; k < 8; k++) {
    const a = G.rng() * TAU, d = minD + G.rng() * (maxD - minD);
    let x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d;
    const l = Math.hypot(x, z); if (l > R) { x *= R / l; z *= R / l; }
    if (liquidAt(x, z) === 'lava' || nearSolid(G, x, z, 1.2)) continue;
    return [x, z];
  }
  return [P.x + minD, P.z];
}

// Vekting etter bane og vanskelighet: på senere baner og høye nivåer blir de billige småfiendene sjeldnere,
// og de tunge typene (golem, tempelridder, troll, tilkaller) kommer oftere og får høyere tak. Slik blir flokken mer variert i stedet for bare biller.
function lateMix(G) { const v = (DIFFS[G.diffId] || DIFFS.rainstorm).val || 2; return Math.max(0, G.stageNo - 1) * (0.25 + 0.15 * v); }
export function enemyWeight(G, d) {
  const m = lateMix(G); if (m <= 0) return d.w;
  return d.w * (d.cost <= 12 ? Math.max(0.3, 1 - 0.09 * m) : d.cost >= 26 ? 1 + 0.35 * m : 1 + 0.1 * m);
}
function availableEnemies(G) {
  const n = G.stageNo, capK = (DIFFS[G.diffId] || {}).nocap ? 1 + 0.5 * Math.max(0, n - 1) : 1 + 0.15 * lateMix(G);
  let av = Object.values(ENEMIES).filter(d => !d.stream && n >= d.minStage && (!d.cap || G.enemies.reduce((a, e) => a + (e.type === d.id ? 1 : 0), 0) < Math.round(d.cap * capK)));
  if (G.pacts.slekt) { const k = av.filter(d => d.id === G.kin); av = k.length ? k : av.filter(d => d.id === 'beetle'); }
  return av;
}

function director(G, dt) {
  const st = G.stage, tp = G.tp;
  if (st.peaceful || st.id === 'bazaar') return;
  if (G.adm && G.adm.nospawn) return;
  if (tp.state === 'ready') { waveTick(G, dt); return; }
  if (tp.state === 'leaving') return;
  const co = coeff(G), active = tp.state === 'charging';
  const npl = G.coop ? Math.max(1, G.coop.nPlayers) : 1, pf = 1 + 0.8 * (npl - 1), ts = G.coop ? targets(G) : null;
  if (ts && !ts.length) return;
  const pm = (G.pacts.flokk ? 2 : 1) * (1 + G.mods.curse) * pf;
  G.credits = Math.min((DIFFS[G.diffId] || {}).nocap ? 1e5 : 600, G.credits + (1.0 + 1.1 * co) * (active ? 2.2 : 1) * (st.final ? 1.2 : 1) * pm * ((G.mv && G.mv.cr) || 1) * (DIFFS[G.diffId] || DIFFS.rainstorm).cr * dt);
  const nocap = !!(DIFFS[G.diffId] || {}).nocap, maxAlive = (nocap ? Math.max(8, 8 + 5 * co) : clamp(8 + 5 * co, 8, 70)) * (active ? 1.5 : 1) * pm * (st.final ? 0.8 : 1) * (DIFFS[G.diffId] || DIFFS.rainstorm).alive;
  G.spawnT -= dt; if (G.spawnT > 0) return;
  G.spawnT = 0.35;
  let guard = 0;
  while (guard++ < (nocap ? 14 : 4) && G.enemies.length < maxAlive) {
    const av = availableEnemies(G); if (!av.length) return;
    const d = weighted(G.rng, av, d => enemyWeight(G, d));
    const grp = Math.min(d.grp + (G.rng() < 0.3 ? 1 : 0), Math.floor(G.credits / d.cost));
    if (grp < 1) return;
    G.credits -= grp * d.cost;
    const [x, z] = spawnPos(G, 26, 46, ts ? ts[(G.rng() * ts.length) | 0] : null);
    const elChance = G.pacts.eliter ? 0.35 : clamp((co - 2.0) * 0.07, 0, 0.45) * ((G.mv && G.mv.el) || 1) * (DIFFS[G.diffId] || DIFFS.rainstorm).el;
    for (let i = 0; i < grp; i++) {
      const o = { force: false };
      if (G.rng() < elChance && d.cost >= 8) { o.affix = pick(G.rng, Object.keys(AFFIXES)); G.credits -= d.cost * 3; }
      spawnEnemy(G, d, x + (G.rng() - 0.5) * 4, z + (G.rng() - 0.5) * 4, o);
    }
  }
}

// ---------- bølger etter bossen ----------
// Når teleporteren er ladet og vokteren er død, kommer stadig større og raskere bølger, slik at man ikke får
// vandre rolig rundt på kartet. Første bølge kommer etter en kort pause, så blir pausene kortere og bølgene større.
export const WAVE_FIRST = 22;
export function waveSize(k) { return 14 + 9 * k + 1.1 * k * k; }
export function waveSpeed(k) { return 1 + Math.min(0.8, 0.05 * k); }
function waveTick(G, dt) {
  const w = G.wv; if (!w || G.net === 'guest') return;
  if (G.adm && G.adm.nospawn) return;
  const ts = G.coop ? targets(G) : null; if (ts && !ts.length) return;
  w.t += dt;
  streamTick(G, w, dt, ts);
  if (w.t >= w.next) {
    w.k++; const k = w.k;
    w.next = w.t + Math.max(5, 15 - 0.9 * k);
    const sp = waveSpeed(k), r = sp / (G.waveSpd || 1); G.waveSpd = sp;
    for (const e of G.enemies) if (!e.boss) e.spd *= r;
    const co = coeff(G), npl = G.coop ? Math.max(1, G.coop.nPlayers) : 1, pf = 1 + 0.8 * (npl - 1);
    const pm = (G.pacts.flokk ? 2 : 1) * (1 + G.mods.curse) * pf, DF = DIFFS[G.diffId] || DIFFS.rainstorm;
    w.pend += (1.0 + 1.1 * co) * 1.76 * pm * ((G.mv && G.mv.cr) || 1) * DF.cr * waveSize(k);
    w.cap = Math.round(((DIFFS[G.diffId] || {}).nocap ? 34 + 14 * k : Math.min(160, 34 + 12 * k)) * Math.min(2, pf));
    const big = k >= 8;
    gban(G, big ? 'Massive Wave ' + k : 'Wave ' + k, big ? 'A huge horde is coming, and they\'re faster than before. Move on now' : 'Enemies are coming faster and in larger hordes. Move on before it gets worse', true);
    ev(G, { k: 'sfx', n: 'varde' });
  }
  // fordel opprettingen over flere bilder så det ikke hakker
  let guard = 0;
  while (w.pend > 0 && guard++ < 3 && w.ng < w.cap) {
    const av = availableEnemies(G); if (!av.length) { w.pend = 0; break; }
    const d = weighted(G.rng, av, d => enemyWeight(G, d));
    const grp = Math.min(d.grp + (G.rng() < 0.3 ? 1 : 0), Math.max(1, Math.floor(w.pend / d.cost)));
    w.pend -= grp * d.cost;
    const [x, z] = spawnPos(G, 24, 44, ts && ts.length ? ts[(G.rng() * ts.length) | 0] : null);
    const el = clamp((coeff(G) - 2.0) * 0.07 + 0.02 * w.k, 0, 0.55) * ((G.mv && G.mv.el) || 1) * (DIFFS[G.diffId] || DIFFS.rainstorm).el;
    for (let i = 0; i < grp; i++) {
      const o = { force: false };
      if (G.rng() < el && d.cost >= 8) { o.affix = pick(G.rng, Object.keys(AFFIXES)); w.pend -= d.cost * 2; }
      spawnEnemy(G, d, x + (G.rng() - 0.5) * 5, z + (G.rng() - 0.5) * 5, o); w.ng++;
    }
  }
  if (w.pend > 0 && w.ng >= w.cap) w.pend = Math.min(w.pend, 2500);
}

// Nattsvermen: flyvende skrekk som strømmer på hele tiden. Tempoet øker jevnt, til det blir altfor mange.
export const STREAM_FIRST = 8, STREAM_CAP = 190;
export function streamRate(t) { const x = Math.max(0, t - STREAM_FIRST); return 0.7 + 0.05 * x + 0.0006 * x * x; }
function streamTick(G, w, dt, ts) {
  let ng = 0, nf = 0; for (const e of G.enemies) { if (e.def.stream) nf++; else ng++; } w.ng = ng; w.nf = nf;
  if (w.t < STREAM_FIRST) return;
  if (!w.sOn) { w.sOn = 1; w.sAcc = 0; gban(G, 'The Night Swarm is coming', 'Flying horrors are pouring in and growing in number. Move on', true); ev(G, { k: 'sfx', n: 'bossroar' }); }
  for (const [tt, tx] of [[50, 'The swarm is growing denser'], [100, 'The swarm is endless'], [150, 'The sky is black with them']]) if (w.t >= tt && (w.sMs || 0) < tt) { w.sMs = tt; gban(G, tx, 'Move on now', true); ev(G, { k: 'sfx', n: 'bossroar' }); }
  const npl = G.coop ? Math.max(1, G.coop.nPlayers) : 1, pf = 1 + 0.8 * (npl - 1), DF = DIFFS[G.diffId] || DIFFS.rainstorm;
  w.sAcc += streamRate(w.t) * pf * Math.min(1.6, DF.cr || 1) * dt;
  const nocap = !!DF.nocap, cap = nocap ? 20 + 3.5 * (w.t - STREAM_FIRST) : Math.min(STREAM_CAP * Math.min(2, pf), 20 + 2.2 * (w.t - STREAM_FIRST));
  const big = clamp((w.t - 30) / 200, 0, 0.28);
  let guard = 0;
  while (w.sAcc >= 1 && guard++ < 8) {
    if (nf >= cap || G.enemies.length >= (nocap ? CAP_HARD : 280)) { w.sAcc = Math.min(w.sAcc, 3); break; }
    w.sAcc -= 1;
    const rr = G.rng(), def = rr < big ? ENEMIES.hvisker : rr < big + 0.3 ? ENEMIES.skyggeulv : ENEMIES.natthauk;
    if (def.cap && G.enemies.reduce((a, e) => a + (e.type === def.id ? 1 : 0), 0) >= def.cap * pf) continue;
    const [x, z] = spawnPos(G, 30, 46, ts && ts.length ? ts[(G.rng() * ts.length) | 0] : null);
    const n = def.id === 'natthauk' ? 1 + (G.rng() < 0.5 ? 1 : 0) : 1;
    for (let i = 0; i < n; i++) { if (spawnEnemy(G, def, x + (G.rng() - 0.5) * 6, z + (G.rng() - 0.5) * 6, {})) nf++; }
  }
}

// ---------- teleporteren ----------
function updateTp(G, dt) {
  const tp = G.tp, p = G.p; if (tp.state === 'none') return;
  const d = Math.hypot(p.x - tp.x, p.z - tp.z); tp.inside = d < tp.r && !p.dead; tp.dist = d;
  if (tp.state === 'charging') {
    if (tp.inside || (G.coop && targets(G).some(t => Math.hypot(t.x - tp.x, t.z - tp.z) < tp.r))) tp.charge = Math.min(1, tp.charge + dt / (tpDur(G) || 1));
    tp.boss = tp.boss && !tp.boss.dead ? tp.boss : null;
    if (tp.charge >= 1 && !tp.boss && tp.bossDead) {
      tp.state = 'ready'; gban(G, 'The teleporter is charged', 'Go to the teleporter and press E. Waves start in ' + WAVE_FIRST + ' s'); ev(G, { k: 'sfx', n: 'varde' });
      G.wv = { k: 0, t: 0, next: WAVE_FIRST, pend: 0, cap: 30, ng: 0, nf: 0 }; G.waveSpd = 1;
      for (const e of G.enemies) { e.dead = true; } G.enemies.length = 0; G.tele.length = 0; G.eprojs.length = 0;
      G.tpRun++; bumpHero(G, 'heroTp'); G.meta.stats.tpDone = (G.meta.stats.tpDone || 0) + 1; G.meta.stats.cleared = G.meta.stats.cleared || {}; G.meta.stats.cleared[G.stage.id] = true;
      const got = checkUnlock(G.meta, { tpRun: G.tpRun, alive: true }); for (const id of got) { G.newUnlocks.push(id); ev(G, { k: 'unlock', id }); }
      if (G.coop) G.coop.tpReady(G, G.bossCase);
      if (G.bossCase > 0) { G.pendingCases += G.bossCase; G.bossCase = 0; }
    }
  } else if (tp.state === 'ready') {
    if (G.bossCase > 0) { G.pendingCases += G.bossCase; G.bossCase = 0; }
  }
}
export const TP_DUR = [90, 70, 52, 36, 22, 0];
export const tpDur = G => Math.max(TP_DUR[Math.min(TP_DUR.length - 1, Math.max(0, G.mods.tpT | 0))], (DIFFS[G.diffId] || {}).tpMin || 0);
// hurtigladning: tiden som hoppes over betales med fiender som kommer med en gang
function tpBurst(G, secs) {
  const co = coeff(G), npl = G.coop ? Math.max(1, G.coop.nPlayers) : 1, pf = 1 + 0.8 * (npl - 1), ts = G.coop ? targets(G) : null;
  const pm = (G.pacts.flokk ? 2 : 1) * (1 + G.mods.curse) * pf;
  let budget = Math.min(1500, (1.0 + 1.1 * co) * 2.2 * pm * ((G.mv && G.mv.cr) || 1) * (DIFFS[G.diffId] || DIFFS.rainstorm).cr * secs * 0.8 + G.credits);
  const maxN = Math.min(110, Math.round(clamp(8 + 5 * co, 8, 70) * 1.5 * pm * (DIFFS[G.diffId] || DIFFS.rainstorm).alive * 1.6));
  let guard = 0, n = 0;
  while (guard++ < 200 && G.enemies.length < maxN) {
    const av = availableEnemies(G); if (!av.length) break;
    const d = weighted(G.rng, av, d => enemyWeight(G, d));
    const grp = Math.min(d.grp + (G.rng() < 0.3 ? 1 : 0), Math.floor(budget / d.cost));
    if (grp < 1) break;
    budget -= grp * d.cost;
    const [x, z] = spawnPos(G, 24, 44, ts && ts.length ? ts[(G.rng() * ts.length) | 0] : null);
    const elChance = G.pacts.eliter ? 0.35 : clamp((co - 2.0) * 0.07, 0, 0.45) * ((G.mv && G.mv.el) || 1) * (DIFFS[G.diffId] || DIFFS.rainstorm).el;
    for (let i = 0; i < grp; i++) {
      const o = { force: false };
      if (G.rng() < elChance && d.cost >= 8) { o.affix = pick(G.rng, Object.keys(AFFIXES)); budget -= d.cost * 2; }
      spawnEnemy(G, d, x + (G.rng() - 0.5) * 5, z + (G.rng() - 0.5) * 5, o); n++;
    }
  }
  G.credits = 0; return n;
}
export function activateTp(G) {
  const tp = G.tp; tp.state = 'charging'; tp.charge = 0; G.credits += 80;
  const bp = Object.values(BOSSES).filter(b => !b.final && G.stageNo >= b.minStage), def = bp[(G.rng() * bp.length) | 0];
  const a = G.rng() * TAU;
  const b = spawnEnemy(G, def, tp.x + Math.cos(a) * 12, tp.z + Math.sin(a) * 12, { boss: true, tpBoss: true, force: true });
  b.cd = 2; b.cd2 = 0; tp.boss = b; tp.bossDead = false; G.boss = b;
  if (G.diffPct) b.hp = b.max *= 1 + 0.015 * G.diffPct;
  if (G.coop && G.coop.nPlayers > 1) b.hp = b.max *= 1 + 0.5 * (G.coop.nPlayers - 1);
  const DFb = DIFFS[G.diffId] || {};
  if (DFb.late >= 5) {
    // følge: eliter rundt bossen (Typhoon), og en ekstra boss i tillegg (Ragnarok)
    const nEl = DFb.nocap ? 6 : 3, ak = Object.keys(AFFIXES), es = availableEnemies(G).filter(d => d.cost >= 8 && !d.boss);
    for (let k = 0; k < nEl && es.length; k++) { const a2 = (k / nEl) * TAU; spawnEnemy(G, pick(G.rng, es), tp.x + Math.cos(a2) * 16, tp.z + Math.sin(a2) * 16, { affix: pick(G.rng, ak), force: true }); }
    if (DFb.nocap && bp.length > 1) { const d2 = pick(G.rng, bp.filter(x => x !== def)); const b2 = spawnEnemy(G, d2, tp.x + Math.cos(a + 3.1) * 14, tp.z + Math.sin(a + 3.1) * 14, { boss: true, force: true }); b2.cd = 3; b2.cd2 = 0; b2.hp = b2.max *= 0.6 * (1 + 0.015 * (G.diffPct || 0)); }
  }
  const dur = tpDur(G);
  if (dur < 90) {
    const n = tpBurst(G, 90 - dur);
    if (dur <= 0) { tp.charge = 1; gban(G, 'Quick charge: the teleporter is charged', def.name + ' and ' + n + ' enemies arrive at once', true); return; }
    gban(G, 'The teleporter has been activated', def.name + ' is approaching. ' + n + ' enemies arrive immediately (charge time ' + dur + ' s)', true); return;
  }
  gban(G, 'The teleporter has been activated', def.name + ' has arrived. Stay inside the dome', true);
}

// ---------- fiender ----------
export function pushTele(G, t) { t.t = 0; t.id = G.nextId++; G.tele.push(t); ev(G, { k: 'sfx', n: 'tele' }); return t; }
function fireE(G, e, spd, dmg, kind, spread) {
  if (G.eprojs.length > 160) return;
  const p = G.tgt || G.p, ox = e.x, oy = e.y + e.h * 0.6, oz = e.z;
  let dx = p.x + p.vx * 0.25 - ox, dy = p.y + 1.0 - oy, dz = p.z + p.vz * 0.25 - oz; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
  if (spread) { dx += (G.rng() - 0.5) * spread; dz += (G.rng() - 0.5) * spread; }
  G.eprojs.push({ x: ox, y: oy, z: oz, vx: dx * spd, vy: dy * spd, vz: dz * spd, r: 0.4, dmg, life: 5, kind });
  ev(G, { k: 'eshot', x: ox, y: oy, z: oz, kind, big: e.h > 2.5 });
}

const NOMELEE = { boss: 1, queen: 1, shooter: 1, bomber: 1, mortar: 1, spitter: 1, sniper: 1, healer: 1, diver: 1, summoner: 1, burrow: 1 };
function updateEnemies(G, dt) {
  let p = G.p; const es = G.enemies;
  buildHash(G);
  for (let i = 0; i < es.length; i++) {
    const e = es[i]; if (e.dead) continue;
    if (G.adm && G.adm.freeze) { e.kx = e.kz = 0; continue; }
    e.age += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.cd > 0) e.cd -= dt;
    if (e.hurtT > 0) e.hurtT -= dt;
    if (e.mark > 0) e.mark -= dt;
    if (e.burn > 0) { e.burn -= dt; e.hp -= e.burnD * dt; if (e.hp <= 0) { killEnemy(G, e); continue; } }
    if (e.bleed > 0) { e.bleed -= dt; e.hp -= e.bleedD * dt; if (e.hp <= 0) { killEnemy(G, e); continue; } }
    if (e.frost > 0) e.frost -= dt;
    if (G.coop) p = G.tgt = pickTarget(G, e.x, e.z);
    const dx = p.x - e.x, dz = p.z - e.z, dist = Math.hypot(dx, dz) || 0.001, nx = dx / dist, nz = dz / dist;
    const cloak = p.cloakT > 0;
    if (e.affix === 'regen' && e.hp < e.max && e.hurtT <= 0 && G.net !== 'guest') e.hp = Math.min(e.max, e.hp + e.max * 0.035 * dt);
    if (e.affix && e.stun <= 0 && !cloak) {
      e.fx -= dt;
      if (e.affix === 'is' && dist < 6) p.slowT = 0.2;
      if (e.fx <= 0 && dist < 26) {
        if (e.affix === 'brann') { e.fx = 3; pushTele(G, { shape: 'circle', x: p.x + p.vx * 0.3, z: p.z + p.vz * 0.3, r: 2.6, dur: 1.1, dmg: e.dmg * 0.8, col: '#ff6a2a' }); }
        else if (e.affix === 'lyn') { e.fx = 3.6; pushTele(G, { shape: 'circle', x: p.x, z: p.z, r: 1.9, dur: 0.9, dmg: e.dmg * 1.1, col: '#f2e65a', bolt: true }); }
        else e.fx = 3;
      }
    }
    if (dist < 70) e.face = Math.atan2(nx, nz);
    let mx = 0, mz = 0, speed = e.spd * (e.frost > 0 ? 0.55 : 1) * (e.boss ? 1 : 1);
    if (e.stun > 0) { e.stun -= dt; speed = 0; }
    else switch (e.ai) {
      case 'charger':
        if (e.st === 'move') {
          mx = nx; mz = nz;
          if (!cloak && dist < 11 && dist > 4 && e.cd <= 0) { e.st = 'wind'; e.stT = 0.7; e.dirx = nx; e.dirz = nz; pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: Math.atan2(nz, nx), len: 10, w: 1.8, dur: 0.7, dmg: 0, vis: true, owner: e.id }); }
        } else if (e.st === 'wind') { speed = 0; e.stT -= dt; e.face = Math.atan2(e.dirx, e.dirz); if (e.stT <= 0) { e.st = 'dash'; e.stT = 0.55; } }
        else if (e.st === 'dash') { mx = e.dirx; mz = e.dirz; speed = 14; e.stT -= dt; e.face = Math.atan2(e.dirx, e.dirz); if (e.stT <= 0) { e.st = 'move'; e.cd = 3 + G.rng() * 1.5; } }
        break;
      case 'shooter': {
        const want = e.def.fly ? 16 : 12;
        if (e.st === 'move') {
          if (dist > want + 3) { mx = nx; mz = nz; } else if (dist < want - 5) { mx = -nx; mz = -nz; speed *= 0.8; } else { mx = -nz * 0.6; mz = nx * 0.6; speed *= 0.7; }
          if (!cloak && dist < 36 && e.cd <= 0) { e.st = 'wind'; e.stT = 0.55; }
        } else { speed *= 0.2; e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; e.cd = 3.2 + G.rng() * 1.4; fireE(G, e, 20, e.dmg, 'bolt'); if (e.def.id === 'vulture') { fireE(G, e, 20, e.dmg, 'bolt', 0.1); } } }
        break;
      }
      case 'swoop': {
        const wv = Math.sin(e.age * 3.1 + e.phase);
        mx = nx - nz * wv * 0.75; mz = nz + nx * wv * 0.75;
        speed *= 1 + 0.55 * Math.max(0, Math.sin(e.age * 1.4 + e.phase * 2));
        break;
      }
      case 'bomber':
        if (e.st === 'move') {
          mx = nx; mz = nz;
          if (dist < 3.2 && !cloak) { e.st = 'fuse'; e.stT = 0.9; pushTele(G, { shape: 'circle', x: e.x, z: e.z, r: 3.6, dur: 0.9, dmg: e.dmg * 3, owner: e.id, killOwner: true }); }
        } else speed = 0;
        break;
      case 'thrower':
        mx = nx; mz = nz;
        if (!cloak && dist > 6 && dist < 24 && e.cd <= 0) { e.cd = 5 + G.rng() * 1.5; pushTele(G, { shape: 'circle', x: p.x + p.vx * 0.4, z: p.z + p.vz * 0.4, r: 2.6, dur: 1.3, dmg: e.dmg * 2, fx: 'rock', from: [e.x, e.z] }); }
        if (dist < 7) speed *= 0.6;
        break;
      case 'mortar': {
        if (dist > 26) { mx = nx; mz = nz; } else if (dist < 15) { mx = -nx; mz = -nz; speed *= 0.8; } else speed *= 0.25;
        if (e.st === 'wind') { speed = 0; e.stT -= dt; if (e.stT <= 0) e.st = 'move'; }
        else if (!cloak && dist < 44 && e.cd <= 0) {
          e.cd = 5.2 + G.rng() * 1.4; e.st = 'wind'; e.stT = 0.6;
          for (let k = 0; k < 3; k++) { const sp = k ? 5.5 : 0; pushTele(G, { shape: 'circle', x: p.x + p.vx * 0.55 + (G.rng() - 0.5) * sp, z: p.z + p.vz * 0.55 + (G.rng() - 0.5) * sp, r: 3.0, dur: 1.6 + k * 0.25, dmg: e.dmg * 1.9, fx: 'rock', from: [e.x, e.z], col: '#ff9a3a' }); }
        }
        break;
      }
      case 'spitter': {
        if (dist > 17) { mx = nx; mz = nz; } else if (dist < 9) { mx = -nx; mz = -nz; speed *= 0.8; } else { mx = -nz * 0.6; mz = nx * 0.6; speed *= 0.6; }
        if (e.st === 'wind') { speed *= 0.2; e.stT -= dt; if (e.stT <= 0) e.st = 'move'; }
        else if (!cloak && dist < 30 && e.cd <= 0) {
          e.cd = 4.2 + G.rng() * 1.2; e.st = 'wind'; e.stT = 0.45;
          for (let k = 0; k < 2; k++) pushTele(G, { shape: 'circle', x: p.x + p.vx * 0.5 + (k ? (G.rng() - 0.5) * 5 : 0), z: p.z + p.vz * 0.5 + (k ? (G.rng() - 0.5) * 5 : 0), r: 2.4, dur: 1.1 + k * 0.2, dmg: e.dmg * 1.7, fx: 'rock', from: [e.x, e.z], col: '#7aff3a' });
        }
        break;
      }
      case 'guard': {
        if (e.st === 'burst') {
          speed *= 0.35; mx = nx; mz = nz; e.stT -= dt;
          if (e.stT <= 0 && e.bn > 0) { e.bn--; e.stT = 0.13; fireE(G, e, 24, e.dmg * 0.75, 'bolt', 0.07); }
          if (e.bn <= 0) { e.st = 'move'; e.cd = 3.4 + G.rng() * 1.2; }
        } else {
          if (dist > 7) { mx = nx; mz = nz; } else speed *= 0.4;
          if (!cloak && dist < 24 && dist > 6 && e.cd <= 0) { e.st = 'burst'; e.bn = 14; e.stT = 0.5; }
        }
        break;
      }
      case 'sniper': {
        if (dist < 26) { mx = -nx; mz = -nz; speed *= 0.9; } else if (dist > 40) { mx = nx; mz = nz; } else { mx = -nz * 0.5; mz = nx * 0.5; speed *= 0.5; }
        if (e.st === 'wind') { speed = 0; e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; e.cd = 4.8 + G.rng() * 1.5; } }
        else if (!cloak && dist < 52 && e.cd <= 0) {
          e.st = 'wind'; e.stT = 1.4;
          pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: Math.atan2(nz, nx), len: 60, w: 0.8, dur: 1.4, dmg: e.dmg * 4.2, owner: e.id, col: '#46e0ff', far: true });
        }
        break;
      }
      case 'healer': {
        if (dist < 18) { mx = -nx; mz = -nz; speed *= 0.9; } else if (dist > 30) { mx = nx; mz = nz; } else { mx = -nz * 0.6; mz = nx * 0.6; speed *= 0.5; }
        if (e.cd <= 0 && e.stun <= 0) {
          let any = false; const R = 16;
          for (const o of es) if (!o.dead && o !== e && !o.boss && o.hp < o.max && (o.x - e.x) ** 2 + (o.z - e.z) ** 2 < R * R) { any = true; o.hp = Math.min(o.max, o.hp + o.max * 0.12); }
          if (any) { e.cd = 3.2; ev(G, { k: 'ring', x: e.x, y: e.y, z: e.z, r: R, col: '#7aff9a', life: 0.7 }); ev(G, { k: 'heal', x: e.x, z: e.z }); } else e.cd = 0.7;
        }
        break;
      }
      case 'diver': {
        if (e.st === 'move') {
          mx = nx; mz = nz;
          if (!cloak && dist < 10 && e.cd <= 0) { e.st = 'wind'; e.stT = 0.85; e.tx = p.x; e.tz = p.z; pushTele(G, { shape: 'circle', x: e.tx, z: e.tz, r: 3.4, dur: 0.85, dmg: 0, vis: true, col: '#ff8a2a' }); }
        } else if (e.st === 'wind') { speed = 0; e.stT -= dt; e.face = Math.atan2(e.tx - e.x, e.tz - e.z); if (e.stT <= 0) { e.st = 'dash'; e.stT = 0.8; } }
        else if (e.st === 'dash') {
          const ddx = e.tx - e.x, ddz = e.tz - e.z, dd = Math.hypot(ddx, ddz) || 1; mx = ddx / dd; mz = ddz / dd; speed = 24; e.stT -= dt;
          if (dd < 1.6 || e.stT <= 0) { e.st = 'fuse'; speed = 0; pushTele(G, { shape: 'circle', x: e.x, z: e.z, r: 3.6, dur: 0.1, dmg: e.dmg * 3, owner: e.id, killOwner: true }); }
        } else speed = 0;
        break;
      }
      case 'summoner': {
        if (dist < 14) { mx = -nx; mz = -nz; speed *= 0.8; } else if (dist > 24) { mx = nx; mz = nz; } else speed *= 0.2;
        e.cd2 -= dt;
        if (e.st === 'wind') { speed = 0; e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; for (let k = 0; k < 3 && es.length < 60; k++) spawnEnemy(G, ENEMIES.beetle, e.x + Math.cos(k * 2.1) * 2.5, e.z + Math.sin(k * 2.1) * 2.5, { force: true }); ev(G, { k: 'ring', x: e.x, y: e.y, z: e.z, r: 4, col: '#c9b25a', life: 0.5 }); } }
        else if (!cloak && dist < 45 && e.cd2 <= 0 && es.length < 55) { e.cd2 = 9; e.st = 'wind'; e.stT = 0.9; ev(G, { k: 'sfx', n: 'bossroar' }); }
        break;
      }
      case 'burrow': {
        if (e.st === 'hide') {
          e.stT -= dt; mx = nx; mz = nz; speed *= 2.6;
          if (e.stT <= 0 || dist < 2.2) { e.st = 'wind'; e.stT = 0.75; pushTele(G, { shape: 'circle', x: e.x, z: e.z, r: 3.8, dur: 0.75, dmg: e.dmg * 2.2, col: '#d8b070' }); }
        } else if (e.st === 'wind') { speed = 0; e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; e.cd = 4.5 + G.rng() * 1.5; e.stun = 1.6; } }
        else {
          mx = nx; mz = nz;
          if (!cloak && dist < 26 && dist > 9 && e.cd <= 0) { e.st = 'hide'; e.stT = 2.2; ev(G, { k: 'ring', x: e.x, y: e.gy, z: e.z, r: 3, col: '#d8b070', life: 0.4 }); }
        }
        break;
      }
      case 'queen': queenAI(G, e, dt, nx, nz, dist); speed = 0; break;
      case 'boss': bossAI(G, e, dt, nx, nz, dist); speed = 0; break;
      default: mx = nx; mz = nz;
    }
    let vx = mx * speed + e.kx, vz = mz * speed + e.kz;
    e.kx *= Math.pow(0.001, dt); e.kz *= Math.pow(0.001, dt);
    if (e.boss) { vx += e.bvx || 0; vz += e.bvz || 0; }
    const ox = e.x, oz = e.z;
    e.x += vx * dt; e.z += vz * dt;
    // terrengbrant: bakkefiender klatrer ikke i vegger
    if (!e.def.fly) {
      const lim = e.gy + 0.55;
      if (H(e.x, e.z) > lim) {
        if (H(e.x, oz) <= lim) e.z = oz; else if (H(ox, e.z) <= lim) e.x = ox; else { e.x = ox; e.z = oz; e.blk += dt; }
      } else e.blk = Math.max(0, e.blk - dt);
    }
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
    }
    const hitO = pushOut(G, e, e.r * 0.8, e.gy);
    const lim = G.R - 7, l = Math.hypot(e.x, e.z); if (l > lim) { e.x *= lim / l; e.z *= lim / l; }
    // bakkefiender klatrer opp murer, mesaer, steiner og søyler (opptil CLIMB høyt) i stedet for å sitte fast
    e.climbT = Math.max(0, (e.climbT || 0) - dt);
    if (!e.def.fly && hitO && hitO.land && hitO.top - e.gy <= CLIMB && e.stun <= 0) {
      const cs = 6.5 / Math.sqrt(Math.max(1, e.scale)); e.climbT = 0.2; e.gy = Math.min(hitO.top, e.gy + cs * dt); e.blk = Math.max(0, e.blk - dt);
    }
    if (e.def.fly) e.gy = H(e.x, e.z);
    else {
      const gnd = surfaceAt(G, e.x, e.z, e.gy);
      if (e.climbT > 0 && gnd < e.gy) { /* henger på veggen */ } else if (gnd >= e.gy) e.gy = gnd; else e.gy = Math.max(gnd, e.gy - 24 * dt);
    }
    e.y = e.gy + (e.def.fly ? 3.2 + Math.sin(e.age * 2 + e.phase) * 0.3 : 0);
    // fastlåste eller fjerne fiender flyttes nær spilleren (som i RoR2)
    if (!e.boss && (e.blk > 3.5 || dist > 90)) { const [x, z] = spawnPos(G, 30, 44, p); e.x = x; e.z = z; e.blk = 0; e.gy = H(x, z); e.y = e.gy + (e.def.fly ? 3.2 : 0); }
    // nærkamp
    const reach = e.r + 0.55 + (e.def.melee ? Math.max(0, e.def.melee - 2) * 0.4 : 0);
    if (!cloak || e.boss) {
      const vOK = p.y < e.y + e.h + 0.2 && p.y + 1.8 > e.gy;
      if (dist < reach && vOK && e.cd <= 0 && e.stun <= 0 && e.st !== 'fuse' && !NOMELEE[e.ai] && e.st !== 'hide') {
        G.curSrc = e.type; if (hurtAt(G, p, e.dmg * (e.st === 'dash' ? 1.4 : 1), 'contact', nx, nz)) { e.cd = 1.1; const k = 7; p.vx += nx * k; p.vz += nz * k; if (p.grounded) { p.vy = Math.max(p.vy, 4); p.grounded = false; } } else e.cd = 0.3;
      }
    }
  }
  G.tgt = null;
  let w = 0; for (let i = 0; i < es.length; i++) if (!es[i].dead) es[w++] = es[i]; es.length = w;
}

function queenAI(G, e, dt, nx, nz, dist) {
  const p2 = e.hp < e.max * 0.5;
  e.cd2 -= dt; e.bvx = 0; e.bvz = 0;
  if (e.stun > 0) return;
  if (e.st === 'cast') { e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; e.cd = p2 ? 1.6 : 2.4; } return; }
  if (e.cd2 <= 0 && G.enemies.length < 40) { e.cd2 = p2 ? 14 : 22; for (let k = 0; k < (p2 ? 5 : 3); k++) spawnEnemy(G, ENEMIES.beetle, e.x + Math.cos(k * 2) * 3, e.z + Math.sin(k * 2) * 3, { force: true }); ev(G, { k: 'sfx', n: 'bossroar' }); }
  if (dist > 5) { e.bvx = nx * e.spd * (p2 ? 1.3 : 1); e.bvz = nz * e.spd * (p2 ? 1.3 : 1); }
  if (e.cd > 0) return;
  const a = Math.atan2(nz, nx);
  const pat = ((e.pi = (e.pi || 0) + 1) % 3);
  e.st = 'cast'; e.dirx = nx; e.dirz = nz;
  if (pat === 0 && dist < 14) { e.stT = 1.1; pushTele(G, { shape: 'cone', x: e.x, z: e.z, ang: a, r: 9, arc: 1.5, dur: 1.0, dmg: e.dmg * 1.8 }); }
  else { e.stT = 1.0; const n = p2 ? 5 : 3; for (let i = 0; i < n; i++) { const [rx, rz] = i === 0 ? [(G.tgt || G.p).x, (G.tgt || G.p).z] : [(G.tgt || G.p).x + (G.rng() - 0.5) * 10, (G.tgt || G.p).z + (G.rng() - 0.5) * 10]; pushTele(G, { shape: 'circle', x: rx, z: rz, r: 2.8, dur: 1.2 + i * 0.15, dmg: e.dmg * 1.2, col: '#8ae04a' }); } }
}

function bossAI(G, e, dt, nx, nz, dist) {
  const p2 = e.hp < e.max * 0.5;
  if (p2 && !e.p2) { e.p2 = true; e.cd = 0.8; gban(G, e.name + ' roars', undefined, true); for (let k = 0; k < 6; k++) spawnEnemy(G, e.final ? ENEMIES.lemurian : ENEMIES.beetle, e.x + Math.cos(k * 1.05) * 6, e.z + Math.sin(k * 1.05) * 6, { force: true }); }
  e.cd2 = (e.cd2 || 0) - dt;
  e.bvx = 0; e.bvz = 0;
  if (e.stun > 0 && !e.boss) return;
  if (e.sm > 0) { e.smT -= dt; e.face = Math.atan2(nx, nz); if (e.smT <= 0) { e.smT = 0.1; e.sm--; fireE(G, e, 24, e.dmg * 0.5, 'bolt', 0.14); } }
  if (e.blink > 0) { e.blink -= dt; if (e.blink <= 0) { const T = G.tgt || G.p, aa = G.rng() * TAU; ev(G, { k: 'ring', x: e.x, y: e.y, z: e.z, r: 4, col: '#9ad0ff', life: 0.4 }); e.x = T.x + Math.cos(aa) * 11; e.z = T.z + Math.sin(aa) * 11; ev(G, { k: 'ring', x: e.x, y: e.y, z: e.z, r: 4, col: '#9ad0ff', life: 0.4 }); } }
  if (e.hook) { e.hook.t -= dt; if (e.hook.t <= 0) { const T = G.p, c = Math.cos(e.hook.ang), sn = Math.sin(e.hook.ang), lx = (T.x - e.x) * c + (T.z - e.z) * sn, lz = -(T.x - e.x) * sn + (T.z - e.z) * c; if (lx > 0 && lx < 30 && Math.abs(lz) < 1.6 && !T.dead) { const d = Math.hypot(T.x - e.x, T.z - e.z) || 1; T.vx = (e.x - T.x) / d * 26; T.vz = (e.z - T.z) / d * 26; } e.hook = null; } }
  if (e.st === 'charge') {
    e.stT -= dt; e.bvx = e.dirx * 16; e.bvz = e.dirz * 16;
    if (e.stT <= 0) { e.st = 'move'; e.cd = 1.4; }
    return;
  }
  if (e.st === 'cast') { e.stT -= dt; if (e.stT <= 0) { e.st = 'move'; e.cd = p2 ? 1.0 : 1.8; if (e.next === 'charge') { e.st = 'charge'; e.stT = 0.55; } } return; }
  if (dist > 7) { e.bvx = nx * e.spd * (p2 ? 1.3 : 1); e.bvz = nz * e.spd * (p2 ? 1.3 : 1); }
  if (e.cd > 0) return;
  const pats = e.def.pats ? (p2 ? e.def.pats.concat(e.def.pats[1]) : e.def.pats) : p2 ? ['slam', 'rain', 'ring', 'charge', 'summon', 'rain'] : ['slam', 'rain', 'ring', 'charge', 'summon'];
  let pat = pats[e.pi = ((e.pi || 0) + 1) % pats.length];
  if (pat === 'summon' && G.enemies.length > 30) pat = 'ring';
  const a = Math.atan2(nz, nx);
  e.st = 'cast'; e.next = null; e.dirx = nx; e.dirz = nz;
  switch (pat) {
    case 'slam': e.stT = 1.2; pushTele(G, { shape: 'cone', x: e.x, z: e.z, ang: a, r: 12, arc: 1.5, dur: 1.1, dmg: e.dmg * 1.6 }); break;
    case 'rain': {
      e.stT = 1.0; const n = p2 ? 8 : 5;
      for (let i = 0; i < n; i++) { const [rx, rz] = i === 0 ? [(G.tgt || G.p).x, (G.tgt || G.p).z] : [(G.tgt || G.p).x + (G.rng() - 0.5) * 14, (G.tgt || G.p).z + (G.rng() - 0.5) * 14]; pushTele(G, { shape: 'circle', x: rx, z: rz, r: 2.8, dur: 1.2 + i * 0.12, dmg: e.dmg * 1.1 }); }
      break;
    }
    case 'ring': { e.stT = 0.7; const n = p2 ? 20 : 12; for (let i = 0; i < n; i++) { const aa = i / n * TAU + e.phase; G.eprojs.push({ x: e.x, y: e.y + 1.2, z: e.z, vx: Math.cos(aa) * 12, vy: 0, vz: Math.sin(aa) * 12, r: 0.45, dmg: e.dmg * 0.5, life: 4, kind: 'bolt' }); } ev(G, { k: 'sfx', n: 'boom' }); break; }
    case 'charge': e.stT = 1.0; e.next = 'charge'; pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: a, len: 18, w: 3.6, dur: 1.0, dmg: e.dmg * 1.5 }); break;
    case 'summon': e.stT = 1.0; for (let k = 0; k < 5; k++) spawnEnemy(G, e.final ? ENEMIES.lemurian : ENEMIES.beetle, e.x + Math.cos(k * 1.26) * 4, e.z + Math.sin(k * 1.26) * 4, { force: true }); ev(G, { k: 'sfx', n: 'bossroar' }); break;
    case 'orbs': { e.stT = 0.9; const n = p2 ? 7 : 4; for (let i = 0; i < n; i++) { const sp = (i - (n - 1) / 2) * 0.22, c = Math.cos(sp), sn = Math.sin(sp); G.eprojs.push({ x: e.x, y: e.y + e.h * 0.5, z: e.z, vx: (nx * c - nz * sn) * 11, vy: 0, vz: (nx * sn + nz * c) * 11, r: 0.7, dmg: e.dmg * 0.9, life: 5, kind: 'bolt' }); } ev(G, { k: 'sfx', n: 'boom' }); break; }
    case 'nova': { e.stT = 1.1; const n = p2 ? 26 : 18; for (let w = 0; w < 2; w++) for (let i = 0; i < n; i++) { const aa = (i + w * 0.5) / n * TAU + e.phase, v = w ? 7 : 11; G.eprojs.push({ x: e.x, y: e.y + e.h * 0.4, z: e.z, vx: Math.cos(aa) * v, vy: 0, vz: Math.sin(aa) * v, r: 0.5, dmg: e.dmg * 0.5, life: 5, kind: 'bolt' }); } ev(G, { k: 'sfx', n: 'boom' }); break; }
    case 'bolts': { e.stT = 1.0; const n = p2 ? 12 : 8, T = G.tgt || G.p; for (let i = 0; i < n; i++) { const rx = i === 0 ? T.x : T.x + (G.rng() - 0.5) * 18, rz = i === 0 ? T.z : T.z + (G.rng() - 0.5) * 18; pushTele(G, { shape: 'circle', x: rx, z: rz, r: 2.2, dur: 0.9 + i * 0.08, dmg: e.dmg * 1.1, col: '#f2e65a', bolt: true }); } break; }
    case 'blink': { e.stT = 0.9; e.blink = 0.8; pushTele(G, { shape: 'circle', x: (G.tgt || G.p).x, z: (G.tgt || G.p).z, r: 4, dur: 0.8, dmg: 0, vis: true, col: '#9ad0ff' }); break; }
    case 'roots': { e.stT = 1.2; const n = p2 ? 8 : 6; for (let i = 0; i < n; i++) pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: i / n * TAU + e.phase, len: 24, w: 2.4, dur: 1.1 + (i % 2) * 0.25, dmg: e.dmg * 1.2, col: '#7a9a3a' }); break; }
    case 'hook': { e.stT = 1.0; pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: a, len: 30, w: 2.4, dur: 0.9, dmg: e.dmg * 0.8, col: '#c8a04a', far: true }); e.hook = { t: 0.9, ang: a }; break; }
    case 'lava': { e.stT = 1.2; for (let k = -1; k <= 1; k++) pushTele(G, { shape: 'line', x: e.x, z: e.z, ang: a + k * (p2 ? 0.5 : 0.7), len: 26, w: 3.2, dur: 1.1, dmg: e.dmg * 1.3, col: '#ff5a1a' }); break; }
    case 'bombs': { e.stT = 1.0; const n = p2 ? 8 : 5, T = G.tgt || G.p; for (let i = 0; i < n; i++) pushTele(G, { shape: 'circle', x: T.x + (i ? (G.rng() - 0.5) * 12 : T.vx * 0.5), z: T.z + (i ? (G.rng() - 0.5) * 12 : T.vz * 0.5), r: 3.2, dur: 1.4 + i * 0.12, dmg: e.dmg * 1.5, fx: 'rock', from: [e.x, e.z], col: '#ffb040' }); break; }
    case 'stream': e.stT = 2.1; e.sm = p2 ? 26 : 18; e.smT = 0.3; break;
  }
  e.phase += 0.37;
  if (dist < e.r + 1 && e.cd2 <= 0) { G.curSrc = e.type; if (hurtAt(G, G.tgt || G.p, e.dmg, 'contact', nx, nz)) { e.cd2 = 1; } }
}

// ---------- telegrafer og fiende-prosjektiler ----------
function updateTele(G, dt) {
  const ts = targets(G); if (!ts.length) ts.push(G.p);
  for (let i = G.tele.length - 1; i >= 0; i--) {
    const t = G.tele[i]; t.t += dt;
    if (t.owner) { const o = G.enemies.find(e => e.id === t.owner); if (!o || o.dead) { G.tele.splice(i, 1); continue; } if (t.shape !== 'circle') { t.x = o.x; t.z = o.z; } else if (t.killOwner) { t.x = o.x; t.z = o.z; } }
    if (t.t < t.dur) continue;
    if (t.dmg > 0) {
      for (const p of ts) {
        let hit = false;
        const dx = p.x - t.x, dz = p.z - t.z, low = p.y - H(t.far ? p.x : t.x, t.far ? p.z : t.z) < 1.5 || t.shape === 'circle' && p.y - H(t.x, t.z) < 1.9;
        if (low) {
          if (t.shape === 'circle') hit = dx * dx + dz * dz < (t.r + 0.35) ** 2;
          else if (t.shape === 'cone') { const d = Math.hypot(dx, dz); if (d < t.r + 0.35) { let da = Math.atan2(dz, dx) - t.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; hit = Math.abs(da) < t.arc / 2 || d < 1; } }
          else if (t.shape === 'line') { const c = Math.cos(t.ang), s = Math.sin(t.ang), lx = dx * c + dz * s, lz = -dx * s + dz * c; hit = lx > -0.3 && lx < t.len && Math.abs(lz) < t.w / 2 + 0.35; }
        }
        if (hit) hurtAt(G, p, t.dmg, 'tele', 0, 0);
      }
    }
    if (t.shape === 'circle' && t.dmg > 0) { ev(G, { k: 'boom', x: t.x, y: H(t.x, t.z), z: t.z, r: t.r }); }
    if (t.killOwner) { const o = G.enemies.find(e => e.id === t.owner); if (o) { o.hp = 0; killEnemy(G, o); } }
    G.tele.splice(i, 1);
  }
  for (let i = G.eprojs.length - 1; i >= 0; i--) {
    const b = G.eprojs[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.life -= dt;
    let gone = false;
    for (const d of G.domes) if ((d.x - b.x) ** 2 + (d.z - b.z) ** 2 + (d.y + 1 - b.y) ** 2 < d.r * d.r) { gone = true; ev(G, { k: 'ring', x: b.x, y: b.y, z: b.z, r: 0.8, col: '#9ad8ff', life: 0.2 }); }
    if (!gone && b.y < H(b.x, b.z)) gone = true;
    if (!gone) for (const p of ts) if ((b.x - p.x) ** 2 + (b.z - p.z) ** 2 < (b.r + 0.45) ** 2 && b.y > p.y - 0.2 && b.y < p.y + 2.1) { hurtAt(G, p, b.dmg, 'proj', 0, 0); gone = true; break; }
    if (gone || b.life <= 0 || Math.hypot(b.x, b.z) > G.R + 6) G.eprojs.splice(i, 1);
  }
}

// ---------- spiller: bevegelse og parkour ----------
const isMelee = sv => sv.skills[0].k === 'melee' || sv.skills[0].strafe;

function updatePlayer(G, inp, dt) {
  const p = G.p, M = G.mods, sv = G.hero;
  if (p.inv > 0) p.inv -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  if (p.slowT > 0) p.slowT -= dt;
  if (p.atkT > 0) p.atkT -= dt;
  if (p.cloakT > 0) p.cloakT -= dt;
  if (p.mantleCd > 0) p.mantleCd -= dt;
  if (p.slideCd > 0) p.slideCd -= dt;
  if (G.sbCd > 0) G.sbCd -= dt;
  if (G.shMax > 0) { G.shT += dt; if (G.shT >= 5 && G.shield < G.shMax) G.shield = Math.min(G.shMax, G.shield + G.shMax * 0.6 * dt); }
  if (G.medT > 0) { G.medT -= dt; if (G.medT <= 0 && G.items.medkit) { p.hp = Math.min(p.max, p.hp + (12 + 0.02 * p.max) * G.items.medkit); ev(G, { k: 'heal', x: p.x, z: p.z }); } }
  if (p.buffT > 0) { p.buffT -= dt; if (p.buffT <= 0) { p.buff = null; recalc(G); } }
  p.hp = Math.min(p.max, p.hp + M.regen * dt);
  G.lsAcc = Math.max(0, G.lsAcc - p.max * 0.06 * dt);
  if (G.predT > 0) { G.predT -= dt; if (G.predT <= 0 && G.pred) { G.pred = 0; recalc(G); } }
  if (inp.mx || inp.mz) G.still = 0; else G.still += dt;
  if (G.items.soppring && G.still > 1) p.hp = Math.min(p.max, p.hp + p.max * 0.02 * G.items.soppring * dt);

  let mx = inp.mx || 0, mz = inp.mz || 0; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  p.moving = ml > 0.05;
  if (inp.sprintT) p.sprintOff = !p.sprintOff;
  const meleeSprint = isMelee(sv);
  p.sprint = p.moving && !p.sprintOff && (meleeSprint || p.atkT <= 0) && !p.slide && (inp.ax == null || (mx * inp.ax + mz * (inp.az || 0)) > -0.3 * ml);
  // væske
  p.liquid = null; let liqSlow = 1;
  if (T.water > -50) { const lq = liquidAt(p.x, p.z); if (lq && p.y <= T.water + 0.4) { p.liquid = lq; liqSlow = lq === 'tar' ? 0.5 : lq === 'lava' ? 0.8 : 0.7; } }
  let spd = sv.speed * M.speed * (p.slowT > 0 ? 0.65 : 1) * liqSlow * (p.sprint ? 1.45 : 1) * (p.rush ? p.rush.mul : 1);
  let wx = ml > 0.05 ? mx / Math.max(ml, 1) : 0, wz = ml > 0.05 ? mz / Math.max(ml, 1) : 0;
  if (p.rush && wx === 0 && wz === 0) { const fl = Math.hypot(p.fx, p.fz) || 1; wx = p.fx / fl; wz = p.fz / fl; } // kanonkula ruller alltid fremover
  const hs = Math.hypot(p.vx, p.vz);

  // hopp / klatring
  if (p.grounded) { p.coyote = 0.1; p.jumps = 0; p.wj = 0; } else p.coyote -= dt;
  // hoppbuffer: et trykk like før landing teller (0,1 s), brukes opp når hoppet skjer
  p.jbuf = inp.jumpP ? 0.1 : Math.max(0, (p.jbuf || 0) - dt);
  const wantJump = inp.jumpP || (inp.jump && p.grounded) || (p.jbuf > 0 && p.grounded);
  if (p.wall) { p.wall.t -= dt; if (p.wall.t <= 0) p.wall = null; }
  if (wantJump && (p.grounded || p.coyote > 0) && !p.hook) {
    p.vy = JUMP_V * (p.liquid === 'tar' ? 0.75 : 1); p.grounded = false; p.coyote = 0; p.airT = 0; p.jbuf = 0;
    if (p.sprint && M.quail) { const d = hs > 1 ? [p.vx / hs, p.vz / hs] : [wx, wz]; p.vx += d[0] * 10 * M.quail; p.vz += d[1] * 10 * M.quail; ev(G, { k: 'sfx', n: 'dash' }); }
    if (p.slide) { p.slide = 0; p.slideCd = 0.3; }
    ev(G, { k: 'jump', x: p.x, y: p.y, z: p.z });
  } else if (inp.jumpP && !p.grounded && p.wall && p.wj < 4) {
    p.vx = p.wall.nx * 8 + wx * 3 + p.vx * 0.3; p.vz = p.wall.nz * 8 + wz * 3 + p.vz * 0.3; p.vy = 11.5; p.wj++; p.wall = null;
    ev(G, { k: 'walljump', x: p.x, y: p.y, z: p.z });
  } else if (inp.jumpP && !p.grounded && p.jumps < M.jumps) {
    p.jumps++; p.vy = JUMP_V * 0.92; ev(G, { k: 'jump', x: p.x, y: p.y, z: p.z, air: true });
  }
  if (sv.hover && inp.jump && !p.grounded && p.vy < 0) p.vy = Math.max(p.vy, -1.4);

  // slide
  if (inp.slide && p.grounded && !p.slide && p.slideCd <= 0 && hs > 3 && !p.dash) { p.slide = 0.001; const k = Math.min(1, 6 / Math.max(hs, 1)); p.vx += p.vx / hs * 6 * k; p.vz += p.vz / hs * 6 * k; ev(G, { k: 'slide', x: p.x, y: p.y, z: p.z }); }
  if (p.slide) {
    if (!inp.slide || !p.grounded || Math.hypot(p.vx, p.vz) < 2.5) { if (!p.grounded && p.airT < 0.25) { /* behold */ } else { p.slide = 0; p.slideCd = 0.4; } }
    else p.slide += dt;
  }

  // horisontal hastighet
  if (p.dash) {
    p.dash.t -= dt; p.vx = p.dash.dx * p.dash.spd; p.vz = p.dash.dz * p.dash.spd;
    if (p.dash.inv > 0) p.dash.inv -= dt;
    if (p.dash.hit) qr(G, p.x, p.z, p.dash.r, e => { if (!e.dead && !p.dash.ids.has(e.id)) { p.dash.ids.add(e.id); damageEnemy(G, e, G.bd * p.dash.dmg * M.dmg, { kb: 8, sx: p.x, sz: p.z, stun: 0.4 }); } });
    if (p.dash.t <= 0) { const s2 = Math.min(spd * 1.2, p.dash.spd); p.vx = p.dash.dx * s2; p.vz = p.dash.dz * s2; p.dash = null; }
  } else if (p.hook) {
    const h = p.hook; h.t -= dt; const dx = h.x - p.x, dy = h.y - (p.y + 1), dz = h.z - p.z, d = Math.hypot(dx, dy, dz) || 1;
    p.vx = dx / d * 36; p.vz = dz / d * 36; p.vy = dy / d * 36 + 2; p.grounded = false;
    if (d < 2.6 || h.t <= 0) { p.hook = null; p.vy = Math.max(p.vy, 6); }
  } else if (p.evis) {
    p.vx = p.vz = 0; p.vy = 0;
  } else if (p.slide) {
    const gx = (H(p.x + 1, p.z) - H(p.x - 1, p.z)) / 2, gz = (H(p.x, p.z + 1) - H(p.x, p.z - 1)) / 2;
    p.vx += -gx * 34 * dt + wx * 6 * dt; p.vz += -gz * 34 * dt + wz * 6 * dt;
    const s = Math.hypot(p.vx, p.vz), dec = Math.min(s, 3.5 * dt);
    if (s > 0.01) { p.vx -= p.vx / s * dec; p.vz -= p.vz / s * dec; }
    const s2 = Math.hypot(p.vx, p.vz); if (s2 > 26) { p.vx *= 26 / s2; p.vz *= 26 / s2; }
  } else if (p.grounded) {
    const tx = wx * spd, tz = wz * spd, dx = tx - p.vx, dz = tz - p.vz, dl = Math.hypot(dx, dz);
    const over = hs > spd * 1.08 && p.moving;
    // momentum bevares bare når du fortsetter i samme retning; snur du eller svinger skarpt, bremser du kraftig
    const al = over && hs > 0.01 ? (p.vx * wx + p.vz * wz) / hs : 1, keep = over ? clamp((al - 0.35) / 0.5, 0, 1) : 1;
    const ac = (p.moving ? (over ? 90 - 74 * keep : 90) : 70) * dt;
    if (dl <= ac) { p.vx = tx; p.vz = tz; } else { p.vx += dx / dl * ac; p.vz += dz / dl * ac; }
  } else {
    // luftkontroll som i RoR2: god styring og momentum bevares
    if (p.moving) {
      const cur = p.vx * wx + p.vz * wz, add = clamp(spd - cur, 0, (cur < 0 ? 64 : 34) * dt);
      p.vx += wx * add; p.vz += wz * add;
    }
    const s = Math.hypot(p.vx, p.vz); if (s > 34) { p.vx *= 34 / s; p.vz *= 34 / s; }
  }
  if (p.rush) { p.rush.t -= dt; p.rush.hitT -= dt; if (p.rush.hitT <= 0) { p.rush.hitT = 0.25; qr(G, p.x, p.z, p.rush.r, e => { if (!e.dead) damageEnemy(G, e, G.bd * p.rush.dmg * M.dmg, { kb: 9, sx: p.x, sz: p.z, stun: 0.3 }); }); } if (p.rush.t <= 0) { p.rush = null; recalc(G); } }

  // vertikal
  if (!p.grounded && !p.hook && !p.evis) { p.vy -= GRAV * dt; if (p.vy < -55) p.vy = -55; p.airT += dt; }
  if (p.slam && !p.grounded) { if (p.vy < 4) p.vy = -48; }
  const oy = p.y;
  movePlayer(G, inp, dt);
  // fall/lava/banehopp
  if (G.state !== 'play') return;
  if (p.liquid === 'lava') {
    G.lavaT = (G.lavaT || 0) - dt; if (G.lavaT <= 0) { G.lavaT = 0.25; G.curSrc = 'lava'; hurtPlayer(G, p.max * 0.035, 'lava'); p.vy = 11; p.grounded = false; ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 2, col: '#ff5a1c', life: 0.3 }); }
  } else if (p.liquid === 'sulfur') { p.hp -= p.max * 0.008 * dt; if (p.hp <= 1) p.hp = 1; }
  if (p.grounded) { p.safeT -= dt; if (p.safeT <= 0 && !p.liquid && Math.hypot(p.x, p.z) < G.R - 14) { p.safeT = 0.5; p.safeX = p.x; p.safeZ = p.z; } }
  if (p.y < H(p.x, p.z) - 22 && p.y < -12) { G.curSrc = 'fall'; p.inv = 0; hurtPlayer(G, p.max * 0.25, 'fall'); p.x = p.safeX; p.z = p.safeZ; p.y = surfaceAt(G, p.x, p.z, 999) + 0.5; p.vx = p.vz = p.vy = 0; p.grounded = false; }
  // hoppeputer
  for (const pd of G.pads) {
    if ((p.x - pd.x) ** 2 + (p.z - pd.z) ** 2 < pd.r * pd.r && p.y < pd.y + 1.2 && p.padT !== G.tick - 1) {
      const Tt = 1.45, dy = pd.ty - p.y + 0.8, vy = (dy + 0.5 * GRAV * Tt * Tt) / Tt;
      p.vx = (pd.tx - p.x) / Tt; p.vz = (pd.tz - p.z) / Tt; p.vy = vy; p.grounded = false; p.slide = 0; p.padT = G.tick; ev(G, { k: 'pad', x: pd.x, y: pd.y, z: pd.z }); break;
    }
  }
  p.jy = p.y - surfaceAt(G, p.x, p.z, p.y + 8);
  // retning karakteren ser mot
  if (p.atkT > 0 || p.chan) { p.fx = G.aim.x; p.fz = G.aim.z; }
  else { const s = Math.hypot(p.vx, p.vz); if (s > 1) { p.fx = p.vx / s; p.fz = p.vz / s; } }
}

function movePlayer(G, inp, dt) {
  const p = G.p;
  let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt; const ox = p.x, oz = p.z;
  if (T.dips.length && caveBlock(nx, nz, p.y)) {
    const bx = caveBlock(nx, p.z, p.y), bz = caveBlock(p.x, nz, p.y);
    if (bx && bz || (!bx && !bz)) { nx = p.x; nz = p.z; p.vx = p.vz = 0; } else if (bx) { nx = p.x; p.vx = 0; } else { nz = p.z; p.vz = 0; }
  }
  const wantMantle = (inp.jump || !p.grounded) && p.mantleCd <= 0 && !p.evis;
  let g = surfaceAt(G, nx, nz, p.y), rise = g - p.y;
  if (rise > STEP && !p.evis) {
    // vegg i terrenget: prøv å gli langs den
    const gx = surfaceAt(G, nx, p.z, p.y), gz = surfaceAt(G, p.x, nz, p.y);
    if (wantMantle && rise <= 1.9) { p.y = g + 0.02; p.vy = 0; p.grounded = true; p.mantleCd = 0.25; ev(G, { k: 'mantle', x: nx, y: p.y, z: nz }); p.x = nx; p.z = nz; }
    else {
      const gnx = H(p.x + 1, p.z) - H(p.x - 1, p.z), gnz = H(p.x, p.z + 1) - H(p.x, p.z - 1), gl = Math.hypot(gnx, gnz) || 1;
      const wnx = -gnx / gl, wnz = -gnz / gl;
      if (!p.grounded || true) p.wall = { nx: wnx, nz: wnz, t: 0.25 };
      if (gx - p.y <= STEP) { p.x = nx; } else if (gz - p.y <= STEP) { p.z = nz; } else { const dn = p.vx * wnx + p.vz * wnz; if (dn < 0) { p.vx -= wnx * dn; p.vz -= wnz * dn; } }
      if (gx - p.y <= STEP && gx - p.y > -9) p.x = nx; else if (gz - p.y <= STEP) p.z = nz;
    }
  } else { p.x = nx; p.z = nz; }
  // faste ting (trær, murer, mesaer)
  p.wx = 0; p.wz = 0;
  const hit = pushOut(G, p, 0.42, p.y);
  if (hit) {
    const l = Math.hypot(p.wx, p.wz) || 1, wnx = p.wx / l, wnz = p.wz / l;
    const dn = p.vx * wnx + p.vz * wnz; if (dn < 0) { p.vx -= wnx * dn; p.vz -= wnz * dn; }
    if (hit.land && hit.top - p.y > STEP && hit.top - p.y <= 1.9 && (inp.jump || !p.grounded) && p.mantleCd <= 0) { p.y = hit.top + 0.02; p.vy = 0; p.grounded = true; p.mantleCd = 0.25; p.x -= wnx * 0.45; p.z -= wnz * 0.45; ev(G, { k: 'mantle', x: p.x, y: p.y, z: p.z }); }
    else if (!p.grounded && hit.top - p.y > 1.9) p.wall = { nx: wnx, nz: wnz, t: 0.25 };
  }
  if (T.dips.length && caveBlock(p.x, p.z, p.y)) { p.x = ox; p.z = oz; }
  const l = Math.hypot(p.x, p.z); if (l > G.R - 1) { p.x *= (G.R - 1) / l; p.z *= (G.R - 1) / l; }
  // vertikal
  const gnd = surfaceAt(G, p.x, p.z, p.y);
  p.y += p.vy * dt;
  if (p.grounded && p.vy <= 0 && p.y - gnd < 0.55 && gnd > p.y - 0.55 && !p.hook) { p.y = gnd; p.vy = 0; }
  else if (p.y <= gnd + 0.001 && p.vy <= 0) {
    const fallV = p.vy; p.y = gnd; p.vy = 0;
    if (!p.grounded) { p.grounded = true; if (fallV < -9) ev(G, { k: 'land', x: p.x, y: p.y, z: p.z, v: -fallV }); landFx(G, fallV); }
  } else if (p.y > gnd + 0.05) p.grounded = false;
  // taket i hulen: hodet kan aldri komme opp i fjellet over
  if (T.dips.length && !p.evis) { const C = roofAt(p.x, p.z, p.y + 0.1); if (C !== Infinity && p.y + 1.9 > C && p.y < C) { p.y = C - 1.9; if (p.vy > 0) p.vy = 0; } }
  // hodet mot undersiden av noe
  if (p.vy > 0) { const l2 = G.solid.get(cellKey(p.x, p.z)); if (l2) for (const s of l2) if (s.y0 > p.y + 0.5 && s.y0 < p.y + 2.2 + p.vy * dt && inFoot(s, p.x, p.z, 0.3)) { p.vy = 0; } }
  if (p.grounded) { p.airT = 0; }
}
function landFx(G, fallV) {
  const p = G.p;
  if (p.slam) {
    const sk = (G.skills || G.hero.skills)[3]; p.slam = false; const extra = 1 + Math.min(1, Math.max(0, -fallV - 20) / 40);
    const R = (sk.r || 10) * G.mods.area, dm = G.bd * (sk.dmg || 20) * G.mods.dmg * (1 + G.mods.skillDmg) * extra * 0.5;
    qr(G, p.x, p.z, R, e => { if (!e.dead) damageEnemy(G, e, dm, { kb: 10, stun: 1.2, sx: p.x, sz: p.z }); });
    ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: R, col: '#ffd86a', life: 0.5 }); ev(G, { k: 'boom', x: p.x, y: p.y, z: p.z, r: R }); ev(G, { k: 'slam', x: p.x, y: p.y, z: p.z, r: R }); ev(G, { k: 'shake', v: 0.6 });
  }
  if (p.leap) {
    const sk = p.leap; p.leap = null;
    G.zones.push({ x: p.x, z: p.z, y: p.y, r: sk.r * G.mods.area, dmg: G.bd * sk.dmg * G.mods.dmg * 0.4, t: 0, dur: 4, tick: 0.5, acc: 0, poison: true, col: '#88c030' });
    ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: sk.r, col: '#98d040', life: 0.5 }); ev(G, { k: 'acid', x: p.x, y: p.y, z: p.z, r: sk.r });
  }
}

// ---------- sikte ----------
function computeAim(G, inp) {
  const p = G.p;
  const ax = inp.ax != null ? inp.ax : p.fx, az = inp.az != null ? inp.az : p.fz, l = Math.hypot(ax, az) || 1;
  G.aim = { x: ax / l, z: az / l };
  const c = inp.cam;
  if (!c) { G.aimPt = { x: p.x + G.aim.x * 30, y: p.y + 1.3, z: p.z + G.aim.z * 30, e: null }; return; }
  const dx = c.dx, dy = c.dy, dz = c.dz; let t = Math.max(1.5, Math.hypot(c.ox - p.x, c.oy - (p.y + 1.4), c.oz - p.z));
  let hit = null, found = null;
  for (let n = 0; n < 150; n++, t += 0.75) {
    const x = c.ox + dx * t, y = c.oy + dy * t, z = c.oz + dz * t;
    if (Math.hypot(x, z) > G.R + 6) { hit = { x, y, z }; break; }
    qr(G, x, z, 2.6, e => { if (!found && !e.dead && y > e.y - (e.def.fly ? e.h : 0.2) && y < e.y + e.h * (e.def.fly ? 1.4 : 1) + 0.2 && (e.x - x) ** 2 + (e.z - z) ** 2 < ((e.hr || e.r) + 0.2) ** 2) found = e; });
    if (found) { hit = { x, y: Math.min(y, found.y + found.h * 0.8), z }; break; }
    if (y < H(x, z)) { hit = { x, y, z }; break; }
    const l2 = G.solid.get(cellKey(x, z)); let st = false;
    if (l2) for (const s of l2) if (y < s.top && y > s.y0 && inFoot(s, x, z, 0.05)) { st = true; break; }
    if (st) { hit = { x, y, z }; break; }
  }
  if (!hit) hit = { x: c.ox + dx * 110, y: c.oy + dy * 110, z: c.oz + dz * 110 };
  hit.e = found; G.aimPt = hit;
}
function muzzle(G) { const p = G.p; return { x: p.x + G.aim.x * 0.5, y: p.y + EYE - 0.1, z: p.z + G.aim.z * 0.5 }; }
function aimDir3(G, auto) {
  const m = muzzle(G); let t = G.aimPt;
  if (auto) {
    let best = null, bd = 1e9; const p = G.p;
    for (const e of G.enemies) { if (e.dead) continue; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d > 38 || d < 0.5) continue; const dot = (dx * G.aim.x + dz * G.aim.z) / d; if (dot < 0.55) continue; const sc = (e.x - t.x) ** 2 + (e.z - t.z) ** 2 + d * 0.5; if (sc < bd) { bd = sc; best = e; } }
    if (best) t = { x: best.x, y: best.y + best.h * 0.55, z: best.z };
  }
  let dx = t.x - m.x, dy = t.y - m.y, dz = t.z - m.z; const l = Math.hypot(dx, dy, dz);
  if (l < 2) return { x: G.aim.x, y: 0, z: G.aim.z };
  return { x: dx / l, y: dy / l, z: dz / l };
}

// ---------- ferdigheter ----------
const SLOTS = ['m1', 'm2', 'sh', 'r'];
function skillReady(G, slot, sk) { const p = G.p; return sk.stocks ? (p.stk[slot] > 0) : p.cd[slot] <= 0; }
function payCooldown(G, slot, sk) {
  const p = G.p, M = G.mods;
  const cdv = slot === 'm1' ? sk.cd / M.as : sk.cd * (1 - M.skillCd) * (slot === 'sh' ? M.dashCdM : 1);
  if (sk.stocks) { p.stk[slot]--; if (!(p.rch[slot] > 0)) p.rch[slot] = cdv; } else p.cd[slot] = cdv;
}
function updateSkills(G, inp, dt) {
  const p = G.p, sks = G.skills || G.hero.skills, M = G.mods;
  for (let i = 0; i < 4; i++) {
    const slot = SLOTS[i], sk = sks[i];
    if (sk.stocks) {
      if (p.stk[slot] == null) p.stk[slot] = sk.stocks;
      if (p.stk[slot] < sk.stocks) { p.rch[slot] -= dt * (slot === 'sh' ? 1 / M.dashCdM : 1); if (p.rch[slot] <= 0) { p.stk[slot]++; p.rch[slot] = p.stk[slot] < sk.stocks ? sk.cd * (1 - M.skillCd) : 0; } }
    } else if (p.cd[slot] > 0) p.cd[slot] = Math.max(0, p.cd[slot] - dt * (slot === 'sh' ? 1 / M.dashCdM : 1));
  }
  // kø av skudd
  for (let i = p.shotQ.length - 1; i >= 0; i--) { const q = p.shotQ[i]; q.t -= dt; if (q.t <= 0) { if (q.proj) { fireProjOne(G, q.sk, q.dm); ev(G, { k: 'fire', kind: 'proj' }); } else fireShot(G, q.sk, q.slot, q.mult); p.shotQ.splice(i, 1); } }
  // kanalisering
  if (p.chan) {
    const c = p.chan; c.t -= dt; c.acc += dt; p.atkT = 0.3;
    while (c.acc >= c.sk.tick) { c.acc -= c.sk.tick; channelTick(G, c.sk); }
    if (c.t <= 0) p.chan = null;
  }
  if (p.evis) {
    const v = p.evis; v.t -= dt; if (v.t <= 0) {
      v.t = 0.11; let tg = v.target; if (!tg || tg.dead) { tg = nearestEnemy(G, p.x, p.z, v.sk.r); v.target = tg; }
      if (!tg || v.left <= 0) { p.evis = null; p.vy = 7; p.inv = Math.max(p.inv, 0.3); }
      else { v.left--; const a = Math.atan2(tg.z - p.z, tg.x - p.x); p.x = tg.x - Math.cos(a) * 1.3; p.z = tg.z - Math.sin(a) * 1.3; p.y = Math.max(p.y, tg.gy); damageEnemy(G, tg, G.bd * v.sk.dmg * M.dmg * (1 + M.skillDmg), { kb: 0.5, sx: p.x, sz: p.z }); ev(G, { k: 'arc', x: p.x, y: p.y, z: p.z, ang: a, r: 3.5, arc: 6.2 }); p.fx = Math.cos(a); p.fz = Math.sin(a); p.atkT = 0.3; }
    }
    p.inv = Math.max(p.inv, 0.2);
  }
  if (p.comboT > 0) { p.comboT -= dt; if (p.comboT <= 0) p.combo = 0; }
  if (G.state !== 'play') return;
  const lock = p.evis || p.slam;
  // inndata
  for (let i = 0; i < 4; i++) {
    const slot = SLOTS[i], sk = sks[i], held = !!inp[slot], edge = slot === 'm1' || slot === 'm2' ? held : !!inp[slot + 'P'];
    if (lock) continue;
    if (sk.charge) {
      const rdy = skillReady(G, slot, sk);
      if (held && rdy && (!p.chg || p.chg.slot === slot)) { p.chg = p.chg || { slot, t: 0 }; p.chg.t = Math.min(sk.charge, p.chg.t + dt); p.atkT = 0.3; }
      else if (p.chg && p.chg.slot === slot) { const f = p.chg.t / sk.charge; p.chg = null; if (rdy && f > 0.12) { payCooldown(G, slot, sk); doSkill(G, slot, sk, 1 + (sk.chargeMul - 1) * f); } }
      continue;
    }
    if (edge && skillReady(G, slot, sk)) {
      if (slot === 'm1' && !sk.hold && !inp.m1P) continue;
      payCooldown(G, slot, sk); doSkill(G, slot, sk, 1);
      p.atkT = slot === 'm1' ? 0.4 : 0.7;
    }
  }
}

function skillDmg(G, slot, sk, mult) { return sk.dmg * G.bd * G.mods.dmg * (slot === 'm1' ? 1 : 1 + G.mods.skillDmg) * (mult || 1); }

function fireShot(G, sk, slot, mult) {
  const M = G.mods, dir = aimDir3(G, sk.auto), m = muzzle(G);
  let { x: dx, y: dy, z: dz } = dir;
  const sp = sk.spread || 0;
  if (sp) { dx += (G.rng() - 0.5) * sp * 2; dy += (G.rng() - 0.5) * sp * 2; dz += (G.rng() - 0.5) * sp * 2; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l; }
  const spd = sk.spd * M.pspd;
  spawnProj(G, { x: m.x, y: m.y, z: m.z, vx: dx * spd, vy: dy * spd, vz: dz * spd, dmg: skillDmg(G, slot, sk, mult), pierce: (sk.pierce || 0) + M.pierce, life: sk.life || 1, r: (sk.size || 0.35) * M.psize, kind: 'bullet', col: sk.col,
    opts: { kb: sk.kb || 1.5, stun: sk.stun, bleed: sk.bleed, crit: sk.crit, burn: sk.burn } });
  ev(G, { k: 'fire', kind: 'bullet', x: m.x, y: m.y, z: m.z });
  if (sk.selfCost) { G.p.hp = Math.max(1, G.p.hp - G.p.max * sk.selfCost); }
}
function spawnProj(G, o) {
  if (G.projs.length >= CAP_P) return null;
  const b = Object.assign({ hit: [], life: 1, pierce: 0, r: 0.4, grav: 0, kind: 'bullet', col: '#fff', bn: 0, opts: {} }, o); G.projs.push(b); return b;
}

function fireProjOne(G, sk, dm) {
  const M = G.mods, dir = aimDir3(G), m = muzzle(G); let { x: dx, y: dy, z: dz } = dir; const sp = sk.spread || 0;
  if (sp) { dx += (G.rng() - 0.5) * sp * 2; dz += (G.rng() - 0.5) * sp * 2; dy += 0.15 + (G.rng() - 0.5) * sp; }
  const spd = sk.spd * M.pspd;
  spawnProj(G, { x: m.x, y: m.y, z: m.z, vx: dx * spd, vy: dy * spd + (sk.grav ? 4 : 0), vz: dz * spd, dmg: dm, life: sk.bounce ? 1.6 : 2.2, r: 0.4 * M.psize, grav: sk.grav || 0, bounce: !!sk.bounce, aoe: (sk.r || 0) * M.area, kind: sk.pk || (sk.bounce ? 'grenade' : sk.poison ? 'spit' : sk.heal ? 'seed' : 'fireb'), col: sk.col,
    opts: { burn: sk.burn, poison: sk.poison, stun: sk.stun, kb: 3, heal: sk.heal }, pierce: 0 });
}
function doSkill(G, slot, sk, mult) {
  const p = G.p, M = G.mods, sv = G.hero;
  const dm = skillDmg(G, slot, sk, mult);
  if (sk.k !== 'shot') ev(G, { k: 'cast', s: sk.k, slot, x: p.x, y: p.y, z: p.z });
  switch (sk.k) {
    case 'shot': {
      const n = sk.cnt || 1, extra = sk.cnt && sk.cnt <= 3 ? M.proj : 0, gap = sk.gap || 0;
      for (let i = 0; i < n; i++) { if (gap > 0 && i > 0) p.shotQ.push({ t: gap * i, sk, slot, mult }); else fireShot(G, sk, slot, mult); }
      // ekstra prosjektiler fra gjenstander kommer litt etter hovedskuddet, så man ser dem hver for seg: 0,1 s, deretter 0,05 s mellom hver
      for (let k = 0; k < extra; k++) p.shotQ.push({ t: 0.1 + 0.05 * k, sk, slot, mult });
      break;
    }
    case 'proj': {
      const n = sk.cnt || 1, extra = sk.cnt > 1 ? 0 : M.proj;
      for (let i = 0; i < n; i++) fireProjOne(G, sk, dm);
      for (let k = 0; k < extra; k++) p.shotQ.push({ t: 0.1 + 0.05 * k, sk, slot, dm, proj: true });
      ev(G, { k: 'fire', kind: 'proj' });
      if (sk.selfCost) p.hp = Math.max(1, p.hp - p.max * sk.selfCost);
      break;
    }
    case 'melee': {
      p.combo++; p.comboT = 0.9; const big = sk.combo && p.combo >= sk.combo; if (big) p.combo = 0;
      const R = sk.r * M.area, a0 = Math.atan2(G.aim.z, G.aim.x), dmm = dm * (big ? 1.5 : 1);
      qr(G, p.x, p.z, R + 1.5, e => {
        if (e.dead) return; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d > R + e.r) return;
        let da = Math.atan2(dz, dx) - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
        if (Math.abs(da) > sk.ang / 2 && d > 1.4 + e.r) return; if (Math.abs(e.gy - p.y) > 4.5 && !e.def.fly) return;
        damageEnemy(G, e, dmm, { kb: (sk.kb || 3) * (big ? 1.6 : 1), bleed: sk.bleed && big, sx: p.x, sz: p.z });
      });
      ev(G, { k: 'arc', x: p.x, y: p.y, z: p.z, ang: a0, r: R, arc: sk.ang, big });
      const lun = p.grounded ? 3 : 1; p.vx += G.aim.x * lun; p.vz += G.aim.z * lun;
      break;
    }
    case 'nova': {
      const R = sk.r * M.area;
      qr(G, p.x, p.z, R + 1, e => { if (!e.dead && Math.abs(e.gy - p.y) < 6) damageEnemy(G, e, dm, { kb: sk.kb || 6, stun: sk.stun, sx: p.x, sz: p.z }); });
      ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: R, col: '#ffd86a', life: 0.4 }); ev(G, { k: 'arc', x: p.x, y: p.y, z: p.z, ang: 0, r: R, arc: 6.3, big: true }); ev(G, { k: 'nova', x: p.x, y: p.y, z: p.z, r: R, whirl: sk.vfx === 'whirl' }); ev(G, { k: 'shake', v: 0.3 });
      break;
    }
    case 'dash': {
      let dx = p.moving ? p.vx : G.aim.x, dz = p.moving ? p.vz : G.aim.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      if (sk.hit && !p.moving) { /* mot sikte */ }
      p.dash = { dx, dz, t: sk.t, spd: sk.dist / sk.t, inv: sk.inv || 0.2, hit: !!sk.hit, r: sk.r || 2.5, dmg: sk.dmg || 0, ids: new Set() };
      ev(G, { k: 'sfx', n: 'dash' }); ev(G, { k: 'dash', x: p.x, y: p.y, z: p.z, roll: !!sk.roll });
      p.slide = 0;
      if (G.items.valkyrjevinger) qr(G, p.x, p.z, 6, e => { if (!e.dead) { ev(G, { k: 'bolt', x: e.x, y: e.y, z: e.z, r: 1.2, col: '#bfe8ff' }); damageEnemy(G, e, G.bd * 2 * G.mods.dmg * G.items.valkyrjevinger, { noCrit: true, chain: true }); } });
      break;
    }
    case 'blink': {
      let dx = p.moving ? p.vx : G.aim.x, dz = p.moving ? p.vz : G.aim.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      let x = p.x, z = p.z, y = p.y;
      ev(G, { k: 'dash', x: p.x, y: p.y, z: p.z, blink: true });
      for (let s = 1; s <= sk.dist; s += 1) {
        const nx = p.x + dx * s, nz = p.z + dz * s;
        if (Math.hypot(nx, nz) > G.R - 2) break; const g = surfaceAt(G, nx, nz, y);
        if (g - y > 1.0) break; const tmp = { x: nx, z: nz }; if (pushOut(G, tmp, 0.42, y) && (Math.abs(tmp.x - nx) > 0.05 || Math.abs(tmp.z - nz) > 0.05)) break;
        x = nx; z = nz; y = Math.max(y, g);
      }
      p.x = x; p.z = z; p.y = Math.max(p.y, surfaceAt(G, x, z, p.y)); p.inv = Math.max(p.inv, 0.2);
      ev(G, { k: 'dash', x: p.x, y: p.y, z: p.z, blink: true });
      break;
    }
    case 'leap': {
      let dx = p.moving ? p.vx : G.aim.x, dz = p.moving ? p.vz : G.aim.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const T0 = 2 * sk.vy / GRAV; p.vx = dx * sk.dist / T0; p.vz = dz * sk.dist / T0; p.vy = sk.vy; p.grounded = false; p.leap = sk; p.slide = 0; ev(G, { k: 'jump', x: p.x, y: p.y, z: p.z });
      break;
    }
    case 'rush': {
      p.rush = { t: sk.dur, mul: sk.speedMul, dmg: sk.dmg, r: sk.r, hitT: 0 }; p.buff = null; ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 3, col: '#ffcf50', life: 0.4 });
      break;
    }
    case 'buff': {
      p.buff = { as: sk.as || 0, speed: sk.speed || 0, armor: sk.armor || 0 }; p.buffT = sk.dur * M.dur; recalc(G);
      ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 3, col: sk.col || '#a7d18a', life: 0.4 }); p.buffFx = sk.col || '#e8a040';
      break;
    }
    case 'smoke': {
      const R = sk.r * M.area;
      qr(G, p.x, p.z, R, e => { if (!e.dead) damageEnemy(G, e, dm, { stun: sk.stun, kb: 2, sx: p.x, sz: p.z }); });
      p.buffFx = null; p.cloakT = sk.dur; p.buff = { as: 0, speed: 0.3, armor: 0 }; p.buffT = sk.dur; recalc(G);
      ev(G, { k: 'smoke', x: p.x, y: p.y, z: p.z, r: R, dur: sk.dur });
      break;
    }
    case 'glaive': {
      const m = muzzle(G), tg = G.aimPt.e || nearestEnemy(G, G.aimPt.x, G.aimPt.z, 30) || nearestEnemy(G, p.x, p.z, 30);
      G.chains.push({ x: m.x, y: m.y, z: m.z, left: sk.bounces, t: 0.05, hit: new Set(), dmg: dm, r: sk.r * M.area, cur: tg, col: sk.col, first: true });
      ev(G, { k: 'fire', kind: 'glaive' });
      break;
    }
    case 'zone': {
      const at = sk.aim ? { x: p.x + G.aim.x * 0.01, z: p.z + G.aim.z * 0.01 } : G.aimPt;
      const x = sk.aim ? p.x : at.x, z = sk.aim ? p.z : at.z;
      G.zones.push({ x, z, y: H(x, z), r: sk.r * M.area, dmg: dm * (sk.tick || 0.25), t: 0, dur: sk.dur * M.dur, tick: sk.tick || 0.25, acc: sk.tick || 0.25, freeze: sk.freeze, root: sk.root, col: sk.col, fx: sk.fx, vdur: sk.vdur });
      ev(G, { k: 'ring', x, y: H(x, z), z, r: sk.r * M.area, col: sk.col || '#fff', life: 0.5 });
      break;
    }
    case 'strike': {
      const at = G.aimPt;
      G.zones.push({ x: at.x, z: at.z, y: H(at.x, at.z), r: sk.r * M.area, dmg: dm, t: 0, dur: sk.delay + 0.1, tick: 99, acc: 0, delay: sk.delay, once: true, col: sk.col, strike: true, fx: sk.fx });
      break;
    }
    case 'mine': {
      const at = G.aimPt; const d = Math.hypot(at.x - p.x, at.z - p.z); let x = at.x, z = at.z; if (d > 20) { x = p.x + (at.x - p.x) / d * 20; z = p.z + (at.z - p.z) / d * 20; }
      G.mines.push({ x, z, y: H(x, z), r: sk.r * M.area, dmg: dm, arm: 0.9, life: 45, spider: !!sk.spider }); ev(G, { k: 'sfx', n: 'chest' });
      break;
    }
    case 'dome': {
      G.domes.push({ x: p.x, z: p.z, y: p.y, r: sk.r * M.area, t: sk.dur * M.dur, max: sk.dur * M.dur, fx: sk.fx }); ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: sk.r, col: '#9ad8ff', life: 0.5 });
      break;
    }
    case 'turret': {
      const at = G.aimPt; let d = Math.hypot(at.x - p.x, at.z - p.z), x = at.x, z = at.z; if (d > 12) { x = p.x + (at.x - p.x) / d * 12; z = p.z + (at.z - p.z) / d * 12; }
      G.drones = G.drones.filter(q => q.type !== 'turret');
      G.drones.push({ id: G.nextId++, type: 'turret', x, z, y: surfaceAt(G, x, z, p.y + 3), cd: 0.5, dur: sk.dur, rate: sk.rate, dmg: dm, twin: !!sk.twin });
      ev(G, { k: 'ring', x, y: H(x, z), z, r: 2, col: '#ffd24a', life: 0.4 }); ev(G, { k: 'altar', x, z, kind: 'dgun' });
      break;
    }
    case 'beacon': {
      const x = p.x + G.aim.x * 3, z = p.z + G.aim.z * 3; const bc = addChest(G, x, z, 0, true, surfaceAt(G, x, z, p.y + 2)); bc.drop = 2.2; bc.flare = 9;
      ev(G, { k: 'banner', text: 'Supply drop: a free chest has landed' }); ev(G, { k: 'ring', x, y: p.y, z, r: 3, col: '#a0c8ff', life: 0.5 });
      break;
    }
    case 'snipe': {
      const dir = aimDir3(G), m = muzzle(G), hits = new Set(); let ex = m.x, ey = m.y, ez = m.z, killed = false;
      for (let t = 1; t < 100; t += 0.9) {
        ex = m.x + dir.x * t; ey = m.y + dir.y * t; ez = m.z + dir.z * t;
        if (ey < H(ex, ez)) break; let stop = false;
        qr(G, ex, ez, (sk.width || 1.2) + 2, e => { if (e.dead || hits.has(e.id) || stop) return; if (ey > e.y - (e.def.fly ? e.h : 0.5) && ey < e.y + e.h * (e.def.fly ? 1.4 : 1) + 0.4 && (e.x - ex) ** 2 + (e.z - ez) ** 2 < ((e.hr || e.r) + (sk.width || 1.2) * 0.5) ** 2) { hits.add(e.id); damageEnemy(G, e, dm, { kb: 6, sx: m.x, sz: m.z, resetSkill: sk.reset }); if (!sk.pierce) stop = true; } });
        if (stop) break;
      }
      ev(G, { k: 'beam', x1: m.x, y1: m.y, z1: m.z, x2: ex, y2: ey, z2: ez, col: sk.col });
      break;
    }
    case 'hook': {
      const dir = aimDir3(G), m = muzzle(G); let hit = null;
      for (let t = 1.5; t < sk.dist; t += 0.7) {
        const x = m.x + dir.x * t, y = m.y + dir.y * t, z = m.z + dir.z * t; let en = null;
        qr(G, x, z, 2.6, e => { if (!en && !e.dead && y > e.y - (e.def.fly ? e.h : 0.3) && y < e.y + e.h * (e.def.fly ? 1.4 : 1) + 0.3 && (e.x - x) ** 2 + (e.z - z) ** 2 < ((e.hr || e.r) + 0.4) ** 2) en = e; });
        if (en) { hit = { e: en, x, y, z }; break; }
        let wall = y < H(x, z); const l2 = G.solid.get(cellKey(x, z)); if (l2) for (const s of l2) if (y < s.top && y > s.y0 && inFoot(s, x, z, 0.1)) wall = true;
        if (wall) { hit = { x, y, z }; break; }
      }
      if (!hit) { p.cd.sh = 0.8; break; }
      ev(G, { k: 'beam', x1: m.x, y1: m.y, z1: m.z, x2: hit.x, y2: hit.y, z2: hit.z, col: '#ffcf50' });
      if (hit.e) { const e = hit.e; damageEnemy(G, e, dm, { stun: 1.0 }); const a = Math.atan2(p.z - e.z, p.x - e.x); e.kx += Math.cos(a) * 20; e.kz += Math.sin(a) * 20; if (!e.boss) { p.vx += 0; } }
      else { p.hook = { x: hit.x, y: hit.y, z: hit.z, t: 1.3 }; p.slide = 0; }
      break;
    }
    case 'slam': {
      p.slam = true; if (p.grounded) { p.vy = 13; p.grounded = false; } p.slide = 0; break;
    }
    case 'evis': {
      const tg = nearestEnemy(G, p.x, p.z, sk.r); if (!tg) { p.cd.r = 0.3; break; }
      p.evis = { target: tg, left: sk.hits, t: 0, sk }; ev(G, { k: 'sfx', n: 'dash' });
      break;
    }
    case 'channel': case 'epidemic': {
      p.chan = { sk, t: sk.dur, acc: 0 };
      break;
    }
  }
}

function channelTick(G, sk) {
  const p = G.p, M = G.mods, R = sk.r * M.area, a0 = Math.atan2(G.aim.z, G.aim.x), dm = sk.dmg * sk.tick * G.bd * M.dmg * (1 + M.skillDmg);
  qr(G, p.x, p.z, R + 1, e => {
    if (e.dead) return; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz); if (d > R + e.r) return;
    let da = Math.atan2(dz, dx) - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
    if (Math.abs(da) > sk.ang && sk.ang < 3 && d > 1.2) return;
    damageEnemy(G, e, dm, { burn: sk.k === 'channel' && sk.ang < 3, poison: sk.k === 'epidemic', noCrit: false });
  });
  ev(G, { k: 'flame', x: p.x, y: p.y + 1.2, z: p.z, dx: G.aim.x, dz: G.aim.z, ang: sk.ang, r: R, col: sk.col, wide: sk.ang >= 3, gas: sk.k === 'epidemic' });
}

// ---------- prosjektiler, soner, miner, kjeder ----------
function blast(G, b, x, y, z) {
  const R = b.aoe;
  qr(G, x, z, R + 2, e => { if (!e.dead && (e.x - x) ** 2 + (e.z - z) ** 2 <= (R + e.r) ** 2 && y > e.gy - R && y < e.y + e.h + R) damageEnemy(G, e, b.dmg, Object.assign({ sx: x, sz: z }, b.opts)); });
  ev(G, { k: 'boom', x, y, z, r: R, col: b.col }); ev(G, { k: 'ring', x, y, z, r: R, col: b.col, life: 0.35 });
}
function updateProjs(G, dt) {
  for (let i = G.projs.length - 1; i >= 0; i--) {
    const b = G.projs[i];
    const sp = Math.hypot(b.vx, b.vy, b.vz), steps = Math.max(1, Math.ceil(sp * dt / 0.7)), h = dt / steps;
    let dead = false, impact = false;
    b.life -= dt;
    for (let s = 0; s < steps && !dead; s++) {
      b.vy -= b.grav * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
      const gh = surfaceAt(G, b.x, b.z, b.y);
      if (b.y < gh) { if (b.bounce && b.bn < 5) { b.y = gh + 0.05; b.vy = Math.abs(b.vy) * 0.45; b.vx *= 0.7; b.vz *= 0.7; b.bn++; } else { dead = true; impact = true; } break; }
      const l2 = G.solid.get(cellKey(b.x, b.z)); if (l2) for (const q of l2) { if (b.y < q.top && b.y > q.y0 && inFoot(q, b.x, b.z, 0)) { dead = true; impact = true; break; } }
      if (dead) break;
      query(G, b.x, b.z, b.r + 2.8, e => {
        if (dead || e.dead || b.hit.indexOf(e.id) >= 0) return;
        if ((e.x - b.x) ** 2 + (e.z - b.z) ** 2 < ((e.hr || e.r) + b.r) ** 2 && b.y > e.y - (e.def.fly ? e.h : 0.3) - b.r && b.y < e.y + e.h * (e.def.fly ? 1.4 : 1) + b.r) {
          if (b.aoe) { dead = true; impact = true; return; }
          damageEnemy(G, e, b.dmg, Object.assign({ sx: b.x - b.vx * 0.05, sz: b.z - b.vz * 0.05 }, b.opts));
          b.hit.push(e.id);
          if (b.pierce <= 0) dead = true; else b.pierce--;
        }
      });
    }
    if (b.life <= 0 && b.aoe) { dead = true; impact = true; }
    if (dead && impact && b.aoe) blast(G, b, b.x, b.y, b.z);
    else if (dead && impact) ev(G, { k: 'ring', x: b.x, y: b.y, z: b.z, r: 0.6, col: b.col, life: 0.15 });
    if (dead || b.life <= 0 || Math.hypot(b.x, b.z) > G.R + 8 || b.y < -40) G.projs.splice(i, 1);
  }
}
function updateZones(G, dt) {
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i];
    const hitAll = () => qr(G, z.x, z.z, z.r, e => { if (!e.dead && Math.abs(e.gy - z.y) < 7) damageEnemy(G, e, z.dmg, { stun: z.freeze ? z.freeze : z.root ? 0.7 : 0, frost: z.freeze ? 2 : 0, poison: z.poison, rootOk: true, noCrit: !!z.poison }); });
    if (z.delay > 0) { z.delay -= dt; if (z.delay <= 0) { hitAll(); ev(G, { k: 'boom', x: z.x, y: z.y, z: z.z, r: z.r, col: z.col }); ev(G, { k: 'shake', v: 0.3 }); G.zones.splice(i, 1); } continue; }
    z.t += dt; z.acc += dt;
    while (z.acc >= z.tick && z.tick < 50) { z.acc -= z.tick; hitAll(); }
    if (z.t >= z.dur) G.zones.splice(i, 1);
  }
  for (let i = G.mines.length - 1; i >= 0; i--) {
    const m = G.mines[i]; m.arm -= dt; m.life -= dt; let go = false;
    if (m.arm <= 0) qr(G, m.x, m.z, 3, e => { if (!go && !e.dead && Math.abs(e.gy - m.y) < 3) go = true; });
    if (go) { blast(G, { aoe: m.r, dmg: m.dmg, opts: { kb: 5, stun: 0.6 }, col: '#ffd060' }, m.x, m.y + 0.3, m.z); G.mines.splice(i, 1); } else if (m.life <= 0) G.mines.splice(i, 1);
  }
  for (let i = G.domes.length - 1; i >= 0; i--) { G.domes[i].t -= dt; if (G.domes[i].t <= 0) G.domes.splice(i, 1); }
  for (let i = G.chains.length - 1; i >= 0; i--) {
    const c = G.chains[i]; c.t -= dt; if (c.t > 0) continue;
    let tg = c.first && c.cur && !c.cur.dead ? c.cur : null; c.first = false;
    if (!tg) { let best = null, bd = c.r * c.r; for (const e of G.enemies) { if (e.dead || c.hit.has(e.id)) continue; const d = (e.x - c.x) ** 2 + (e.z - c.z) ** 2 + (e.y + e.h * 0.5 - c.y) ** 2 * 0.25; if (d < bd) { bd = d; best = e; } } tg = best; }
    if (!tg || c.left <= 0) { G.chains.splice(i, 1); continue; }
    ev(G, { k: 'beam', x1: c.x, y1: c.y, z1: c.z, x2: tg.x, y2: tg.y + tg.h * 0.5, z2: tg.z, col: c.col, glaive: true });
    c.hit.add(tg.id); c.x = tg.x; c.y = tg.y + tg.h * 0.5; c.z = tg.z; c.left--; c.t = 0.1; damageEnemy(G, tg, c.dmg * (1 + 0.1 * c.hit.size), { kb: 2 });
  }
}

// ---------- droner og tårn ----------
function updateDrones(G, dt) {
  const p = G.p, M = G.mods, n = G.drones.filter(d => d.type !== 'turret').length; let k = 0;
  for (let i = G.drones.length - 1; i >= 0; i--) {
    const d = G.drones[i];
    if (d.type === 'turret') {
      d.dur -= dt; if (d.dur <= 0) { G.drones.splice(i, 1); continue; }
      d.cd -= dt; if (d.cd > 0) continue; const t = nearestEnemy(G, d.x, d.z, 30); if (!t) { d.cd = 0.2; continue; }
      d.cd = 1 / (d.rate * M.as); ev(G, { k: 'dshot', x: d.x, y: d.y + 1.5, z: d.z, tx: t.x, ty: t.y + t.h * 0.5, tz: t.z, col: '#ffe08a' });
      damageEnemy(G, t, d.dmg, { kb: 0.6, sx: d.x, sz: d.z }); continue;
    }
    d.ang = (d.ang || 0) + dt * 0.9; const a = d.ang + k * TAU / Math.max(1, n); k++;
    const tx = p.x + Math.cos(a) * (2.4 + (k % 2) * 0.5), tz = p.z + Math.sin(a) * (2.4 + (k % 2) * 0.5), kk = Math.min(1, dt * 5);
    d.x += (tx - d.x) * kk; d.z += (tz - d.z) * kk; d.y = (d.y || p.y) + ((p.y + 2.3) - (d.y || p.y)) * kk; d.cd -= dt;
    if (d.cd > 0) continue;
    if (d.type === 'gun') {
      const t = nearestEnemy(G, d.x, d.z, 28); if (!t) { d.cd = 0.2; continue; }
      d.cd = 0.5 / Math.max(0.5, M.as); ev(G, { k: 'dshot', x: d.x, y: d.y, z: d.z, tx: t.x, ty: t.y + t.h * 0.5, tz: t.z, col: '#ffd24a' });
      damageEnemy(G, t, G.bd * 0.9 * M.dmg, { noCrit: true, chain: true, kb: 0.4, sx: d.x, sz: d.z });
    } else if (d.type === 'heal') {
      d.cd = 3.2; if (p.hp < p.max) { p.hp = Math.min(p.max, p.hp + 3 + p.max * 0.03); ev(G, { k: 'heal', x: p.x, z: p.z }); }
    } else if (d.type === 'mis') {
      const t = nearestEnemy(G, d.x, d.z, 32); if (!t) { d.cd = 0.3; continue; }
      d.cd = 3.2 / Math.max(0.5, M.as); ev(G, { k: 'dshot', x: d.x, y: d.y, z: d.z, tx: t.x, ty: t.y + t.h * 0.5, tz: t.z, col: '#ff7a5a' }); ev(G, { k: 'boom', x: t.x, y: t.y, z: t.z, r: 3.5, col: '#ff7a5a' });
      const dm = G.bd * 3 * M.dmg; qr(G, t.x, t.z, 3.5, o => { if (!o.dead) damageEnemy(G, o, dm, { noCrit: true, chain: true, kb: 3, sx: t.x, sz: t.z }); });
    } else if (d.type === 'inc') {
      d.cd = 0.5; const dm = G.bd * 0.4 * M.dmg;
      qr(G, d.x, d.z, 5, o => { if (!o.dead) { o.burn = Math.max(o.burn, 1.6); o.burnD = Math.max(o.burnD, dm * 2); } });
    }
  }
}

// ---------- plukk og erfaring ----------
function updatePickups(G, dt) {
  const p = G.p, mr = 5 * G.mods.magnet;
  for (let i = G.pickups.length - 1; i >= 0; i--) {
    const k = G.pickups[i]; k.life -= dt; const dx = p.x - k.x, dz = p.z - k.z, d2 = dx * dx + dz * dz;
    if (d2 < mr * mr) { const d = Math.sqrt(d2) || 0.001; k.x += dx / d * 12 * dt; k.z += dz / d * 12 * dt; }
    k.y = H(k.x, k.z);
    if (d2 < 0.9 * 0.9) {
      if (k.kind === 'heal') { p.hp = Math.min(p.max, p.hp + p.max * k.v); ev(G, { k: 'sfx', n: 'gold' }); }
      G.pickups.splice(i, 1);
    } else if (k.life <= 0) G.pickups.splice(i, 1);
  }
}
export function addXp(G, v) {
  G.xp += v * G.mods.xp;
  while (G.xp >= G.xpNext) {
    G.xp -= G.xpNext; G.level++; G.xpNext = xpToNext(G.level); if (G.net) autoScroll(G); else G.pendingScrolls++;
    const was = G.p.max; recalc(G);
    if (G.items.idunseple) G.p.hp = Math.min(G.p.max, G.p.hp + G.p.max * 0.15 * G.items.idunseple);
    ev(G, { k: 'level', lvl: G.level }); ev(G, { k: 'sfx', n: 'level' });
  }
}

// ---------- interaksjon: kister, skrin, teleporter ----------
function updateWorld(G, inp, dt) {
  const p = G.p;
  if (G.denyT > 0) G.denyT -= dt;
  for (const c of G.chests) { if (c.open) c.t += dt; if (c.drop > 0) { c.drop -= dt; if (c.drop <= 0) { c.drop = 0; ev(G, { k: 'supply', x: c.x, y: c.y, z: c.z }); } } if (c.flare > 0) c.flare -= dt; }
  G.chests = G.chests.filter(c => !c.open || c.t < 4);
  if (p.dead) { G.prompt = null; return; }
  // finn nærmeste interaktive objekt
  let best = null, bd = 1e9;
  const cand = (kind, o, rr, label, cost, extra) => { const d = Math.hypot(p.x - o.x, p.z - o.z), dy = Math.abs((o.y || 0) - p.y); if (d < rr && dy < 3 && d < bd) { bd = d; best = Object.assign({ kind, o, x: o.x, y: o.y || 0, z: o.z, label, cost }, extra); } };
  for (const m of G.mates) if (m.dead) cand('revive', m, 3.4, 'Hold E to revive ' + m.name, 0);
  for (const c of G.chests) if (!c.open && !(c.drop > 0)) cand('chest', c, 3.4, CHEST_TIERS[c.tier].name, chestCost(G, c));
  for (const s of G.shrines) if (!s.used) cand('shrine', s, 3.4, SHRINES[s.kind].name + (SHRINES[s.kind].pct ? ' (+' + SHRINES[s.kind].pct + ' % difficulty)' : ''), shrineCost(G, s));
  const tp = G.tp;
  if (tp.state === 'idle') cand('tp', tp, 5, 'Teleporter', 0); else if (tp.state === 'ready') cand('exit', tp, 5, (G.stageNo === 5 && !G.endless) ? 'Enter the portal to Commencement' : G.stage.hidden ? 'Leave the realm' : 'Next stage', 0);
  if (best) best.afford = G.silver >= best.cost;
  G.prompt = best;
  if (best && best.kind === 'revive') {
    if (inp.e || inp.eP) { G.revT = (G.revId === best.o.id ? G.revT : 0) + dt; G.revId = best.o.id; if (G.revT >= 3) { G.revT = 0; G.revId = null; best.o.dead = false; G.revDone = best.o.id; if (G.coop) G.coop.revive(G, best.o.id); ev(G, { k: 'sfx', n: 'chest' }); } }
    else { G.revT = 0; G.revId = null; }
    best.prog = G.revT / 3; return;
  }
  G.revT = 0; G.revId = null;
  if (!best || !inp.eP) return;
  const o = best.o;
  if (best.kind === 'chest') {
    if (G.silver >= best.cost) { G.silver -= best.cost; openChest(G, o); } else { ev(G, { k: 'deny', x: o.x, z: o.z, cost: best.cost }); }
  } else if (best.kind === 'tp') { if (G.net === 'guest') G.coop.req({ k: 'act' }); else activateTp(G); }
  else if (best.kind === 'exit') { if (G.stage.hidden) { if (G.net === 'guest') G.coop.req({ k: 'exit' }); else winRun(G); } else if (G.net === 'guest') G.coop.req({ k: 'exit' }); else G.goNext = true; }
  else if (best.kind === 'shrine') {
    const s = o;
    if (SHRINES[s.kind].drone) {
      if (G.drones.filter(d => d.type !== 'turret').length >= 6) { ev(G, { k: 'deny', x: s.x, z: s.z, cost: 0, text: 'Max 6 drones' }); return; }
      const cost = best.cost; if (G.silver < cost) { ev(G, { k: 'deny', x: s.x, z: s.z, cost }); return; }
      G.silver -= cost; s.used = true; G.drones.push({ id: G.nextId++, type: SHRINES[s.kind].drone, x: s.x, z: s.z, y: p.y, cd: 1, ang: G.drones.length * 1.7 });
      ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); ev(G, { k: 'banner', text: SHRINES[s.kind].name + ' belongs to you now' });
    } else if (s.kind === 'blod') {
      if (p.hp < p.max * 0.5) { ev(G, { k: 'deny', x: s.x, z: s.z, cost: 0, text: 'Not enough health' }); return; }
      p.hp -= p.max * 0.3; s.used = true; const v = Math.round(25 * costMul(G) * 0.5 * 2); G.silver += v;
      ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); ev(G, { k: 'banner', text: 'Blood accepted: +' + v + ' gull' });
    } else if (s.kind === 'lykke') {
      const cost = best.cost; if (G.silver < cost) { ev(G, { k: 'deny', x: s.x, z: s.z, cost }); return; }
      G.silver -= cost; s.uses++; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind });
      if (G.rng() < 0.45) { startCase(G, 'The Shrine of Chance rewards you', [0.6, 0.3, 0.1, 0], 1); } else ev(G, { k: 'banner', text: 'Fortune turned away' });
      if (s.uses >= 3) s.used = true;
    } else if (useExtraShrine(G, s, best.cost)) { /* håndtert i extras.js */
    } else if (s.kind === 'kamp' || SHRINES[s.kind].pct) {
      s.used = true; if (SHRINES[s.kind].cases) { G.pendingCases += SHRINES[s.kind].cases; ev(G, { k: 'sfx', n: 'chest' }); } ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind });
      if (G.net === 'guest') G.coop.req({ k: 'shr', id: s.id }); else shrineGlobal(G, s);
    }
  }

  // Royal Capacitor
  if (G.items.mjolnirskar) {
    G.mjT += dt;
    if (G.mjT >= 8) {
      G.mjT = 0; const n = G.items.mjolnirskar; const cand2 = [];
      qr(G, p.x, p.z, 22, e => { if (!e.dead) cand2.push(e); });
      cand2.sort((a, b) => (b.elite ? 1e6 : 0) + b.hp - ((a.elite ? 1e6 : 0) + a.hp));
      for (let k = 0; k < Math.min(3 * n, cand2.length); k++) { const e = cand2[k]; ev(G, { k: 'bolt', x: e.x, y: e.y, z: e.z, r: 2.4, col: '#ffe86a' }); damageEnemy(G, e, G.bd * 8 * G.mods.dmg, { noCrit: true, chain: true, stun: 0.6 }); }
      if (cand2.length) ev(G, { k: 'shake', v: 0.5 });
    }
  }
}

// skrin som påvirker hele laget (utføres av verten): kampskrinet kaller på eliter, fjellet gjør spillet vanskeligere
export function shrineGlobal(G, s) {
  s.used = true;
  if (s.kind === 'kamp') {
    const f = { id: s.id, left: 4, x: s.x, z: s.z }; G.fights.push(f);
    gban(G, 'The Shrine of Combat summons four elites', undefined, true);
    const kinds = Object.keys(AFFIXES);
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; spawnEnemy(G, k % 2 ? ENEMIES.lemurian : ENEMIES.beetle, s.x + Math.cos(a) * 9, s.z + Math.sin(a) * 9, { affix: kinds[k], fight: s.id, force: true }); }
  } else if (SHRINES[s.kind] && SHRINES[s.kind].pct) {
    const d = SHRINES[s.kind], was = G.diffPct || 0; G.diffPct = was + d.pct; if (d.mount) G.mountain++;
    gban(G, d.name + ': +' + d.pct + ' % difficulty (' + G.diffPct + ' % total)', d.mount ? 'The boss gives an extra item' : undefined);
    if (was < 30 && G.diffPct >= 30) gban(G, 'Above 30 % difficulty: the teleporter boss gives an extra chest');
  }
}

// ---------- hovedsteg ----------
export function advanceStage(G) {
  bump(G, 'shrines', G.shrines.filter(x => x.used).length);
  G.stagesDone++; G.meta.stats.stages = (G.meta.stats.stages || 0) + 1; G.stageNo++;
  if (G.stageNo === 5) G.meta.stats.reachedSky = true;
  const got = checkUnlock(G.meta, { tpRun: G.tpRun, alive: true }); for (const id of got) { G.newUnlocks.push(id); ev(G, { k: 'unlock', id }); }
  startStage(G);
}
export function step(G, inp, dt = DT) {
  if (G.state === 'win' || G.state === 'lose' || G.state === 'victory') return;
  const lv = G.state === 'levelup';
  if (lv && !G.net) return;
  if (G.pendingScrolls > 0 && !G.cards && !lv && !G.p.dead) { G.pendingScrolls--; if (startScrolls(G)) return; }
  if (G.pendingCases > 0 && !G.cards && !lv) { G.pendingCases--; startCase(G, 'Treasure chest: choose your reward', [0, 0.25, 0.55, 0.2], 1); return; }
  if (lv) { inp = { mx: 0, mz: 0, ax: G.aim.x, az: G.aim.z, cam: null }; G.p.inv = Math.max(G.p.inv, 0.4); }
  G.tick++; G.t += dt; G.stageT += dt;
  buildHash(G);
  computeAim(G, inp);
  const dead = G.p.dead;
  if (!dead) updatePlayer(G, inp, dt);
  if (G.adm) admTick(G, inp, dt);
  if (G.state !== 'play' && !(G.net && G.state === 'levelup')) return;
  if (!lv && !dead) updateSkills(G, inp, dt);
  if (inp.qP && !dead && !lv) useEquip(G);
  tickExtras(G, dt);
  if (G.net === 'guest') G.coop.guestTick(G, dt);
  else { updateTp(G, dt); director(G, dt); updateEnemies(G, dt); if (G.coop) G.coop.hostTick(G, dt); }
  updateProjs(G, dt);
  updateZones(G, dt);
  updateDrones(G, dt);
  if (G.net !== 'guest') updateTele(G, dt);
  updatePickups(G, dt);
  updateWorld(G, inp, dt);
  if (G.state !== 'play' && !(G.net && G.state === 'levelup')) return;
  if (G.goNext) { G.goNext = false; advanceStage(G); if (G.coop) G.coop.stage(G); }
  if (inp.unstick) { G.unstick += dt; if (G.unstick > 2) { G.unstick = 0; G.p.x = 0; G.p.z = 0; G.p.y = H(0, 0); G.p.inv = 1.5; } } else G.unstick = 0;
}

export function newRunSeed() { return (Math.random() * 4294967295) >>> 0; }
export const wstats = () => ({});

// kamera og effekter: er punktet inne i terreng eller en fast ting? (trær regnes ikke)
export function solidAt(G, x, y, z) {
  if (y < H(x, z) + 0.25) return true;
  const l = G.solid.get(cellKey(x, z));
  if (l) for (const s of l) if (s.kind !== 'tree' && !(s.kind === 'prop' && !s.land) && y < s.top + 0.2 && y > s.y0 - 0.2 && inFoot(s, x, z, 0.3)) return true;
  return false;
}
export const forfeit = G => loseRun(G);
