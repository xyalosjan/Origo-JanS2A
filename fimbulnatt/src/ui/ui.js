// DOM-grensesnitt: meny, HUD, kort, pause, slutt. Alle tekster er på norsk bokmål.
import { HEROES, WEAPONS, PASSIVES, SMIA, SAGAS, ENEMIES, BOSS, CHIEF, ITEMS, RARITY, SHRINES, PACTS } from '../data/defs.js';
import { icon, SKILL_ICON } from './icons.js';
import { fmtTime, fmt } from '../core/util.js';
import { wstats, shrineCost, chestCost } from '../game/sim.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createUI(root, H) {
  root.innerHTML = `
  <div id="hud" class="hide">
    <div id="xpbar"><div id="xpfill"></div></div>
    <div id="hpbox"><div id="hpbar"><div id="hpfill"></div><span id="hptxt"></span></div><div id="lvl"></div></div>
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
      <button class="tbtn" id="tpause" data-k="pause">II</button></div>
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
      <div class="row"><button class="btn" id="bPakt">Pakter${heatOf(meta) ? " (+" + heatOf(meta) * 20 + " %)" : ""}</button><button class="btn" id="bSmia">Smia (${fmt(meta.dust)} runestøv)</button><button class="btn" id="bSet">Innstillinger</button><button class="btn" id="bHelp">Kontroller</button></div>
      <div class="small">Runder: ${s.runs} &middot; Seire: ${s.wins} &middot; Drepte: ${fmt(s.kills)} &middot; Beste tid: ${fmtTime(s.bestTime)} &middot; <a href="index.html">Tilbake til spillhuben</a></div>
    </div>`);
    screen.querySelectorAll('.hero').forEach(b => b.onclick = () => H.selectHero(b.dataset.hero));
    $('#bStart').onclick = () => H.start(); $('#bPakt').onclick = () => H.pacts(); $('#bSmia').onclick = () => H.smia(); $('#bSet').onclick = () => H.settings(); $('#bHelp').onclick = () => H.help();
  };

  const heatOf = meta => Object.keys(meta.pacts || {}).reduce((a, k) => a + ((meta.pacts[k] && PACTS[k]) ? PACTS[k].heat : 0), 0);
  R.pacts = meta => {
    const rows = Object.entries(PACTS).map(([k, d]) => `<button class="pact ${meta.pacts && meta.pacts[k] ? 'on' : ''}" data-p="${k}"><b>${d.name}</b><span>${d.desc}</span><i>+${d.heat * 20} %</i></button>`).join('');
    const h = heatOf(meta);
    R.showScreen(`<div class="panel"><h2>Pakter med mørket</h2><div class="small">Hver pakt gjør runden vanskeligere og gir mer runestøv. Nå: <b>+${h * 20} % runestøv</b></div><div class="pacts">${rows}</div>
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
      <p>Våpnene angriper automatisk. Samle erfaring og velg kort. Etter 4:00 tennes en varde et stykke unna: hold F ved den, og bli innenfor ringen i 60 sekunder. Da kommer Angerboda. Tenn varden før 7:00, ellers kommer Fimbulstormen.</p>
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
        <button class="btn" data-id="${id}" ${max || meta.dust < cost ? 'disabled' : ''}>${max ? 'Maks' : cost + ' runestøv'}</button></div>`;
    }).join('');
    const sg = SAGAS.map(s => `<div class="saga ${s.test(meta.stats) ? 'done' : ''}">${s.test(meta.stats) ? '&#10003; ' : ''}<b>${s.name}</b>: ${s.desc}</div>`).join('');
    R.showScreen(`<div class="panel"><h2>Smia</h2><div class="small">Runestøv: <b>${fmt(meta.dust)}</b></div>${rows}<h3>Sagaer</h3>${sg}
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
  R.cards = G => {
    const html = G.cards.map((c, i) => { const x = cardInfo(c, G); return `<button class="card r${x.rar ?? ''} ${x.evo ? 'evo' : ''} ${G.banMode ? 'banmode' : ''}" data-i="${i}" style="--c:${x.col}">
      <div class="ctag">${x.tag}</div><div class="cicon">${x.icon || ''}</div><div class="ctitle">${x.t}</div><div class="cdesc">${x.s}</div><div class="ckey">${i + 1}</div></button>`; }).join('');
    R.showScreen(`<div class="panel lv ${G.cardMode ? 'itemmode' : ''}"><h2>${G.cardMode ? G.cardTitle : 'Nivå ' + G.level}</h2><div class="small">${G.banMode ? 'Velg et kort å forby' : 'Velg ett kort'}</div><div class="cards">${html}</div>
      ${G.cardMode ? '' : `<div class="row"><button class="btn" id="bRe" ${G.rerolls ? '' : 'disabled'}>Bytt (X) &times;${G.rerolls}</button><button class="btn" id="bBan" ${G.banish ? '' : 'disabled'}>Forby (B) &times;${G.banish}</button><button class="btn" id="bSkip">Hopp over (C)</button></div>`}</div>`);
    screen.querySelectorAll('.card').forEach(b => b.onclick = () => H.pick(+b.dataset.i));
    if (!G.cardMode) { $('#bRe').onclick = () => H.reroll(); $('#bBan').onclick = () => H.ban(); $('#bSkip').onclick = () => H.skip(); }
  };

  R.pause = G => {
    const ws = G.weapons.map(w => `<div>${WEAPONS[w.id].name} ${w.evo ? WEAPONS[w.id].evo.name : 'nivå ' + w.lvl}</div>`).join('');
    const ps = Object.entries(G.passives).map(([k, l]) => `<div>${PASSIVES[k].name} ${l}</div>`).join('') || '<div class="small">Ingen ennå</div>';
    const its = Object.entries(G.items).map(([k, n]) => `<div class="pit" style="color:${RARITY[ITEMS[k].rar].col}">${icon(k, RARITY[ITEMS[k].rar].col, 20)}<b>${ITEMS[k].name}${n > 1 ? ' x' + n : ''}</b><span>${ITEMS[k].desc}</span></div>`).join('') || '<div class="small">Ingen gjenstander ennå. Åpne kister og bruk altere.</div>';
    R.showScreen(`<div class="panel"><h2>Pause</h2><div class="two"><div><h3>Våpen</h3>${ws}</div><div><h3>Egenskaper</h3>${ps}</div></div><h3>Gjenstander</h3><div class="pitems">${its}</div>
      <div class="row"><button class="btn big" id="bRes">Fortsett</button><button class="btn" id="bSet">Innstillinger</button><button class="btn warn" id="bQuit">Gi opp runden</button></div></div>`);
    $('#bRes').onclick = () => H.resume(); $('#bQuit').onclick = () => H.quit(); $('#bSet').onclick = () => H.settings(true);
  };

  R.end = (G, gained, newBest) => {
    const r = G.result, win = r.win;
    R.showScreen(`<div class="panel end ${win ? 'win' : 'lose'}"><div class="logo">${win ? 'Angerboda er falt' : 'Du falt i Jernskogen'}</div>
      <div class="sub">${win ? 'Varden brenner. Vinteren trekker seg tilbake, for denne gang.' : 'Mørket tok deg. Smia venter.'}</div>
      <div class="stats"><div><b>${fmtTime(r.time)}</b><span>Tid</span></div><div><b>${r.kills}</b><span>Drepte</span></div><div><b>${r.level}</b><span>Nivå</span></div><div><b>${r.silver}</b><span>Sølv</span></div><div><b>${r.items || 0}</b><span>Gjenstander</span></div></div>
      <div class="gain">+${gained} runestøv${newBest ? ' &middot; ny rekordtid' : ''}</div>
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
    $('#hpfill').style.width = Math.max(0, p.hp / p.max * 100) + '%'; $('#hptxt').textContent = Math.ceil(Math.max(0, p.hp)) + ' / ' + p.max;
    $('#xpfill').style.width = (G.xp / G.xpNext * 100) + '%'; $('#lvl').textContent = 'Nivå ' + G.level;
    $('#timer').textContent = fmtTime(G.t); $('#kills').textContent = G.kills + ' drepte \u00B7 ' + G.silver + ' sølv';
    const wl = G.weapons.map(w => `<div class="wi" style="--c:${WEAPONS[w.id].col}" title="${WEAPONS[w.id].name}"><b>${icon(w.id, WEAPONS[w.id].col, 22)}</b><span>${w.evo ? '*' : w.lvl}</span></div>`).join('') + Object.entries(G.passives).map(([k, l]) => `<div class="wi pa" title="${PASSIVES[k].name}"><b>${icon(k, '#b7c4d4', 20)}</b><span>${l}</span></div>`).join('');
    if (wl !== lastW) { $('#wlist').innerHTML = wl; lastW = wl; }
    const il = Object.entries(G.items).map(([k, n]) => `<div class="wi it r${ITEMS[k].rar}" style="--c:${RARITY[ITEMS[k].rar].col}" title="${ITEMS[k].name}: ${ITEMS[k].desc}"><b>${icon(k, RARITY[ITEMS[k].rar].col, 20)}</b>${n > 1 ? `<span>${n}</span>` : ''}</div>`).join('');
    if (il !== lastI) { $('#ilist').innerHTML = il; lastI = il; }
    // veiledning ved kister og altere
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
