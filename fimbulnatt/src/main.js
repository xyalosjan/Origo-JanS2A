import { initInput, In, consume, clearPressed } from './core/input.js';
import { initAudio, setVol, sfx } from './core/audio.js';
import { load as loadMeta, save as saveMeta, M, defaultMeta } from './core/save.js';
import { newRun, step, pickCard, rerollCards, skipCards, toggleBan, DT, newRunSeed, recalc, grantItem, startCase } from './game/sim.js';
import { createView, loadModels } from './render/view.js';
import { createUI } from './ui/ui.js';
import { SMIA } from './data/defs.js';

const q = new URLSearchParams(location.search);
const boot = document.getElementById('boot');
function fail(msg) { const s = boot && boot.querySelector('.bs'); if (s) s.textContent = 'Feil: ' + msg; console.error(msg); }
addEventListener('error', e => fail(e.message));
addEventListener('unhandledrejection', e => fail(e.reason && e.reason.message || e.reason));

(async function main() {
  const meta = loadMeta();
  initInput();
  // modeller fra Blender (GLB). Mangler de, brukes enkle reservemodeller i koden.
  let manifest = { models: {} };
  try { manifest = await (await fetch('fimbulnatt/assets/manifest.json?v=1')).json(); } catch (e) { console.warn('manifest mangler'); }
  const models = await loadModels('fimbulnatt/assets/', manifest).catch(() => ({}));
  const view = createView(document.getElementById('gl'), models);
  addEventListener('resize', () => view.resize());

  let mode = 'title', G = null, selHero = meta.lastHero || 'asa', menuG = null, acc = 0, ended = false, endAt = 0, last = performance.now();
  const s2a = () => document.getElementById('s2aBtn');
  const showS2A = on => { const b = s2a(); if (b) b.style.display = on ? '' : 'none'; };

  const H = {
    selectHero(id) { selHero = id; meta.lastHero = id; saveMeta(); menuG = newRun(1, id, meta); view.setHero(id); ui.title(meta, id); },
    start() { initAudio(meta.settings.vol); sfx('ui'); startRun(selHero); },
    smia() { ui.smia(meta); }, help() { ui.help(); },
    pacts() { ui.pacts(meta); }, togglePact(id) { meta.pacts = meta.pacts || {}; meta.pacts[id] = !meta.pacts[id]; saveMeta(); sfx('ui'); ui.pacts(meta); },
    settings(fromPause) { ui.settings(meta); H._from = fromPause ? 'pause' : 'title'; },
    toTitle() { if (H._from === 'pause') { H._from = null; ui.pause(G); return; } mode = 'title'; ui.showHud(false); showS2A(true); ui.title(meta, selHero); menuG = newRun(1, selHero, meta); view.setHero(selHero); view.buildWorld(menuG); },
    setSetting(k, v) { meta.settings[k] = v; if (k === 'vol') setVol(v); saveMeta(); },
    reset() { Object.assign(meta, defaultMeta()); saveMeta(); H._from = null; H.toTitle(); },
    buy(id) { const d = SMIA[id], l = meta.smia[id] || 0, c = d.cost(l); if (l < d.max && meta.dust >= c) { meta.dust -= c; meta.smia[id] = l + 1; saveMeta(); sfx('chest'); ui.smia(meta); } },
    pick(i) { if (!ui.caseReady()) { ui.caseSkip(); return; } if (pickCard(G, i)) { sfx('ui'); afterCards(); } },
    reroll() { if (rerollCards(G)) { sfx('ui'); ui.cards(G); } },
    skip() { if (skipCards(G)) afterCards(); },
    ban() { if (toggleBan(G)) ui.cards(G); },
    sheet() { mode = 'pause'; ui.sheet(G); },
    pauseMenu() { ui.pause(G); },
    resume() { mode = 'play'; ui.hideScreen(); last = performance.now(); },
    quit() { G.state = 'lose'; G.result = { win: false, time: G.t, kills: G.kills, level: G.level, silver: G.silver, dust: Math.floor(G.kills / 8 + G.t / 60 * 6 + G.silver / 4) }; finish(); },
    again() { startRun(selHero); },
  };
  const ui = createUI(document.getElementById('ui'), H);

  function afterCards() { if (G.state === 'levelup') ui.cards(G); else if (G.state === 'play') { mode = 'play'; ui.hideScreen(); } }

  function startRun(hero) {
    G = newRun(q.get('seed') ? +q.get('seed') : newRunSeed(), hero, meta);
    window.__FN.G = G;
    view.setHero(hero); view.buildWorld(G); view.camPos.set(0, 0, 0);
    ended = false; mode = 'play'; acc = 0; clearPressed();
    ui.hideScreen(); ui.showHud(true); ui.hudInit(G); showS2A(false);
    { const t = In.touch || 'ontouchstart' in window; ui.touch(t); document.body.classList.toggle('touch', t); }
    last = performance.now();
  }

  function finish() {
    if (ended) return; ended = true; mode = 'end';
    const r = G.result, gained = r.dust, st = meta.stats;
    meta.dust += gained; st.runs++; if (r.win) st.wins++; st.kills += r.kills; const nb = r.time > st.bestTime; if (nb) st.bestTime = r.time;
    saveMeta(); ui.showHud(false); showS2A(true); ui.end(G, gained, nb);
  }

  // mobilknapper
  document.querySelectorAll('.tbtn').forEach(b => {
    const k = b.dataset.k;
    const down = e => { e.preventDefault(); In.touch = true; if (!In.keys[k]) In.pressed[k] = true; In.keys[k] = true; };
    const up = e => { e.preventDefault(); In.keys[k] = false; };
    b.addEventListener('touchstart', down, { passive: false }); b.addEventListener('touchend', up, { passive: false }); b.addEventListener('touchcancel', up, { passive: false });
    b.addEventListener('mousedown', down); b.addEventListener('mouseup', up);
  });
  const stickBase = document.getElementById('stickbase'), knob = document.getElementById('stickknob');

  function buildInput(first) {
    const k = In.keys, o = {};
    let mx = (k.right ? 1 : 0) - (k.left ? 1 : 0), mz = (k.down ? 1 : 0) - (k.up ? 1 : 0);
    if (In.stick.x || In.stick.y) { mx = In.stick.x; mz = In.stick.y; }
    o.mx = mx; o.mz = mz; o.interact = !!k.f; o.unstick = !!k.u;
    o.dash = first && (In.pressed.dash || k.dash); o.jump = first && In.pressed.jump; o.q = first && In.pressed.q; o.e = first && In.pressed.e; o.r = first && In.pressed.r;
    if (!meta.settings.autoAim && !In.touch) o.aim = view.screenToGround(In.mx, In.my);
    return o;
  }

  function handleEvents() {
    for (const e of G.ev) {
      if (e.k === 'sfx') sfx(e.n); else if (e.k === 'banner') ui.banner(e.text); else if (e.k === 'hurt') { ui.hurt(); sfx('hurt'); }
      else if (e.k === 'kill') sfx('kill'); else if (e.k === 'dmg') sfx('hit'); else if (e.k === 'boom') sfx('boom'); else if (e.k === 'dash') sfx('dash');
      else if (e.k === 'item') ui.itemToast(e.id); else if (e.k === 'deny') ui.banner(e.text || ('Trenger ' + e.cost + ' sølv')); else if (e.k === 'chest' || e.k === 'altar') sfx('chest');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (mode === 'play' || mode === 'levelup') {
      if (consume('pause') && mode === 'play') { mode = 'pause'; ui.pause(G); }
      else if (mode === 'play' && consume('sheet')) { mode = 'pause'; ui.sheet(G); }
      else if (mode === 'levelup') {
        for (let i = 0; i < 4; i++) if (consume('c' + (i + 1))) H.pick(i);
        if (consume('jump') && G.cardMode === 'item') { if (!ui.caseReady()) ui.caseSkip(); else if (G.cards && G.cards.length === 1) H.pick(0); }
        if (consume('reroll')) H.reroll(); if (consume('skip')) H.skip(); if (consume('ban')) H.ban();
        clearPressed();
        if (G.state === 'play') { mode = 'play'; ui.hideScreen(); }
      }
      if (mode === 'play') {
        acc += dt; let n = 0; G.autoInteract = In.touch;
        while (acc >= DT && n < 5) {
          step(G, buildInput(n === 0), DT); acc -= DT; n++;
          if (n === 1) { In.pressed.dash = In.pressed.jump = In.pressed.q = In.pressed.e = In.pressed.r = false; }
          if (G.state !== 'play') break;
        }
        if (n >= 5) acc = 0;
        if (G.state === 'levelup') { mode = 'levelup'; ui.cards(G); }
        if ((G.state === 'win' || G.state === 'lose') && !ended) { endAt = now + 1400; ended = 'wait'; }
      }
      handleEvents();
      view.render(G, dt, meta.settings); G.ev.length = 0;
      ui.hud(G, view);
      if (ended === 'wait' && now > endAt) { ended = false; finish(); }
      if (In.touch) { const sx = In.stick.x * 30, sy = In.stick.y * 30; knob.style.transform = `translate(${sx}px,${sy}px)`; }
    } else if (mode === 'pause') {
      if (consume('pause') || consume('sheet')) H.resume(); view.render(G, 0, meta.settings); G.ev.length = 0;
    } else if (mode === 'end') {
      view.render(G, dt * 0.3, meta.settings); G.ev.length = 0;
    } else { // tittel: rolig bakgrunn
      if (menuG) { view.render(menuG, dt, meta.settings); menuG.ev.length = 0; }
    }
    if (document.hidden && mode === 'play') { mode = 'pause'; ui.pause(G); }
  }

  // testkroker (brukes av automatiske tester og kan ignoreres av spillere)
  window.__FN = {
    G: null, mode: () => mode, meta, view, recalc, grantItem, startCase,
    step(n) { for (let i = 0; i < n; i++) { step(G, { mx: 0, mz: 0 }, DT); if (G.state === 'levelup') { pickCard(G, 0); } G.ev.length = 0; } },
    start: hero => { initAudio(0); startRun(hero || 'asa'); },
    bot(n) { // enkel bot for hurtigtesting av spillet
      for (let i = 0; i < n && G.state !== 'win' && G.state !== 'lose'; i++) { const e = G.enemies[0]; const o = { mx: 0, mz: 0 }; if (e) { const dx = G.p.x - e.x, dz = G.p.z - e.z, d = Math.hypot(dx, dz) || 1; if (d < 8) { o.mx = dx / d; o.mz = dz / d; } } step(G, o, DT); if (G.state === 'levelup') pickCard(G, 0); G.ev.length = 0; }
    },
  };

  H.selectHero(selHero); view.buildWorld(menuG);
  boot.remove();
  if (q.get('hero')) { window.__FN.start(q.get('hero')); }
  requestAnimationFrame(frame);
})().catch(e => fail(e && e.message || String(e)));
