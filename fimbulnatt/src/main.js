import { VERSION, BUILT } from './core/version.js';
import { admAct, admOK } from './game/admin.js';
import { initInput, In, consume, clearPressed } from './core/input.js';
import { initAudio, setVol, setMix, setMusVol, setSfxVol, sfx, sfxAt, audioFrame } from './core/audio.js';
import { load as loadMeta, save as saveMeta, M, defaultMeta } from './core/save.js';
import { SCROLL_SLOTS } from './data/scrolls.js';
import { newRun, step, pickCard, forfeit, victoryEnd, victoryContinue, DT, newRunSeed, recalc, grantItem, startCase, solidAt, spawnEnemy } from './game/sim.js';
import { makeCoop } from './game/coop.js';
import { createView, loadModels } from './render/view.js';
import { createUI } from './ui/ui.js';
import { SMIA, PRESTIGE, pactOpen, PACTS, SHRINES, ENEMIES, BOSSES } from './data/defs.js';
import { SURVIVORS } from './data/survivors.js';
import { dateKey, dailyHero, dailySeed } from './game/meta2.js';
import { unlockedChapters } from './data/story.js';
import { createRecorder, qin, pack, canPack, dailyOpts, replayDaily } from './game/replay.js';
import { STAGES, DIFFS } from './data/stages.js';
import { createNet, cleanName, roomCode, MAX_PLAYERS } from './net/net.js';

const q = new URLSearchParams(location.search);
const boot = document.getElementById('boot');
function fail(msg) { const s = boot && boot.querySelector('.bs'); if (s) s.textContent = 'Feil: ' + msg; console.error(msg); }
addEventListener('error', e => fail(e.message));
addEventListener('unhandledrejection', e => fail(e.reason && e.reason.message || e.reason));

(async function main() {
  loadMeta();
  const meta = () => M(); // lagringen kan byttes ut når skyen svarer, så alltid hent på nytt
  initInput();
  let manifest = { models: {} };
  try { manifest = await (await fetch('fimbulnatt/assets/manifest.json?v=91')).json(); } catch (e) { console.warn('manifest mangler'); }
  const models = await loadModels('fimbulnatt/assets/', manifest).catch(() => ({}));
  const view = createView(document.getElementById('gl'), models);
  addEventListener('resize', () => view.resize());

  let mode = 'title', G = null, menuG = null, acc = 0, ended = false, endAt = 0, prevBest = 0, last = performance.now(), lastMenuDraw = 0, lastDraw = 0, mapsOpen = false;
  let selHero = meta().lastHero && SURVIVORS[meta().lastHero] ? meta().lastHero : 'commando';
  const s2a = () => document.getElementById('s2aBtn');
  const showS2A = on => { const b = s2a(); if (b) b.style.display = on ? '' : 'none'; };
  const lockOn = () => { if (In.touch || In.locked) return; try { const gl = document.getElementById('gl'); let r; try { r = gl.requestPointerLock({ unadjustedMovement: true }); } catch (e) { r = gl.requestPointerLock(); } if (r && r.catch) r.catch(() => { if (!In.locked) { try { const r2 = gl.requestPointerLock(); if (r2 && r2.catch) r2.catch(() => {}); } catch (e2) { /* ingen låsing */ } } }); } catch (e) { /* ingen låsing */ } };
  const lockOff = () => { if (document.pointerLockElement) document.exitPointerLock(); };

  const lockHint = document.createElement('div'); lockHint.id = 'lockhint'; lockHint.textContent = 'Klikk i spillet for å styre med musen'; lockHint.style.display = 'none'; document.body.appendChild(lockHint);
  In.gameOn = () => mode === 'play';
  In.onGameClick = lockOn;
  In.onLockChange = locked => { if (locked) lockHint.style.display = 'none'; if (!locked && mode === 'play' && !In.touch) { mode = 'pause'; ui.pause(G); } };

  const menuWorld = () => {
    const m = meta(); if (!SURVIVORS[selHero]) selHero = 'commando';
    menuG = newRun(1, selHero, m, { diff: m.diff }); view.setHero(selHero); view.buildWorld(menuG); view.menuOrbit(true);
  };
  let REC = null, scr = 'main', selOpts = {}, MP = null, mpSearching = false, mpTimer = 0, mpMsg = '';
  const net = createNet();
  const myPid = () => net.isHost() ? 'host' : net.id;
  const pname = () => { try { return localStorage.getItem('fn_pname') || ''; } catch (e) { return ''; } };
  // felles radbygger for topplistene (full visning og miniliste på startskjermen)
  function lbRows(all, tab, me, key) {
    const fm = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), rows = [];
    // kills og spilletid (minutter) vises ved siden av resultatet; eldre rader uten kills viser bare minutter
    const ex = (k, t, tot) => { const p = []; if (k > 0) p.push(k.toLocaleString('nb-NO') + (tot ? ' drepte totalt' : ' drepte')); if (t > 0) p.push(Math.max(1, Math.round(t / 60)).toLocaleString('nb-NO') + ' min' + (tot ? ' spilt' : '')); return p.join(' · '); };
    for (const o of all) {
      const l = o.lb, self = !!me && o.username === me || o.username === 'Du';
      if (tab === 'daily' && l.daily && l.daily.date === key) rows.push({ name: o.username, hero: l.daily.hero, n: l.daily.score, v: l.daily.score.toLocaleString('nb-NO') + ' p', x: ex(l.daily.kills, l.daily.t), me: self });
      else if (tab === 'endless' && l.endless && l.endless.score > 0) rows.push({ name: o.username, hero: l.endless.hero, n: l.endless.score, v: l.endless.score.toLocaleString('nb-NO') + ' p', x: ex(l.endless.kills, l.endless.t), me: self });
      else if (tab === 'time' && l.bestTime > 0) rows.push({ name: o.username, hero: l.bestHero || '', n: -l.bestTime, v: fm(l.bestTime), x: ex(l.bestKills, 0), me: self });
      else if (tab === 'kills' && l.topKills && l.topKills.kills > 0) rows.push({ name: o.username, hero: l.topKills.hero, n: l.topKills.kills, v: l.topKills.kills.toLocaleString('nb-NO') + ' drepte', x: ex(0, l.topKills.t), me: self });
      else if (tab === 'tot' && l.totKills > 0) rows.push({ name: o.username, hero: '', n: l.totKills, v: l.totKills.toLocaleString('nb-NO') + ' drepte', x: l.totTime > 0 ? ex(0, l.totTime, true) : '', me: self });
      else if (tab === 'wins' && l.wins > 0) rows.push({ name: o.username, hero: '', n: l.wins, v: l.wins + ' seire', x: ex(l.totKills, l.totTime, true), me: self });
    }
    return rows.sort((a, b) => b.n - a.n);
  }
  const MINI = { tab: 'kills', all: null, at: 0, loading: false, err: '' };
  function miniLb(tab) {
    if (tab) MINI.tab = tab;
    const draw = () => { if (scr === 'main') ui.miniLb({ tab: MINI.tab, loading: MINI.loading, err: MINI.err, rows: MINI.all ? lbRows(MINI.all, MINI.tab, window.S2A && S2A.username || '', dateKey()).slice(0, 10) : [] }); };
    draw();
    if (MINI.all && Date.now() - MINI.at < 60000) return;
    if (MINI.loading) return;
    MINI.loading = true; MINI.err = ''; draw();
    fetch('https://hxhuyolaviqrfpherhtg.supabase.co/rest/v1/saves?select=username,lb:fimbulnatt-%3Elb&limit=1000', { headers: { apikey: 'sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja' } }).then(r => { if (!r.ok) throw new Error('status ' + r.status); return r.json(); }).then(list => {
      const me = window.S2A && S2A.username || '', all = (list || []).filter(o => o && o.lb), mine = meta().lb;
      if (mine && !all.some(o => o.username === me)) all.push({ username: me || 'Du', lb: mine });
      MINI.all = all; MINI.at = Date.now(); MINI.loading = false; draw();
    }).catch(() => { MINI.loading = false; MINI.err = 'Fikk ikke kontakt med topplisten.'; draw(); });
  }
  const showTitle = () => { mode = 'title'; scr = 'main'; view.menuShift = -3.0; ui.showHud(false); showS2A(true); ui.title(meta(), selHero); miniLb(); };
  const render = () => {
    if (scr === 'main') { ui.title(meta(), selHero); miniLb(); }
    else if (scr === 'select') ui.select(meta(), selHero, selOpts);
    else if (scr === 'mp') ui.mp({ name: pname() || (window.S2A && S2A.username) || 'Spiller', rooms: net.rooms, searching: mpSearching, msg: mpMsg });
    else if (scr === 'lobby' && MP) { const me = MP.players.find(p => p.id === myPid()) || { ready: false }; ui.lobby(meta(), { isHost: MP.role === 'host', code: MP.code, players: MP.players.map(p => ({ ...p, me: p.id === myPid() })), me, diff: MP.diff, map: MP.map, phase: MP.phase, pacts: MP.role === 'host' ? Object.keys(activePacts()) : (MP.pacts || []), msg: mpMsg }); }
  };
  const openSelect = o => { scr = 'select'; selOpts = o || {}; view.menuShift = 0; render(); };
  const mapName = id => (id && STAGES[id] ? STAGES[id].name : 'Tilfeldig løp');
  const activePacts = () => { const m = meta(), o = {}; for (const k in PACTS) if (m.pacts && m.pacts[k] && pactOpen(m, k)) o[k] = true; return o; };
  const stView = () => ({ players: MP.players.map(p => ({ id: p.id, name: p.name, hero: p.hero, ready: !!p.ready, host: !!p.host })), diff: MP.diff, map: MP.map, phase: MP.phase, pacts: MP.role === 'host' ? Object.keys(activePacts()) : (MP.pacts || []) });
  const bcast = () => {
    if (!MP || MP.role !== 'host') return;
    net.locked = MP.phase === 'play'; net.send({ k: 'st', ...stView() });
    net.announce({ n: MP.players.length, full: MP.players.length >= MAX_PLAYERS || MP.phase === 'play', diff: DIFFS[MP.diff] ? DIFFS[MP.diff].name : '', map: mapName(MP.map) });
  };
  const showLobby = () => { scr = 'lobby'; mode = 'title'; view.menuShift = -3.0; ui.showHud(false); showS2A(true); render(); };
  const toMpScreen = msg => { net.reset(); MP = null; mpMsg = msg || ''; scr = 'mp'; mode = 'title'; showS2A(true); view.menuShift = -3.0; render(); H.mpSearch(true); };
  const mates = new Map(); // id -> siste melding fra lagkamerat
  const teamEl = document.createElement('div'); teamEl.id = 'team'; teamEl.style.display = 'none'; document.body.appendChild(teamEl);
  const setGhostMsg = (d, id) => {
    if (!G || mode === 'title' || mode === 'end' || !MP) return;
    mates.set(id, { d, t: performance.now() });
    view.ghostState(id, { x: d.x, y: d.y, z: d.z, fx: d.fx, fz: d.fz, hp: d.hp, sp: d.sp, gr: d.gr, same: !!G.stage && d.st === G.stage.id });
  };
  let teamT = 0;
  const updateTeam = now => {
    if (now - teamT < 250) return; teamT = now;
    if (!MP || mode === 'title' || mode === 'end') { teamEl.style.display = 'none'; return; }
    const rows = MP.players.filter(p => p.id !== myPid()).map(p => {
      const m = mates.get(p.id), age = m ? now - m.t : 1e9, d = m && m.d;
      const same = d && G && G.stage && d.st === G.stage.id && age < 4000;
      if (m && age >= 4000 && d.st !== 'x') view.ghostState(p.id, { ...d, x: d.x, y: d.y, z: d.z, same: false });
      const dead = d && d.st === 'x', hp = d && !dead ? Math.max(0, Math.min(1, d.hp)) : 0;
      const status = !m ? 'kobler til' : dead ? 'død' : age >= 4000 ? 'frakoblet' : same ? '' : 'annen bane';
      const nm = String(p.name).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      return `<div class="tm"><div class="tn">${nm}<span>${status}</span></div><div class="tb"><i style="width:${hp * 100}%"></i></div></div>`;
    });
    teamEl.innerHTML = rows.join(''); teamEl.style.display = rows.length ? '' : 'none';
  };

  // ---------- flerspiller: chat, pinger, tilskuer ----------
  const mk = (id, cls) => { const el = document.createElement('div'); el.id = id; if (cls) el.className = cls; document.body.appendChild(el); return el; };
  const chatLog = mk('chatlog'), chatIn = mk('chatin'), specEl = mk('spec'), fpsEl = mk('fps'), verEl = mk('ver');
  verEl.textContent = 'Fimbulnatt ' + VERSION + ' \u00B7 ' + BUILT;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PCOL = ['#ffd86a', '#9ad8ff', '#ff9a8a', '#a8f0a0'];
  const chatLines = [];
  function chatAdd(name, text, sys) {
    chatLines.push({ n: name, t: text, sys: !!sys, at: performance.now() }); if (chatLines.length > 7) chatLines.shift(); chatDraw(performance.now());
  }
  function chatDraw(now) {
    const vis = chatLines.filter(l => now - l.at < 14000 || chatState);
    chatLog.innerHTML = vis.map(l => `<div class="${l.sys ? 'sys' : ''}" style="opacity:${chatState || now - l.at < 11000 ? 1 : 0}"><b>${esc(l.n)}</b>${esc(l.t)}</div>`).join('');
  }
  let chatState = null;
  const chatPaint = () => { chatIn.innerHTML = esc(chatState ? chatState.t : '') + '<i></i>'; };
  function chatOpen() { if (chatState || !MP) return; chatState = { t: '' }; for (const k in In.keys) In.keys[k] = false; chatIn.style.display = 'block'; chatPaint(); chatDraw(performance.now()); }
  function chatClose(send) {
    const t = chatState ? chatState.t.trim() : ''; chatState = null; chatIn.style.display = 'none';
    if (send && t && MP) { chatAdd(myName(), t); net.send({ k: 'chat', n: myName(), t }); }
    chatDraw(performance.now());
  }
  const myName = () => { const me = MP && MP.players.find(p => p.id === myPid()); return me ? me.name : 'Spiller'; };
  addEventListener('keydown', e => {
    if (!chatState) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.key === 'Enter') chatClose(true); else if (e.key === 'Escape') chatClose(false);
    else if (e.key === 'Backspace') chatState.t = chatState.t.slice(0, -1);
    else if (e.key.length === 1 && chatState.t.length < 120) chatState.t += e.key;
    chatPaint();
  }, true);
  addEventListener('keyup', e => { if (chatState) { e.stopImmediatePropagation(); } }, true);

  const pings = [];
  function pingAdd(d, mine) {
    const pc = PCOL[Math.max(0, MP ? MP.players.findIndex(p => p.id === d.id) : 0) % PCOL.length];
    const el = mk('', 'ping'); el.style.setProperty('--pc', pc);
    pings.push({ x: +d.x, y: +d.y, z: +d.z, n: String(d.n || ''), l: String(d.l || ''), at: performance.now(), el });
    if (pings.length > 8) { const o = pings.shift(); o.el.remove(); }
    sfx('tick'); if (!mine) chatAdd(d.n, 'markerte ' + (d.l || 'et sted'), true);
  }
  function pingUpdate(now) {
    for (let i = pings.length - 1; i >= 0; i--) {
      const q = pings[i], age = now - q.at;
      if (age > 8000 || mode === 'title' || mode === 'end') { q.el.remove(); pings.splice(i, 1); continue; }
      const s = view.project(q.x, q.y + 1.5, q.z), dist = Math.hypot(q.x - G.p.x, q.z - G.p.z);
      let sx = s.x, sy = s.y; const m = 50;
      if (s.behind) { sx = innerWidth - sx; sy = innerHeight - m; }
      sx = Math.max(m, Math.min(innerWidth - m, sx)); sy = Math.max(70, Math.min(innerHeight - 90, sy));
      q.el.style.transform = `translate(${sx - 30}px,${sy - 30}px)`; q.el.style.opacity = age > 6500 ? Math.max(0, (8000 - age) / 1500) : 1;
      q.el.innerHTML = `<div>${esc(q.n)}${q.l ? ' &middot; ' + esc(q.l) : ''}</div><div>${Math.round(dist)} m</div>`;
    }
  }
  function pingMake() {
    if (!MP || !G || G.p.dead && !view.spec) return;
    const c = view.camRay(G); let best = null, bt = 1e9;
    const consider = (x, y, z, label, rad) => {
      const rx = x - c.ox, ry = y - c.oy, rz = z - c.oz, t = rx * c.dx + ry * c.dy + rz * c.dz; if (t < 2 || t > 160) return;
      const px = rx - c.dx * t, py = ry - c.dy * t, pz = rz - c.dz * t; if (Math.hypot(px, py, pz) > rad) return;
      if (t < bt) { bt = t; best = { x, y, z, l: label }; }
    };
    for (const k of G.chests) if (!k.open) consider(k.x, k.y + 0.8, k.z, 'Kiste', 2.2);
    for (const k of G.shrines) if (!k.used) consider(k.x, k.y + 1, k.z, SHRINES[k.kind] ? SHRINES[k.kind].name : 'Skrin', 2.4);
    if (G.tp && G.tp.state !== 'none') consider(G.tp.x, G.tp.y + 1, G.tp.z, 'Teleporter', 4);
    for (const e of G.enemies) if (!e.dead && (e.elite || e.boss)) consider(e.x, e.y + e.h * 0.5, e.z, e.boss ? 'Boss' : 'Elite', 2.6);
    for (const m of G.mates || []) if (m.dead) consider(m.x, m.y + 0.8, m.z, 'Trenger hjelp', 2.2);
    for (const k of G.pickups || []) if (k.kind === 'item' || k.kind === 'chest') consider(k.x, (k.y || 0) + 0.6, k.z, 'Gjenstand', 1.6);
    if (!best) { let x = c.ox, y = c.oy, z = c.oz, hit = false; for (let i = 0; i < 170; i++) { x += c.dx; y += c.dy; z += c.dz; if (solidAt(G, x, y, z)) { hit = true; break; } } best = { x: x - c.dx * 0.6, y: y - c.dy * 0.6, z: z - c.dz * 0.6, l: hit ? 'Hit' : 'Hit' }; }
    const d = { k: 'ping', id: myPid(), n: myName(), x: +best.x.toFixed(1), y: +best.y.toFixed(1), z: +best.z.toFixed(1), l: best.l };
    pingAdd(d, true); net.send(d);
  }

  let specId = null, chatT = 0;
  function specUpdate(now) {
    if (!MP || !G || !G.p.dead || mode === 'end' || mode === 'title') { specId = null; view.spec = null; specEl.style.display = 'none'; return; }
    const live = MP.players.filter(p => { if (p.id === myPid()) return false; const m = mates.get(p.id); return m && now - m.t < 3000 && m.d.hp > 0 && m.d.st !== 'x' && G.stage && m.d.st === G.stage.id; });
    if (!live.length) { specId = null; view.spec = null; specEl.innerHTML = 'Alle lagkameratene er nede<small>Du står opp igjen på neste bane, eller hvis noen gjenoppliver deg</small>'; specEl.style.display = 'block'; return; }
    if (In.pressed.m1 || In.pressed.m2 || In.pressed.q) {
      const i = Math.max(0, live.findIndex(p => p.id === specId)), dir = In.pressed.m2 ? -1 : 1;
      specId = live[(i + dir + live.length) % live.length].id; In.pressed.m1 = In.pressed.m2 = In.pressed.q = false;
    }
    if (!specId || !live.some(p => p.id === specId)) specId = live[0].id;
    const pl = live.find(p => p.id === specId), pos = view.ghostPos(specId);
    view.spec = pos; specEl.innerHTML = `Du ser på ${esc(pl.name)}<small>Venstre museknapp: neste &middot; Høyre: forrige</small>`; specEl.style.display = 'block';
  }
  function matesUpdate(now) {
    if (!G) return; if (!MP) { G.mates = []; return; }
    if (G.revDone) { revSup.set(G.revDone, now + 2500); G.revDone = null; }
    const out = [];
    for (const pl of MP.players) {
      if (pl.id === myPid()) continue; const m = mates.get(pl.id); if (!m) continue; const d = m.d;
      if (now - m.t < 2500 && d.hp <= 0 && d.st !== 'x' && G.stage && d.st === G.stage.id && (revSup.get(pl.id) || 0) < now) out.push({ id: pl.id, name: pl.name, x: d.x, y: d.y, z: d.z, dead: true });
    }
    G.mates = out;
  }
  const revSup = new Map();
  let fpsT = 0, fpsN = 0;
  function fpsUpdate(dtMs) {
    if (!meta().settings.fps) { fpsEl.style.display = 'none'; return; }
    fpsT += dtMs; fpsN++; if (fpsT >= 500) { fpsEl.textContent = Math.round(fpsN * 1000 / fpsT) + ' fps · kvalitet ' + ['høy', 'middels', 'lav', 'svært lav'][view.quality || 0]; fpsEl.style.display = 'block'; fpsT = 0; fpsN = 0; }
  }

  // vertsbytte: faller verten fra, overtar første gjest, og de andre kobler seg til den
  let migrating = false, rebuildGhosts = false;
  async function migrate() {
    if (migrating || !MP) return; migrating = true;
    const cands = MP.players.filter(p => !p.host).map(p => p.id);
    mates.delete('host'); chatAdd('Spillet', 'Verten forsvant. Velger ny vert ...', true); ui.toast('Flerspiller', 'Verten forsvant. Velger ny vert ...', '#ffd86a');
    for (const id of cands) {
      if (id === net.id) { promoteSelf(); migrating = false; return; }
      const ok = await net.rehome(id, myName());
      if (ok) { migrating = false; rebuildGhosts = true; const np = MP.players.find(p => p.id === id); chatAdd('Spillet', 'Ny vert: ' + (np ? np.name : 'ukjent'), true); return; }
    }
    migrating = false; ui.toast('Flerspiller', 'Fant ingen ny vert. Runden avsluttes.', '#ff8a7a'); view.setGhosts([]); net.reset(); if (G) forfeit(G); MP = null;
  }
  function promoteSelf() {
    const others = MP.players.filter(p => !p.host && p.id !== net.id);
    net.becomeHost(others.map(o => o.id));
    const me = MP.players.find(p => p.id === net.id); MP.players = MP.players.filter(p => !p.host && p.id !== net.id); if (me) { me.id = 'host'; me.host = true; MP.players.unshift(me); }
    MP.role = 'host'; MP.phase = 'play';
    if (G && G.coop) G.coop.promote(G, others.map(o => ({ id: o.id, name: o.name })));
    chatAdd('Spillet', 'Du er ny vert', true); ui.toast('Flerspiller', 'Du er ny vert', '#7ee0a0');
    rebuildGhosts = true; view.setGhosts(MP.players.filter(p => p.id !== myPid()).map(p => ({ id: p.id, name: p.name, hero: p.hero })));
  }

  net.on = (k, a, b) => {
    if (k === 'error') { if (scr === 'mp') { mpMsg = String(a); ui.mpMsg(mpMsg); } else if (MP) { if (mode === 'play') ui.toast('Flerspiller', String(a), '#ff8a7a'); else toMpScreen(String(a)); } return; }
    if (k === 'open') {
      if (net.isHost()) {
        MP = { role: 'host', code: roomCode(a), players: [{ id: 'host', name: cleanName(pname() || (window.S2A && S2A.username)), hero: selHero, ready: false, host: true }], diff: meta().diff, map: meta().pickStage || '', phase: 'lobby' };
        mpMsg = ''; net.browse(false); bcast(); showLobby();
      } else { mpMsg = 'Tilkoblet. Venter på lobbyen ...'; ui.mpMsg(mpMsg); }
      return;
    }
    if (!MP && !net.isHost() && k !== 'msg') return;
    if (net.isHost() && MP) {
      if (k === 'join') {
        if (MP.phase === 'play' && MP.players.some(p => p.id === a)) { if (G && G.coop && !G.coop.remotes.has(a)) G.coop.addRemote(a, b); net.send({ k: 'st', ...stView() }); bcast(); if (G) setTimeout(() => G && G.coop && net.send({ k: 'chat', n: 'Spillet', t: b + ' er tilbake i spillet' }), 300); return; }
        MP.players.push({ id: a, name: b, hero: 'commando', ready: false }); bcast(); if (scr === 'lobby') render();
      }
      else if (k === 'leave') { if (G && G.coop) G.coop.drop(a); MP.players = MP.players.filter(p => p.id !== a); net.send({ k: 'gone', id: a }); view.ghostDrop && view.ghostDrop(a); bcast(); if (scr === 'lobby') render(); }
      else if (k === 'msg') {
        const d = a, pl = MP.players.find(p => p.id === b); if (!pl) return;
        if (d.k === 'me') { if (SURVIVORS[d.hero]) pl.hero = d.hero; pl.ready = !!d.ready; bcast(); if (scr === 'lobby') render(); }
        else if (d.k === 'p') { net.send({ ...d, id: b }, { except: b, transient: true }); setGhostMsg(d, b); if (G && G.coop) G.coop.pos(b, d); }
        else if (d.k === 'chat') { const t = String(d.t || '').slice(0, 120), n = cleanName(pl.name); net.send({ k: 'chat', n, t }, { except: b }); chatAdd(n, t); sfx('tick'); }
        else if (d.k === 'ping' && isFinite(d.x) && isFinite(d.z)) { const o = { k: 'ping', id: b, n: cleanName(pl.name), x: +d.x, y: +d.y || 0, z: +d.z, l: String(d.l || '').slice(0, 16) }; net.send(o, { except: b }); if (G && mode !== 'title') pingAdd(o, false); }
        else if (G && G.coop && mode !== 'title' && mode !== 'end') G.coop.hostMsg(G, b, d);
      }
      return;
    }
    if (k === 'msg') {
      const d = a;
      if (d.k === 'deny') { toMpScreen(d.why || 'Kunne ikke bli med.'); }
      else if (d.k === 'st' && Array.isArray(d.players)) {
        const first = !MP;
        MP = { role: 'guest', code: MP ? MP.code : roomCode(b), players: d.players.slice(0, MAX_PLAYERS).map(p => ({ id: String(p.id), name: cleanName(p.name), hero: SURVIVORS[p.hero] ? p.hero : 'commando', ready: !!p.ready, host: !!p.host })), diff: DIFFS[d.diff] ? d.diff : 'rainstorm', map: STAGES[d.map] ? d.map : '', phase: d.phase === 'play' ? 'play' : 'lobby', pacts: Array.isArray(d.pacts) ? d.pacts.filter(k => PACTS[k]).slice(0, 12) : [] };
        if (rebuildGhosts && G && (mode === 'play' || mode === 'levelup' || mode === 'pause')) { rebuildGhosts = false; view.setGhosts(MP.players.filter(p => p.id !== myPid()).map(p => ({ id: p.id, name: p.name, hero: p.hero }))); }
        if (first) { net.browse(false); net.send({ k: 'me', hero: selHero, ready: false }); showLobby(); } else if (scr === 'lobby') render();
      } else if (d.k === 'go' && MP) { MP.phase = 'play'; startRun(selHero, { seed: d.seed >>> 0, diff: DIFFS[d.diff] ? d.diff : 'rainstorm', map: STAGES[d.map] ? d.map : '', pacts: Object.fromEntries(Object.keys(d.pacts || {}).filter(k => PACTS[k]).map(k => [k, true])) }); }
      else if (d.k === 'p' && d.id) setGhostMsg(d, String(d.id));
      else if (d.k === 'gone') view.ghostDrop && view.ghostDrop(String(d.id));
      else if (d.k === 'chat') { chatAdd(String(d.n || '').slice(0, 16), String(d.t || '').slice(0, 120), d.n === 'Spillet'); if (d.n !== 'Spillet') sfx('tick'); }
      else if (d.k === 'ping' && isFinite(d.x) && isFinite(d.z) && G && mode !== 'title' && mode !== 'end') pingAdd({ k: 'ping', id: d.id, n: String(d.n || '').slice(0, 16), x: +d.x, y: +d.y || 0, z: +d.z, l: String(d.l || '').slice(0, 16) }, false);
      else if (G && G.coop && G.net === 'guest' && (mode === 'play' || mode === 'levelup' || mode === 'pause')) G.coop.guestMsg(G, d);
    } else if (k === 'closed') {
      if (mode === 'play' || mode === 'levelup' || mode === 'pause') migrate();
      else toMpScreen('Verten forlot lobbyen.');
    }
  };

  // Bekrefter daglige resultater ved å spille av innsendte opptak (samme deterministiske simulering som spillet).
  async function verifyDaily(st, tok, key) {
    const show = () => { if (tok === H._lbTok && scr === 'main') ui.lb(meta(), st); };
    for (const r of st.rows) {
      if (r.ver !== 'wait') continue;
      if (tok !== H._lbTok || scr !== 'main') return;
      r.ver = 'run'; show();
      try {
        let rp = null;
        if (r.me) { const mm = meta(); rp = mm.rp && mm.rp.daily; }
        if (!rp) {
          const resp = await fetch('https://hxhuyolaviqrfpherhtg.supabase.co/rest/v1/saves?select=rp:fimbulnatt-%3Erp&username=eq.' + encodeURIComponent(r.name), { headers: { apikey: 'sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja' } });
          const j = resp.ok ? await resp.json() : [];
          rp = j[0] && j[0].rp && j[0].rp.daily;
        }
        if (!rp || rp.date !== key || rp.hero !== r.hero || rp.score !== r.n || typeof rp.d !== 'string') { r.ver = 'no'; r.why = rp ? 'opptaket passer ikke resultatet' : 'ingen opptak'; }
        else {
          const out = await replayDaily(rp);
          if (out && out.score === r.n && out.hero === r.hero) r.ver = 'ok'; else { r.ver = 'no'; r.why = 'avspilling ga ' + (out ? out.score : 'ingenting'); }
        }
      } catch (e) { r.ver = 'no'; r.why = 'kunne ikke spilles av'; }
      show();
    }
    if (tok !== H._lbTok) return;
    const rank = x => x.ver === 'ok' ? 0 : x.ver === 'no' ? 1 : 2;
    st.rows = st.rows.map((r, i) => [r, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]); st.done = true; show();
  }

  const H = {
    selectHero(id) { selHero = id; meta().lastHero = id; saveMeta(); if (menuG) { menuG = newRun(1, id, meta(), { diff: meta().diff }); } view.setHero(id); render(); },
    setDiff(id) { meta().diff = id; saveMeta(); sfx('ui'); render(); },
    setMap(id) { meta().pickStage = id || null; saveMeta(); sfx('ui'); render(); },
    refresh() { render(); },
    menu(k) {
      sfx('ui');
      if (k === 'solo') openSelect({}); else if (k === 'multi') { scr = 'mp'; mpMsg = ''; view.menuShift = -3.0; render(); H.mpSearch(true); }
      else if (k === 'quests') ui.quests(meta()); else if (k === 'log') ui.log(meta()); else if (k === 'lb') H.lb('kills');
      else if (k === 'lab') H.smia(); else if (k === 'help') H.help(); else if (k === 'set') H.settings(); else if (k === 'hub') location.href = 'index.html';
    },
    back() { sfx('ui'); if (scr === 'select' && selOpts.lobby && MP) { showLobby(); return; } if (scr === 'mp') { net.browse(false); net.reset(); } showTitle(); },
    go() {
      if (!(selOpts.lobby ? false : meta().mode === 'daily') && !meta().unlockedHeroes.includes(selHero)) return;
      if (selOpts.lobby && MP) { const me = MP.players.find(p => p.id === myPid()); if (me) { me.hero = selHero; me.ready = false; } if (MP.role === 'host') bcast(); else net.send({ k: 'me', hero: selHero, ready: false }); showLobby(); return; }
      H.start();
    },
    // flerspiller
    mpSearch(quiet) {
      mpSearching = true; clearTimeout(mpTimer); if (!quiet) sfx('ui'); ui.mpRooms([], true);
      net.browse(true, list => { if (scr === 'mp') ui.mpRooms(list, false); });
      mpTimer = setTimeout(() => { mpSearching = false; if (scr === 'mp') ui.mpRooms(net.rooms, false); }, 6000);
    },
    mpHost(name) { try { localStorage.setItem('fn_pname', cleanName(name)); } catch (e) { /* ok */ } sfx('ui'); mpMsg = 'Oppretter lobby ...'; ui.mpMsg(mpMsg); net.host(cleanName(name), { diff: DIFFS[meta().diff] ? DIFFS[meta().diff].name : '', map: mapName(meta().pickStage) }); },
    mpJoin(code, name) { if (!code) { ui.mpMsg('Skriv inn en romkode eller velg et åpent spill.'); return; } try { localStorage.setItem('fn_pname', cleanName(name)); } catch (e) { /* ok */ } sfx('ui'); mpMsg = 'Kobler til ...'; ui.mpMsg(mpMsg); net.join(code, cleanName(name)); },
    mpLeave() { sfx('ui'); net.reset(); MP = null; view.setGhosts([]); scr = 'mp'; mpMsg = ''; render(); H.mpSearch(true); },
    lbPick() { sfx('ui'); openSelect({ lobby: true }); },
    lbReady() {
      if (!MP) return; const me = MP.players.find(p => p.id === myPid()); if (!me) return; me.ready = !me.ready; sfx('ui');
      if (MP.role === 'host') bcast(); else net.send({ k: 'me', hero: me.hero, ready: me.ready }); render();
    },
    lbPact(k) { if (!MP || MP.role !== 'host' || !PACTS[k] || !pactOpen(meta(), k)) return; const m = meta(); m.pacts = m.pacts || {}; m.pacts[k] = !m.pacts[k]; saveMeta(); sfx('ui'); bcast(); render(); },
    lbDiff(id) { if (!MP || MP.role !== 'host' || !DIFFS[id]) return; MP.diff = id; sfx('ui'); bcast(); render(); },
    lbMap(id) { if (!MP || MP.role !== 'host') return; MP.map = id || ''; sfx('ui'); bcast(); render(); },
    lbStart() {
      if (!MP || MP.role !== 'host' || MP.phase !== 'lobby' || !MP.players.every(p => p.ready || p.host)) return;
      const seed = newRunSeed(); MP.phase = 'play'; bcast(); net.send({ k: 'go', seed, diff: MP.diff, map: MP.map, pacts: activePacts() });
      MP.players.forEach(p => { p.ready = false; });
      initAudio(meta().settings.vol, meta().settings.mus, meta().settings.sfx); startRun(MP.players[0].hero, { seed, diff: MP.diff, map: MP.map, pacts: activePacts() });
    },
    setAlt(hero, slot, v) { const m = meta(); m.alts = m.alts || {}; (m.alts[hero] = m.alts[hero] || {})[slot] = v; saveMeta(); sfx('ui'); render(); },
    setMode(k) { const m = meta(); m.mode = k; saveMeta(); sfx('ui'); view.setHero(k === 'daily' ? dailyHero() : selHero); render(); },
    start() {
      const m = meta(), md = m.mode || 'std'; initAudio(m.settings.vol, m.settings.mus, m.settings.sfx); sfx('ui');
      if (md === 'daily') { const key = dateKey(); startRun(dailyHero(key), { seed: dailySeed(key), diff: 'rainstorm', map: '', daily: key }); return; }
      if (!m.unlockedHeroes.includes(selHero)) return;
      if (md === 'endless') { startRun(selHero, { seed: newRunSeed(), diff: m.diff, map: m.pickStage, endless: true }); return; }
      startRun(selHero);
    },
    miniLb(tab) { miniLb(tab); },
    lb(tab) {
      const st = { tab, rows: [], loading: true, user: window.S2A && S2A.username || '' }, tok = H._lbTok = (H._lbTok || 0) + 1, key = dateKey();
      ui.lb(meta(), st);
      const url = 'https://hxhuyolaviqrfpherhtg.supabase.co/rest/v1/saves?select=username,lb:fimbulnatt-%3Elb&limit=1000';
      fetch(url, { headers: { apikey: 'sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja' } }).then(r => { if (!r.ok) throw new Error('status ' + r.status); return r.json(); }).then(list => {
        if (tok !== H._lbTok || scr !== 'main') return;
        const mine = meta().lb, me = st.user, all = (list || []).filter(o => o && o.lb);
        if (mine && !all.some(o => o.username === me)) all.push({ username: me || 'Du', lb: mine });
        const rows = lbRows(all, tab, me, key);
        st.rows = rows.slice(0, 50); st.loading = false;
        if (tab === 'daily') { st.rows.forEach((r, i) => { r.ver = i < 12 ? 'wait' : 'skip'; }); ui.lb(meta(), st); verifyDaily(st, tok, key); } else ui.lb(meta(), st);
      }).catch(() => { if (tok !== H._lbTok) return; st.loading = false; st.err = 'Fikk ikke kontakt med topplisten. Prøv igjen senere.'; ui.lb(meta(), st); });
    },
    smia() { ui.smia(meta()); }, help() { ui.help(); },
    pacts() { ui.pacts(meta()); }, togglePact(id) { const m = meta(); if (!pactOpen(m, id)) return; m.pacts = m.pacts || {}; m.pacts[id] = !m.pacts[id]; saveMeta(); sfx('ui'); if (scr === 'select' || scr === 'lobby') render(); else ui.pacts(m); },
    settings(fromPause) { ui.settings(meta()); H._from = fromPause ? 'pause' : 'title'; },
    toTitle() {
      if (H._from === 'pause') { H._from = null; ui.pause(G); return; }
      lockOff(); if (MP) { net.reset(); MP = null; view.setGhosts([]); } menuWorld(); showTitle();
    },
    setSetting(k, v) { meta().settings[k] = v; if (k === 'vol') setVol(v); else if (k === 'mus') setMusVol(v); else if (k === 'sfx') setSfxVol(v); if (k === 'gfx') view.setGfx(v); saveMeta(); },
    reset() { Object.assign(meta(), defaultMeta()); saveMeta(); H._from = null; selHero = 'commando'; H.toTitle(); },
    prestige() { const m = meta(); if (!Object.entries(SMIA).every(([k, d]) => (m.smia[k] || 0) >= d.max) || (m.prestige || 0) >= PRESTIGE.max) return; m.prestige = (m.prestige || 0) + 1; m.dust = Math.floor((m.dust || 0) * 0.5) + PRESTIGE.bonus; m.smia = Object.fromEntries(Object.entries(SMIA).map(([k, d]) => [k, Math.ceil(d.max / 2)])); m.presFix = 1; saveMeta(); sfx('win'); ui.smia(m); },
    buy(id) { const m = meta(), d = SMIA[id], l = m.smia[id] || 0, c = d.cost(l); if (l < d.max && m.dust >= c) { m.dust -= c; m.smia[id] = l + 1; saveMeta(); sfx('chest'); ui.smia(m); } },
    pick(i) { if (!ui.caseReady()) { ui.caseSkip(); return; } if (pickCard(G, i)) { if (REC) REC.pick(i); sfx('ui'); afterCards(); } },
    sheet() { mode = 'pause'; lockOff(); ui.sheet(G); },
    admin(tab) { if (!G || !admOK(G)) return; mode = 'pause'; lockOff(); ui.admin(G, tab); },
    adm(a, v) { if (!G) return; const msg = admAct(G, a, v); handleEvents(); G.ev.length = 0; ui.admin(G, null, msg); sfx('ui'); },
    pauseMenu() { mode = 'pause'; lockOff(); ui.pause(G); },
    victoryEnd() { if (!G || G.state !== 'victory') return; ui.hideScreen(); mode = 'play'; last = performance.now(); acc = 0; clearPressed(); victoryEnd(G); sfx('ui'); },
    victoryGo() { if (!G || G.state !== 'victory') return; ui.hideScreen(); mode = 'play'; In.noLock = false; last = performance.now(); acc = 0; clearPressed(); victoryContinue(G); sfx('ui'); lockOn(); },
    resume() { if (G && G.state === 'victory') return; In.noLock = false; mode = 'play'; ui.hideScreen(); last = performance.now(); clearPressed(); lockOn(); },
    quit() {
      if (MP && MP.role === 'host' && G.coop && G.state === 'play' && [...G.coop.remotes.values()].some(r => r.alive)) { G.coop.overSent = true; net.reset(); view.setGhosts([]); mates.clear(); MP = null; }
      if (REC) REC.forfeit(); forfeit(G); finish();
    },
    again() { if (MP) { toLobby(); return; } H.start(); },
  };
  const ui = createUI(document.getElementById('ui'), H);
  addEventListener('keydown', e => {
    if (mode !== 'title' || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    if (e.key === 'Escape') { const b = document.getElementById('bBack'); if (b) b.click(); }
    else if (scr === 'select' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.target && e.target.tagName === 'SELECT')) {
      const ids = Object.keys(SURVIVORS), i = ids.indexOf(selHero); H.selectHero(ids[(i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length]); e.preventDefault();
    } else if (scr === 'select' && e.key === 'Enter' && document.activeElement && document.activeElement.tagName !== 'BUTTON') { const g = document.getElementById('bGo'); if (g && !g.disabled) g.click(); }
  });

  // adminpanel: Shift+V (fra spillet eller karakterarket); Shift+V igjen lukker det
  addEventListener('keydown', e => {
    if (e.code !== 'KeyV' || !e.shiftKey || e.repeat || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;
    if (!G || (mode !== 'play' && mode !== 'pause')) return;
    e.preventDefault();
    if (!admOK(G)) { ui.toast('Adminpanel', 'Ikke tilgjengelig i flerspiller og daglig utfordring', '#ffd86a'); return; }
    if (mode === 'pause' && document.querySelector('.panel.admin')) H.resume(); else H.admin();
  });

  function autoScrollPick() { // innstilling: velg rulle automatisk når alle plassene er i bruk (laveste nivå først)
    if (!G || G.state !== 'levelup' || G.cardMode !== 'scroll' || !G.cards || !G.cards.length || !meta().settings.autoScroll) return false;
    if (Object.keys(G.scrolls).filter(k => G.scrolls[k] > 0).length < SCROLL_SLOTS) return false;
    let bi = 0; G.cards.forEach((c, i) => { if (c.lvl < G.cards[bi].lvl) bi = i; });
    if (pickCard(G, bi)) { if (REC) REC.pick(bi); sfx('ui'); return true; } return false;
  }
  function afterCards() { if (G.state === 'levelup' && autoScrollPick()) { mode = 'play'; ui.hideScreen(); lockOn(); return; } if (G.state === 'levelup') ui.cards(G); else if (G.state === 'play') { mode = 'play'; ui.hideScreen(); lockOn(); } }

  function toLobby() {
    lockOff(); menuWorld(); if (!MP) { showTitle(); return; }
    MP.players.forEach(p => { p.ready = false; });
    if (MP.role === 'host') { MP.phase = 'lobby'; bcast(); } else net.send({ k: 'me', hero: selHero, ready: false });
    view.setGhosts([]); showLobby();
  }
  let posT = 0;
  function sendPos(final) {
    if (!MP || !G) return; const p = G.p;
    net.send({ k: 'p', id: net.isHost() ? 'host' : undefined, x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), fx: +p.fx.toFixed(2), fz: +p.fz.toFixed(2), hp: final ? 0 : +(p.hp / Math.max(1, p.max)).toFixed(2), vx: +p.vx.toFixed(1), vz: +p.vz.toFixed(1), sp: +Math.min(1.5, Math.hypot(p.vx, p.vz) / 7).toFixed(2), gr: !!p.grounded, st: final ? 'x' : G.stage.id }, { transient: !final });
  }

  function startRun(hero, mo) {
    const m = meta(), mid = mo ? mo.map : m.pickStage, st = mid && STAGES[mid] ? STAGES[mid] : null;
    prevBest = m.stats.bestTime || 0;
    m.pacts = m.pacts || {}; for (const k in m.pacts) if (m.pacts[k] && !pactOpen(m, k)) m.pacts[k] = false;
    REC = null;
    G = mo && mo.daily ? newRun(dailySeed(mo.daily), dailyHero(mo.daily), m, dailyOpts(mo.daily)) : newRun(mo && mo.seed != null ? mo.seed : (q.get('seed') ? +q.get('seed') : newRunSeed()), hero, m, { diff: mo ? mo.diff : m.diff, stage: st ? st.id : null, stageNo: st && st.stage > 0 ? st.stage : 1, pacts: MP ? (mo && mo.pacts) || {} : (mo && mo.daily ? {} : undefined), noPacts: !!(mo && mo.daily), endless: !!(mo && mo.endless), daily: mo && mo.daily || 0, net: MP ? MP.role : null });
    if (G.daily && !MP && canPack()) REC = createRecorder();
    if (MP) { const co = makeCoop(G, MP.role, { send: (m, o) => net.send(m, o), me: myPid }); if (MP.role === 'host') for (const pl of MP.players) if (!pl.host) co.addRemote(pl.id, pl.name); }
    window.__FN.G = G;
    view.menuOrbit(false); view.setHero(hero); view.buildWorld(G); view.menuShift = -3.0;
    mates.clear(); view.setGhosts(MP ? MP.players.filter(p => p.id !== myPid()).map(p => ({ id: p.id, name: p.name, hero: p.hero })) : []); posT = 0;
    ended = false; mode = 'play'; scr = 'play'; acc = 0; clearPressed();
    ui.hideScreen(); ui.showHud(true); ui.hudInit(G); showS2A(false);
    { const t = In.touch || 'ontouchstart' in window; ui.touch(t); document.body.classList.toggle('touch', t); }
    last = performance.now(); lockOn();
  }

  function finish() {
    if (ended === true) return; ended = true; mode = 'end'; lockOff();
    const r = G.result, m = meta(); if (MP) { sendPos(true); view.setGhosts([]); mates.clear(); }
    if (REC && G.daily && !MP && !G.cheat) { const rc = REC, lbd = m.lb && m.lb.daily; REC = null;
      if (lbd && lbd.date === G.daily && lbd.score === r.score && r.score > 0) pack(rc).then(d => { if (d.length < 450000) { m.rp = m.rp || {}; m.rp.daily = { date: G.daily, hero: G.heroId, score: r.score, d }; saveMeta(); } }).catch(() => {}); }
    m.dust += r.dust; const newCh = unlockedChapters(m).filter(c => !(m.chSeen || {})[c.id]); m.chSeen = m.chSeen || {}; for (const c of unlockedChapters(m)) m.chSeen[c.id] = 1; r.newCh = newCh.map(c => c.title); saveMeta(); ui.showHud(false); showS2A(true); ui.end(G, r.dust, r.win && r.time > prevBest && prevBest > 0, m.dust);
  }

  // mobilknapper
  document.querySelectorAll('.tbtn').forEach(b => {
    const k = b.dataset.k;
    const down = e => { e.preventDefault(); In.touch = true; if (!In.keys[k]) In.pressed[k] = true; In.keys[k] = true; };
    const up = e => { e.preventDefault(); In.keys[k] = false; };
    b.addEventListener('touchstart', down, { passive: false }); b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
  });
  const knob = document.getElementById('stickknob');

  // Bygger inndata for simuleringen fra tastatur, mus og berøring
  function buildInput(first) {
    const k = In.keys, o = {}, f = view.fwd(), rx = -f.z, rz = f.x;
    let ky = (k.w ? 1 : 0) - (k.s ? 1 : 0), kx = (k.d ? 1 : 0) - (k.a ? 1 : 0);
    if (In.stick.x || In.stick.y) { ky = -In.stick.y; kx = In.stick.x; }
    const l = Math.hypot(kx, ky); if (l > 1) { kx /= l; ky /= l; }
    o.mx = f.x * ky + rx * kx; o.mz = f.z * ky + rz * kx; o.ax = f.x; o.az = f.z; o.cam = view.camRay(G);
    o.m1 = !!k.m1; o.m2 = !!k.m2; o.sh = !!k.sh; o.r = !!k.r; o.jump = !!k.jump; o.slide = !!k.slide; o.unstick = !!k.u;
    o.m1P = first && !!In.pressed.m1; o.shP = first && !!In.pressed.sh; o.rP = first && !!In.pressed.r; o.jumpP = first && !!In.pressed.jump; o.eP = first && !!In.pressed.e; o.qP = first && !!In.pressed.q; o.sprintT = first && !!In.pressed.sprint;
    if (first && G && G.state === 'play' && G.prompt && G.prompt.kind === 'chest' && G.prompt.afford && meta().settings.autoChest) o.eP = true; // innstilling: åpne kister automatisk
    return o;
  }

  let evErrs = 0;
  // en feil i en lyd- eller UI-hendelse skal aldri stoppe tegningen av spillet (slik itemToast gjorde i v67–v81)
  function handleEvents() { try { handleEvents0(); } catch (err) { if (evErrs++ < 5) console.error('handleEvents', err); } }
  function handleEvents0() {
    const E = G.ev, me = G.p, wpn = G.hero && G.hero.wpn; let anyCast = false, anyBig = false;
    for (const e of E) { if (e.k === 'cast') anyCast = true; else if (e.k === 'item' || e.k === 'level' || e.k === 'chest' || e.k === 'altar') anyBig = true; }
    for (const e of E) {
      const k = e.k;
      if (k === 'sfx') {
        const n = e.n;
        if (n === 'bossroar' || n === 'varde' || n === 'tele' || n === 'win' || n === 'lose') sfx(n);
        else if (n === 'dash') { if (!anyCast) sfxAt('dash', me.x, me.y, me.z); }
        else if (n === 'gold') sfx('pick');
        else if ((n === 'level' || n === 'chest') && !anyBig) sfx('chime');
      } else if (k === 'banner') ui.banner(e.text, e.sub);
      else if (k === 'hurt') { ui.hurt(); sfx('hurt'); }
      else if (k === 'kill') { const d = ENEMIES[e.t] || BOSSES[e.t]; sfxAt('kill', e.x, e.y, e.z, { size: e.big ? Math.max(3.2, d ? d.h || 1 : 3.2) : (d && d.h) || 1 }); }
      else if (k === 'dmg') sfxAt('hit', e.x, e.y, e.z, { crit: e.crit });
      else if (k === 'boom') sfxAt('boom', e.x, e.y, e.z, { r: e.r });
      else if (k === 'dash') { if (!anyCast) sfxAt('dash', e.x, e.y, e.z); }
      else if (k === 'jump') sfxAt('jump', e.x, e.y, e.z, { air: e.air });
      else if (k === 'land') sfxAt('land', e.x, e.y, e.z, { v: e.v });
      else if (k === 'walljump' || k === 'mantle' || k === 'pad') sfxAt(k, e.x, e.y, e.z);
      else if (k === 'slide' || k === 'dodge') sfxAt(k, e.x, me.y, e.z);
      else if (k === 'down') sfx('down');
      else if (k === 'cast') { const near = Math.hypot(e.x - me.x, e.z - me.z) < 3; if (e.slot === 'm1') sfxAt('gun', e.x, e.y, e.z, { w: near ? wpn : 'rifle', vol: near ? 1 : 0.7 }); else sfxAt('cast', e.x, e.y, e.z, { s: e.s }); }
      else if (k === 'fire') { if (e.kind === 'bullet') { const near = Math.hypot(e.x - me.x, e.z - me.z) < 4; sfxAt('gun', e.x, e.y, e.z, { w: near ? wpn : 'rifle', vol: near ? 1 : 0.7 }); } }
      else if (k === 'eshot') sfxAt('eshot', e.x, e.y, e.z, { big: e.big });
      else if (k === 'gold') sfxAt('coin', e.x, e.y, e.z, { vol: 0.7 });
      else if (k === 'heal') sfx('heal');
      else if (k === 'item') { ui.itemToast(e.id); sfx('item', { rar: e.rar }); }
      else if (k === 'level') sfx('level');
      else if (k === 'deny') { ui.banner(e.text || ('Trenger $' + e.cost), ''); sfx('deny'); }
      else if (k === 'chest') sfxAt('chest', e.x, e.y, e.z, { tier: e.tier });
      else if (k === 'altar') sfxAt('altar', e.x, me.y, e.z);
      else if (k === 'bolt') sfxAt('bolt', e.x, e.y, e.z);
      else if (k === 'dshot') sfxAt('dshot', e.x, e.y, e.z);
      else if (k === 'flame') sfxAt('flame', e.x, e.y, e.z);
      else if (k === 'stage') { view.buildWorld(G); view.camReset && view.camReset(); sfx('stage'); if (e.no > 1 || G.stagesDone) ui.banner(G.stage.name, 'Trinn ' + e.no); }
      else if (k === 'unlock' && !G.cheat) { const s = SURVIVORS[e.id]; if (s) { ui.toast('Ny overlevende låst opp', s.name, '#7ee0a0'); saveMeta(); sfx('unlock'); } }
    }
  }

  // lydtilstand: lytterposisjon, musikkmodus og intensitet utledes av spillet hver ramme
  let stepAcc = 0;
  function audioState() {
    const S = { mode };
    if (G && mode !== 'title') {
      const p = G.p, f = view.fwd(), st = G.stage || {}; S.x = p.x; S.y = p.y + 1.5; S.z = p.z; S.fx = f.x; S.fz = f.z; S.stage = st.id || ''; S.particles = st.particles || '';
      S.boss = !!(G.boss && G.boss.hp > 0 && !G.boss.dead); S.bossHp = S.boss && G.boss.max ? G.boss.hp / G.boss.max : null; S.tele = !!(G.tp && G.tp.state === 'charging'); S.tprog = G.tp ? G.tp.charge || 0 : 0; S.hp = p.max ? p.hp / p.max : 1; S.win = G.state === 'win';
      let n = 0; for (const e of G.enemies) { const dx = e.x - p.x, dz = e.z - p.z; if (dx * dx + dz * dz < 900) n++; }
      S.inten = clamp01(n / 18 * 0.8 + (1 - S.hp) * 0.25 + Math.min(1, G.t / 900) * 0.15);
    }
    return S;
  }
  const clamp01 = v => Math.max(0, Math.min(1, v));
  function footsteps(dt) {
    const p = G.p; if (!p || G.state !== 'play') return; const hs = Math.hypot(p.vx, p.vz);
    if (p.grounded && !p.slide && hs > 1.5) { stepAcc += hs * dt; const stride = hs > 9 ? 3.1 : 2.2; if (stepAcc > stride) { stepAcc = 0; const pt = G.stage && G.stage.particles; sfxAt('step', p.x, p.y, p.z, { surf: pt === 'snow' ? 'snow' : (pt === 'ash' || pt === 'embers' || pt === 'sulfur') ? 'hard' : 'dust', v: Math.min(1, 0.45 + hs / 22), vol: 0.8 }); } } else if (!p.grounded) stepAcc = 0;
  }

  // flerspiller: verden står aldri stille mens du velger gjenstand eller har pausemenyen oppe
  function stepBg(dt, now) {
    acc += dt; let n = 0;
    const o = { mx: 0, mz: 0, ax: G.aim ? G.aim.x : 0, az: G.aim ? G.aim.z : 1, cam: null };
    while (acc >= DT && n < 5) { step(G, o, DT); acc -= DT; n++; if (G.state !== 'play' && G.state !== 'levelup') break; }
    if (n >= 5) acc = 0;
    if (G.coop) G.coop.after(G);
    if ((G.state === 'win' || G.state === 'lose') && !ended) { endAt = now + 1600; ended = 'wait'; }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (window.__FN && window.__FN.rig.hold) { last = now; return; }
    // skån maskinen: ingen tegning i skjult fane, og lavere bildefrekvens i menyer (fryser ikke strøm/video i andre faner)
    if (document.hidden) { last = now; return; }
    updateTeam(now);
    if (mode !== 'play' && mode !== 'levelup') { const gap = mode === 'pause' ? 66 : 33; if (now - lastMenuDraw < gap) return; lastMenuDraw = now; }
    audioFrame(audioState());
    const dt = Math.min(0.1, (now - last) / 1000); if (mode === 'play') view.perf((now - last)); fpsUpdate(now - last); last = now; if (mode !== 'play') lockHint.style.display = 'none';
    if (MP && G && mode !== 'title' && mode !== 'end') { specUpdate(now); matesUpdate(now); pingUpdate(now); if (now - chatT > 500) { chatT = now; chatDraw(now); } if (mode === 'play') { if (consume('ping')) pingMake(); if (consume('chat')) chatOpen(); } } else { if (view.spec) view.spec = null; if (specEl.style.display !== 'none') specEl.style.display = 'none'; while (pings.length) pings.pop().el.remove(); if (chatLog.firstChild && !MP) chatLog.innerHTML = ''; }
    if (mode === 'play' || mode === 'levelup') {
      if (mode === 'play') {
        const m = meta(); lockHint.style.display = (!In.locked && !In.touch) ? 'block' : 'none';
        if (In.mdx || In.mdy) { const cap = 420; In.mdx = Math.max(-cap, Math.min(cap, In.mdx)); In.mdy = Math.max(-cap, Math.min(cap, In.mdy)); view.look(In.mdx, In.mdy, m.settings.sens || 1, m.settings.invertY); In.mdx = In.mdy = 0; }
      } else { In.mdx = In.mdy = 0; }
      if (consume('pause') && mode === 'play') { mode = 'pause'; lockOff(); ui.pause(G); }
      else if (mode === 'play' && consume('sheet')) { mode = 'pause'; lockOff(); ui.sheet(G); }
      else if (mode === 'levelup') {
        for (let i = 0; i < 4; i++) if (consume('c' + (i + 1))) H.pick(i);
        if (G.cardMode === 'scroll' && consume('r')) H.pick(200);
        if (consume('jump') && G.cardMode === 'item') { if (!ui.caseReady()) ui.caseSkip(); else if (G.cards && G.cards.length === 1) H.pick(0); }
        clearPressed();
        if (G.state === 'play') { mode = 'play'; ui.hideScreen(); }
        else if (G.coop) stepBg(dt, now);
      }
      if (mode === 'play') {
        acc += dt * (G.adm ? G.adm.ts : 1); let n = 0;
        while (acc >= DT && n < 5) {
          { const o = buildInput(n === 0); if (REC) { qin(o); REC.add(o); } step(G, o, DT); } acc -= DT; n++; footsteps(DT);
          if (n === 1) { In.pressed.m1 = In.pressed.sh = In.pressed.r = In.pressed.jump = In.pressed.e = In.pressed.sprint = false; }
          if (G.state !== 'play') break;
        }
        if (n >= 5) acc = 0;
        if (G.coop) G.coop.after(G);
        tutTick();
        if (G.state === 'levelup') { if (!autoScrollPick()) { mode = 'levelup'; lockOff(); ui.cards(G); } }
        if (G.state === 'victory' && !MP) { mode = 'pause'; lockOff(); ui.victory(G); }
        if ((G.state === 'win' || G.state === 'lose') && !ended) { endAt = now + 1600; ended = 'wait'; }
      }
      if (MP && (mode === 'play' || mode === 'levelup')) { posT += dt; if (posT >= 0.1) { posT = 0; sendPos(false); } }
      handleEvents();
      // verden står stille mens kassen/valget er åpent: tegn scenen sjeldnere slik at rullen får full GPU
      if (mode === 'play') lastDraw = now;
      const slow = mode === 'levelup' && !G.coop && !MP && now - lastDraw < 100;
      if (!slow) { lastDraw = now; view.render(G, dt, meta().settings); G.ev.length = 0; ui.hud(G, view); }
      if (ended === 'wait' && now > endAt) { ended = false; finish(); }
      if (In.touch) knob.style.transform = `translate(${In.stick.x * 30}px,${In.stick.y * 30}px)`;
    } else if (mode === 'pause') {
      In.mdx = In.mdy = 0;
      if (G.state !== 'victory' && (consume('pause') || consume('sheet'))) H.resume(); else if (G.state === 'victory') { consume('pause'); consume('sheet'); }
      if (G.coop) { G.p.inv = Math.max(G.p.inv, 0.4); stepBg(dt, now); if (MP) { posT += dt; if (posT >= 0.1) { posT = 0; sendPos(false); } } handleEvents(); if (ended === 'wait' && now > endAt) { ended = false; finish(); } }
      view.render(G, G.coop ? dt : 0, meta().settings); G.ev.length = 0;
    } else if (mode === 'end') {
      view.render(G, dt * 0.3, meta().settings); G.ev.length = 0;
    } else if (menuG) { view.render(menuG, dt, meta().settings); menuG.ev.length = 0; }
    if (document.hidden && mode === 'play') { mode = 'pause'; lockOff(); ui.pause(G); }
  }

  // testkroker (brukes av automatiske tester og kan ignoreres av spillere)
  const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
  { const st = meta().settings; setMix(st.vol, st.mus, st.sfx); }
  { // klikk og sveving i menyene
    const hov = e => { const b = e.target.closest && e.target.closest('button,.btn,.card,[data-k]'); if (b && b !== hovEl && mode !== 'play') { hovEl = b; sfx('hover'); } else if (!b) hovEl = null; };
    let hovEl = null; document.addEventListener('mouseover', hov, true);
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button,.btn'); if (b && mode !== 'play' && !b.classList.contains('tbtn')) sfx('ui'); }, true);
  }
  // enkel veiledning de første rundene: korte tips som dukker opp når de er relevante
  let tutG = null, tutShown = {};
  function tutTick() {
    if (MP || In.touch || !G || (meta().stats.runs || 0) >= 3 || G.state !== 'play' || G.adm) return;
    if (tutG !== G) { tutG = G; tutShown = {}; }
    const t = G.t, say = (k, title, sub) => { if (tutShown[k]) return; tutShown[k] = 1; ui.toast(title, sub, '#9ad8ff'); };
    if (t > 2) say('move', 'Bevegelse', 'W A S D går og musen sikter. Hold venstre museknapp for å skyte.');
    if (t > 14) say('jump', 'Parkour', 'Mellomrom hopper, og igjen i lufta for ekstra hopp. Hopp mot vegger og kanter for å klatre. C glir ned bakker.');
    if (t > 28) say('skills', 'Ferdigheter', 'Høyre museknapp, Shift og R bruker ferdighetene dine. Ikonene nederst til høyre viser nedkjøling.');
    if (t > 45) say('gold', 'Gull og kister', 'Fiender gir gull. Gå bort til en kiste og trykk E for å åpne den.');
    const tp = G.tp; if (tp && tp.state === 'idle' && Math.hypot(G.p.x - tp.x, G.p.z - tp.z) < 30) say('tp', 'Teleporteren', 'Trykk E for å starte den. Bli i kuppelen mens den lader og fell vokteren som dukker opp.');
    if (tp && tp.state === 'charging' && tp.inside) say('tp2', 'Lader', 'Hold deg inne i kuppelen. Når vokteren er falt og ladingen er full, trykk E for å gå videre.');
  }
  window.__FN = {
    G: null, mode: () => mode, quit: () => H.quit(), meta: meta(), view, recalc, grantItem, startCase, replayDaily, H, spawn: (id, dx, dz) => { const d = BOSSES[id] || ENEMIES[id]; if (!G || !d) return null; const e = spawnEnemy(G, d, G.p.x + (dx || 0), G.p.z + (dz == null ? 9 : dz), { boss: !!BOSSES[id], force: true }); return e; },
    step(n, inp) { for (let i = 0; i < n; i++) { step(G, inp || idle(), DT); if (G.state === 'levelup') pickCard(G, 0); G.ev.length = 0; } },
    // testrigg: kjør simuleringen uten å tømme hendelser, og tegn et bilde med gitt dt (hold = stopp hovedløkka)
    rig: { hold: false, sim(n, inp) { for (let i = 0; i < n; i++) step(G, inp || idle(), DT); }, draw(dt) { view.render(G, dt, meta().settings); G.ev.length = 0; } },
    start: hero => { initAudio(0); startRun(hero || 'commando'); },
    bot(n, keep) { // enkel bot (keep: behold hendelsene så den ekte bildesløyfa håndterer dem): går mot teleporteren, skyter nærmeste fiende, bruker E
      for (let i = 0; i < n && G.state !== 'win' && G.state !== 'lose'; i++) {
        const p = G.p, tp = G.tp, o = idle(); let tx = null, tz = null;
        let e = null, bd = 1e9; for (const x of G.enemies) { if (x.dead) continue; const d = Math.hypot(x.x - p.x, x.z - p.z); if (d < bd) { bd = d; e = x; } }
        if (tp.state === 'idle' || tp.state === 'ready' || (tp.state === 'charging' && !tp.inside)) { tx = tp.x; tz = tp.z; }
        if (tx !== null) { const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1; if (d > 2.5) { o.mx = dx / d; o.mz = dz / d; } }
        if (e && bd < 40) {
          const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1; o.ax = dx / d; o.az = dz / d; o.m1 = true; o.m1P = i % 20 === 0;
          const dy = (e.y + e.h * 0.5 - (p.y + 1.5)) / d; o.cam = { ox: p.x, oy: p.y + 1.5, oz: p.z, dx: o.ax, dy, dz: o.az };
          if (tp.state === 'charging' && tp.inside && bd < 8) { o.mx = -dx / d * 0.6; o.mz = -dz / d * 0.6; }
          o.m2 = i % 90 === 0; o.rP = o.r = i % 600 === 0;
        } else if (e && tx === null) { const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) || 1; o.mx = dx / d; o.mz = dz / d; }
        o.eP = i % 15 === 0; o.jumpP = o.jump = i % 120 === 0;
        step(G, o, DT); if (G.state === 'levelup') pickCard(G, 0); if (!keep) G.ev.length = 0;
      }
    },
  };

  view.setGfx(meta().settings.gfx); view.onAuto = q => ui.toast('Grafikk', 'Lav ytelse oppdaget. Grafikkvalitet senket automatisk (nivå ' + q + ').', '#ffd86a'); menuWorld(); showTitle();
  boot.remove();
  if (q.get('hero')) { window.__FN.start(q.get('hero')); }
  requestAnimationFrame(frame);
})().catch(e => fail(e && e.message || String(e)));
