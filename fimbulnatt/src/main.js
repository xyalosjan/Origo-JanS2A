import { initInput, In, consume, clearPressed } from './core/input.js';
import { initAudio, setVol, sfx } from './core/audio.js';
import { load as loadMeta, save as saveMeta, M, defaultMeta } from './core/save.js';
import { newRun, step, pickCard, forfeit, DT, newRunSeed, recalc, grantItem, startCase } from './game/sim.js';
import { createView, loadModels } from './render/view.js';
import { createUI } from './ui/ui.js';
import { SMIA, pactOpen, PACTS } from './data/defs.js';
import { SURVIVORS } from './data/survivors.js';
import { STAGES } from './data/stages.js';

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
  try { manifest = await (await fetch('fimbulnatt/assets/manifest.json?v=17')).json(); } catch (e) { console.warn('manifest mangler'); }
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
  const showTitle = () => { mode = 'title'; ui.showHud(false); showS2A(true); ui.title(meta(), selHero, { maps: mapsOpen }); };

  const H = {
    selectHero(id) { selHero = id; meta().lastHero = id; saveMeta(); if (menuG) { menuG = newRun(1, id, meta(), { diff: meta().diff }); } view.setHero(id); ui.title(meta(), id, { maps: mapsOpen }); },
    setDiff(id) { meta().diff = id; saveMeta(); sfx('ui'); ui.title(meta(), selHero, { maps: mapsOpen }); },
    setMap(id) { meta().pickStage = id || null; saveMeta(); sfx('ui'); ui.title(meta(), selHero, { maps: mapsOpen }); },
    showMaps() { mapsOpen = true; ui.title(meta(), selHero, { maps: true }); },
    start() { if (!meta().unlockedHeroes.includes(selHero)) return; initAudio(meta().settings.vol); sfx('ui'); startRun(selHero); },
    smia() { ui.smia(meta()); }, help() { ui.help(); },
    pacts() { ui.pacts(meta()); }, togglePact(id) { const m = meta(); if (!pactOpen(m, id)) return; m.pacts = m.pacts || {}; m.pacts[id] = !m.pacts[id]; saveMeta(); sfx('ui'); ui.pacts(m); },
    settings(fromPause) { ui.settings(meta()); H._from = fromPause ? 'pause' : 'title'; },
    toTitle() {
      if (H._from === 'pause') { H._from = null; ui.pause(G); return; }
      lockOff(); menuWorld(); showTitle();
    },
    setSetting(k, v) { meta().settings[k] = v; if (k === 'vol') setVol(v); if (k === 'gfx') view.setGfx(v); saveMeta(); },
    reset() { Object.assign(meta(), defaultMeta()); saveMeta(); H._from = null; selHero = 'commando'; H.toTitle(); },
    buy(id) { const m = meta(), d = SMIA[id], l = m.smia[id] || 0, c = d.cost(l); if (l < d.max && m.dust >= c) { m.dust -= c; m.smia[id] = l + 1; saveMeta(); sfx('chest'); ui.smia(m); } },
    pick(i) { if (!ui.caseReady()) { ui.caseSkip(); return; } if (pickCard(G, i)) { sfx('ui'); afterCards(); } },
    sheet() { mode = 'pause'; lockOff(); ui.sheet(G); },
    pauseMenu() { mode = 'pause'; lockOff(); ui.pause(G); },
    resume() { In.noLock = false; mode = 'play'; ui.hideScreen(); last = performance.now(); clearPressed(); lockOn(); },
    quit() { forfeit(G); finish(); },
    again() { startRun(selHero); },
  };
  const ui = createUI(document.getElementById('ui'), H);

  function afterCards() { if (G.state === 'levelup') ui.cards(G); else if (G.state === 'play') { mode = 'play'; ui.hideScreen(); lockOn(); } }

  function startRun(hero) {
    const m = meta(), st = m.pickStage && STAGES[m.pickStage] ? STAGES[m.pickStage] : null;
    prevBest = m.stats.bestTime || 0;
    m.pacts = m.pacts || {}; for (const k in m.pacts) if (m.pacts[k] && !pactOpen(m, k)) m.pacts[k] = false;
    G = newRun(q.get('seed') ? +q.get('seed') : newRunSeed(), hero, m, { diff: m.diff, stage: st ? st.id : null, stageNo: st && st.stage > 0 ? st.stage : 1 });
    window.__FN.G = G;
    view.menuOrbit(false); view.setHero(hero); view.buildWorld(G);
    ended = false; mode = 'play'; acc = 0; clearPressed();
    ui.hideScreen(); ui.showHud(true); ui.hudInit(G); showS2A(false);
    { const t = In.touch || 'ontouchstart' in window; ui.touch(t); document.body.classList.toggle('touch', t); }
    last = performance.now(); lockOn();
  }

  function finish() {
    if (ended === true) return; ended = true; mode = 'end'; lockOff();
    const r = G.result, m = meta();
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

  function frame(now) {
    requestAnimationFrame(frame);
    // skån maskinen: ingen tegning i skjult fane, og lavere bildefrekvens i menyer (fryser ikke strøm/video i andre faner)
    if (document.hidden) { last = now; return; }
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
      }
      if (mode === 'play') {
        acc += dt; let n = 0;
        while (acc >= DT && n < 5) {
          step(G, buildInput(n === 0), DT); acc -= DT; n++;
          if (n === 1) { In.pressed.m1 = In.pressed.sh = In.pressed.r = In.pressed.jump = In.pressed.e = In.pressed.sprint = false; }
          if (G.state !== 'play') break;
        }
        if (n >= 5) acc = 0;
        if (G.state === 'levelup') { mode = 'levelup'; lockOff(); ui.cards(G); }
        if ((G.state === 'win' || G.state === 'lose') && !ended) { endAt = now + 1600; ended = 'wait'; }
      }
      handleEvents();
      view.render(G, dt, meta().settings); G.ev.length = 0;
      ui.hud(G, view);
      if (ended === 'wait' && now > endAt) { ended = false; finish(); }
      if (In.touch) knob.style.transform = `translate(${In.stick.x * 30}px,${In.stick.y * 30}px)`;
    } else if (mode === 'pause') {
      In.mdx = In.mdy = 0;
      if (consume('pause') || consume('sheet')) H.resume();
      view.render(G, 0, meta().settings); G.ev.length = 0;
    } else if (mode === 'end') {
      view.render(G, dt * 0.3, meta().settings); G.ev.length = 0;
    } else if (menuG) { view.render(menuG, dt, meta().settings); menuG.ev.length = 0; }
    if (document.hidden && mode === 'play') { mode = 'pause'; lockOff(); ui.pause(G); }
  }

  // testkroker (brukes av automatiske tester og kan ignoreres av spillere)
  const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
  window.__FN = {
    G: null, mode: () => mode, meta: meta(), view, recalc, grantItem, startCase,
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
