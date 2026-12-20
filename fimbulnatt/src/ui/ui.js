// DOM-grensesnitt: meny, HUD, kort, pause, slutt. Alle tekster er på norsk bokmål.
import { HEROES, WEAPONS, PASSIVES, SMIA, SAGAS, ENEMIES, BOSS, CHIEF, ITEMS, RARITY, SHRINES, PACTS } from '../data/defs.js';
import { icon, SKILL_ICON } from './icons.js';
import { fmtTime, fmt } from '../core/util.js';
import { wstats, shrineCost, chestCost } from '../game/sim.js';
import { breakdown, itemEffect, weaponInfo } from '../game/stats.js';
import { sfx } from '../core/audio.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createUI(root, H) {
  root.innerHTML = `
  <div id="hud" class="hide">
    <div id="xpbar"><div id="xpfill"></div></div>
    <div id="hpbox"><div id="hpbar"><div id="hpfill"></div><div id="shfill"></div><span id="hptxt"></span></div><div id="lvl"></div></div>
    <div id="topc"><div id="timer">00:00</div><div id="kills"></div></div>
    <div id="wlist"></div><div id="ilist"></div><div id="toasts"></div><div id="hint" class="hide"></div>
    <div id="skills"></div>
    <div id="vbox" class="hide"><div id="vtxt"></div><div id="vbar"><div id="vfill"></div></div></div>
    <div id="bossbox" class="hide"><div id="bossname"></div><div id="bossbar"><div id="bossfill"></div></div></div>
    <div id="varrow" class="hide">&#9650;</div>
    <div id="banner"></div>
    <div id="hurt"></div>
    <div id="storm" class="hide"></div>
    <div id="touch" class="hide"><div id="stickbase"><div id="stickknob"></div></div>
      <div class="tcol"><button class="tbtn" data-k="dash">Dash</button><button class="tbtn" data-k="jump">Hopp</button></div>
      <div class="tcol2"><button class="tbtn" data-k="q">Q</button><button class="tbtn" data-k="e">E</button><button class="tbtn" data-k="r">R</button></div>
      <button class="tbtn" id="tpause" data-k="pause">II</button><button class="tbtn" id="tsheet" data-k="sheet">i</button></div>
    <button id="bsheet" title="Karakterark (Tab eller I)">Karakterark <u>Tab</u></button>
  </div>
  <div id="screen" class="hide"></div>`;
  const hud = $('#hud'), screen = $('#screen');
  const R = {};
  let skillEls = null, lastW = '', lastI = '';

  R.showScreen = html => { screen.innerHTML = html; screen.classList.remove('hide'); };
  R.hideScreen = () => { screen.classList.add('hide'); screen.innerHTML = ''; };
  R.showHud = on => hud.classList.toggle('hide', !on);
  R.banner = text => { const b = $('#banner'); b.textContent = text; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); };
  R.hurt = () => { const h = $('#hurt'); h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); };
  R.touch = on => $('#touch').classList.toggle('hide', !on);

  // ---------- tittel / Langhuset ----------
  R.title = (meta, sel) => {
    const s = meta.stats;
    const heroes = Object.values(HEROES).map(h => `
      <button class="hero ${h.id === sel ? 'sel' : ''}" data-hero="${h.id}">
        <div class="hname">${h.name}</div><div class="hcls">${h.cls}</div>
        <div class="hdesc">${h.desc}</div>
        <div class="hstats"><span>Liv ${h.hp}</span><span>Rustning ${h.armor}</span><span>Fart ${h.speed}</span></div>
        <div class="htrait">${h.trait}</div>
        <div class="hwep">Våpen: ${WEAPONS[h.weapon].name}</div>
        <div class="hsk">${['q', 'e', 'r'].map(k => `<div><b>${k.toUpperCase()}</b> ${h.skills[k].name}: ${h.skills[k].desc}</div>`).join('')}</div>
      </button>`).join('');
    R.showScreen(`<div class="panel title">
      <div class="logo">FIMBULNATT</div><div class="sub">Tre vintre uten sommer. Jernskogen venter.</div>
      <div class="early">Tidlig versjon: ett rike (Jernskogen), to helter, ti våpen</div>
      <div class="heroes">${heroes}</div>
      <div class="row"><button class="btn big" id="bStart">Gå ut i Jernskogen</button></div>
      <div class="row"><button class="btn" id="bPakt">Artefakter${heatOf(meta) ? " (+" + heatOf(meta) * 20 + " %)" : ""}</button><button class="btn" id="bSmia">Laboratoriet (${fmt(meta.dust)} datakjerner)</button><button class="btn" id="bSet">Innstillinger</button><button class="btn" id="bHelp">Kontroller</button></div>
      <div class="small">Runder: ${s.runs} &middot; Seire: ${s.wins} &middot; Drepte: ${fmt(s.kills)} &middot; Beste tid: ${fmtTime(s.bestTime)} &middot; <a href="index.html">Tilbake til spillhuben</a></div>
    </div>`);
    screen.querySelectorAll('.hero').forEach(b => b.onclick = () => H.selectHero(b.dataset.hero));
    $('#bStart').onclick = () => H.start(); $('#bPakt').onclick = () => H.pacts(); $('#bSmia').onclick = () => H.smia(); $('#bSet').onclick = () => H.settings(); $('#bHelp').onclick = () => H.help();
  };

  const heatOf = meta => Object.keys(meta.pacts || {}).reduce((a, k) => a + ((meta.pacts[k] && PACTS[k]) ? PACTS[k].heat : 0), 0);
  R.pacts = meta => {
    const rows = Object.entries(PACTS).map(([k, d]) => `<button class="pact ${meta.pacts && meta.pacts[k] ? 'on' : ''}" data-p="${k}"><b>${d.name}</b><span>${d.desc}</span><i>+${d.heat * 20} %</i></button>`).join('');
    const h = heatOf(meta);
    R.showScreen(`<div class="panel"><h2>Artefakter</h2><div class="small">Hvert artefakt gjør runden vanskeligere og gir mer datakjerner. Nå: <b>+${h * 20} % datakjerner</b></div><div class="pacts">${rows}</div>
      <div class="row"><button class="btn big" id="bBack">Tilbake</button></div></div>`);
    screen.querySelectorAll('[data-p]').forEach(b => b.onclick = () => H.togglePact(b.dataset.p));
    $('#bBack').onclick = () => H.toTitle();
  };
  R.help = () => {
    R.showScreen(`<div class="panel"><h2>Kontroller</h2>
      <table class="keys">
      <tr><td>WASD / piltaster</td><td>Gå</td></tr><tr><td>Mellomrom</td><td>Hopp (unngår bakkeangrep)</td></tr>
      <tr><td>Shift</td><td>Dash (kort usårbarhet)</td></tr><tr><td>Q / E</td><td>Ferdigheter</td></tr><tr><td>R</td><td>Ultimat (lader med drap)</td></tr>
      <tr><td>F</td><td>Hold inne ved varden for å tenne den (eller stå ved den)</td></tr>
      <tr><td>Esc / Tab</td><td>Pause</td></tr><tr><td>1 2 3</td><td>Velg kort ved nivåoppgang</td></tr>
      <tr><td>X / C / B</td><td>Bytt kort / hopp over / forby</td></tr><tr><td>Hold U</td><td>Frigjør deg hvis du sitter fast (2 sek)</td></tr>
      <tr><td>Mobil</td><td>Dra på venstre side for å gå. Knapper til høyre.</td></tr></table>
      <h3>Slik fungerer en runde</h3>
      <p>Våpnene angriper automatisk. Samle erfaring og velg kort. Etter 4:00 tennes en varde et stykke unna: hold F ved den, og bli innenfor ringen i 60 sekunder. Da kommer Steintitanen. Tenn varden før 7:00, ellers kommer Fimbulstormen.</p>
      <div class="row"><button class="btn" id="bBack">Tilbake</button></div></div>`);
    $('#bBack').onclick = () => H.toTitle();
  };

  R.settings = meta => {
    const st = meta.settings;
    R.showScreen(`<div class="panel"><h2>Innstillinger</h2>
      <label class="set"><input type="checkbox" id="sAuto" ${st.autoAim ? 'checked' : ''}> Automatisk sikte (av = sikt med musen)</label>
      <label class="set"><input type="checkbox" id="sShake" ${st.shake ? 'checked' : ''}> Skjermristing</label>
      <label class="set"><input type="checkbox" id="sNums" ${st.dmgNums ? 'checked' : ''}> Skadetall</label>
      <label class="set">Lyd <input type="range" id="sVol" min="0" max="100" value="${Math.round(st.vol * 100)}"></label>
      <div class="row"><button class="btn" id="bBack">Ferdig</button><button class="btn warn" id="bReset">Nullstill lagring</button></div></div>`);
    $('#sAuto').onchange = e => H.setSetting('autoAim', e.target.checked); $('#sShake').onchange = e => H.setSetting('shake', e.target.checked); $('#sNums').onchange = e => H.setSetting('dmgNums', e.target.checked);
    $('#sVol').oninput = e => H.setSetting('vol', e.target.value / 100);
    $('#bBack').onclick = () => H.toTitle();
    $('#bReset').onclick = () => { if (confirm('Slette all fremgang i Fimbulnatt?')) H.reset(); };
  };

  R.smia = meta => {
    const rows = Object.entries(SMIA).map(([id, d]) => {
      const l = meta.smia[id] || 0, max = l >= d.max, cost = d.cost(l);
      return `<div class="srow"><div><b>${d.name}</b> <span class="lv">${l}/${d.max}</span><div class="small">${d.desc}</div></div>
        <button class="btn" data-id="${id}" ${max || meta.dust < cost ? 'disabled' : ''}>${max ? 'Maks' : cost + ' datakjerner'}</button></div>`;
    }).join('');
    const sg = SAGAS.map(s => `<div class="saga ${s.test(meta.stats) ? 'done' : ''}">${s.test(meta.stats) ? '&#10003; ' : ''}<b>${s.name}</b>: ${s.desc}</div>`).join('');
    R.showScreen(`<div class="panel"><h2>Laboratoriet</h2><div class="small">Datakjerner: <b>${fmt(meta.dust)}</b></div>${rows}<h3>Oppdrag</h3>${sg}
      <div class="row"><button class="btn" id="bBack">Tilbake</button></div></div>`);
    screen.querySelectorAll('[data-id]').forEach(b => b.onclick = () => H.buy(b.dataset.id));
    $('#bBack').onclick = () => H.toTitle();
  };

  // ---------- kort ----------
  const cardInfo = (c, G) => {
    if (c.kind === 'heal') return { t: 'Hvile', s: 'Gjenvinn 30 % liv', tag: 'Bonus', col: '#e05a5a' };
    if (c.kind === 'wnew') { const d = WEAPONS[c.id]; return { t: d.name, s: d.desc, tag: 'Nytt våpen', col: d.col, icon: icon(d.id, d.col, 34) }; }
    if (c.kind === 'wup') { const d = WEAPONS[c.id], w = G.weapons.find(w => w.id === c.id); const a = wstats(G, w), nx = wstats(G, { ...w, lvl: w.lvl + 1 }); return { t: d.name, s: `Nivå ${w.lvl} &rarr; ${w.lvl + 1}. Skade ${Math.round(a.dmg)} &rarr; ${Math.round(nx.dmg)}${nx.count > a.count ? ', +1 treff/prosjektil' : ''}`, tag: 'Oppgrader', col: d.col, icon: icon(d.id, d.col, 34) }; }
    if (c.kind === 'evo') { const d = WEAPONS[c.id]; return { t: d.evo.name, s: d.evo.desc, tag: 'Utvikling', col: '#ffd86a', icon: icon(d.id, '#ffd86a', 34), evo: true }; }
    if (c.kind === 'item') { const d = ITEMS[c.id], r = RARITY[d.rar], n = G.items[c.id] || 0; return { t: d.name, s: d.desc + (n ? ` (du har ${n})` : ''), tag: r.name + ' gave', col: r.col, icon: icon(c.id, r.col, 34), evo: d.rar >= 3, rar: d.rar }; }
    const d = PASSIVES[c.id], l = G.passives[c.id] || 0;
    return { t: d.name, s: d.desc, tag: l ? `Nivå ${l} &rarr; ${l + 1}` : 'Ny egenskap', col: '#9ec1ff', icon: icon(c.id, '#9ec1ff', 34) };
  };
  // ---------- kasseåpning (rulett) ----------
  let cs = null; // aktiv kasseåpning
  R.caseReady = () => !cs || cs.ready;
  R.caseSkip = () => { if (cs && !cs.ready) cs.reels.forEach(r => finishReel(r, true)); };
  const TW = () => (window.innerWidth <= 700 ? 78 : 100);
  function finishReel(r, instant) {
    if (r.done) return; r.done = true;
    if (instant) { r.strip.style.transition = 'none'; r.strip.style.transform = `translateX(${-r.target}px)`; }
    r.el.classList.add('landed'); r.tiles[r.at].classList.add('win');
    const rar = ITEMS[r.id].rar; sfx(rar >= 2 ? 'level' : 'chest');
    if (rar >= 3) { screen.classList.add('flash'); setTimeout(() => screen.classList.remove('flash'), 900); }
    if (cs && cs.reels.every(x => x.done)) {
      cs.ready = true;
      screen.querySelectorAll('.cres .btn').forEach(b => b.disabled = false);
      if (cs.reels.length === 1) { const id = cs.id; setTimeout(() => { if (cs && cs.id === id && screen.isConnected && !cs.picked) { cs.picked = 1; H.pick(0); } }, 3200); }
    }
  }
  function runCase(G) {
    const id = Math.random(); cs = { id, ready: false, reels: [], picked: 0 };
    const w = TW();
    screen.querySelectorAll('.case').forEach((el, i) => {
      const c = G.cards[i], strip = el.querySelector('.strip'), reel = el.querySelector('.reel');
      const tiles = [...strip.children], rw = reel.clientWidth;
      const target = (c.at + c.off) * w - rw / 2, dur = 5200 + i * 700;
      const r = { el, strip, tiles, at: c.at, id: c.id, target, done: false, dur, t0: 0, lastTick: -1 };
      cs.reels.push(r);
      reel.onclick = () => R.caseSkip();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        r.t0 = performance.now();
        strip.style.transition = `transform ${dur}ms cubic-bezier(.16,.52,.12,1)`; strip.style.transform = `translateX(${-target}px)`;
      }));
    });
    const tick = () => {
      if (!cs || cs.id !== id || !screen.isConnected) return;
      const now = performance.now(); let any = false;
      for (const r of cs.reels) {
        if (r.done || !r.t0) { if (!r.done) any = true; continue; }
        const m = new DOMMatrix(getComputedStyle(r.strip).transform), x = -m.m41, tileIdx = Math.floor((x + r.strip.parentNode.clientWidth / 2) / w);
        if (tileIdx !== r.lastTick) { r.lastTick = tileIdx; if (r === cs.reels[0] || true) sfx('tick'); }
        if (now - r.t0 >= r.dur + 80) finishReel(r, false); else any = true;
      }
      if (any) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  R.cards = G => {
    if (G.cardMode === 'item') {
      const pick = G.cards.length, w = TW();
      const html = G.cards.map((c, i) => {
        const d = ITEMS[c.id], r = RARITY[d.rar], n = G.items[c.id] || 0;
        const tiles = c.strip.map(id => { const q = ITEMS[id], rr = RARITY[q.rar]; return `<div class="tile r${q.rar}" style="--c:${rr.col};width:${w}px">${icon(id, rr.col, 38)}<span>${q.name}</span></div>`; }).join('');
        return `<div class="case r${d.rar}" style="--c:${r.col}"><div class="reel"><div class="strip">${tiles}</div><div class="cmark"></div></div>
          <div class="cres"><div class="cic">${icon(c.id, r.col, 46)}</div><div class="ctx"><div class="crar">${r.name} gave</div><div class="cnm">${d.name}${n ? ` <small>(du har ${n})</small>` : ''}</div><div class="cds">${d.desc}</div></div>
          <button class="btn ${pick > 1 ? '' : 'big'}" data-i="${i}" disabled>${pick > 1 ? 'Velg (' + (i + 1) + ')' : 'Ta imot (Mellomrom)'}</button></div></div>`;
      }).join('');
      R.showScreen(`<div class="panel lv itemmode casepanel"><h2>${G.cardTitle}</h2><div class="small">Mellomrom eller klikk hopper over rullen, og Mellomrom tar imot gaven</div><div class="cases ${pick > 1 ? 'm3' : ''}">${html}</div></div>`);
      screen.querySelectorAll('.cres .btn').forEach(b => b.onclick = () => { if (cs) cs.picked = 1; H.pick(+b.dataset.i); });
      runCase(G);
      return;
    }
    cs = null;
    const html = G.cards.map((c, i) => { const x = cardInfo(c, G); return `<button class="card r${x.rar ?? ''} ${x.evo ? 'evo' : ''} ${G.banMode ? 'banmode' : ''}" data-i="${i}" style="--c:${x.col}">
      <div class="ctag">${x.tag}</div><div class="cicon">${x.icon || ''}</div><div class="ctitle">${x.t}</div><div class="cdesc">${x.s}</div><div class="ckey">${i + 1}</div></button>`; }).join('');
    R.showScreen(`<div class="panel lv"><h2>Nivå ${G.level}</h2><div class="small">${G.banMode ? 'Velg et kort å forby' : 'Velg ett kort'}</div><div class="cards">${html}</div>
      <div class="row"><button class="btn" id="bRe" ${G.rerolls ? '' : 'disabled'}>Bytt (X) &times;${G.rerolls}</button><button class="btn" id="bBan" ${G.banish ? '' : 'disabled'}>Forby (B) &times;${G.banish}</button><button class="btn" id="bSkip">Hopp over (C)</button></div></div>`);
    screen.querySelectorAll('.card').forEach(b => b.onclick = () => H.pick(+b.dataset.i));
    $('#bRe').onclick = () => H.reroll(); $('#bBan').onclick = () => H.ban(); $('#bSkip').onclick = () => H.skip();
  };

  // ---------- karakterark ----------
  R.sheet = G => {
    const B = breakdown(G), act = B.filter(b => b.active), off = B.filter(b => !b.active);
    const row = b => `<details class="st"><summary><span>${b.name}</span><b>${b.value}</b></summary><div class="sd">${b.desc}</div>${b.parts.map(p => `<div class="sp"><span>${p.src}</span><i>${p.text}</i></div>`).join('') || '<div class="sp"><span>Ingen kilder ennå</span></div>'}</details>`;
    const ws = G.weapons.map(w => { const d = WEAPONS[w.id], i = weaponInfo(G, w); return `<div class="sw"><span class="swi">${icon(w.id, d.col, 26)}</span><div><b>${w.evo ? d.evo.name : d.name}</b> <small>nivå ${w.lvl}${w.evo ? ' (utviklet)' : ''}</small><div class="small">${w.evo ? d.evo.desc : d.desc}</div><div class="sv">Skade ${i.dmg} &middot; ${i.count} treff &middot; ${(1 / i.cd).toFixed(2).replace('.', ',')} angrep/s &middot; rekkevidde ${i.range.toFixed ? i.range.toFixed(1).replace('.', ',') : i.range}${i.pierce ? ' &middot; gjennomb. ' + i.pierce : ''}</div></div></div>`; }).join('');
    const ps = Object.entries(G.passives).map(([k, l]) => `<div class="sw"><span class="swi">${icon(k, '#9ec1ff', 26)}</span><div><b>${PASSIVES[k].name}</b> <small>nivå ${l}</small><div class="small">${PASSIVES[k].desc}</div></div></div>`).join('') || '<div class="small">Ingen ennå</div>';
    const its = Object.entries(G.items).sort((a, b) => ITEMS[b[0]].rar - ITEMS[a[0]].rar).map(([k, n]) => { const d = ITEMS[k], r = RARITY[d.rar], ef = itemEffect(G, k); return `<div class="sw it r${d.rar}" style="--c:${r.col}"><span class="swi">${icon(k, r.col, 28)}</span><div><b style="color:${r.col}">${d.name}${n > 1 ? ' x' + n : ''}</b> <small>${r.name}</small><div class="small">${d.desc}</div>${ef.length ? `<div class="sv">${ef.join(' &middot; ')}</div>` : ''}</div></div>`; }).join('') || '<div class="small">Ingen gjenstander ennå. Åpne kister og bruk altere.</div>';
    const h = G.hero;
    R.showScreen(`<div class="panel sheet"><h2>Karakterark</h2><div class="small">${h.name} &middot; nivå ${G.level} &middot; ${G.kills} drepte &middot; ${G.silver} sølv. Trykk på en egenskap for å se hvor den kommer fra.</div>
      <div class="sgrid"><div class="scol"><h3>Egenskaper</h3>${act.map(row).join('')}${off.length ? `<details class="st off"><summary><span>Uten bonus (${off.length})</span></summary>${off.map(b => `<div class="sp"><span>${b.name}</span><i>${b.value}</i></div><div class="small">${b.desc}</div>`).join('')}</details>` : ''}</div>
      <div class="scol"><h3>Våpen</h3>${ws}<h3>Egenskaper (kort)</h3>${ps}<h3>Gjenstander (${Object.values(G.items).reduce((a, b) => a + b, 0)})</h3>${its}</div></div>
      <div class="row"><button class="btn big" id="bRes">Fortsett (Tab)</button><button class="btn" id="bBack">Pause</button></div></div>`);
    $('#bRes').onclick = () => H.resume(); $('#bBack').onclick = () => H.pauseMenu();
  };

  R.pause = G => {
    const ws = G.weapons.map(w => `<div>${WEAPONS[w.id].name} ${w.evo ? WEAPONS[w.id].evo.name : 'nivå ' + w.lvl}</div>`).join('');
    const ps = Object.entries(G.passives).map(([k, l]) => `<div>${PASSIVES[k].name} ${l}</div>`).join('') || '<div class="small">Ingen ennå</div>';
    const its = Object.entries(G.items).map(([k, n]) => `<div class="pit" style="color:${RARITY[ITEMS[k].rar].col}">${icon(k, RARITY[ITEMS[k].rar].col, 20)}<b>${ITEMS[k].name}${n > 1 ? ' x' + n : ''}</b><span>${ITEMS[k].desc}</span></div>`).join('') || '<div class="small">Ingen gjenstander ennå. Åpne kister og bruk altere.</div>';
    R.showScreen(`<div class="panel"><h2>Pause</h2><div class="two"><div><h3>Våpen</h3>${ws}</div><div><h3>Egenskaper</h3>${ps}</div></div><h3>Gjenstander</h3><div class="pitems">${its}</div>
      <div class="row"><button class="btn big" id="bRes">Fortsett</button><button class="btn" id="bSheet">Karakterark</button><button class="btn" id="bSet">Innstillinger</button><button class="btn warn" id="bQuit">Gi opp runden</button></div></div>`);
    $('#bRes').onclick = () => H.resume(); $('#bSheet').onclick = () => H.sheet(); $('#bQuit').onclick = () => H.quit(); $('#bSet').onclick = () => H.settings(true);
  };

  R.end = (G, gained, newBest) => {
    const r = G.result, win = r.win;
    R.showScreen(`<div class="panel end ${win ? 'win' : 'lose'}"><div class="logo">${win ? 'Steintitanen er falt' : 'Du falt på Titanic Plains'}</div>
      <div class="sub">${win ? 'Signalbluss sendt. Vinteren trekker seg tilbake, for denne gang.' : 'Mørket tok deg. Laboratoriet venter.'}</div>
      <div class="stats"><div><b>${fmtTime(r.time)}</b><span>Tid</span></div><div><b>${r.kills}</b><span>Drepte</span></div><div><b>${r.level}</b><span>Nivå</span></div><div><b>${r.silver}</b><span>Sølv</span></div><div><b>${r.items || 0}</b><span>Gjenstander</span></div></div>
      <div class="gain">+${gained} datakjerner${newBest ? ' &middot; ny rekordtid' : ''}</div>
      <div class="row"><button class="btn big" id="bAgain">Ny runde</button><button class="btn" id="bHub">Langhuset</button></div></div>`);
    $('#bAgain').onclick = () => H.again(); $('#bHub').onclick = () => H.toTitle();
  };

  // ---------- HUD ----------
  R.hudInit = G => {
    const sk = G.hero.skills;
    $('#skills').innerHTML = ['q', 'e', 'r'].map(k => `<div class="sk" data-k="${k}"><u>${k.toUpperCase()}</u><b>${icon(SKILL_ICON[sk[k].name] || 'styrke', '#e8edf2', 28)}</b><span>${sk[k].name}</span><i></i></div>`).join('') + `<div class="sk" data-k="dash"><u>SP</u><b>${icon('dash', '#e8edf2', 28)}</b><span>Dash</span><i></i></div>`;
    skillEls = {}; document.querySelectorAll('#skills .sk').forEach(el => skillEls[el.dataset.k] = el); lastW = '';
  };
  let chestCostUI = () => 0;
  R.setChestCost = f => { chestCostUI = f; };
  R.itemToast = (id) => {
    const d = ITEMS[id], r = RARITY[d.rar], el = document.createElement('div');
    el.className = 'toast r' + d.rar; el.style.setProperty('--c', r.col);
    el.innerHTML = `<div class="ti">${icon(id, r.col, 34)}</div><div><div class="tr">${r.name} gave</div><div class="tn">${d.name}</div><div class="td">${d.desc}</div></div>`;
    const box = $('#toasts'); box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, 4200);
  };
  let lastHud = 0;
  R.hud = (G, view) => {
    const now = performance.now(); if (now - lastHud < 60) return; lastHud = now;
    const p = G.p;
    $('#hpfill').style.width = Math.max(0, p.hp / p.max * 100) + '%'; $('#shfill').style.width = G.shMax > 0 ? Math.min(100, G.shield / p.max * 100) + '%' : '0%'; $('#hptxt').textContent = Math.ceil(Math.max(0, p.hp)) + ' / ' + p.max;
    $('#xpfill').style.width = (G.xp / G.xpNext * 100) + '%'; $('#lvl').textContent = 'Nivå ' + G.level;
    $('#timer').textContent = fmtTime(G.t); $('#kills').textContent = G.kills + ' drepte \u00B7 ' + G.silver + ' sølv';
    const wl = G.weapons.map(w => `<div class="wi" style="--c:${WEAPONS[w.id].col}" title="${WEAPONS[w.id].name}"><b>${icon(w.id, WEAPONS[w.id].col, 22)}</b><span>${w.evo ? '*' : w.lvl}</span></div>`).join('') + Object.entries(G.passives).map(([k, l]) => `<div class="wi pa" title="${PASSIVES[k].name}"><b>${icon(k, '#b7c4d4', 20)}</b><span>${l}</span></div>`).join('');
    if (wl !== lastW) { $('#wlist').innerHTML = wl; lastW = wl; }
    const il = Object.entries(G.items).map(([k, n]) => `<div class="wi it r${ITEMS[k].rar}" style="--c:${RARITY[ITEMS[k].rar].col}" title="${ITEMS[k].name}: ${ITEMS[k].desc}"><b>${icon(k, RARITY[ITEMS[k].rar].col, 20)}</b>${n > 1 ? `<span>${n}</span>` : ''}</div>`).join('');
    if (il !== lastI) { $('#ilist').innerHTML = il; lastI = il; }
    // veiledning ved kister og skrin
    let hint = '';
    for (const c of G.chests) { if (c.open) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < 5) { const cost = chestCost(G, c); hint = `${['Trekiste', 'Jernkiste', 'Gullkiste'][c.tier]}: ${cost ? cost + ' sølv' : 'gratis'} (gå inn i kisten)`; break; } }
    for (const sh of G.shrines) { if (sh.used) continue; const d = Math.hypot(sh.x - p.x, sh.z - p.z); if (d < 4.5) { const cst = shrineCost(G, sh); hint = `Hold F: ${SHRINES[sh.kind].name}${cst ? ' (' + cst + ' sølv)' : ''}. ${SHRINES[sh.kind].desc}`; if (sh.hold > 0) hint += ' ...'; break; } }
    const hb = $('#hint'); hb.classList.toggle('hide', !hint); if (hint) hb.textContent = hint;
    const cd = (k, cur, max) => { const el = skillEls[k]; el.classList.toggle('rdy', cur <= 0); el.querySelector('i').style.height = Math.max(0, Math.min(1, cur / max)) * 100 + '%'; };
    const sk = G.hero.skills; cd('q', p.qcd, sk.q.cd); cd('e', p.ecd, sk.e.cd); cd('dash', p.dashCd, 2.2);
    document.querySelectorAll('.tbtn').forEach(b=>{const el=skillEls[b.dataset.k];if(el)b.classList.toggle('cd',!el.classList.contains('rdy'));});
    const r = skillEls.r; r.classList.toggle('rdy', p.ult >= 100); r.querySelector('i').style.height = (100 - p.ult) + '%';
    // varde
    const v = G.varde, vb = $('#vbox'), va = $('#varrow');
    if (v.state === 'idle') { vb.classList.remove('hide'); $('#vtxt').textContent = v.hold > 0 ? 'Tenner varden ...' : 'Varde funnet: gå dit og hold F'; $('#vfill').style.width = (v.hold * 100) + '%'; }
    else if (v.state === 'charging') { vb.classList.remove('hide'); $('#vtxt').textContent = v.inside ? 'Varden lades: ' + Math.floor(v.charge) + ' / 60' : 'Gå tilbake til ringen'; $('#vfill').style.width = (v.charge / 60 * 100) + '%'; }
    else vb.classList.add('hide');
    const bb = $('#bossbox'); if (v.state === 'boss' && G.boss && !G.boss.dead) { bb.classList.remove('hide'); $('#bossname').textContent = BOSS.name; $('#bossfill').style.width = Math.max(0, G.boss.hp / G.boss.max * 100) + '%'; } else bb.classList.add('hide');
    // pil mot varde
    if (v.state === 'idle' || v.state === 'charging') {
      const s = view.project(v.x, 0, v.z), off = s.behind || s.x < 40 || s.x > innerWidth - 40 || s.y < 60 || s.y > innerHeight - 60;
      if (off && Math.hypot(v.x - p.x, v.z - p.z) > 6) { va.classList.remove('hide'); const ang = Math.atan2(v.x - p.x, -(v.z - p.z)); const cx = innerWidth / 2, cy = innerHeight / 2, k = Math.min((cx - 50) / Math.max(0.01, Math.abs(Math.sin(ang))), (cy - 80) / Math.max(0.01, Math.abs(Math.cos(ang)))); va.style.transform = `translate(${cx + Math.sin(ang) * k}px,${cy - Math.cos(ang) * k}px) translate(-50%,-50%) rotate(${ang}rad)`; } else va.classList.add('hide');
    } else va.classList.add('hide');
    $('#storm').classList.toggle('hide', !G.stormOn); if (G.stormOn) $('#storm').textContent = 'Fimbulstormen: tenn varden';
  };
  return R;
}
