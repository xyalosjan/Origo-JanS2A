import { initInput, In, consume, clearPressed } from './core/input.js';
import { initAudio, setVol, sfx } from './core/audio.js';
import { load as loadMeta, save as saveMeta, M, defaultMeta } from './core/save.js';
import { newRun, step, pickCard, forfeit, DT, newRunSeed, recalc, grantItem, startCase } from './game/sim.js';
import { makeCoop } from './game/coop.js';
import { createView, loadModels } from './render/view.js';
import { createUI } from './ui/ui.js';
import { SMIA, pactOpen, PACTS } from './data/defs.js';
import { SURVIVORS } from './data/survivors.js';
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
  try { manifest = await (await fetch('fimbulnatt/assets/manifest.json?v=24')).json(); } catch (e) { console.warn('manifest mangler'); }
  const models = await loadModels('fimbulnatt/assets/', manifest).catch(() => ({}));
  const view = createView(document.getElementById('gl'), models);
  addEventListener('resize', () => view.resize());

  let mode = 'title', G = null, menuG = null, acc = 0, ended = false, endAt = 0, prevBest = 0, last = performance.now(), lastMenuDraw = 0, mapsOpen = false;
  let selHero = meta().lastHero && SURVIVORS[meta().lastHero] ? meta().lastHero : 'commando';
  const s2a = () => document.getElementById('s2aBtn');
  const showS2A = on => { const b = s2a(); if (b) b.style.display = on ? '' : 'none'; };
  const lockOn = () => { if (In.touch || In.locked) return; try { const r = document.getElementById('gl').requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ingen låsing */ } };
  const lockOff = () => { if (document.pointerLockElement) document.exitPointerLock(); };

  const lockHint = document.createElement('div'); lockHint.id = 'lockhint'; lockHint.textContent = 'Klikk i spillet for å styre med musen'; lockHint.style.display = 'none'; document.body.appendChild(lockHint);
  In.gameOn = () => mode === 'play';
  In.onGameClick = lockOn;
  In.onLockChange = locked => { if (locked) lockHint.style.display = 'none'; if (!locked && mode === 'play' && !In.touch) { mode = 'pause'; ui.pause(G); } };

  const menuWorld = () => {
    const m = meta(); if (!SURVIVORS[selHero]) selHero = 'commando';
    menuG = newRun(1, selHero, m, { diff: m.diff }); view.setHero(selHero); view.buildWorld(menuG); view.menuOrbit(true);
  };
  let scr = 'main', selOpts = {}, MP = null, mpSearching = false, mpTimer = 0, mpMsg = '';
  const net = createNet();
  const myPid = () => net.isHost() ? 'host' : net.id;
  const pname = () => { try { return localStorage.getItem('fn_pname') || ''; } catch (e) { return ''; } };
  const showTitle = () => { mode = 'title'; scr = 'main'; view.menuShift = -3.0; ui.showHud(false); showS2A(true); ui.title(meta(), selHero); };
  const render = () => {
    if (scr === 'main') ui.title(meta(), selHero);
    else if (scr === 'select') ui.select(meta(), selHero, selOpts);
    else if (scr === 'mp') ui.mp({ name: pname() || (window.S2A && S2A.username) || 'Spiller', rooms: net.rooms, searching: mpSearching, msg: mpMsg });
    else if (scr === 'lobby' && MP) { const me = MP.players.find(p => p.id === myPid()) || { ready: false }; ui.lobby(meta(), { isHost: MP.role === 'host', code: MP.code, players: MP.players.map(p => ({ ...p, me: p.id === myPid() })), me, diff: MP.diff, map: MP.map, phase: MP.phase, msg: mpMsg }); }
  };
  const openSelect = o => { scr = 'select'; selOpts = o || {}; view.menuShift = 0; render(); };
  const mapName = id => (id && STAGES[id] ? STAGES[id].name : 'Tilfeldig løp');
  const stView = () => ({ players: MP.players.map(p => ({ id: p.id, name: p.name, hero: p.hero, ready: !!p.ready, host: !!p.host })), diff: MP.diff, map: MP.map, phase: MP.phase });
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
      if (k === 'join') { MP.players.push({ id: a, name: b, hero: 'commando', ready: false }); bcast(); if (scr === 'lobby') render(); }
      else if (k === 'leave') { if (G && G.coop) G.coop.drop(a); MP.players = MP.players.filter(p => p.id !== a); net.send({ k: 'gone', id: a }); view.ghostDrop && view.ghostDrop(a); bcast(); if (scr === 'lobby') render(); }
      else if (k === 'msg') {
        const d = a, pl = MP.players.find(p => p.id === b); if (!pl) return;
        if (d.k === 'me') { if (SURVIVORS[d.hero]) pl.hero = d.hero; pl.ready = !!d.ready; bcast(); if (scr === 'lobby') render(); }
        else if (d.k === 'p') { net.send({ ...d, id: b }, { except: b, transient: true }); setGhostMsg(d, b); if (G && G.coop) G.coop.pos(b, d); }
        else if (G && G.coop && mode !== 'title' && mode !== 'end') G.coop.hostMsg(G, b, d);
      }
      return;
    }
    if (k === 'msg') {
      const d = a;
      if (d.k === 'deny') { toMpScreen(d.why || 'Kunne ikke bli med.'); }
      else if (d.k === 'st' && Array.isArray(d.players)) {
        const first = !MP;
        MP = { role: 'guest', code: MP ? MP.code : roomCode(b), players: d.players.slice(0, MAX_PLAYERS).map(p => ({ id: String(p.id), name: cleanName(p.name), hero: SURVIVORS[p.hero] ? p.hero : 'commando', ready: !!p.ready, host: !!p.host })), diff: DIFFS[d.diff] ? d.diff : 'rainstorm', map: STAGES[d.map] ? d.map : '', phase: d.phase === 'play' ? 'play' : 'lobby' };
        if (first) { net.browse(false); net.send({ k: 'me', hero: selHero, ready: false }); showLobby(); } else if (scr === 'lobby') render();
      } else if (d.k === 'go' && MP) { MP.phase = 'play'; startRun(selHero, { seed: d.seed >>> 0, diff: DIFFS[d.diff] ? d.diff : 'rainstorm', map: STAGES[d.map] ? d.map : '' }); }
      else if (d.k === 'p' && d.id) setGhostMsg(d, String(d.id));
      else if (d.k === 'gone') view.ghostDrop && view.ghostDrop(String(d.id));
      else if (G && G.coop && G.net === 'guest' && (mode === 'play' || mode === 'levelup' || mode === 'pause')) G.coop.guestMsg(G, d);
    } else if (k === 'closed') {
      if (mode === 'play' || mode === 'levelup' || mode === 'pause') { ui.toast('Flerspiller', 'Verten forlot spillet. Runden avsluttes.', '#ffd86a'); view.setGhosts([]); net.reset(); forfeit(G); MP = null; }
      else toMpScreen('Verten forlot lobbyen.');
    }
  };

  const H = {
    selectHero(id) { selHero = id; meta().lastHero = id; saveMeta(); if (menuG) { menuG = newRun(1, id, meta(), { diff: meta().diff }); } view.setHero(id); render(); },
    setDiff(id) { meta().diff = id; saveMeta(); sfx('ui'); render(); },
    setMap(id) { meta().pickStage = id || null; saveMeta(); sfx('ui'); render(); },
    refresh() { render(); },
    menu(k) {
      sfx('ui');
      if (k === 'solo') openSelect({}); else if (k === 'multi') { scr = 'mp'; mpMsg = ''; view.menuShift = -3.0; render(); H.mpSearch(true); }
      else if (k === 'lab') H.smia(); else if (k === 'help') H.help(); else if (k === 'set') H.settings(); else if (k === 'hub') location.href = 'index.html';
    },
    back() { sfx('ui'); if (scr === 'select' && selOpts.lobby && MP) { showLobby(); return; } if (scr === 'mp') { net.browse(false); net.reset(); } showTitle(); },
    go() {
      if (!meta().unlockedHeroes.includes(selHero)) return;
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
    lbDiff(id) { if (!MP || MP.role !== 'host' || !DIFFS[id]) return; MP.diff = id; sfx('ui'); bcast(); render(); },
    lbMap(id) { if (!MP || MP.role !== 'host') return; MP.map = id || ''; sfx('ui'); bcast(); render(); },
    lbStart() {
      if (!MP || MP.role !== 'host' || MP.phase !== 'lobby' || !MP.players.every(p => p.ready || p.host)) return;
      const seed = newRunSeed(); MP.phase = 'play'; bcast(); net.send({ k: 'go', seed, diff: MP.diff, map: MP.map });
      MP.players.forEach(p => { p.ready = false; });
      initAudio(meta().settings.vol); startRun(MP.players[0].hero, { seed, diff: MP.diff, map: MP.map });
    },
    start() { if (!meta().unlockedHeroes.includes(selHero)) return; initAudio(meta().settings.vol); sfx('ui'); startRun(selHero); },
    smia() { ui.smia(meta()); }, help() { ui.help(); },
    pacts() { ui.pacts(meta()); }, togglePact(id) { const m = meta(); if (!pactOpen(m, id)) return; m.pacts = m.pacts || {}; m.pacts[id] = !m.pacts[id]; saveMeta(); sfx('ui'); if (scr === 'select') render(); else ui.pacts(m); },
    settings(fromPause) { ui.settings(meta()); H._from = fromPause ? 'pause' : 'title'; },
    toTitle() {
      if (H._from === 'pause') { H._from = null; ui.pause(G); return; }
      lockOff(); if (MP) { net.reset(); MP = null; view.setGhosts([]); } menuWorld(); showTitle();
    },
    setSetting(k, v) { meta().settings[k] = v; if (k === 'vol') setVol(v); if (k === 'gfx') view.setGfx(v); saveMeta(); },
    reset() { Object.assign(meta(), defaultMeta()); saveMeta(); H._from = null; selHero = 'commando'; H.toTitle(); },
    buy(id) { const m = meta(), d = SMIA[id], l = m.smia[id] || 0, c = d.cost(l); if (l < d.max && m.dust >= c) { m.dust -= c; m.smia[id] = l + 1; saveMeta(); sfx('chest'); ui.smia(m); } },
    pick(i) { if (!ui.caseReady()) { ui.caseSkip(); return; } if (pickCard(G, i)) { sfx('ui'); afterCards(); } },
    sheet() { mode = 'pause'; lockOff(); ui.sheet(G); },
    pauseMenu() { mode = 'pause'; lockOff(); ui.pause(G); },
    resume() { In.noLock = false; mode = 'play'; ui.hideScreen(); last = performance.now(); clearPressed(); lockOn(); },
    quit() { forfeit(G); finish(); },
    again() { if (MP) { toLobby(); return; } startRun(selHero); },
  };
  const ui = createUI(document.getElementById('ui'), H);
  addEventListener('keydown', e => {
    if (mode !== 'title' || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    if (e.key === 'Escape') { const b = document.getElementById('bBack'); if (b) b.click(); }
    else if (scr === 'select' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !(e.target && e.target.tagName === 'SELECT')) {
      const ids = Object.keys(SURVIVORS), i = ids.indexOf(selHero); H.selectHero(ids[(i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length]); e.preventDefault();
    } else if (scr === 'select' && e.key === 'Enter' && document.activeElement && document.activeElement.tagName !== 'BUTTON') { const g = document.getElementById('bGo'); if (g && !g.disabled) g.click(); }
  });

  function afterCards() { if (G.state === 'levelup') ui.cards(G); else if (G.state === 'play') { mode = 'play'; ui.hideScreen(); lockOn(); } }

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
    G = newRun(mo ? mo.seed : (q.get('seed') ? +q.get('seed') : newRunSeed()), hero, m, { diff: mo ? mo.diff : m.diff, stage: st ? st.id : null, stageNo: st && st.stage > 0 ? st.stage : 1, noPacts: !!MP, net: MP ? MP.role : null });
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
    m.dust += r.dust; saveMeta(); ui.showHud(false); showS2A(true); ui.end(G, r.dust, r.win && r.time > prevBest && prevBest > 0);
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
    o.m1P = first && !!In.pressed.m1; o.shP = first && !!In.pressed.sh; o.rP = first && !!In.pressed.r; o.jumpP = first && !!In.pressed.jump; o.eP = first && !!In.pressed.e; o.sprintT = first && !!In.pressed.sprint;
    return o;
  }

  function handleEvents() {
    for (const e of G.ev) {
      if (e.k === 'sfx') sfx(e.n); else if (e.k === 'banner') ui.banner(e.text, e.sub); else if (e.k === 'hurt') { ui.hurt(); sfx('hurt'); }
      else if (e.k === 'kill') sfx('kill'); else if (e.k === 'dmg') sfx('hit'); else if (e.k === 'boom') sfx('boom'); else if (e.k === 'dash') sfx('dash');
      else if (e.k === 'jump') sfx('jump'); else if (e.k === 'item') ui.itemToast(e.id);
      else if (e.k === 'deny') { ui.banner(e.text || ('Trenger $' + e.cost), ''); sfx('tick'); }
      else if (e.k === 'chest' || e.k === 'altar') sfx('chest');
      else if (e.k === 'stage') { view.buildWorld(G); view.camReset && view.camReset(); if (e.no > 1 || G.stagesDone) ui.banner(G.stage.name, 'Trinn ' + e.no); }
      else if (e.k === 'unlock') { const s = SURVIVORS[e.id]; if (s) { ui.toast('Ny overlevende låst opp', s.name, '#7ee0a0'); saveMeta(); } }
    }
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
    // skån maskinen: ingen tegning i skjult fane, og lavere bildefrekvens i menyer (fryser ikke strøm/video i andre faner)
    if (document.hidden) { last = now; return; }
    updateTeam(now);
    if (mode !== 'play' && mode !== 'levelup') { const gap = mode === 'pause' ? 66 : 33; if (now - lastMenuDraw < gap) return; lastMenuDraw = now; }
    const dt = Math.min(0.1, (now - last) / 1000); if (mode === 'play') view.perf((now - last)); last = now; if (mode !== 'play') lockHint.style.display = 'none';
    if (mode === 'play' || mode === 'levelup') {
      if (mode === 'play') {
        const m = meta(); lockHint.style.display = (!In.locked && !In.touch) ? 'block' : 'none';
        if (In.mdx || In.mdy) { view.look(In.mdx, In.mdy, m.settings.sens || 1, m.settings.invertY); In.mdx = In.mdy = 0; }
      } else { In.mdx = In.mdy = 0; }
      if (consume('pause') && mode === 'play') { mode = 'pause'; lockOff(); ui.pause(G); }
      else if (mode === 'play' && consume('sheet')) { mode = 'pause'; lockOff(); ui.sheet(G); }
      else if (mode === 'levelup') {
        for (let i = 0; i < 4; i++) if (consume('c' + (i + 1))) H.pick(i);
        if (consume('jump') && G.cardMode === 'item') { if (!ui.caseReady()) ui.caseSkip(); else if (G.cards && G.cards.length === 1) H.pick(0); }
        clearPressed();
        if (G.state === 'play') { mode = 'play'; ui.hideScreen(); }
        else if (G.coop) stepBg(dt, now);
      }
      if (mode === 'play') {
        acc += dt; let n = 0;
        while (acc >= DT && n < 5) {
          step(G, buildInput(n === 0), DT); acc -= DT; n++;
          if (n === 1) { In.pressed.m1 = In.pressed.sh = In.pressed.r = In.pressed.jump = In.pressed.e = In.pressed.sprint = false; }
          if (G.state !== 'play') break;
        }
        if (n >= 5) acc = 0;
        if (G.coop) G.coop.after(G);
        if (G.state === 'levelup') { mode = 'levelup'; lockOff(); ui.cards(G); }
        if ((G.state === 'win' || G.state === 'lose') && !ended) { endAt = now + 1600; ended = 'wait'; }
      }
      if (MP && (mode === 'play' || mode === 'levelup')) { posT += dt; if (posT >= 0.1) { posT = 0; sendPos(false); } }
      handleEvents();
      view.render(G, dt, meta().settings); G.ev.length = 0;
      ui.hud(G, view);
      if (ended === 'wait' && now > endAt) { ended = false; finish(); }
      if (In.touch) knob.style.transform = `translate(${In.stick.x * 30}px,${In.stick.y * 30}px)`;
    } else if (mode === 'pause') {
      In.mdx = In.mdy = 0;
      if (consume('pause') || consume('sheet')) H.resume();
      if (G.coop) { G.p.inv = Math.max(G.p.inv, 0.4); stepBg(dt, now); if (MP) { posT += dt; if (posT >= 0.1) { posT = 0; sendPos(false); } } handleEvents(); if (ended === 'wait' && now > endAt) { ended = false; finish(); } }
      view.render(G, G.coop ? dt : 0, meta().settings); G.ev.length = 0;
    } else if (mode === 'end') {
      view.render(G, dt * 0.3, meta().settings); G.ev.length = 0;
    } else if (menuG) { view.render(menuG, dt, meta().settings); menuG.ev.length = 0; }
    if (document.hidden && mode === 'play') { mode = 'pause'; lockOff(); ui.pause(G); }
  }

  // testkroker (brukes av automatiske tester og kan ignoreres av spillere)
  const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
  window.__FN = {
    G: null, mode: () => mode, quit: () => H.quit(), meta: meta(), view, recalc, grantItem, startCase,
    step(n, inp) { for (let i = 0; i < n; i++) { step(G, inp || idle(), DT); if (G.state === 'levelup') pickCard(G, 0); G.ev.length = 0; } },
    start: hero => { initAudio(0); startRun(hero || 'commando'); },
    bot(n) { // enkel bot: går mot teleporteren, skyter nærmeste fiende, bruker E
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
        step(G, o, DT); if (G.state === 'levelup') pickCard(G, 0); G.ev.length = 0;
      }
    },
  };

  view.setGfx(meta().settings.gfx); menuWorld(); showTitle();
  boot.remove();
  if (q.get('hero')) { window.__FN.start(q.get('hero')); }
  requestAnimationFrame(frame);
})().catch(e => fail(e && e.message || String(e)));
