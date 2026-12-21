// Flerspiller: verten styrer verden (fiender, teleporter, baner), gjestene viser den og melder inn skade.
// Modulen vet ikke noe om nettverket: `io.send(msg, {to, except, transient})` og `io.me()` gis av main.js.
import { ENEMIES, BOSSES, SHRINES } from '../data/defs.js';
import { checkUnlock } from '../data/survivors.js';
import { remoteHit, advanceStage, shrineGlobal, activateTp, hurtPlayer, addXp, netEnd, forfeit, killEnemy, revivePlayer } from './sim.js';

const STS = ['move', 'wind', 'dash', 'fuse', 'cast', 'charge', 'hide', 'burst'];
const TPS = ['idle', 'charging', 'ready', 'leaving', 'none'];
const r1 = v => Math.round(v * 10) / 10;
const SNAP = 1 / 15;
const ev = (G, o) => { if (G.ev.length < 3000) G.ev.push(o); };

export function makeCoop(G, role, io) {
  const C = { role, io, remotes: new Map(), nPlayers: 1, deadIds: new Map(), out: [], outT: 0, snapT: 0, overSent: false };
  G.coop = C; G.net = role;
  let host = role === 'host';

  // ---------- vert: lagkamerater som egne mål ----------
  C.addRemote = (id, name) => {
    C.remotes.set(id, { id, name, remote: true, alive: true, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, hp: 1, max: 1, inv: 0, grounded: true, cloakT: 0, slowT: 0, sent: new Set(), sentT: new Set() });
    C.nPlayers = 1 + C.remotes.size;
  };
  C.drop = id => { C.remotes.delete(id); C.nPlayers = 1 + C.remotes.size; };
  C.pos = (id, d) => {
    const r = C.remotes.get(id); if (!r) return;
    r.x = +d.x || 0; r.y = +d.y || 0; r.z = +d.z || 0; r.vx = +d.vx || 0; r.vz = +d.vz || 0; r.hp = +d.hp || 0; r.alive = r.hp > 0 && d.st !== 'x';
  };
  C.hurtRemote = (G, r, dmg, kind, src, kx, kz) => {
    if (r.inv > 0 || !r.alive) return false;
    r.inv = 0.25; io.send({ k: 'hurt', d: r1(dmg), kind, src, kx: r1(kx), kz: r1(kz) }, { to: r.id }); return true;
  };
  C.killed = (G, e, xp, by) => {
    if (!host) { C.deadIds.set(e.id, G.t); return; }
    const m = { k: 'kx', id: e.id, x: r1(e.x), y: r1(e.y), z: r1(e.z), big: (e.elite || e.boss) ? 1 : 0, ty: e.type, xp: Math.round(xp * 100) / 100, by: by || 'host' };
    io.send(m);
  };
  C.chest = c => { if (host && c) io.send({ k: 'nch', id: c.id, x: r1(c.x), z: r1(c.z), y: r1(c.y), tier: c.tier }); };
  C.banner = (text, sub, roar) => { io.send({ k: 'bn', text, sub, roar: roar ? 1 : 0 }); };
  C.tpReady = (G, cases) => { io.send({ k: 'tpr', cases: cases || 0 }); };
  C.down = G => { if (!host) io.send({ k: 'dead' }); };
  C.stage = G => { for (const r of C.remotes.values()) { r.sent.clear(); r.sentT.clear(); } io.send({ k: 'stg', no: G.stageNo }); };
  C.req = m => { io.send(m); };
  C.revive = (G, id) => { if (host) io.send({ k: 'rev' }, { to: id }); else io.send({ k: 'rev', to: id }); };

  // ---------- gjest: meld skade til verten ----------
  C.hit = (G, e, d, pre) => {
    if (host) return;
    const m = { i: e.id, d: r1(d) };
    const kx = e.kx - pre[5], kz = e.kz - pre[6]; if (kx || kz) { m.kx = r1(kx); m.kz = r1(kz); }
    if (e.burn > pre[0]) { m.b = [r1(e.burn), r1(e.burnD)]; e.burnD = 0; }
    if (e.bleed > pre[1]) { m.bl = [r1(e.bleed), r1(e.bleedD)]; e.bleedD = 0; }
    if (e.frost > pre[2]) m.fr = r1(e.frost);
    if (e.stun > pre[3]) m.st = r1(e.stun);
    if (e.mark > pre[4]) m.mk = 1;
    C.out.push(m);
  };

  // ---------- verden: kister og skrin deles ----------
  function syncWorld(G) {
    let ch = null, sh = null;
    for (const c of G.chests) { const v = c.open ? 1 : 0; if (c._s === undefined) c._s = v; else if (c._s !== v) { c._s = v; (ch || (ch = [])).push(c.id); } }
    for (const s of G.shrines) { const v = (s.used ? 100 : 0) + s.uses; if (s._s === undefined) s._s = v; else if (s._s !== v) { s._s = v; (sh || (sh = [])).push([s.id, s.used ? 1 : 0, s.uses]); } }
    if (ch || sh) io.send({ k: 'used', c: ch || [], s: sh || [] });
  }
  function applyUsed(G, d) {
    for (const id of d.c || []) { const c = G.chests.find(c => c.id === id); if (c && !c.open) { c.open = true; c.t = 0; c._s = 1; ev(G, { k: 'chest', x: c.x, y: c.y, z: c.z, tier: c.tier }); } }
    for (const a of d.s || []) { const s = G.shrines.find(s => s.id === a[0]); if (s) { s.used = !!a[1]; s.uses = a[2] | 0; s._s = (s.used ? 100 : 0) + s.uses; ev(G, { k: 'altar', x: s.x, z: s.z, kind: s.kind }); } }
  }

  // ---------- vert: hovedløkke ----------
  function snapshot(G, r) {
    const e = [], ne = [], cur = new Set();
    // mange fiender (Ragnarok): bare de nærmeste 350 sendes til hver spiller, så nettverket klarer seg
    let list = G.enemies, culled = false;
    if (list.length > 400) { const dd = x => (x.x - r.x) * (x.x - r.x) + (x.z - r.z) * (x.z - r.z); list = list.filter(x => !x.dead).sort((a, b) => (b.boss ? 1e9 : 0) - (a.boss ? 1e9 : 0) || dd(a) - dd(b)).slice(0, 350); culled = true; }
    for (const x of list) {
      if (x.dead) continue; cur.add(x.id);
      if (!r.sent.has(x.id)) { r.sent.add(x.id); ne.push({ i: x.id, ty: x.type, m: Math.round(x.max), h: x.h, r: x.r, sc: x.scale, lv: x.lvl, f: (x.elite ? 1 : 0) | (x.boss ? 2 : 0) | (x.tpBoss ? 4 : 0) | (x.final ? 8 : 0) | (x.big ? 16 : 0), af: x.affix || 0, ph: +x.phase.toFixed(2), dm: +x.dmg.toFixed(1), sp: +x.spd.toFixed(2), fi: x.fight || 0, fx: x.fx || 0 }); }
      const fl = (x.burn > 0 ? 1 : 0) | (x.frost > 0 ? 2 : 0) | (x.mark > 0 ? 4 : 0) | (x.stun > 0 ? 8 : 0) | (Math.max(0, STS.indexOf(x.st)) << 4);
      e.push([x.id, r1(x.x), r1(x.y), r1(x.z), Math.round(x.face * 50), Math.round(x.hp), fl]);
    }
    if (culled || r.sent.size > cur.size + 40) for (const id of r.sent) if (!cur.has(id)) r.sent.delete(id);
    const nt = [], ti = [];
    for (const t of G.tele) {
      ti.push(t.id);
      if (!r.sentT.has(t.id)) { r.sentT.add(t.id); nt.push({ id: t.id, sh: t.shape, x: r1(t.x), z: r1(t.z), a: +(t.ang || 0).toFixed(2), r: t.r, arc: t.arc, len: t.len, w: t.w, dur: t.dur, t: +t.t.toFixed(2), col: t.col, bolt: t.bolt ? 1 : 0, fx: t.fx, from: t.from, ow: t.owner || 0, dm: t.dmg > 0 ? 1 : 0 }); }
    }
    if (r.sentT.size > ti.length + 20) { const cs = new Set(ti); for (const id of r.sentT) if (!cs.has(id)) r.sentT.delete(id); }
    const ep = []; for (let i = 0; i < G.eprojs.length && i < 150; i++) { const b = G.eprojs[i]; ep.push([r1(b.x), r1(b.y), r1(b.z), r1(b.vx), r1(b.vy), r1(b.vz)]); }
    const tp = G.tp;
    return { k: 'sn', t: +G.t.toFixed(2), no: G.stageNo, sd: G.stagesDone, mt: G.mountain, dp: G.diffPct || 0, tp: [TPS.indexOf(tp.state), Math.round(tp.charge * 1000), tp.boss && !tp.boss.dead ? tp.boss.id : 0, tp.bossDead ? 1 : 0], bs: G.boss && !G.boss.dead ? G.boss.id : 0, e, ne, ti, nt, ep };
  }
  C.hostTick = (G, dt) => {
    for (const r of C.remotes.values()) if (r.inv > 0) r.inv -= dt;
    if (G.p.dead && ![...C.remotes.values()].some(r => r.alive)) { forfeit(G); return; }
    syncWorld(G);
    C.snapT += dt; if (C.snapT < SNAP) return; C.snapT = 0;
    for (const r of C.remotes.values()) { const s = snapshot(G, r); io.send(s, { to: r.id, transient: !s.ne.length && !s.nt.length }); }
  };
  C.hostMsg = (G, id, d) => {
    const r = C.remotes.get(id); if (!r || G.net !== 'host') return;
    if (d.k === 'h' && Array.isArray(d.a)) {
      const by = new Map(); for (const e of G.enemies) by.set(e.id, e);
      for (const m of d.a.slice(0, 400)) { const e = by.get(m.i); if (e) remoteHit(G, e, m, id); }
    } else if (d.k === 'act') { if (G.tp.state === 'idle') activateTp(G); }
    else if (d.k === 'exit') { if (G.tp.state === 'ready') G.goNext = true; }
    else if (d.k === 'shr') { const s = G.shrines.find(s => s.id === d.id); if (s && (s.kind === 'kamp' || (SHRINES[s.kind] && SHRINES[s.kind].pct))) { const was = s.used; shrineGlobal(G, s); s._s = (s.used ? 100 : 0) + s.uses; if (!was) io.send({ k: 'used', c: [], s: [[s.id, 1, s.uses]] }, { except: id }); } }
    else if (d.k === 'used') { applyUsed(G, d); io.send({ k: 'used', c: d.c || [], s: d.s || [] }, { except: id }); }
    else if (d.k === 'dead') { r.hp = 0; r.alive = false; }
    else if (d.k === 'rev') { if (d.to === 'host') revivePlayer(G, 0.5); else if (C.remotes.has(d.to)) io.send({ k: 'rev' }, { to: d.to }); }
  };
  C.after = G => {
    if (host) { if (!C.overSent && (G.state === 'win' || G.state === 'lose')) { C.overSent = true; io.send({ k: 'over', r: G.state }); } return; }
    if (C.out.length) { io.send({ k: 'h', a: C.out.splice(0, 400) }); C.outT = 0; }
  };

  // ---------- gjest: viser verdenen ----------
  function mkPuppet(n) {
    const def = ENEMIES[n.ty] || BOSSES[n.ty]; if (!def) return null; const f = n.f | 0;
    const e = { id: n.i, type: def.id, name: def.name, def, model: def.model || def.id, x: 0, z: 0, y: 0, gy: 0, vx: 0, vz: 0, kx: 0, kz: 0, hp: n.m, max: n.m, r: n.r, spd: 0, dmg: 0, h: n.h, cd: 0, cd2: 0, st: 'move', stT: 0, face: 0, flash: 0, burn: 0, burnD: 0, bleed: 0, bleedD: 0, frost: 0, stun: 0, mark: 0, hurtT: 0, blk: 0, scale: n.sc, elite: !!(f & 1), boss: !!(f & 2), tpBoss: !!(f & 4), final: !!(f & 8), big: !!(f & 16), ai: def.ai || 'chase', dead: false, phase: n.ph, age: 0, lvl: n.lv, fight: 0, puppet: true, hdmg: n.dm || def.dmg, hspd: n.sp || def.spd, fight: n.fi || 0, fx: n.fx || 0, init: false, tx: 0, ty: 0, tz: 0, tf: 0 };
    if (n.af) e.affix = n.af;
    return e;
  }
  function applySnap(G, s) {
    if (s.no !== G.stageNo) return;
    G.t += (s.t - G.t) * 0.5; G.stagesDone = s.sd | 0; G.mountain = s.mt | 0; G.diffPct = s.dp | 0;
    const by = new Map(); for (const e of G.enemies) by.set(e.id, e);
    for (const n of s.ne || []) if (!by.has(n.i) && !C.deadIds.has(n.i)) { const e = mkPuppet(n); if (e) { G.enemies.push(e); by.set(e.id, e); } }
    const seen = new Set(), ids = new Set();
    for (const a of s.e) {
      ids.add(a[0]); const e = by.get(a[0]); if (!e) continue; seen.add(a[0]); if (e.dead) continue;
      e.tx = a[1]; e.ty = a[2]; e.tz = a[3]; e.tf = a[4] / 50;
      if (!e.init) { e.x = e.tx; e.y = e.ty; e.z = e.tz; e.gy = e.ty; e.face = e.tf; e.init = true; }
      if (a[5] < e.hp - 0.5) { e.flash = Math.max(e.flash, 0.1); e.hurtT = 4; }
      e.hp = a[5]; const fl = a[6];
      e.burn = fl & 1 ? Math.max(e.burn, 0.4) : 0; e.frost = fl & 2 ? Math.max(e.frost, 0.4) : 0; e.mark = fl & 4 ? Math.max(e.mark, 0.4) : 0; e.stun = fl & 8 ? Math.max(e.stun, 0.3) : 0;
      e.st = STS[(fl >> 4) & 7] || 'move';
    }
    for (const e of G.enemies) if (!seen.has(e.id) && !e.dead) e.dead = true;
    for (const id of [...C.deadIds.keys()]) if (!ids.has(id)) C.deadIds.delete(id);
    const tp = G.tp; if (tp) {
      tp.state = TPS[s.tp[0]] || tp.state; tp.charge = s.tp[1] / 1000; tp.bossDead = !!s.tp[3];
      const b = s.tp[2] ? by.get(s.tp[2]) : null; tp.boss = b && !b.dead ? b : null;
    }
    { const b = s.bs ? by.get(s.bs) : null; G.boss = b && !b.dead ? b : null; }
    // telegrafer
    const live = new Set(s.ti);
    for (const n of s.nt || []) if (!G.tele.some(t => t.id === n.id)) G.tele.push({ id: n.id, shape: n.sh, x: n.x, z: n.z, ang: n.a, r: n.r, arc: n.arc, len: n.len, w: n.w, dur: n.dur, t: n.t, col: n.col, bolt: !!n.bolt, fx: n.fx, from: n.from, owner: n.ow || 0, dmg: n.dm ? 1 : 0 });
    for (let i = G.tele.length - 1; i >= 0; i--) { const t = G.tele[i]; if (!live.has(t.id)) { if (t.shape === 'circle' && t.dmg > 0 && t.t >= t.dur - 0.15) ev(G, { k: 'boom', x: t.x, y: t.y || 0, z: t.z, r: t.r }); G.tele.splice(i, 1); } }
    G.eprojs = s.ep.map(a => ({ x: a[0], y: a[1], z: a[2], vx: a[3], vy: a[4], vz: a[5], r: 0.4, dmg: 0, life: 1, kind: 'bolt' }));
  }
  C.guestTick = (G, dt) => {
    const tp = G.tp, p = G.p;
    if (tp && tp.state !== 'none') { const d = Math.hypot(p.x - tp.x, p.z - tp.z); tp.inside = d < tp.r && !p.dead; tp.dist = d; }
    const k = 1 - Math.exp(-dt * 16), es = G.enemies;
    for (const e of es) {
      if (e.dead) continue;
      e.age += dt; e.kx = e.kz = 0;
      if (e.flash > 0) e.flash -= dt; if (e.hurtT > 0) e.hurtT -= dt; if (e.mark > 0) e.mark -= dt; if (e.burn > 0) e.burn -= dt; if (e.bleed > 0) e.bleed -= dt; if (e.frost > 0) e.frost -= dt; if (e.stun > 0) e.stun -= dt;
      if (!e.init) continue;
      e.x += (e.tx - e.x) * k; e.y += (e.ty - e.y) * k; e.z += (e.tz - e.z) * k; e.gy = e.y;
      let dy = e.tf - e.face; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; e.face += dy * Math.min(1, dt * 14);
    }
    let w = 0; for (let i = 0; i < es.length; i++) if (!es[i].dead) es[w++] = es[i]; es.length = w;
    for (const t of G.tele) { t.t += dt; if (t.owner && t.shape !== 'circle') { const o = es.find(e => e.id === t.owner); if (o) { t.x = o.x; t.z = o.z; } } }
    for (const b of G.eprojs) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; }
    syncWorld(G);
    C.outT += dt; if (C.out.length && C.outT >= 0.05) { io.send({ k: 'h', a: C.out.splice(0, 400) }); C.outT = 0; }
  };
  C.guestMsg = (G, d) => {
    if (host || !d) return;
    switch (d.k) {
      case 'sn': if (Array.isArray(d.e) && Array.isArray(d.tp)) applySnap(G, d); break;
      case 'kx': {
        const e = G.enemies.find(x => x.id === d.id);
        if (e && !e.dead) {
          if (d.by === io.me()) killEnemy(G, e, {});
          else { e.dead = true; C.deadIds.set(e.id, G.t); ev(G, { k: 'kill', x: d.x, y: d.y, z: d.z, big: !!d.big, t: d.ty }); addXp(G, +d.xp || 0); }
        } else if (!e && d.by !== io.me()) addXp(G, +d.xp || 0);
        break;
      }
      case 'hurt': { G.curSrc = d.src; const p = G.p; if (hurtPlayer(G, +d.d || 1, d.kind || 'contact')) { p.vx += +d.kx || 0; p.vz += +d.kz || 0; if (p.grounded) { p.vy = Math.max(p.vy, 4); p.grounded = false; } } break; }
      case 'stg': if (d.no === G.stageNo + 1) { C.deadIds.clear(); advanceStage(G); } break;
      case 'tpr': {
        G.tpRun++; const st = G.meta.stats; st.heroTp = st.heroTp || {}; st.heroTp[G.heroId] = (st.heroTp[G.heroId] || 0) + 1; st.tpDone = (st.tpDone || 0) + 1; st.cleared = st.cleared || {}; st.cleared[G.stage.id] = true;
        for (const id of checkUnlock(G.meta, { tpRun: G.tpRun, alive: true })) { G.newUnlocks.push(id); ev(G, { k: 'unlock', id }); }
        G.pendingCases += Math.max(0, Math.min(20, d.cases | 0)); break;
      }
      case 'bn': ev(G, { k: 'banner', text: String(d.text || ''), sub: d.sub }); if (d.roar) { ev(G, { k: 'sfx', n: 'bossroar' }); ev(G, { k: 'shake', v: 0.7 }); } break;
      case 'nch': G.chests.push({ id: d.id, x: d.x, z: d.z, y: d.y, tier: d.tier | 0, free: true, open: false, t: 0, _s: 0 }); break;
      case 'used': applyUsed(G, d); break;
      case 'over': netEnd(G, d.r); break;
      case 'rev': revivePlayer(G, 0.5); break;
    }
  };
  // en gjest overtar som vert når verten faller fra: dukkene blir ekte fiender og simuleringen kjører videre hos oss
  C.promote = (G, others) => {
    if (host) return; host = true; C.role = 'host'; G.net = 'host';
    C.remotes.clear(); for (const o of others) C.addRemote(o.id, o.name);
    C.deadIds.clear(); C.out.length = 0; C.snapT = 0; C.overSent = false;
    for (const e of G.enemies) {
      if (e.dead || !e.puppet) continue;
      e.puppet = false; e.spd = e.hspd; e.dmg = e.hdmg; e.cd = 0.6 + G.rng() * 1.2; e.cd2 = 0; e.stT = 0; e.st = 'move'; e.vx = e.vz = 0; e.init = true;
      if (e.boss) e.p2 = e.hp < e.max * 0.5;
    }
    for (const c of G.chests) c._s = undefined; for (const s of G.shrines) s._s = undefined;
    G.goNext = false; G.credits = Math.max(G.credits || 0, 60);
  };
  return C;
}
