// Utstyr (tast Q), nye gjenstander, interaktive objekter (printer, kjele, tønne, månekapsel) og baneendringer.
// Alt her er lokalt for spilleren, bortsett fra baneendringene som styres av verten og er like for alle.
import { ITEMS, EQUIP, SHRINES, MODIFIERS } from '../data/defs.js';
import { H } from '../core/terrain.js';
import { ev, qr, nearestEnemy, pushTele, gban, damageEnemy, recalc, grantItem, startCase, enemyLevel, solidAt } from './sim.js';

const TAU = Math.PI * 2;
const rnd = G => G.rng();
const pickOf = (G, a) => a[Math.floor(G.rng() * a.length) % a.length];
const dmgBase = G => G.bd * G.mods.dmg;

// ---------- utstyr ----------
export const eqCdOf = (G, id) => EQUIP[id].cd / (1 + 0.5 * (G.items.gesture || 0));
export function giveEquip(G, id, quiet) {
  const old = G.equip; G.equip = id; G.eqCd = 0; G.eqMax = eqCdOf(G, id);
  ev(G, { k: 'sfx', n: 'level' });
  if (!quiet) ev(G, { k: 'banner', text: EQUIP[id].name, sub: EQUIP[id].desc + (old && old !== id ? ' (replaced ' + EQUIP[old].name + ')' : '') + ' [Q]' });
}
export const randomEquip = G => pickOf(G, Object.keys(EQUIP).filter(k => k !== G.equip));
function setFlag(G, k, v) { G[k] = v; recalc(G); }

export function useEquip(G, auto) {
  const p = G.p;
  if (!G.equip || G.eqCd > 0 || p.dead || G.state !== 'play') return false;
  const id = G.equip;
  if (auto && (id === 'vase')) return false;
  runEquip(G, id, 0);
  G.eqMax = eqCdOf(G, id); G.eqCd = G.eqMax; G.eqUsed = (G.eqUsed || 0) + 1;
  const b = G.items.bottled || 0;
  for (let i = 0; i < b; i++) { const o = Object.keys(EQUIP).filter(k => k !== id && k !== 'vase'); runEquip(G, pickOf(G, o), 1); }
  return true;
}
function runEquip(G, id, depth) {
  const p = G.p, bd = dmgBase(G), ax = G.aim.x, az = G.aim.z, col = EQUIP[id].col;
  ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 3.2, col, life: 0.4 });
  switch (id) {
    case 'blast': {
      for (let i = G.eprojs.length - 1; i >= 0; i--) if (Math.hypot(G.eprojs[i].x - p.x, G.eprojs[i].z - p.z) < 40) G.eprojs.splice(i, 1);
      if (G.net !== 'guest') for (const t of G.tele) if (!t.owner && t.dmg > 0 && Math.hypot(t.x - p.x, t.z - p.z) < 22) t.dmg = 0;
      p.slowT = 0; ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 14, col: '#7fd8ff', life: 0.5 }); break;
    }
    case 'jade': setFlag(G, 'jadeT', 5); ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 2.4, col, life: 0.9 }); break;
    case 'preon': {
      const x = p.x + ax * 15, z = p.z + az * 15, y = H(x, z);
      ev(G, { k: 'ring', x, y, z, r: 12, col, life: 1.5 });
      G.later.push({ t: 1.5, fn: G2 => { ev(G2, { k: 'boom', x, y, z, r: 12, col }); ev(G2, { k: 'shake', v: 0.8 }); qr(G2, x, z, 12, e => { if (!e.dead) damageEnemy(G2, e, dmgBase(G2) * 30, { noCrit: true, chain: true, kb: 12, sx: x, sz: z }); }); } });
      break;
    }
    case 'sprite': G.hotT = 6; break;
    case 'backup': {
      for (let i = 0; i < 4; i++) G.drones.push({ id: G.nextId++, type: 'gun', x: p.x, z: p.z, y: p.y + 2, cd: 0.4 + i * 0.1, ang: i * 1.6, life: 25 });
      ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 5, col, life: 0.6 }); break;
    }
    case 'molotov': {
      const cx = p.x + ax * 12, cz = p.z + az * 12;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU, x = cx + Math.cos(a) * 7, z = cz + Math.sin(a) * 7, y = H(x, z);
        ev(G, { k: 'boom', x, y, z, r: 4.5, col }); ev(G, { k: 'ring', x, y, z, r: 4.5, col, life: 0.6 });
        qr(G, x, z, 4.5, e => { if (!e.dead) damageEnemy(G, e, bd * 3, { noCrit: true, chain: true, burn: true, kb: 2, sx: x, sz: z }); });
      }
      break;
    }
    case 'leech': {
      const t = []; qr(G, p.x, p.z, 14, e => { if (!e.dead) t.push(e); }); t.sort((a, b) => (a.x - p.x) ** 2 + (a.z - p.z) ** 2 - (b.x - p.x) ** 2 - (b.z - p.z) ** 2);
      let h = p.max * 0.25;
      for (const e of t.slice(0, 6)) { ev(G, { k: 'dshot', x: e.x, y: e.y + 1, z: e.z, tx: p.x, ty: p.y + 1.4, tz: p.z, col }); damageEnemy(G, e, bd * 6, { noCrit: true, chain: true }); h += p.max * 0.03; }
      p.hp = Math.min(p.max, p.hp + h); ev(G, { k: 'heal', x: p.x, z: p.z }); break;
    }
    case 'missiles': {
      const t = []; qr(G, p.x, p.z, 45, e => { if (!e.dead) t.push(e); }); if (!t.length) break;
      t.sort((a, b) => (a.x - p.x) ** 2 + (a.z - p.z) ** 2 - (b.x - p.x) ** 2 - (b.z - p.z) ** 2);
      for (let i = 0; i < 12; i++) { const e = t[i % t.length]; ev(G, { k: 'dshot', x: p.x, y: p.y + 2, z: p.z, tx: e.x, ty: e.y + e.h * 0.5, tz: e.z, col }); ev(G, { k: 'boom', x: e.x, y: e.y, z: e.z, r: 2.6, col }); damageEnemy(G, e, bd * 3, { chain: true, kb: 2, sx: p.x, sz: p.z }); }
      break;
    }
    case 'vase': {
      let x = p.x, z = p.z; const R = G.R - 3;
      for (let d = 1; d <= 28; d++) {
        const nx = p.x + ax * d, nz = p.z + az * d; if (Math.hypot(nx, nz) > R) break;
        if (solidAt(G, nx, Math.max(p.y, H(nx, nz)) + 1.0, nz)) break;
        x = nx; z = nz;
      }
      ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 2, col, life: 0.4 });
      p.x = x; p.z = z; p.y = Math.max(p.y, H(x, z)); p.safeX = x; p.safeZ = z;
      ev(G, { k: 'ring', x, y: p.y, z, r: 3, col, life: 0.5 }); p.inv = Math.max(p.inv, 0.5); break;
    }
    case 'ocular': setFlag(G, 'critT', 8); break;
    case 'meteorite': G.metT = 20; G.metAcc = 0; break;
    case 'opus': setFlag(G, 'opusT', 12); break;
  }
  void depth;
}

// ---------- tikk: kjøres hvert steg ----------
export function tickExtras(G, dt) {
  const p = G.p, IT = G.items;
  for (let i = G.later.length - 1; i >= 0; i--) { const q = G.later[i]; q.t -= dt; if (q.t <= 0) { G.later.splice(i, 1); q.fn(G); } }
  for (let i = G.drones.length - 1; i >= 0; i--) { const d = G.drones[i]; if (d.life != null) { d.life -= dt; if (d.life <= 0) G.drones.splice(i, 1); } }
  if (p.dead) return;
  if (G.eqCd > 0) G.eqCd = Math.max(0, G.eqCd - dt);
  for (const k of ['jadeT', 'critT', 'opusT', 'bsT', 'hornT', 'adrT']) if (G[k] > 0) { G[k] -= dt; if (G[k] <= 0) { G[k] = 0; recalc(G); } }
  if (G.hotT > 0) { G.hotT -= dt; p.hp = Math.min(p.max, p.hp + p.max * 0.05 * dt); if (Math.random() < dt * 4) ev(G, { k: 'heal', x: p.x, z: p.z }); }
  if (G.metT > 0) {
    G.metT -= dt; G.metAcc += dt;
    if (G.metAcc >= 0.45) {
      G.metAcc = 0; const c = []; qr(G, p.x, p.z, 45, e => { if (!e.dead) c.push(e); });
      if (c.length) { const e = pickOf(G, c), x = e.x, z = e.z, y = H(x, z); ev(G, { k: 'boom', x, y, z, r: 5, col: '#ff6a3a' }); ev(G, { k: 'ring', x, y, z, r: 5, col: '#ff6a3a', life: 0.4 }); qr(G, x, z, 5, o => { if (!o.dead) damageEnemy(G, o, dmgBase(G) * 8, { noCrit: true, chain: true, kb: 5, sx: x, sz: z }); }); }
    }
  }
  if (IT.lepton) { G.lepT = (G.lepT || 0) + dt; if (G.lepT >= 8) { G.lepT = 0; p.hp = Math.min(p.max, p.hp + p.max * 0.12 * IT.lepton); ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 6, col: '#7be0a0', life: 0.5 }); ev(G, { k: 'heal', x: p.x, z: p.z }); } }
  if (IT.microbots) {
    G.mbT = (G.mbT || 0) - dt;
    if (G.mbT <= 0) {
      let bi = -1, bd = 121; for (let i = 0; i < G.eprojs.length; i++) { const b = G.eprojs[i], d = (b.x - p.x) ** 2 + (b.z - p.z) ** 2; if (d < bd) { bd = d; bi = i; } }
      if (bi >= 0) { const b = G.eprojs[bi]; ev(G, { k: 'dshot', x: p.x, y: p.y + 2, z: p.z, tx: b.x, ty: b.y, tz: b.z, col: '#9ad8ff' }); ev(G, { k: 'ring', x: b.x, y: b.y, z: b.z, r: 1.1, col: '#9ad8ff', life: 0.2 }); G.eprojs.splice(bi, 1); G.mbT = 0.9 / IT.microbots; } else G.mbT = 0.15;
    }
  }
  if (IT.urn) { G.urnT = (G.urnT || 0) + dt; if (G.urnT >= 0.5) { G.urnT = 0; if (nearestEnemy(G, p.x, p.z, 12)) { p.hp = Math.min(p.max, p.hp + IT.urn); ev(G, { k: 'heal', x: p.x, z: p.z }); } } }
  if (IT.dommedagsur) { G.calmT = (G.calmT || 0) + dt; if (!G.calm && G.calmT >= 20) { G.calm = true; recalc(G); ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 3, col: '#ffcf5a', life: 0.5 }); } }
  if (IT.sverdsvarm) {
    G.swT = (G.swT || 0) + dt;
    if (G.swT >= 6) { const t = nearestEnemy(G, p.x, p.z, 38); if (t) { G.swT = 0; for (let i = 0; i < 3; i++) { const o = { x: t.x, y: t.y, z: t.z }; G.later.push({ t: 0.12 * i, fn: G2 => { if (t.dead) return; ev(G2, { k: 'bolt', x: o.x, y: o.y, z: o.z, r: 1.4, col: '#bfe6ff' }); damageEnemy(G2, t, dmgBase(G2) * 4 * IT.sverdsvarm / 3, { noCrit: true, chain: true }); } }); } } else G.swT = 5.5; }
  }
  if (IT.gesture && G.equip && G.eqCd <= 0 && nearestEnemy(G, p.x, p.z, 32)) useEquip(G, true);
  // baneendringer: storm (kun verten)
  const mv = G.mv;
  if (mv && mv.storm && G.net !== 'guest' && G.tp && G.tp.state !== 'ready' && !G.stage.final) {
    G.stormT = (G.stormT == null ? 3 : G.stormT) - dt;
    if (G.stormT <= 0) {
      const ts = [p].concat((G.mates || []).filter(m => !m.dead)); const t = pickOf(G, ts), a = rnd(G) * TAU, d = rnd(G) < 0.35 ? 2 + rnd(G) * 3 : 5 + rnd(G) * 14;
      const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, lv = enemyLevel(G), base = 16 * (1 + 0.2 * (lv - 1));
      if (mv.storm === 'lyn') { pushTele(G, { shape: 'circle', x, z, r: 2.8, dur: 1.2, dmg: base * 1.5, col: '#f2e65a', bolt: true }); G.stormT = 1.6 + rnd(G) * 1.8; }
      else { pushTele(G, { shape: 'circle', x, z, r: 4.2, dur: 1.9, dmg: base * 2.2, col: '#ff6a2a' }); G.stormT = 1.9 + rnd(G) * 2.2; }
    }
  }
}

// ---------- treff, drap, skade, kiste ----------
export function onHit(G, e, d) {
  const IT = G.items, bd = dmgBase(G), p = G.p;
  if (IT.stungren && !e.boss && rnd(G) < 0.05 * IT.stungren) e.stun = Math.max(e.stun, 2);
  if (IT.sticky && rnd(G) < 0.05 * IT.sticky) {
    const x = e.x, z = e.z, y = e.y, n = IT.sticky; ev(G, { k: 'ring', x, y, z, r: 5, col: '#9aff6a', life: 1.0 });
    G.later.push({ t: 1, fn: G2 => { ev(G2, { k: 'boom', x, y, z, r: 5, col: '#9aff6a' }); qr(G2, x, z, 5, o => { if (!o.dead) damageEnemy(G2, o, dmgBase(G2) * 1.8 * n, { noCrit: true, chain: true, kb: 4, sx: x, sz: z }); }); } });
  }
  if (IT.atg && rnd(G) < 0.10 * IT.atg) { ev(G, { k: 'dshot', x: p.x, y: p.y + 2, z: p.z, tx: e.x, ty: e.y + e.h * 0.5, tz: e.z, col: '#ff9a5a' }); ev(G, { k: 'boom', x: e.x, y: e.y, z: e.z, r: 2.4, col: '#ff9a5a' }); damageEnemy(G, e, bd * 3 * IT.atg, { noCrit: true, chain: true }); }
  if (IT.shatter) { e.shat = (e.shat || 0) + 1; if (e.shat >= 5) { e.shat = 0; e.mark = 8; ev(G, { k: 'ring', x: e.x, y: e.y + 1, z: e.z, r: 1.6, col: '#ffd0d0', life: 0.3 }); } }
  if (IT.meathook && rnd(G) < 0.20 * IT.meathook) {
    let n = 0; qr(G, e.x, e.z, 14, t => { if (n < 3 && t !== e && !t.dead) { n++; ev(G, { k: 'dshot', x: p.x, y: p.y + 2, z: p.z, tx: t.x, ty: t.y + t.h * 0.5, tz: t.z, col: '#d8d8d8' }); damageEnemy(G, t, bd * IT.meathook, { noCrit: true, chain: true, kb: -4, sx: p.x, sz: p.z }); } });
  }
  if (IT.brittle) { G.brAcc = (G.brAcc || 0) + 0.5 * IT.brittle * Math.pow(Math.max(1, G.credits > 0 ? 1 + G.stageNo * 0.5 : 1), 1); while (G.brAcc >= 1) { G.brAcc -= 1; G.silver += 1; } }
  if (IT.giftpil && rnd(G) < 0.10 * IT.giftpil) { e.bleed = Math.max(e.bleed, 4 * G.mods.dur); e.bleedD = Math.max(e.bleedD, d * 0.3); }
  if (IT.drageoye && rnd(G) < 0.20) { e.burn = Math.max(e.burn, 3 * G.mods.dur); e.burnD = Math.max(e.burnD, d * 0.2); }
  if (IT.ekkokammer && rnd(G) < Math.min(0.5, 0.08 * IT.ekkokammer)) { ev(G, { k: 'ring', x: e.x, y: e.y + 1, z: e.z, r: 1.2, col: '#c8b0ff', life: 0.2 }); damageEnemy(G, e, d * 0.6, { noCrit: true, chain: true }); }
  if (IT.stormhjerte && (G.shC = (G.shC || 0) + 1) % 5 === 0) {
    let n = 0; qr(G, e.x, e.z, 10, t => { if (n < 4 && !t.dead) { n++; ev(G, { k: 'bolt', x: t.x, y: t.y, z: t.z, r: 1.5, col: '#8ad0ff' }); damageEnemy(G, t, bd * 1.5 * IT.stormhjerte, { noCrit: true, chain: true }); } });
  }
  void d;
}
export function onKill(G, e) {
  const IT = G.items, p = G.p, bd = dmgBase(G);
  if (IT.bandolier && rnd(G) < 0.14 * IT.bandolier) { for (const k in p.cd) p.cd[k] = Math.max(0, p.cd[k] - 1.5); ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 2, col: '#ffd24a', life: 0.3 }); }
  if (IT.dagger) {
    let n = 0; qr(G, e.x, e.z, 25, t => { if (n < 3 && t !== e && !t.dead) { n++; ev(G, { k: 'dshot', x: e.x, y: e.y + 1, z: e.z, tx: t.x, ty: t.y + t.h * 0.5, tz: t.z, col: '#c8e8ff' }); damageEnemy(G, t, bd * 1.5 * IT.dagger, { chain: true }); } });
  }
  if (IT.brainstalks && (e.elite || e.boss)) setFlag(G, 'bsT', 4 * IT.brainstalks);
  if (IT.topaz && G.shMax > 0) G.shield = Math.min(G.shMax, G.shield + p.max * 0.03 * IT.topaz);
  if (IT.deskplant && !e.boss && rnd(G) < 0.06 * IT.deskplant) G.pickups.push({ kind: 'heal', x: e.x, z: e.z, y: e.y, v: 0.08, life: 40 });
  if (IT.jaktrop) { const w = G.hornT > 0; G.hornT = 2; if (!w) recalc(G); }
  if (IT.tidsglass && rnd(G) < 0.12) { for (const k in p.cd) p.cd[k] = 0; ev(G, { k: 'ring', x: p.x, y: p.y, z: p.z, r: 2.2, col: '#ffe08a', life: 0.3 }); }
  if (e.elite && !e.boss && rnd(G) < 0.04 * (1 + G.mods.luck)) { giveEquip(G, randomEquip(G)); }
}
export function onHurt(G) {
  const IT = G.items, p = G.p;
  if (IT.delicate && !G.wBroke) { G.wBroke = true; recalc(G); ev(G, { k: 'banner', text: 'The clock broke', sub: 'It will be repaired on the next stage' }); }
  if (IT.brittle) G.silver = Math.floor(G.silver * 0.9);
  if (IT.adrenalin) { const w = G.adrT > 0; G.adrT = 3; if (!w) recalc(G); }
  if (IT.dommedagsur) { G.calmT = 0; if (G.calm) { G.calm = false; recalc(G); } }
  if (IT.elixir && p.hp > 0 && p.hp < p.max * 0.25 && (G.elx || 0) < IT.elixir) { G.elx = (G.elx || 0) + 1; p.hp = Math.min(p.max, p.hp + p.max * 0.75); ev(G, { k: 'heal', x: p.x, z: p.z }); ev(G, { k: 'banner', text: 'The elixir was consumed', sub: '+75 % health' }); }
}
export function onOpen(G) {
  const sp = G.items.gnisteslipp;
  if (sp) { let k = 0; qr(G, G.p.x, G.p.z, 30, e => { if (k < 3 && !e.dead) { k++; ev(G, { k: 'bolt', x: e.x, y: e.y, z: e.z, r: 1.6, col: '#ffe86a' }); damageEnemy(G, e, dmgBase(G) * 3 * sp, { noCrit: true, chain: true }); } }); }
  const n = G.items.fireworks; if (!n) return;
  const p = G.p, t = []; qr(G, p.x, p.z, 45, e => { if (!e.dead) t.push(e); }); if (!t.length) return;
  const cnt = 2 + 2 * n;
  for (let i = 0; i < cnt; i++) { const e = pickOf(G, t); ev(G, { k: 'dshot', x: p.x, y: p.y + 2.2, z: p.z, tx: e.x, ty: e.y + e.h * 0.5, tz: e.z, col: '#ffd86a' }); ev(G, { k: 'boom', x: e.x, y: e.y, z: e.z, r: 2.2, col: '#ffd86a' }); damageEnemy(G, e, dmgBase(G) * 3, { noCrit: true, chain: true }); }
}
// kalles ved starten av hver bane
export function stageReset(G) {
  G.later.length = 0; G.elx = 0; G.hotT = 0; G.metT = 0; G.stormT = null;
  if (G.wBroke) { G.wBroke = false; recalc(G); }
  if (G.items.skjoldkrans) { recalc(G); G.shield = G.shMax; }
}

// ---------- baneendring (velges med banens egen rng: lik for alle) ----------
export function pickModifier(G, st) {
  G.modId = null; G.mv = {};
  if (st.final || st.peaceful || st.id === 'bazaar' || G.stageNo < 2) return;
  if (G.rng() < 0.6) { const ks = Object.keys(MODIFIERS); G.modId = ks[Math.floor(G.rng() * ks.length) % ks.length]; G.mv = MODIFIERS[G.modId]; }
}

// ---------- interaktive objekter ----------
const TIER_NAME = ['common', 'uncommon', 'legendary'];
function ownedList(G, t) { const a = []; for (const [id, n] of Object.entries(G.items)) if (ITEMS[id] && ITEMS[id].rar === t && !ITEMS[id].uniq) for (let i = 0; i < n; i++) a.push(id); return a; }
function removeItem(G, id) { G.items[id]--; if (G.items[id] <= 0) delete G.items[id]; }
function tierPool(G, t, not) { return Object.keys(ITEMS).filter(id => ITEMS[id].rar === t && id !== not && !(ITEMS[id].uniq && G.items[id])); }
export function pickLunar(G) { const all = Object.keys(ITEMS).filter(id => ITEMS[id].rar === 4), fresh = all.filter(id => !G.items[id]); return pickOf(G, fresh.length ? fresh : all); }

export function useExtraShrine(G, s, cost) {
  const d = SHRINES[s.kind], p = G.p; if (!d) return false;
  const deny = text => { ev(G, { k: 'deny', x: s.x, z: s.z, cost: 0, text }); return true; };
  const lack = () => { ev(G, { k: 'deny', x: s.x, z: s.z, cost }); return true; };
  if (s.kind === 'utstyr') {
    if (G.silver < cost) return lack();
    G.silver -= cost; s.used = true; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); giveEquip(G, randomEquip(G)); onOpen(G); return true;
  }
  if (s.kind === 'maane') {
    if (G.silver < cost) return lack();
    G.silver -= cost; s.used = true; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); onOpen(G);
    startCase(G, 'Lunar Pod: ' + (G.pacts.kommando ? 'choose a gift' : 'a gift with a price'), [0, 0, 0, 0], G.pacts.kommando ? 3 : 1, true); return true;
  }
  if (d.tier != null && d.shape === 'printer') {
    const a = ownedList(G, d.tier); if (!a.length) return deny('You have no ' + TIER_NAME[d.tier] + ' items to trade');
    const old = pickOf(G, a), pool = tierPool(G, d.tier, old); if (!pool.length) return deny('Nothing to trade for');
    const nw = pickOf(G, pool); removeItem(G, old); s.used = true; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); grantItem(G, nw);
    ev(G, { k: 'banner', text: 'The printer traded ' + ITEMS[old].name, sub: 'You got ' + ITEMS[nw].name }); onOpen(G); return true;
  }
  if (d.tier != null && d.shape === 'cauldron') {
    const a = ownedList(G, d.tier); if (a.length < 3) return deny('Need 3 ' + TIER_NAME[d.tier] + ' items (you have ' + a.length + ')');
    const used = []; for (let i = 0; i < 3; i++) { const id = pickOf(G, a); a.splice(a.indexOf(id), 1); used.push(id); }
    const pool = tierPool(G, d.tier + 1); if (!pool.length) return deny('Nothing to craft');
    for (const id of used) removeItem(G, id); const nw = pickOf(G, pool); s.used = true; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); grantItem(G, nw);
    ev(G, { k: 'banner', text: 'The cauldron crafted ' + ITEMS[nw].name, sub: 'Wood ' + TIER_NAME[d.tier] + ' became one' }); return true;
  }
  void p; void gban; return false;
}
