// DOM-grensesnitt: meny, HUD (Risk of Rain 2-oppsett), kasseåpning, pause, slutt. Norsk bokmål.
import { CHAPTERS, HERO_BIO, HERO_END, LORE, unlockedChapters } from '../data/story.js';
import { SMIA, SAGAS, ITEMS, ENEMIES, BOSSES, SHRINES, EQUIP, MODIFIERS, RARITY, PACTS, PACT_REQ, pactOpen, AFFIXES, PRESTIGE, CHEST_TIERS } from '../data/defs.js';
import { SURVIVORS, SURV_ORDER } from '../data/survivors.js';
import { MAIN_STAGES, HIDDEN_STAGES, DIFFS, SUBDIFF, STAGES } from '../data/stages.js';
import { dateKey, dailyHero, dailyLabel } from '../game/meta2.js';
import '../data/quests.js';
import { ALTS, ALT_UNLOCK, altOpen } from '../data/alts.js';
import { icon, skillIcon } from './icons.js';
import { fmtTime, fmt } from '../core/util.js';
import { coeff, scLeft, A_REROLL, A_SKIP, A_BAN } from '../game/sim.js';
import { SCROLLS, SCROLL_SLOTS, SCROLL_MAX } from '../data/scrolls.js';
import { breakdown, itemEffect } from '../game/stats.js';
import { sfx } from '../core/audio.js';
import { ADM_STATS, ADM_SPEEDS, admInfo, admOK } from '../game/admin.js';

const $ = (s, r = document) => r.querySelector(s);
const SLOT_KEYS = [['m1', 'VM'], ['m2', 'HM'], ['sh', 'SHIFT'], ['r', 'R']];
const SLOT_NAMES = ['Primær', 'Sekundær', 'Utility', 'Spesial'];
const unlockText = u => u ? `Original: ${u.ror}. I Fimbulnatt: ${u.fn}.` : '';

export function createUI(root, H) {
  root.innerHTML = `
  <div id="hud" class="hide">
    <div id="topr"><div id="dname">Easy</div><div id="dpct"></div><div id="dbar"><div id="dfill"></div></div><div id="timer">00:00</div><div id="stg"></div><div id="obj"></div></div>
    <div id="ilist"></div><div id="toasts"></div>
    <div id="xh"><i></i><i></i><i></i><i></i></div>
    <div id="hint" class="hide"></div>
    <div id="botl"><div id="slist"></div><div id="lvl">Nivå 1</div><div id="hpbar"><div id="shfill"></div><div id="hpfill"></div><span id="hptxt"></span></div><div id="xpbar"><div id="xpfill"></div></div><div id="gold"></div></div>
    <div id="skills"></div>
    <div id="bossbox" class="hide"><div id="bossname"></div><div id="bossbar"><div id="bossfill"></div></div></div>
    <canvas id="mm" width="300" height="300"></canvas>
    <div id="tarrow" class="hide">&#9650;</div>
    <div id="banner"><b></b><span></span></div>
    <div id="hurt"></div>
    <div id="touch" class="hide">
      <div id="stickbase"><div id="stickknob"></div></div>
      <div class="tpad"><button class="tbtn big" data-k="m1">Skyt</button><button class="tbtn" data-k="m2">Sek</button><button class="tbtn" data-k="sh">Util</button><button class="tbtn" data-k="r">Spes</button></div>
      <div class="tpad2"><button class="tbtn" data-k="jump">Hopp</button><button class="tbtn" data-k="e">E</button><button class="tbtn" data-k="slide">Gli</button><button class="tbtn" data-k="q">Utstyr</button></div>
      <button class="tbtn" id="tpause" data-k="pause">II</button><button class="tbtn" id="tsheet" data-k="sheet">i</button></div>
    <button id="bsheet" title="Karakterark (Tab)">Karakterark <u>Tab</u></button>
  </div>
  <div id="screen" class="hide"></div>`;
  const hud = $('#hud'), screen = $('#screen');
  const R = {};
  let skillEls = null, lastI = '', maxCd = {}, eqId = null;

  R.showScreen = (html, cls) => { screen.innerHTML = html; screen.className = cls || ''; };
  R.hideScreen = () => { screen.classList.add('hide'); screen.innerHTML = ''; };
  R.showHud = on => hud.classList.toggle('hide', !on);
  R.banner = (text, sub) => { const b = $('#banner'); b.querySelector('b').textContent = text; b.querySelector('span').textContent = sub || ''; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); };
  R.hurt = () => { const h = $('#hurt'); h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); };
  R.touch = on => $('#touch').classList.toggle('hide', !on);
  R.toast = (title, sub, col) => {
    const el = document.createElement('div'); el.className = 'toast'; el.style.setProperty('--c', col || '#ffd86a');
    el.innerHTML = `<div><div class="tr">${title}</div><div class="tn">${sub}</div></div>`;
    const box = $('#toasts'); box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, Math.max(4200, 1800 + String(sub).length * 55));
  };

  // ---------- hovedmeny, valg av overlevende, flerspiller ----------
  const LOCK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const portrait = (sv, locked) => locked ? `<div class="por lock">${LOCK}</div>` : `<img class="por-img" src="fimbulnatt/assets/portraits/${sv.id}.webp?v=49" alt="" width="80" height="80" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'por',textContent:'${sv.name[0]}'}))">`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => Math.round(n || 0).toLocaleString('nb-NO');
  const DIFF_ICON = { drizzle: 'feather', rainstorm: 'sverd', monsoon: 'helskalle', typhoon: 'lyn', ragnarok: 'ragnarokhorn' };
  const PACT_ICON = { tykk: 'liv', rask: 'hurtighet', flokk: 'ulvetann', hard: 'sverd', fattig: 'kiste', eliter: 'krone', glass: 'skjoldbrudd', ondskap: 'surtsflaske', sjel: 'willowisp', slekt: 'fenrisband', kommando: 'kunnskapstavle' };
  let csTab = 'sk';

  // hovedmeny (i stil med Risk of Rain 2: logo øverst, stablet meny nede til venstre)
  R.title = (meta, sel) => {
    const s = meta.stats, nOpen = SURV_ORDER.filter(id => meta.unlockedHeroes.includes(id)).length;
    const items = [
      ['solo', 'Enspiller', 'Begynn en solorunde.'],
      ['multi', 'Flerspiller', 'Opprett en lobby eller finn et spill å bli med i. Opptil fire spillere.'],
      ['quests', 'Oppdrag', 'Fullfør oppdrag for datakjerner.'],
      ['log', 'Loggbok', 'Alt du har funnet og møtt: gjenstander, monstre, bosser og baner.'],
      ['lb', 'Topplister', 'Daglig utfordring, endeløs modus og raskeste seier.'],
      ['lab', 'Laboratoriet', `Bruk datakjerner på varige oppgraderinger. Du har ${fmt(meta.dust)}.`],
      ['help', 'Kontroller', 'Se hvilke taster som gjør hva.'],
      ['set', 'Innstillinger', 'Lyd, grafikk og kamera.'],
      ['hub', 'Spillhuben', 'Tilbake til de andre spillene.'],
    ];
    R.showScreen(`<div class="mm">
      <header class="mm-top"><div class="mm-logo">FIMBULNATT</div><div class="mm-tag">Tredjepersons overlevelsesspill</div></header>
      <div class="mm-bot"><nav class="mm-menu" aria-label="Hovedmeny">${items.map(([k, n, d], i) => `<button class="mm-it ${i ? '' : 'on'} ${k === 'lab' ? 'hot' + (meta.dust > 0 ? ' glow' : '') : ''}" data-k="${k}" data-d="${esc(d)}">${n}${k === 'lab' ? `<em class="mm-tip">${meta.dust > 0 ? fmt(meta.dust) + ' å bruke' : 'Oppgrader her'}</em>` : ''}</button>`).join('')}</nav>
        <div class="mm-desc" id="mmDesc">${items[0][2]}</div></div>
      <aside class="mm-meta"><div><b>${fmt(meta.dust)}</b><span>datakjerner</span></div><div><b>${nOpen}/${SURV_ORDER.length}</b><span>overlevende</span></div><div><b>${s.runs}</b><span>runder</span></div><div><b>${s.wins}</b><span>seire</span></div>${meta.prestige ? `<div><b>${meta.prestige}</b><span>gjenfødsel</span></div>` : ''}<div><b>${fmtTime(s.bestTime)}</b><span>beste tid</span></div></aside>
      <aside class="mm-lb" id="mmLb" aria-label="Topplister"></aside>
    </div>`, 'mainscreen');
    const its = [...screen.querySelectorAll('.mm-it')], desc = $('#mmDesc');
    const on = i => { its.forEach((b, j) => b.classList.toggle('on', i === j)); desc.textContent = its[i].dataset.d; };
    its.forEach((b, i) => { b.onmouseenter = () => { on(i); b.focus({ preventScroll: true }); }; b.onfocus = () => on(i); b.onclick = () => H.menu(b.dataset.k); });
    its[0].focus({ preventScroll: true });
  };
  // miniliste på startskjermen: de ti beste, med navn og overlevende som ble brukt
  R.miniLb = st => {
    const box = $('#mmLb'); if (!box) return;
    const tabs = [['kills', 'Flest drepte'], ['tot', 'Totalt'], ['endless', 'Endeløs'], ['time', 'Raskest'], ['wins', 'Seire']];
    const row = (r, i) => { const sv = r.hero && SURVIVORS[r.hero];
      return `<div class="ml-r ${r.me ? 'me' : ''}"><span class="ml-n">#${i + 1}</span>${sv ? `<img class="ml-h" src="fimbulnatt/assets/portraits/${sv.id}.webp?v=49" alt="${esc(sv.name)}" title="${esc(sv.name)}" width="28" height="28" onerror="this.style.visibility='hidden'">` : '<i class="ml-h"></i>'}<span class="ml-p"><b>${esc(r.name)}</b><small>${esc([r.x || ''].filter(Boolean).join(' · '))}</small></span><strong>${esc(r.v)}</strong></div>`; };
    const body = st.loading && !st.rows.length ? '<p class="ml-m">Henter ...</p>' : st.err && !st.rows.length ? `<p class="ml-m">${esc(st.err)}</p>` : st.rows.length ? st.rows.map(row).join('') : '<p class="ml-m">Ingen resultater ennå.</p>';
    box.innerHTML = `<div class="ml-h2">Topplister</div><div class="ml-tabs">${tabs.map(([k, n]) => `<button class="${k === st.tab ? 'on' : ''}" data-ml="${k}">${n}</button>`).join('')}</div><div class="ml-list">${body}</div><button class="ml-all" data-ml-all="1">Alle topplister</button>`;
    box.querySelectorAll('[data-ml]').forEach(b => b.onclick = () => H.miniLb(b.dataset.ml));
    box.querySelector('[data-ml-all]').onclick = () => H.lb(st.tab);
  };
  document.addEventListener('keydown', e => {
    const m = screen.querySelector('.mm-menu'); if (!m || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    const its = [...m.children]; let i = its.indexOf(document.activeElement); i = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length;
    its[i].focus(); e.preventDefault();
  });

  // valg av overlevende (opts.lobby: bekreft til lobbyen i stedet for å starte)
  R.select = (meta, sel, opts) => {
    opts = opts || {}; const mode = opts.lobby ? 'std' : (meta.mode || 'std'), dkey = dateKey(); if (mode === 'daily') sel = dailyHero(dkey); const sv = SURVIVORS[sel] || SURVIVORS.commando, has = id => meta.unlockedHeroes.includes(id), unlocked = mode === 'daily' || has(sel);
    const tiles = SURV_ORDER.map(id => { const x = SURVIVORS[id], ok = has(id); return `<button class="cs-tile ${id === sel ? 'sel' : ''} ${ok ? '' : 'lock'}" data-hero="${id}" title="${ok ? x.name : 'Låst'}" aria-label="${ok ? x.name : 'Låst overlevende'}">${portrait(x, !ok)}</button>`; }).join('');
    let card;
    if (!unlocked) card = `<div class="cs-lock">${LOCK}<p>${unlockText(sv.unlock)}</p></div>`;
    else if (csTab === 'ov') card = `<p class="cs-lore">${sv.lore}</p><div class="hstats"><span><b>${sv.hp}</b> liv</span><span><b>${sv.dmg}</b> skade</span><span><b>${sv.speed}</b> fart</span><span><b>${sv.jumps + 1}</b> hopp</span></div>`;
    else card = sv.skills.map((b, i) => { const al = ALTS[sv.id] && ALTS[sv.id][i], on = al && altOpen(meta, sv.id, i), use = on && meta.alts && meta.alts[sv.id] && meta.alts[sv.id][i] === 1, k = use ? { ...b, n: al.n, d: al.d } : b, u = ALT_UNLOCK[i], have = ((meta.stats && meta.stats[u && u.stat] && meta.stats[u.stat][sv.id]) || 0);
      const alt = !al ? '' : on ? `<button class="cs-alt" data-alt="${i}" data-v="${use ? 0 : 1}">${use ? 'Bytt tilbake til ' + b.n : 'Bytt til ' + al.n}</button>` : `<div class="cs-altl">Alternativ ferdighet (${al.n}): ${u.text} (${Math.min(have, u.n)}/${u.n})</div>`;
      return `<div class="cs-sk"><div class="cs-ski">${icon(skillIcon(k, i), '#e8edf2', 30)}</div><div><div class="cs-skn"><b>${k.n}</b><kbd>${SLOT_KEYS[i][1]}</kbd></div><div class="cs-skd">${k.d}</div>${alt}</div></div>`; }).join('');
    const diffs = Object.entries(DIFFS).map(([id, d]) => `<button class="cs-ic ${meta.diff === id ? 'sel' : ''}" data-diff="${id}" data-t="${esc(d.name + ': ' + d.desc)}" aria-label="${d.name}">${icon(DIFF_ICON[id], '#e8edf2', 34)}</button>`).join('');
    const pacts = Object.entries(PACTS).map(([k, d]) => { const ok = pactOpen(meta, k); return `<button class="cs-ic ${ok && meta.pacts && meta.pacts[k] ? 'sel' : ''} ${ok ? '' : 'lock'}" data-pact="${k}" data-t="${esc(ok ? d.name + ': ' + d.desc + ' (+' + d.heat * 10 + ' % datakjerner)' : 'Låst: ' + PACT_REQ[k].desc)}" aria-label="${d.name}">${ok ? icon(PACT_ICON[k] || 'sverd', '#e8edf2', 30) : LOCK}</button>`; }).join('');
    const opt = st => `<option value="${st.id}" ${meta.pickStage === st.id ? 'selected' : ''}>${st.name}</option>`;
    const maps = `<select class="sel" id="selMap" aria-label="Bane"><option value="" ${!meta.pickStage ? 'selected' : ''}>Tilfeldig løp</option>${[1, 2, 3, 4, 5, 6].map(n => `<optgroup label="Trinn ${n}">${MAIN_STAGES.filter(x => x.stage === n).map(opt).join('')}</optgroup>`).join('')}<optgroup label="Skjulte riker">${HIDDEN_STAGES.map(opt).join('')}</optgroup></select>`;
    const MODES = [['std', 'Standard', 'Seks trinn og Mithrix til slutt.'], ['endless', 'Endeløs', 'Ingen siste boss. Baner gjentas og blir stadig vanskeligere til du dør. Poeng for hvert trinn.'], ['daily', 'Daglig', 'Samme overlevende, bane og frø for alle i dag. Fast vanskelighet og ingen artefakter. Poengene kommer på topplisten.']];
    const modeBar = opts.lobby ? '' : `<div class="cs-h">Spillmodus</div><div class="cs-modes">${MODES.map(([k, n, d]) => `<button class="cs-mode ${mode === k ? 'sel' : ''}" data-mode="${k}" data-t="${esc(d)}">${n}</button>`).join('')}</div>`;
    const daily = mode === 'daily' ? `<div class="cs-daily"><b>Dagens utfordring ${dailyLabel(dkey)}</b><div>Overlevende: ${sv.name}</div><div>Vanskelighet: Rainstorm</div><div>Artefakter: ingen</div><div>Beste i dag: ${meta.lb && meta.lb.daily && meta.lb.daily.date === dkey ? fmt(meta.lb.daily.score) + ' poeng' : 'ikke spilt'}</div></div>` : '';
    const right = `${modeBar}${mode === 'daily' ? daily : ''}${opts.lobby || mode === 'daily' ? '' : `<div class="cs-h blue">Vanskelighetsgrad</div><div class="cs-grid">${diffs}</div><div class="cs-sub">Bane</div>${maps}`}
      ${mode === 'daily' ? '' : `<div class="cs-h purple">Artefakter</div><div class="cs-grid">${pacts}</div>`}`;
    R.showScreen(`<div class="cs">
      <section class="cs-l"><h1>${opts.lobby ? 'Velg overlevende til lobbyen' : 'Velg overlevende'}</h1><div class="cs-tiles">${tiles}</div>
        <div class="cs-name">${unlocked ? sv.name : 'Låst overlevende'}${unlocked ? `<small>${sv.sub}</small>` : ''}</div>
        <div class="cs-tabs" role="tablist"><button class="${csTab === 'ov' ? 'on' : ''}" data-tab="ov">Oversikt</button><button class="${csTab === 'sk' ? 'on' : ''}" data-tab="sk">Ferdigheter</button></div>
        <div class="cs-card">${card}</div></section>
      <section class="cs-r">${right}<div class="cs-tip" id="csTip">Hold over et ikon for å se hva det gjør.</div></section>
      <button class="cs-back btn" id="bBack">Tilbake</button>
      <button class="cs-go" id="bGo" ${unlocked ? '' : 'disabled'}>${unlocked ? (opts.lobby ? 'Bekreft' : mode === 'daily' ? 'Start dagens' : 'Start') : 'Låst'}</button>
    </div>`, 'selscreen');
    screen.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => H.selectHero(b.dataset.hero));
    screen.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { csTab = b.dataset.tab; H.refresh(); });
    screen.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => H.setDiff(b.dataset.diff));
    screen.querySelectorAll('[data-alt]').forEach(b => b.onclick = () => H.setAlt(sel, +b.dataset.alt, +b.dataset.v));
    screen.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => H.setMode(b.dataset.mode));
    screen.querySelectorAll('[data-pact]').forEach(b => b.onclick = () => { if (!b.classList.contains('lock')) H.togglePact(b.dataset.pact); });
    const tip = $('#csTip'); screen.querySelectorAll('[data-t]').forEach(b => { const f = () => { tip.textContent = b.dataset.t; }; b.onmouseenter = f; b.onfocus = f; });
    const sm = $('#selMap'); if (sm) sm.onchange = e => H.setMap(e.target.value);
    $('#bBack').onclick = () => H.back(); $('#bGo').onclick = () => H.go();
  };

  // flerspiller: opprett lobby eller finn spill
  R.mp = st => {
    R.showScreen(`<div class="mp"><h1>Flerspiller</h1>
      <p class="mp-sub">Opptil fire spillere på samme bane og med samme frø. Du ser lagkameratene dine, men hver spiller har sine egne fiender.</p>
      <div class="mp-grid">
        <section class="mp-card"><div class="cs-h">Ditt navn</div><input id="mpName" maxlength="16" value="${esc(st.name)}" autocomplete="off" aria-label="Navn">
          <button class="mp-go" id="mpHost">Opprett lobby</button>
          <div class="cs-sub">Eller bli med med romkode</div><div class="mp-row"><input id="mpCode" placeholder="Romkode" autocomplete="off" aria-label="Romkode"><button class="btn" id="mpJoin">Bli med</button></div></section>
        <section class="mp-card"><div class="mp-rh"><div class="cs-h">Åpne spill</div><button class="btn" id="mpRef">Finn spill</button></div><div id="mpRooms" class="mp-rooms"></div></section>
      </div>
      <div class="mp-msg" id="mpMsg" role="status">${esc(st.msg || '')}</div>
      <button class="cs-back btn" id="bBack">Tilbake</button></div>`, 'selscreen');
    R.mpRooms(st.rooms, st.searching);
    $('#mpHost').onclick = () => H.mpHost($('#mpName').value);
    $('#mpJoin').onclick = () => H.mpJoin($('#mpCode').value.trim(), $('#mpName').value);
    $('#mpRef').onclick = () => H.mpSearch();
    $('#bBack').onclick = () => H.back();
  };
  R.mpMsg = t => { const m = $('#mpMsg'); if (m) m.textContent = t || ''; };
  R.mpRooms = (list, searching) => {
    const el = $('#mpRooms'); if (!el) return;
    if (!list || !list.length) { el.innerHTML = `<div class="mp-empty">${searching ? 'Søker etter åpne spill ...' : 'Ingen åpne spill akkurat nå. Opprett en lobby selv, eller trykk Finn spill.'}</div>`; return; }
    el.innerHTML = list.map(r => `<div class="mp-room"><div><b>${esc(r.name)}</b><span>${r.n}/${r.max} spillere${r.diff ? ' · ' + esc(r.diff) : ''}</span></div><button class="btn" data-room="${esc(r.id)}" ${r.full ? 'disabled' : ''}>${r.full ? 'Full' : 'Bli med'}</button></div>`).join('');
    el.querySelectorAll('[data-room]').forEach(b => b.onclick = () => H.mpJoin(b.dataset.room, ($('#mpName') || {}).value));
  };

  // lobby
  R.lobby = (meta, L) => {
    const slot = i => { const p = L.players[i]; if (!p) return `<div class="lb-slot empty"><span>Åpen plass</span></div>`; const sv = SURVIVORS[p.hero] || SURVIVORS.commando;
      return `<div class="lb-slot ${p.ready ? 'rdy' : ''} ${p.me ? 'me' : ''}">${portrait(sv, false)}<div class="lb-i"><b>${esc(p.name)}${p.host ? ' <em>vert</em>' : ''}${p.me ? ' <em>deg</em>' : ''}</b><span>${sv.name}</span></div><div class="lb-r">${p.ready ? 'Klar' : (L.phase === 'play' && !p.host ? 'Spiller' : 'Venter')}</div></div>`; };
    const diffs = Object.entries(DIFFS).map(([id, d]) => `<button class="seg ${L.diff === id ? 'sel' : ''}" data-diff="${id}" ${L.isHost ? '' : 'disabled'} title="${d.desc}">${d.name}</button>`).join('');
    const opt = st => `<option value="${st.id}" ${L.map === st.id ? 'selected' : ''}>${st.name}</option>`;
    const maps = `<select class="sel" id="selMap" aria-label="Bane" ${L.isHost ? '' : 'disabled'}><option value="" ${!L.map ? 'selected' : ''}>Tilfeldig løp</option>${[1, 2, 3, 4, 5, 6].map(n => `<optgroup label="Trinn ${n}">${MAIN_STAGES.filter(x => x.stage === n).map(opt).join('')}</optgroup>`).join('')}<optgroup label="Skjulte riker">${HIDDEN_STAGES.map(opt).join('')}</optgroup></select>`;
    const act = new Set(L.pacts || []);
    const pactRows = Object.entries(PACTS).filter(([k]) => L.isHost ? pactOpen(meta, k) : act.has(k)).map(([k, d]) => `<button class="pact ${act.has(k) ? 'on' : ''}" data-lbp="${k}" ${L.isHost ? '' : 'disabled'} title="${d.desc}"><b>${d.name}</b><span>${d.desc}</span><i>+${d.heat * 10} %</i></button>`).join('');
    const pactBox = L.isHost || act.size ? `<section class="mp-card lb-pacts"><div class="cs-h">Artefakter (gjelder alle i runden)</div><div class="pacts">${pactRows || ''}</div></section>` : '';
    const allReady = L.players.length > 0 && L.players.every(p => p.ready || p.host);
    R.showScreen(`<div class="mp lobby"><h1>Lobby</h1>
      <p class="mp-sub">${L.isHost ? 'Du er vert. Del romkoden, eller la andre finne spillet under Finn spill.' : 'Venter på at verten starter spillet.'}</p>
      <div class="lb-code"><span>Romkode</span><code id="lbCode">${esc(L.code)}</code><button class="btn" id="lbCopy">Kopier</button></div>
      <div class="lb-slots">${[0, 1, 2, 3].map(slot).join('')}</div>
      <div class="mp-grid"><section class="mp-card"><div class="cs-h blue">Vanskelighetsgrad</div><div class="segs">${diffs}</div><div class="cs-sub">Bane</div>${maps}</section>
        <section class="mp-card"><div class="cs-h">Du</div><button class="btn big" id="lbPick">Velg overlevende</button>
          <button class="mp-go ${L.me.ready ? 'on' : ''}" id="lbReady">${L.me.ready ? 'Klar. Trykk for å avbryte' : 'Klar'}</button>
          ${L.isHost ? `<button class="mp-go start" id="lbStart" ${allReady && L.phase === 'lobby' ? '' : 'disabled'}>Start spill</button>` : ''}</section></div>
      ${pactBox}
      <div class="mp-msg" role="status">${esc(L.msg || '')}</div>
      <button class="cs-back btn" id="bBack">Forlat lobby</button></div>`, 'selscreen');
    screen.querySelectorAll('[data-lbp]').forEach(b => b.onclick = () => H.lbPact(b.dataset.lbp));
    screen.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => H.lbDiff(b.dataset.diff));
    const sm = $('#selMap'); if (sm) sm.onchange = e => H.lbMap(e.target.value);
    $('#lbPick').onclick = () => H.lbPick(); $('#lbReady').onclick = () => H.lbReady(); $('#bBack').onclick = () => H.mpLeave();
    $('#lbCopy').onclick = () => { try { navigator.clipboard.writeText(L.code); R.mpMsg('Romkoden er kopiert.'); } catch (e) { R.mpMsg('Kunne ikke kopiere. Marker koden manuelt.'); } };
    const sb = $('#lbStart'); if (sb) sb.onclick = () => H.lbStart();
  };
  const heatOf = meta => Object.keys(meta.pacts || {}).reduce((a, k) => a + ((meta.pacts[k] && PACTS[k] && pactOpen(meta, k)) ? PACTS[k].heat : 0), 0);
  R.pacts = meta => {
    const rows = Object.entries(PACTS).map(([k, d]) => pactOpen(meta, k)
      ? `<button class="pact ${meta.pacts && meta.pacts[k] ? 'on' : ''}" data-p="${k}"><b>${d.name}</b><span>${d.desc}</span><i>+${d.heat * 10} %</i></button>`
      : `<div class="pact locked"><b>Låst</b><span>${d.name}: ${PACT_REQ[k].desc}</span></div>`).join('');
    const h = heatOf(meta);
    R.showScreen(`<div class="panel"><h2>Artefakter</h2><div class="small">Hvert artefakt gjør runden vanskeligere og gir mer datakjerner. Nå: <b>+${h * 10} % datakjerner</b></div><div class="pacts">${rows}</div>
      <div class="row"><button class="btn big" id="bBack">Tilbake</button></div></div>`);
    screen.querySelectorAll('[data-p]').forEach(b => b.onclick = () => H.togglePact(b.dataset.p));
    $('#bBack').onclick = () => H.toTitle();
  };
  R.help = () => {
    R.showScreen(`<div class="panel"><h2>Kontroller</h2>
      <table class="keys">
      <tr><td>Mus</td><td>Sikt og se deg rundt (klikk i spillet for å låse musen)</td></tr>
      <tr><td>W A S D</td><td>Gå. Du løper automatisk (Ctrl bytter av/på)</td></tr>
      <tr><td>Q</td><td>Bruk utstyret ditt (finnes i utstyrstønner)</td></tr>
      <tr><td>Mellomrom</td><td>Hopp. Trykk igjen i lufta for ekstra hopp. Hopp mot vegger for veggsprang. Hopp mot kanter for å klatre opp</td></tr>
      <tr><td>Kantbunnhopp</td><td>Hopp igjen like etter landing for å beholde farten (bunny hop)</td></tr>
      <tr><td>C</td><td>Gli (behold fart i bakker, kom deg under lave hinder)</td></tr>
      <tr><td>Venstre museknapp</td><td>Primærangrep (hold inne)</td></tr><tr><td>Høyre museknapp</td><td>Sekundærangrep</td></tr>
      <tr><td>Shift</td><td>Utility (unnvikelse eller bevegelse)</td></tr><tr><td>R</td><td>Spesialangrep</td></tr>
      <tr><td>E</td><td>Åpne kister, bruk altere, aktiver og bruk teleporteren</td></tr>
      <tr><td>G</td><td>Marker/ping: peker ut kister, altere, teleporter, fiender eller gjenstander for lagkameratene</td></tr><tr><td>Enter eller T</td><td>Chat i flerspiller</td></tr><tr><td>Hold E (ved nede lagkamerat)</td><td>Gjenopplive i 3 sekunder (de kommer tilbake med halv helse)</td></tr><tr><td>Venstre/høyre museknapp når du er nede</td><td>Bytt hvem du ser på</td></tr><tr><td>Tab</td><td>Karakterark</td></tr><tr><td>Esc</td><td>Pause</td></tr>
      <tr><td>Mobil</td><td>Venstre side: stikke. Høyre side: dra for å se deg rundt. Knapper nederst til høyre.</td></tr></table>
      <h3>Slik fungerer en bane</h3>
      <p>Du lander med lite utstyr. Fiendene kommer i bølger, og vanskelighetsgraden stiger med tiden. Samle gull fra fiender og bruk det på kister og altere for å få gjenstander. Finn teleporteren, trykk E, og hold deg innenfor kuppelen mens den lader. En vokter dukker opp. Når den er falt og teleporteren er ladet, går du til neste bane. Overlev fem baner for å nå Commencement.</p>
      <div class="row"><button class="btn" id="bBack">Tilbake</button></div></div>`);
    $('#bBack').onclick = () => H.toTitle();
  };
  R.settings = meta => {
    const st = meta.settings;
    R.showScreen(`<div class="panel"><h2>Innstillinger</h2>
      <label class="set">Musefølsomhet <input type="range" id="sSens" min="30" max="250" value="${Math.round((st.sens || 1) * 100)}"></label>
      <label class="set">Synsfelt <input type="range" id="sFov" min="60" max="110" value="${st.fov || 75}"></label>
      <label class="set"><input type="checkbox" id="sInv" ${st.invertY ? 'checked' : ''}> Inverter Y-aksen</label>
      <label class="set"><input type="checkbox" id="sShake" ${st.shake ? 'checked' : ''}> Skjermristing</label>
      <label class="set"><input type="checkbox" id="sNums" ${st.dmgNums ? 'checked' : ''}> Skadetall</label>
      <label class="set"><input type="checkbox" id="sAutoChest" ${st.autoChest ? 'checked' : ''}> Åpne kister automatisk når du står ved dem og har råd</label>
      <label class="set"><input type="checkbox" id="sAutoScroll" ${st.autoScroll ? 'checked' : ''}> Velg rulle automatisk når alle ${SCROLL_SLOTS} plassene er i bruk (styrker rullen med lavest nivå)</label>
      <label class="set"><input type="checkbox" id="sInstCase" ${st.instCase ? 'checked' : ''}> Åpne kister umiddelbart uten rulleanimasjon (kister med én gave tas imot med en gang)</label>
      <label class="set"><input type="checkbox" id="sPost" ${st.post !== false ? 'checked' : ''}> Glød og fargegradering (slå av hvis du ser svarte flekker)</label>
      <label class="set">Grafikk <select id="sGfx">${[['auto', 'Automatisk'], ['0', 'Høy'], ['1', 'Middels'], ['2', 'Lav'], ['3', 'Svært lav']].map(([v, n]) => `<option value="${v}" ${String(st.gfx == null ? 'auto' : st.gfx) === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="set"><input type="checkbox" id="sFps" ${st.fps ? 'checked' : ''}> Vis bilder per sekund</label>
      <label class="set">Hovedvolum <input type="range" id="sVol" min="0" max="100" value="${Math.round(st.vol * 100)}"></label>
      <label class="set">Musikk <input type="range" id="sMus" min="0" max="100" value="${Math.round((st.mus == null ? 0.5 : st.mus) * 100)}"></label>
      <label class="set">Effekter <input type="range" id="sSfx" min="0" max="100" value="${Math.round((st.sfx == null ? 0.5 : st.sfx) * 100)}"></label>
      <div class="row"><button class="btn" id="bBack">Ferdig</button><button class="btn warn" id="bReset">Nullstill lagring</button></div></div>`);
    $('#sSens').oninput = e => H.setSetting('sens', e.target.value / 100); $('#sFov').oninput = e => H.setSetting('fov', +e.target.value);
    $('#sInv').onchange = e => H.setSetting('invertY', e.target.checked);
    $('#sFps').onchange = e => H.setSetting('fps', e.target.checked);
    $('#sShake').onchange = e => H.setSetting('shake', e.target.checked); $('#sNums').onchange = e => H.setSetting('dmgNums', e.target.checked);
    $('#sAutoChest').onchange = e => H.setSetting('autoChest', e.target.checked); $('#sAutoScroll').onchange = e => H.setSetting('autoScroll', e.target.checked); $('#sInstCase').onchange = e => H.setSetting('instCase', e.target.checked);
    $('#sPost').onchange = e => H.setSetting('post', e.target.checked);
    $('#sGfx').onchange = e => { H.setSetting('gfx', e.target.value); if (e.target.value === 'auto') try { localStorage.removeItem('fn_q'); } catch (x) { /* */ } };
    $('#sVol').oninput = e => H.setSetting('vol', e.target.value / 100);
    $('#sMus').oninput = e => H.setSetting('mus', e.target.value / 100);
    $('#sSfx').oninput = e => { H.setSetting('sfx', e.target.value / 100); };
    $('#sSfx').onchange = () => sfx('hit');
    $('#bBack').onclick = () => H.toTitle();
    $('#bReset').onclick = () => { if (confirm('Slette all fremgang i Fimbulnatt?')) H.reset(); };
  };
  R.smia = meta => {
    const mkRow = ([id, d]) => {
      const l = meta.smia[id] || 0, max = l >= d.max, cost = d.cost(l);
      return `<div class="srow"><div><b>${d.name}</b> <span class="lv">${l}/${d.max}</span><div class="small">${d.desc}</div></div>
        <button class="btn" data-id="${id}" ${max || meta.dust < cost ? 'disabled' : ''}>${max ? 'Maks' : fmt(cost) + ' datakjerner'}</button></div>`;
    };
    const rows = Object.entries(SMIA).filter(e => !e[1].adv).map(mkRow).join('') + '<h3>Avanserte oppgraderinger</h3>' + Object.entries(SMIA).filter(e => e[1].adv).map(mkRow).join('');
    const sg = SAGAS.map(s => `<div class="saga ${s.test(meta.stats || {}, meta) ? 'done' : ''}">${s.test(meta.stats || {}, meta) ? '&#10003; ' : ''}<b>${s.name}</b>: ${s.desc} <span class="lv">+${s.reward}</span></div>`).join('');
    const all = Object.entries(SMIA), nMax = all.filter(([k, d]) => (meta.smia[k] || 0) >= d.max).length, pr = meta.prestige || 0, can = nMax === all.length && pr < PRESTIGE.max;
    const pct = v => Math.round(v * 100);
    const prest = `<h3>Gjenfødsel${pr ? ' &middot; rang ' + pr : ''}</h3><div class="prest ${can ? 'ready' : ''}"><div class="small">Når alle ${all.length} oppgraderinger er på maks, kan du gjenfødes: du får 50 000 datakjerner i startgave og beholder i tillegg halvparten av de du har, og alle oppgraderinger settes til halv styrke, og du får en varig rang. Overlevende, loggbok og opplåsinger beholdes.</div>
      <div class="small">Hver rang: +${pct(PRESTIGE.dmg)} % skade, +${pct(PRESTIGE.hp)} % liv, +${pct(PRESTIGE.xp)} % erfaring, +${pct(PRESTIGE.speed)} % fart +${pct(PRESTIGE.crit)} % krit, +${pct(PRESTIGE.silver)} % sølv og +${pct(PRESTIGE.dust)} % datakjerner. Rang ${PRESTIGE.revive.join(' og ')} gir i tillegg et ekstra liv. Fiendene blir også ${pct(PRESTIGE.hard)} % sterkere per rang i alle vanlige runder.</div>
      ${pr ? `<div class="small">Nå: +${pct(PRESTIGE.dmg * pr)} % skade, +${pct(PRESTIGE.hp * pr)} % liv, +${pct(PRESTIGE.xp * pr)} % erfaring, +${pct(PRESTIGE.crit * pr)} % krit, +${pct(PRESTIGE.silver * pr)} % sølv, +${pct(PRESTIGE.dust * pr)} % datakjerner${PRESTIGE.revive.filter(r => pr >= r).length ? ', +' + PRESTIGE.revive.filter(r => pr >= r).length + ' ekstra liv' : ''}, fiender +${pct(PRESTIGE.hard * pr)} %.</div>` : ''}
      <div class="row">${pr >= PRESTIGE.max ? '<span class="lv">Høyeste rang nådd</span>' : `<span class="lv">${nMax}/${all.length} på maks</span><button class="btn warn" id="bPrest" ${can ? '' : 'disabled'}>Gjenfød deg til rang ${pr + 1}</button>`}</div></div>`;
    R.showScreen(`<div class="panel"><h2>Laboratoriet</h2><div class="small">Datakjerner: <b>${fmt(meta.dust)}</b></div>${rows}${prest}<h3>Oppdrag</h3>${sg}
      <div class="row"><button class="btn" id="bBack">Tilbake</button></div></div>`);
    screen.querySelectorAll('[data-id]').forEach(b => b.onclick = () => H.buy(b.dataset.id));
    { const bp = $('#bPrest'); if (bp) bp.onclick = () => { if (bp.dataset.ok) { H.prestige(); return; } bp.dataset.ok = 1; bp.textContent = 'Bekreft: halverer lab, gir 50 000 kjerner'; setTimeout(() => { if (bp.isConnected) { delete bp.dataset.ok; bp.textContent = 'Gjenfød deg til rang ' + (pr + 1); } }, 5000); }; }
    $('#bBack').onclick = () => H.toTitle();
  };


  // ---------- oppdrag ----------
  R.quests = meta => {
    const st = meta.stats || {}, rows = SAGAS.map(q => { const done = !!(meta.sagas && meta.sagas[q.id]) || q.test(st, meta), pr = q.prog ? q.prog(st, meta) : null; return { q, done, pr }; });
    rows.sort((a, b) => (a.done - b.done) || (b.pr ? b.pr[0] / b.pr[1] : 0) - (a.pr ? a.pr[0] / a.pr[1] : 0));
    const nd = rows.filter(r => r.done).length;
    const html = rows.map(({ q, done, pr }) => `<div class="qrow ${done ? 'done' : ''}"><div class="qh"><b>${done ? '&#10003; ' : ''}${q.name}</b><span class="lv">+${fmt(q.reward)}</span></div><div class="qd">${q.desc}</div>${pr && !done ? `<div class="qbar"><i style="width:${Math.round(pr[0] / pr[1] * 100)}%"></i></div><div class="qn">${fmt(pr[0])} / ${fmt(pr[1])}</div>` : ''}</div>`).join('');
    R.showScreen(`<div class="panel wide"><h2>Oppdrag</h2><div class="small">${nd} av ${SAGAS.length} fullført. Belønningen utbetales når en runde er over.</div><div class="qgrid">${html}</div><div class="row"><button class="btn" id="bBack">Tilbake</button></div></div>`);
    $('#bBack').onclick = () => H.toTitle();
  };

  // ---------- loggbok ----------
  let logTab = 'items';
  R.log = (meta, tab) => {
    logTab = tab || logTab; const lg = meta.log || {}, seen = (lg.items || {}), kl = lg.kills || {}, bl = lg.bosses || {}, sl = lg.stages || {};
    const tabs = [['items', 'Gjenstander', Object.keys(seen).length, Object.keys(ITEMS).length], ['mobs', 'Monstre', Object.keys(kl).filter(k => ENEMIES[k]).length, Object.keys(ENEMIES).length], ['bosses', 'Bosser', Object.keys(bl).length, Object.keys(BOSSES).length], ['stages', 'Baner', Object.keys(sl).length, Object.keys(STAGES).length], ['story', 'Historie', unlockedChapters(meta).length, CHAPTERS.length]];
    let tiles = '', det = 'Hold over en rute for å se detaljer.';
    const tile = (id, ok, inner, d) => `<button class="lg-t ${ok ? '' : 'un'}" data-d="${esc(d)}">${ok ? inner : '?'}</button>`;
    if (logTab === 'items') {
      tiles = Object.entries(ITEMS).sort((a, b) => a[1].rar - b[1].rar).map(([id, d]) => { const ok = !!seen[id]; return tile(id, ok, icon(id, RARITY[d.rar].col, 34), ok ? `${d.name} (${RARITY[d.rar].name}): ${d.desc} Funnet ${seen[id]} ganger.` : 'Ukjent gjenstand. Finn den for å låse opp oppføringen.'); }).join('');
    } else if (logTab === 'mobs') {
      tiles = Object.values(ENEMIES).map(d => { const ok = !!kl[d.id]; return tile(d.id, ok, `<span class="lg-nm" style="color:${d.col || '#ccc'}">${d.name}</span>`, ok ? `${d.name}: ${d.hp} liv, ${d.dmg} skade. ${d.tip || ''} Drept ${kl[d.id]} ganger.${LORE[d.id] ? ' ' + LORE[d.id] : ''}` : 'Ikke møtt ennå.'); }).join('');
    } else if (logTab === 'bosses') {
      tiles = Object.values(BOSSES).map(d => { const ok = !!bl[d.id]; return tile(d.id, ok, `<span class="lg-nm" style="color:${d.col || '#ccc'}">${d.name}</span>`, ok ? `${d.name}: ${d.hp} liv. Beseiret ${bl[d.id]} ganger. ${LORE[d.id] || ''}` : 'Ikke beseiret ennå.'); }).join('');
    } else if (logTab === 'story') {
      const un = new Set(unlockedChapters(meta).map(c => c.id)), hr = (meta.stats || {}).heroRuns || {};
      tiles = `<div class="story">${CHAPTERS.map(c => un.has(c.id) ? `<article><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></article>` : `<article class="lock"><h3>?</h3><p>Låses opp: ${esc(c.hint)}</p></article>`).join('')}<h3 class="sh">De overlevende</h3>${Object.keys(HERO_BIO).filter(id => SURVIVORS[id]).map(id => (hr[id] || 0) > 0 ? `<article><h3>${esc(SURVIVORS[id].name)} <small>${esc(SURVIVORS[id].sub)}</small></h3><p>${esc(HERO_BIO[id])}</p></article>` : `<article class="lock"><h3>?</h3><p>Spill en runde som ${esc(SURVIVORS[id].name)} for å lese historien.</p></article>`).join('')}</div>`;
    } else {
      tiles = Object.values(STAGES).map(d => { const ok = !!sl[d.id]; return tile(d.id, ok, `<span class="lg-nm">${d.name}</span>`, ok ? `${d.name}: ${d.quote || d.desc || ''} Besøkt ${sl[d.id]} ganger.` : 'Ikke besøkt ennå.'); }).join('');
    }
    R.showScreen(`<div class="panel wide"><h2>Loggbok</h2><div class="lg-tabs">${tabs.map(([k, n, a, b]) => `<button class="${k === logTab ? 'on' : ''}" data-lt="${k}">${n} <small>${a}/${b}</small></button>`).join('')}</div>
      ${logTab === 'story' ? tiles : `<div class="lg-grid ${logTab}">${tiles}</div><div class="lg-det" id="lgDet">${det}</div>`}<div class="row"><button class="btn" id="bBack">Tilbake</button></div></div>`);
    screen.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => R.log(meta, b.dataset.lt));
    const dt = $('#lgDet'); screen.querySelectorAll('.lg-t').forEach(b => { const f = () => { dt.textContent = b.dataset.d; }; b.onmouseenter = f; b.onfocus = f; b.onclick = f; });
    $('#bBack').onclick = () => H.toTitle();
  };

  // ---------- topplister ----------
  const verBadge = r => { const t = { ok: ['bekreftet', 'ok'], run: ['sjekker ...', 'run'], wait: ['i kø', 'run'], no: ['ikke bekreftet', 'no'], skip: ['ikke sjekket', 'no'] }[r.ver]; return t ? `<small class="vb ${t[1]}"${r.why ? ' title="' + esc(r.why) + '"' : ''}>${t[0]}</small>` : ''; };
  R.lb = (meta, st) => {
    const tab = st.tab, rows = st.rows, mine = st.me, key = dateKey();
    const tabs = [['kills', 'Flest drepte i ett løp'], ['tot', 'Totalt drepte'], ['daily', 'Daglig ' + dailyLabel(key)], ['endless', 'Endeløs'], ['time', 'Raskeste seier'], ['wins', 'Flest seire']];
    const fmtRow = (r, i) => {
      const sv = SURV_ORDER.includes(r.hero) && SURVIVORS[r.hero];
      const image = sv ? `<img src="fimbulnatt/assets/portraits/${sv.id}.webp?v=49" width="46" height="46" alt="" loading="lazy">` : '';
      return `<div class="score-row ${r.me ? 'me' : ''}"><span>#${i+1}</span>${image}<div class="score-person"><b>${esc(r.name)}</b><small>${sv ? esc(sv.name) : r.level ? 'Ukjent karakter' : 'Alle karakterer'}</small></div><div class="score-stats">${r.level ? '<span>Nivå <b>'+esc(r.level)+'</b></span><span>Drepte <b>'+esc(r.count)+'</b></span><span>Tid <b>'+esc(r.duration)+'</b></span>' : esc(r.x)}</div><strong>${r.level && (tab === 'kills' || tab === 'time') ? '' : esc(r.v)}${r.ver ? verBadge(r) : ''}</strong></div>`;
    };
    const body = st.loading ? '<p class="small">Henter topplisten ...</p>' : st.err ? `<p class="small">${esc(st.err)}</p>` : rows.length ? rows.map(fmtRow).join('') : '<p class="small">Ingen resultater ennå. Spill en runde og bli den første.</p>';
    R.showScreen(`<div class="panel"><h2>Topplister</h2><div class="lg-tabs">${tabs.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-lb="${k}">${n}</button>`).join('')}</div>
      <div class="lb-list">${body}</div>
      <p class="small">${st.user ? 'Du er logget inn som ' + esc(st.user) + '. Resultatene dine deles automatisk.' : 'Logg inn med knappen øverst til høyre for å dele resultatene dine. Du kan se listen uten innlogging.'} ${tab === 'daily' ? 'Daglige resultater bekreftes ved at opptaket spilles av i nettleseren din. Ikke bekreftet betyr ikke nødvendigvis juks: avspilling kan avvike mellom nettlesere, og noen har ikke opptak.' : 'Poengene på denne listen er selvrapporterte og ikke bekreftet.'}</p>
      <div class="row"><button class="btn" id="bBack">Tilbake</button></div></div>`);
    screen.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => H.lb(b.dataset.lb));
    $('#bBack').onclick = () => H.toTitle();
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
    if (G.meta && G.meta.settings && G.meta.settings.instCase) { // umiddelbar åpning: ingen rulling, enkeltgaver tas imot med en gang
      for (const r of cs.reels) finishReel(r, true);
      if (cs.reels.length === 1) { cs.picked = 1; setTimeout(() => { if (screen.isConnected) H.pick(0); }, 40); }
    }
  }
  // ---------- gjenstandsvalg (kasseåpning) ----------
  const SG = {
    proj: '<path d="M4 12h14M4 12l13-6M4 12l13 6" fill="none"/><circle cx="20" cy="12" r="1.7" fill="#fff"/><circle cx="19" cy="5.5" r="1.7" fill="#fff"/><circle cx="19" cy="18.5" r="1.7" fill="#fff"/>',
    psize: '<circle cx="6" cy="18" r="2.2" fill="#fff"/><circle cx="10.500" cy="13.500" r="4" fill="none"/><circle cx="15.500" cy="8.500" r="6.800" fill="none"/>',
    area: '<circle cx="12" cy="12" r="2.200" fill="#fff"/><circle cx="12" cy="12" r="6" fill="none"/><circle cx="12" cy="12" r="10" fill="none" stroke-dasharray="3 2.500"/>',
    dmg: '<path d="M20.500 3.500l-.7 5.800L10 19l-5-5 9.700-9.800z" fill="#fff"/><path d="M3.500 15.500l5 5M2.500 21.500l3.500-3.500" fill="none"/>',
    as: '<path d="M13.500 2L5 13.500h6L10 22l9-12.500h-6z" fill="#fff"/>',
    crit: '<circle cx="12" cy="12" r="7" fill="none"/><circle cx="12" cy="12" r="1.800" fill="#fff"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5" fill="none"/>',
    pierce: '<path d="M3 12h17M15.500 7l5 5-5 5" fill="none"/><path d="M8.500 5.500v13M12 7.500v9" fill="none" stroke-width="2.600" opacity=".55"/>',
    hp: '<path d="M12 21C5 15.500 2.500 12 2.500 8.500A4.800 4.800 0 0 1 12 6.600 4.800 4.800 0 0 1 21.500 8.500C21.500 12 19 15.500 12 21z" fill="#fff"/>',
    regen: '<path d="M12 21C5 15.500 2.500 12 2.500 8.500A4.800 4.800 0 0 1 12 6.600 4.800 4.800 0 0 1 21.500 8.500C21.500 12 19 15.500 12 21z" fill="none"/><path d="M12 9v7M8.500 12.500h7" fill="none" stroke-width="2.600"/>',
    dr: '<path d="M12 2.500l8 3v6c0 5-3.500 8.500-8 10.500-4.500-2-8-5.500-8-10.500v-6z" fill="#fff"/><path d="M12 6v13" stroke="#000" stroke-opacity=".35" fill="none"/>',
    speed: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8" fill="none"/>',
    cd: '<path d="M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9" fill="none"/><path d="M9.500 19h5l-2.500-3z" fill="#fff" stroke="none"/>',
    gold: '<circle cx="12" cy="12" r="9" fill="none"/><circle cx="12" cy="12" r="5.500" fill="none" opacity=".6"/><path d="M12 8v8M9.500 10.500c.5-1.200 4.500-1.300 5 .2.400 1.600-5.400 1.300-5 3.100.4 1.500 4.200 1.500 5 .2" fill="none" stroke-width="1.500"/>',
    xp: '<path d="M12 2l2.600 6.400L21 11l-6.400 2.600L12 20l-2.600-6.400L3 11l6.400-2.600z" fill="#fff"/><circle cx="19" cy="19" r="2" fill="#fff"/><circle cx="5" cy="19.500" r="1.300" fill="#fff"/>',
    magnet: '<path d="M5 3.500v8.500a7 7 0 0 0 14 0V3.500h-4.500V12a2.500 2.500 0 0 1-5 0V3.500z" fill="#fff"/><path d="M5 3.500h4.500M14.500 3.500H19" stroke="#ff5a4a" stroke-width="3.400" fill="none"/>',
    ls: '<path d="M12 2.500C8 8 5.500 11 5.500 14.500a6.500 6.500 0 0 0 13 0C18.500 11 16 8 12 2.500z" fill="#fff"/><path d="M9 15.500a3 3 0 0 0 3 3" fill="none" stroke="#000" stroke-opacity=".35"/>',
  };
  const scrIcon = (col, n = 44, id) => { const u = 'sg_' + id + '_' + n; return `<svg width="${n}" height="${n}" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="${u}" cx=".35" cy=".28" r=".95"><stop offset="0" stop-color="${col}" stop-opacity=".62"/><stop offset=".75" stop-color="#0d131c"/></radialGradient></defs><circle cx="24" cy="24" r="22" fill="url(#${u})" stroke="${col}" stroke-width="2.600"/><circle cx="24" cy="24" r="18.600" fill="none" stroke="#fff" stroke-opacity=".16"/><g transform="translate(9.600 9.600) scale(1.200)" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${SG[id] || ''}</g></svg>`; };
  const scrollPips = l => Array.from({ length: SCROLL_MAX }, (_, i) => `<i class="${i < l ? 'on' : i === l ? 'nx' : ''}"></i>`).join('');
  R.scrolls = G => {
    const mine = Object.keys(G.scrolls).filter(k => G.scrolls[k] > 0);
    const slots = Array.from({ length: SCROLL_SLOTS }, (_, i) => { const k = mine[i]; return k ? `<span class="sc own" style="--c:${SCROLLS[k].col}" title="${SCROLLS[k].name}: ${SCROLLS[k].at(G.scrolls[k])}">${scrIcon(SCROLLS[k].col, 22, k)}<b>${G.scrolls[k]}</b></span>` : '<span class="sc empty"></span>'; }).join('');
    const sl = $('#slist'); if (sl && sl.dataset.k !== slots) { sl.innerHTML = slots; sl.dataset.k = slots; }
  };
  function scrollCards(G) {
    cs = null;
    const full = Object.keys(G.scrolls).filter(k => G.scrolls[k] > 0).length >= SCROLL_SLOTS;
    const html = G.cards.map((c, i) => { const d = SCROLLS[c.id], n = c.lvl + 1; return `<div class="scard" style="--c:${d.col}"><div class="sic">${scrIcon(d.col, 64, c.id)}</div><div class="snm">${d.name}</div><div class="slv">${c.lvl ? 'Nivå ' + c.lvl + ' &rarr; ' + n : 'Ny rulle'}</div><div class="spips">${scrollPips(c.lvl)}</div><div class="sds">${d.desc}</div><div class="sat">Etter valget: ${d.at(n)}</div><button class="btn" data-i="${i}">Velg (${i + 1})</button><button class="btn ghost sact" data-a="${A_BAN + i}" ${scLeft(G, 'ban') ? '' : 'disabled'} title="Fjerner denne rullen fra resten av runden">Forby (${scLeft(G, 'ban')})</button></div>`; }).join('');
    const tools = `<div class="stools"><button class="btn sact" data-a="${A_REROLL}" ${scLeft(G, 're') ? '' : 'disabled'}>Omkast (R) &middot; ${scLeft(G, 're')} igjen</button><button class="btn ghost sact" data-a="${A_SKIP}" ${scLeft(G, 'skip') ? '' : 'disabled'}>Hopp over &middot; ${scLeft(G, 'skip')} igjen</button></div>`;
    R.showScreen(`<div class="panel lv scrollmode"><h2>${G.cardTitle}</h2><div class="small">Du kan eie ${SCROLL_SLOTS} ulike ruller, og hver rulle kan oppgraderes til nivå ${SCROLL_MAX}. ${full ? 'Alle plassene er i bruk, så du kan bare styrke rullene du har.' : 'Ledige plasser: ' + (SCROLL_SLOTS - Object.keys(G.scrolls).filter(k => G.scrolls[k] > 0).length) + '.'}</div><div class="scards">${html}</div>${tools}</div>`);
    screen.querySelectorAll('.scard .btn[data-i]').forEach(b => b.onclick = () => H.pick(+b.dataset.i));
    screen.querySelectorAll('.sact').forEach(b => b.onclick = () => H.pick(+b.dataset.a));
  }
  R.cards = G => {
    if (G.cardMode === 'scroll') return scrollCards(G);
    const pick = G.cards.length, w = TW();
    const html = G.cards.map((c, i) => {
      const d = ITEMS[c.id], r = RARITY[d.rar], n = G.items[c.id] || 0;
      const tiles = c.strip.map(id => { const q = ITEMS[id], rr = RARITY[q.rar]; return `<div class="tile r${q.rar}" style="--c:${rr.col};width:${w}px">${icon(id, rr.col, 38)}<span>${q.name}</span></div>`; }).join('');
      return `<div class="case r${d.rar}" style="--c:${r.col}"><div class="reel"><div class="strip">${tiles}</div><div class="cmark"></div></div>
        <div class="cres"><div class="cic">${icon(c.id, r.col, 46)}</div><div class="ctx"><div class="crar">${r.name}</div><div class="cnm">${d.name}${n ? ` <small>(du har ${n})</small>` : ''}</div><div class="cds">${d.desc}</div></div>
        <button class="btn ${pick > 1 ? '' : 'big'}" data-i="${i}" disabled>${pick > 1 ? 'Velg (' + (i + 1) + ')' : 'Ta imot (Mellomrom)'}</button></div></div>`;
    }).join('');
    R.showScreen(`<div class="panel lv itemmode casepanel"><h2>${G.cardTitle}</h2><div class="small">Mellomrom eller klikk hopper over rullen, og Mellomrom tar imot gjenstanden</div><div class="cases ${pick > 1 ? 'm3' : ''}">${html}</div></div>`);
    screen.querySelectorAll('.cres .btn').forEach(b => b.onclick = () => { if (cs) cs.picked = 1; H.pick(+b.dataset.i); });
    runCase(G);
  };

  // ---------- karakterark ----------
  R.sheet = G => {
    const B = breakdown(G), act = B.filter(b => b.active), off = B.filter(b => !b.active);
    const row = b => `<details class="st"><summary><span>${b.name}</span><b>${b.value}</b></summary><div class="sd">${b.desc}</div>${b.parts.map(p => `<div class="sp"><span>${p.src}</span><i>${p.text}</i></div>`).join('') || '<div class="sp"><span>Ingen kilder ennå</span></div>'}</details>`;
    const sks = (G.skills || G.hero.skills).map((k, i) => `<div class="sw"><span class="swi">${icon(skillIcon(k, i), '#e8edf2', 26)}</span><div><b>${k.n}</b>${k.evo ? " <small style=\"color:#ffd86a\">evolusjon: " + k.evo + "</small>" : ""} <small>${SLOT_NAMES[i]} (${SLOT_KEYS[i][1]})</small><div class="small">${k.d}</div></div></div>`).join('');
    const its = Object.entries(G.items).sort((a, b) => ITEMS[b[0]].rar - ITEMS[a[0]].rar).map(([k, n]) => { const d = ITEMS[k], r = RARITY[d.rar], ef = itemEffect(G, k); return `<div class="sw it r${d.rar}" style="--c:${r.col}"><span class="swi">${icon(k, r.col, 28)}</span><div><b style="color:${r.col}">${d.name}</b> <small>x${n}</small><div class="small">${d.desc}</div>${ef ? `<div class="sv">${ef}</div>` : ''}</div></div>`; }).join('') || '<div class="small">Ingen gjenstander ennå. Åpne kister med E.</div>';
    const h = G.hero;
    R.showScreen(`<div class="panel sheet"><h2>Karakterark</h2><div class="small">${h.name} &middot; nivå ${G.level} &middot; ${G.kills} drepte &middot; ${G.silver} gull. Trykk på en egenskap for å se hvor den kommer fra.</div>
      <div class="sgrid"><div class="scol"><h3>Egenskaper</h3>${act.map(row).join('')}${off.length ? `<details class="st off"><summary><span>Uten bonus (${off.length})</span></summary>${off.map(b => `<div class="sp"><span>${b.name}</span><i>${b.value}</i></div><div class="small">${b.desc}</div>`).join('')}</details>` : ''}</div>
      <div class="scol"><h3>Ferdigheter</h3>${sks}<h3>Gjenstander (${Object.values(G.items).reduce((a, b) => a + b, 0)})</h3>${its}</div></div>
      <div class="row"><button class="btn big" id="bRes">Fortsett (Tab)</button><button class="btn" id="bBack">Pause</button></div></div>`);
    $('#bRes').onclick = () => H.resume(); $('#bBack').onclick = () => H.pauseMenu(); if ($('#bAdm')) $('#bAdm').onclick = () => H.admin();
  };

  // ---------- adminpanel ----------
  let admTab = 'sp', admQ = '', admCnt = 5, admAff = '';
  const ADM_TABS = [['sp', 'Spiller'], ['it', 'Gjenstander'], ['fi', 'Fiender'], ['ba', 'Bane'], ['sy', 'System']];
  R.admin = (G, tab, msg) => {
    if (tab) admTab = tab;
    const old = screen.querySelector('.adm-body'), top = old ? old.scrollTop : 0, A = G.adm || {};
    const b = (a, v, label, on, tip) => `<button class="ab ${on ? 'on' : ''}" data-a="${a}" data-v="${esc(v)}"${tip ? ` title="${esc(tip)}"` : ''}>${label}</button>`;
    const tg = (k, label, tip) => b('tog', k, label, A[k], tip);
    let body = '';
    if (admTab === 'sp') {
      body = `<h3>Raske handlinger</h3><div class="abs">${b('heal', '', 'Full helse')}${b('cd', '', 'Nullstill ventetid')}${[1, 5, 10, 25, 100].map(n => b('lvl', n, '+' + n + ' nivå')).join('')}${[1000, 100000, 10000000].map(n => b('silver', n, '+' + fmt(n) + ' gull')).join('')}</div>
        <h3>Moduser</h3><div class="abs">${tg('god', 'Udødelig', 'Ingen skade og alltid full helse')}${tg('one', 'Ett-slag-drap', 'Alle treff dreper')}${tg('nocd', 'Ingen ventetid', 'Alle ferdigheter og utstyr er alltid klare')}${tg('jumps', 'Uendelig med hopp')}${tg('fly', 'Flyging', 'Mellomrom opp, C ned')}</div>
        <h3>Verdier</h3><div class="arows">${ADM_STATS.map(([k, n, vals, u]) => `<div class="arow"><span>${n} <small>${u}</small></span><div class="abs">${vals.map(x => b('stat', k + ':' + x, String(x), (A[k] == null ? vals[0] : A[k]) === x)).join('')}</div></div>`).join('')}</div>
        <h3>Utstyr (Q)</h3><div class="abs">${Object.keys(EQUIP).map(k => b('equip', k, esc(EQUIP[k].name), G.equip === k, EQUIP[k].desc)).join('')}</div>`;
    } else if (admTab === 'it') {
      const ids = Object.keys(ITEMS).sort((a, c) => ITEMS[c].rar - ITEMS[a].rar || ITEMS[a].name.localeCompare(ITEMS[c].name));
      body = `<h3>Mange på én gang</h3><div class="abs">${['vanlige', 'uvanlige', 'legendariske', 'boss-', 'måne-'].map((n, i) => b('rar', i, '+1 av alle ' + n + (i > 2 ? 'gjenstander' : ''))).join('')}${[5, 20].map(n => b('randitems', n, n + ' tilfeldige')).join('')}${b('clearitems', '', 'Fjern alle')}</div>
        <h3>Alle gjenstander (${ids.length})</h3><input class="asearch" id="admQ" placeholder="Søk etter navn eller effekt" value="${esc(admQ)}" autocomplete="off">
        <div class="ilist2">${ids.map(id => { const d = ITEMS[id], r = RARITY[d.rar], n = G.items[id] || 0; return `<div class="ai" data-s="${esc((d.name + ' ' + d.desc + ' ' + id).toLowerCase())}" style="--c:${r.col}"><span class="swi">${icon(id, r.col, 24)}</span><div class="ainf"><b style="color:${r.col}">${esc(d.name)}</b><small>${esc(d.desc)}</small></div><span class="acnt">${n}</span><div class="abs">${b('unitem', id + ':1', '-1')}${b('item', id + ':1', '+1')}${b('item', id + ':10', '+10')}</div></div>`; }).join('')}</div>`;
    } else if (admTab === 'fi') {
      body = `<h3>Moduser</h3><div class="abs">${tg('freeze', 'Frys fiender')}${tg('nospawn', 'Ingen nye fiender')}</div>
        <h3>Rydd</h3><div class="abs">${b('killall', 'mob', 'Drep alle vanlige')}${b('killall', 'all', 'Drep alle og bosser')}${b('clearshots', '', 'Fjern fiendeskudd')}${[20, 60].map(n => b('horde', n, 'Horde på ' + n)).join('')}</div>
        <h3>Tilkall</h3><div class="arow"><span>Antall</span><div class="abs">${[1, 5, 10, 25, 50].map(n => `<button class="ab ${admCnt === n ? 'on' : ''}" data-cnt="${n}">${n}</button>`).join('')}</div></div>
        <div class="arow"><span>Elite</span><div class="abs"><button class="ab ${!admAff ? 'on' : ''}" data-aff="">Ingen</button>${Object.keys(AFFIXES).map(k => `<button class="ab ${admAff === k ? 'on' : ''}" data-aff="${k}">${esc(AFFIXES[k].name)}</button>`).join('')}</div></div>
        <h3>Fiender</h3><div class="abs">${Object.keys(ENEMIES).map(k => b('spawn', k + ':' + admCnt + ':' + admAff, esc(ENEMIES[k].name))).join('')}</div>
        <h3>Bosser</h3><div class="abs">${Object.keys(BOSSES).map(k => b('spawn', k + ':1:' + admAff, esc(BOSSES[k].name))).join('')}</div>`;
    } else if (admTab === 'ba') {
      const mains = Object.values(STAGES).filter(x => x.stage > 0), hid = Object.values(STAGES).filter(x => !(x.stage > 0));
      body = `<h3>Fremdrift</h3><div class="abs">${b('next', '', 'Neste bane')}${b('tpon', '', 'Aktiver teleporter')}${b('tp', '', 'Fullfør teleporter')}${b('stagesdone', 1, '+1 fullført bane')}${b('stagesdone', -1, '-1 fullført bane')}</div>
        <h3>Flytt deg</h3><div class="abs">${[['tp', 'Til teleporter'], ['chest', 'Til nærmeste kiste'], ['shrine', 'Til nærmeste alter'], ['boss', 'Til bossen'], ['start', 'Til start']].map(([k, n]) => b('warp', k, n)).join('')}</div>
        <h3>Vanskelighet</h3><div class="abs">${Object.keys(DIFFS).map(k => b('diff', k, esc(DIFFS[k].name), G.diffId === k)).join('')}${[-5, 5, 10, 30].map(n => b('time', n, (n > 0 ? '+' : '') + n + ' min')).join('')}${b('mount', 1, '+1 fjellalter')}${b('mount', -1, '-1 fjellalter')}${b('credits', 200, '+200 kreditt')}</div>
        <h3>Gå til bane</h3><div class="abs">${mains.map(x => b('goto', x.id, esc(x.name) + ' <small>' + x.stage + '</small>', G.stage.id === x.id)).join('')}</div>
        <h3>Skjulte steder</h3><div class="abs">${hid.map(x => b('goto', x.id, esc(x.name), G.stage.id === x.id)).join('')}</div>
        <h3>Kister (gratis)</h3><div class="abs">${CHEST_TIERS.map((t, i) => b('chest', i, esc(t.name))).join('')}</div>
        <h3>Altere og maskiner</h3><div class="abs">${Object.keys(SHRINES).map(k => b('shrine', k, esc(SHRINES[k].name), false, SHRINES[k].desc)).join('')}</div>`;
    } else {
      body = `<h3>Spillhastighet</h3><div class="abs">${ADM_SPEEDS.map(x => b('speed', x, x + 'x', (A.ts || 1) === x)).join('')}</div>
        <h3>Status</h3><div class="ainfo">${admInfo(G).map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>
        <p class="small">Hurtigtast: Shift+V åpner og lukker panelet. Esc går tilbake til spillet. Panelet er ikke tilgjengelig i flerspiller eller daglig utfordring.</p>`;
    }
    R.showScreen(`<div class="panel wide admin"><div class="adm-h"><h2>Adminpanel</h2><div class="adm-w ${G.cheat ? 'on' : ''}">${G.cheat ? 'Runden er merket: ingen belønning, opplåsinger eller topplisteplass' : 'Bruk av panelet gjør at runden ikke gir belønning, opplåsinger eller plass på topplistene'}</div></div>
      <div class="adm-tabs">${ADM_TABS.map(([k, n]) => `<button class="${k === admTab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
      <div class="adm-msg">${msg ? esc(msg) : '&nbsp;'}</div>
      <div class="adm-body">${body}</div>
      <div class="row"><button class="btn big" id="bRes">Tilbake til spillet</button><button class="btn" id="bSheet">Karakterark</button></div></div>`);
    const nb = screen.querySelector('.adm-body'); if (nb) nb.scrollTop = tab ? 0 : top;
    screen.querySelectorAll('[data-t]').forEach(x => x.onclick = () => R.admin(G, x.dataset.t));
    screen.querySelectorAll('[data-a]').forEach(x => x.onclick = () => H.adm(x.dataset.a, x.dataset.v));
    screen.querySelectorAll('[data-cnt]').forEach(x => x.onclick = () => { admCnt = +x.dataset.cnt; R.admin(G); });
    screen.querySelectorAll('[data-aff]').forEach(x => x.onclick = () => { admAff = x.dataset.aff; R.admin(G); });
    $('#bRes').onclick = () => H.resume(); $('#bSheet').onclick = () => H.sheet();
    const q = $('#admQ'); if (q) { const f = () => { admQ = q.value.trim().toLowerCase(); screen.querySelectorAll('.ai').forEach(r => { r.style.display = !admQ || r.dataset.s.includes(admQ) ? '' : 'none'; }); }; q.oninput = f; f(); }
  };


  R.pause = G => {
    const its = Object.entries(G.items).map(([k, n]) => `<div class="pit" style="color:${RARITY[ITEMS[k].rar].col}">${icon(k, RARITY[ITEMS[k].rar].col, 20)}<b>${ITEMS[k].name}${n > 1 ? ' x' + n : ''}</b><span>${ITEMS[k].desc}</span></div>`).join('') || '<div class="small">Ingen gjenstander ennå.</div>';
    R.showScreen(`<div class="panel"><h2>Pause</h2><div class="small">${G.stage.name} &middot; trinn ${G.stageNo} &middot; ${DIFFS[G.diffId].name}</div><h3>Gjenstander</h3><div class="pitems">${its}</div>
      <div class="row"><button class="btn big" id="bRes">Fortsett</button><button class="btn" id="bSheet">Karakterark</button><button class="btn" id="bSet">Innstillinger</button><button class="btn warn" id="bQuit">Gi opp runden</button></div></div>`);
    $('#bRes').onclick = () => H.resume(); $('#bSheet').onclick = () => H.sheet(); $('#bQuit').onclick = () => H.quit(); $('#bSet').onclick = () => H.settings(true);
  };

  R.victory = G => {
    R.showScreen(`<div class="panel end win"><div class="logo">Mithrix er beseiret</div>
      <div class="sub">Du kan forlate planeten nå, eller fortsette i endeløs modus.</div>
      <div class="stats"><div><b>${fmtTime(G.t)}</b><span>Tid</span></div><div><b>${G.kills}</b><span>Drepte</span></div><div><b>${G.stagesDone}</b><span>Baner fullført</span></div><div><b>${Object.values(G.items).reduce((a, b) => a + b, 0)}</b><span>Gjenstander</span></div><div><b>${G.level}</b><span>Nivå</span></div></div>
      <div class="gain">Seieren registreres uansett hva du velger.</div>
      <div class="gain lab-hint">Endeløs modus har ingen siste boss. Banene gjentas og blir stadig vanskeligere til du dør, og du beholder alt du har. Poeng for hvert trinn kommer på endeløs-listen.</div>
      <div class="row"><button class="btn big" id="bVEnd">Avslutt med seier</button><button class="btn big" id="bVGo">Fortsett i endeløs modus</button></div></div>`);
    $('#bVEnd').onclick = () => H.victoryEnd(); $('#bVGo').onclick = () => H.victoryGo();
  };

  R.end = (G, gained, newBest, totalDust) => {
    const r = G.result, win = r.win, un = (r.unlocked || []).map(id => SURVIVORS[id] && SURVIVORS[id].name).filter(Boolean);
    R.showScreen(`<div class="panel end ${win || r.cwin ? 'win' : 'lose'}"><div class="logo">${win ? 'Du slapp unna' : r.cwin ? 'Endeløs slutt' : 'Du døde'}</div>
      <div class="sub">${r.daily ? 'Daglig utfordring ' + dailyLabel(r.daily) + '. ' : r.endless ? 'Endeløs modus. ' : ''}${win ? 'Mithrix er beseiret og du har forlatt planeten.' : `${r.cwin ? 'Mithrix ble beseiret før du fortsatte. ' : ''}Du falt på ${r.stageName}, trinn ${r.stages + 1}.`}</div>
      ${r.cheat ? '<div class="gain" style="color:#ff9a7a">Adminpanelet ble brukt. Runden ga ingen belønning, opplåsinger eller topplisteplass.</div>' : ''}
      ${r.score != null && (r.endless || r.daily) ? `<div class="gain">Poeng: ${fmt(r.score)}</div>` : ''}
      <div class="stats"><div><b>${fmtTime(r.time)}</b><span>Tid</span></div><div><b>${r.kills}</b><span>Drepte</span></div><div><b>${r.stages}</b><span>Baner fullført</span></div><div><b>${r.items || 0}</b><span>Gjenstander</span></div><div><b>${r.level}</b><span>Nivå</span></div></div>
      ${win && HERO_END[G.heroId] ? `<p class="epi">${esc(HERO_END[G.heroId])}</p>` : ''}
      ${(r.newCh || []).length ? `<div class="gain">Nytt kapittel i loggboken: ${r.newCh.map(esc).join(', ')}</div>` : ''}
      ${un.length ? `<div class="gain">Ny overlevende låst opp: ${un.join(', ')}</div>` : ''}
      ${(r.sagas || []).length ? `<div class="gain">Oppdrag fullført: ${r.sagas.join(', ')} (+${r.sagaDust} datakjerner)</div>` : ''}
      <div class="gain">+${gained} datakjerner${newBest ? ' &middot; ny rekordtid' : ''}</div>
      <div class="gain lab-hint">Du har nå ${fmt(totalDust)} datakjerner å bruke. Oppgrader i Laboratoriet for å bli sterkere neste runde.</div>
      <div class="row"><button class="btn big" id="bLab">Laboratoriet</button><button class="btn big" id="bAgain">Ny runde</button><button class="btn" id="bHub">Hovedmeny</button></div></div>`);
    $('#bLab').onclick = () => { H.toTitle(); H.menu('lab'); };
    $('#bAgain').onclick = () => H.again(); $('#bHub').onclick = () => H.toTitle();
  };

  // ---------- HUD ----------
  R.hudInit = G => {
    const sk = G.skills || G.hero.skills; maxCd = {};
    $('#skills').innerHTML = sk.map((k, i) => `<div class="sk" data-k="${SLOT_KEYS[i][0]}"><u>${SLOT_KEYS[i][1]}</u><b>${icon(skillIcon(k, i), '#e8edf2', 30)}</b><em></em><i></i></div>`).join('')
    $('#skills').insertAdjacentHTML('beforeend', '<div class="sk eq" id="eqslot" data-k="q" style="display:none"><u>Q</u><b></b><em></em><i></i></div>'); eqId = null;
    skillEls = {}; document.querySelectorAll('#skills .sk').forEach(el => skillEls[el.dataset.k] = el); lastI = '';
    $('#ilist').innerHTML = '';
  };
  R.itemToast = id => {
    const d = ITEMS[id], r = RARITY[d.rar], el = document.createElement('div');
    el.className = 'toast r' + d.rar; el.style.setProperty('--c', r.col);
    el.innerHTML = `<div class="ti">${icon(id, r.col, 34)}</div><div><div class="tr">${r.name}</div><div class="tn">${d.name}</div><div class="td">${d.desc}</div></div>`;
    const box = $('#toasts'); box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, Math.max(4200, 1800 + String(d.desc).length * 55));
  };

  // ---------- minikart ----------
  const mmC = $('#mm'), mmX = mmC.getContext('2d');
  function drawMini(G) {
    const W = 300, c = W / 2, rad = 142, view = 70, k = rad / view, p = G.p, ax = G.aim ? G.aim.x : 0, az = G.aim ? G.aim.z : 1;
    mmX.clearRect(0, 0, W, W);
    mmX.save(); mmX.beginPath(); mmX.arc(c, c, rad + 6, 0, 6.2832); mmX.fillStyle = 'rgba(8,12,18,.62)'; mmX.fill(); mmX.lineWidth = 3; mmX.strokeStyle = 'rgba(214,224,236,.55)'; mmX.stroke(); mmX.clip();
    const T = (x, z) => { const dx = x - p.x, dz = z - p.z; return [c + (-az * dx + ax * dz) * k, c - (ax * dx + az * dz) * k]; };
    { const [ox, oy] = T(0, 0); mmX.beginPath(); mmX.arc(ox, oy, G.R * k, 0, 6.2832); mmX.strokeStyle = 'rgba(255,120,90,.55)'; mmX.lineWidth = 3; mmX.setLineDash([8, 6]); mmX.stroke(); mmX.setLineDash([]); }
    mmX.strokeStyle = 'rgba(255,255,255,.12)'; mmX.lineWidth = 1; for (const r of [25, 50]) { mmX.beginPath(); mmX.arc(c, c, r * k, 0, 6.2832); mmX.stroke(); }
    const dot = (x, z, col, r, sq) => { const [px, py] = T(x, z); if (px < -10 || py < -10 || px > W + 10 || py > W + 10) return; mmX.fillStyle = col; if (sq) mmX.fillRect(px - r, py - r, r * 2, r * 2); else { mmX.beginPath(); mmX.arc(px, py, r, 0, 6.2832); mmX.fill(); } };
    if (G.lm) { const [lx, ly] = T(G.lm.x, G.lm.z); if (lx > -12 && ly > -12 && lx < W + 12 && ly < W + 12) { mmX.beginPath(); mmX.moveTo(lx, ly - 8); mmX.lineTo(lx + 7, ly + 5); mmX.lineTo(lx - 7, ly + 5); mmX.closePath(); mmX.fillStyle = 'rgba(214,204,176,.9)'; mmX.fill(); mmX.lineWidth = 1.5; mmX.strokeStyle = '#06101a'; mmX.stroke(); } }
    for (const ch of G.chests) if (!ch.open) dot(ch.x, ch.z, ch.tier >= 2 ? '#ffd86a' : ch.tier === 1 ? '#7bd96a' : '#d8c7a0', 6, true);
    for (const sh of G.shrines) if (!sh.used) dot(sh.x, sh.z, SHRINES[sh.kind] ? SHRINES[sh.kind].col : '#fff', 6);
    for (const e of G.enemies) { if (e.dead) continue; const b = e.boss, el = e.elite; dot(e.x, e.z, b ? '#ff3030' : el ? '#ff9a3c' : '#c8483c', b ? 9 : el ? 6 : 3.4); }
    for (const m of G.mates) dot(m.x, m.z, m.dead ? '#888' : '#7fd8ff', 6);
    const tp = G.tp; if (tp && tp.state !== 'none') {
      const [px, py] = T(tp.x, tp.z), dx = px - c, dy = py - c, d = Math.hypot(dx, dy), col = tp.state === 'idle' ? '#9ad0ff' : '#ffffff';
      if (d < rad - 12) { mmX.fillStyle = col; mmX.beginPath(); mmX.moveTo(px, py - 11); mmX.lineTo(px + 8, py); mmX.lineTo(px, py + 11); mmX.lineTo(px - 8, py); mmX.closePath(); mmX.fill(); mmX.lineWidth = 2; mmX.strokeStyle = '#06101a'; mmX.stroke(); }
      else { const ux = dx / d, uy = dy / d, bx = c + ux * (rad - 14), by = c + uy * (rad - 14); mmX.fillStyle = col; mmX.beginPath(); mmX.moveTo(bx + ux * 10, by + uy * 10); mmX.lineTo(bx - ux * 6 - uy * 8, by - uy * 6 + ux * 8); mmX.lineTo(bx - ux * 6 + uy * 8, by - uy * 6 - ux * 8); mmX.closePath(); mmX.fill(); }
    }
    mmX.restore();
    mmX.fillStyle = '#ffffff'; mmX.beginPath(); mmX.moveTo(c, c - 12); mmX.lineTo(c + 8, c + 9); mmX.lineTo(c, c + 4); mmX.lineTo(c - 8, c + 9); mmX.closePath(); mmX.fill(); mmX.lineWidth = 2; mmX.strokeStyle = '#06101a'; mmX.stroke();
  }
  let lastHud = 0;
  R.hud = (G, view) => {
    const now = performance.now(); if (now - lastHud < 50) return; lastHud = now;
    const p = G.p, tp = G.tp; drawMini(G);
    $('#hpfill').style.width = Math.max(0, p.hp / p.max * 100) + '%'; $('#shfill').style.width = G.shMax > 0 ? Math.min(100, G.shield / p.max * 100) + '%' : '0%';
    $('#hptxt').textContent = Math.ceil(Math.max(0, p.hp)) + ' / ' + Math.ceil(p.max);
    $('#xpfill').style.width = (G.xp / G.xpNext * 100) + '%'; $('#lvl').textContent = 'Nivå ' + G.level;
    $('#gold').textContent = '$ ' + G.silver;
    // vanskelighetslinje
    const c = coeff(G) * (G.diffVal || 2) * 0.75, ds = c * 1; let nm = SUBDIFF[0][1], lo = 0, hi = SUBDIFF[1][0];
    for (let i = 0; i < SUBDIFF.length; i++) if (ds >= SUBDIFF[i][0]) { nm = SUBDIFF[i][1]; lo = SUBDIFF[i][0]; hi = SUBDIFF[i + 1] ? SUBDIFF[i + 1][0] : lo + 2; }
    $('#dname').textContent = nm; R.scrolls(G); { const dp = G.diffPct || 0; $('#dpct').innerHTML = 'Vanskelighet ' + Math.round(coeff(G) * 100) + ' %' + (dp ? ' <b>(+' + dp + ' % fra alter)</b>' : '') + (dp >= 30 ? ' <b class="xb">ekstra bosskiste</b>' : ''); } $('#dfill').style.width = Math.min(100, (ds - lo) / (hi - lo) * 100) + '%';
    $('#timer').textContent = fmtTime(G.t); $('#stg').textContent = `Trinn ${G.stageNo} \u00B7 ${G.stage.name}` + (G.modId ? ` \u00B7 ${MODIFIERS[G.modId].name}` : '');
    // mål
    let obj = '';
    if (tp.state === 'idle') obj = 'Finn teleporteren';
    else if (tp.state === 'charging') obj = G.tp.boss ? 'Beseir vokteren (' + Math.floor(tp.charge * 100) + ' %)' : (tp.inside ? 'Lad teleporteren (' + Math.floor(tp.charge * 100) + ' %)' : 'Gå tilbake til teleporteren');
    else if (tp.state === 'ready') obj = G.wv && G.wv.k > 0 ? 'Bølge ' + G.wv.k + ' pågår. Gå til teleporteren og trykk E (neste om ' + Math.max(0, Math.ceil(G.wv.next - G.wv.t)) + ' s)' : 'Gå til teleporteren og trykk E' + (G.wv ? '. Bølgene begynner om ' + Math.max(0, Math.ceil(G.wv.next - G.wv.t)) + ' s' : '');
    else if (G.boss && !G.boss.dead) obj = 'Beseir Mithrix';
    $('#obj').textContent = obj;
    // gjenstander
    const il = Object.entries(G.items).sort((a, b) => ITEMS[b[0]].rar - ITEMS[a[0]].rar).map(([k, n]) => `<div class="wi it r${ITEMS[k].rar}" style="--c:${RARITY[ITEMS[k].rar].col}" title="${ITEMS[k].name}: ${ITEMS[k].desc}"><b>${icon(k, RARITY[ITEMS[k].rar].col, 22)}</b>${n > 1 ? `<span>${n}</span>` : ''}</div>`).join('');
    if (il !== lastI) { $('#ilist').innerHTML = il; lastI = il; }
    // interaksjon
    const pr = G.prompt, hb = $('#hint'); hb.classList.toggle('hide', !pr);
    if (pr) { const cost = pr.cost ? ` <span class="${pr.afford ? 'ok' : 'no'}">$${pr.cost}</span>` : ''; hb.innerHTML = pr.kind === 'revive' ? `<kbd>E</kbd> ${pr.label}<span class="prog"><i style="width:${Math.round((pr.prog || 0) * 100)}%"></i></span>` : `<kbd>E</kbd> ${pr.kind === 'tp' ? 'Aktiver teleporteren' : pr.label}${cost}`; }
    // ferdigheter
    const sk = G.skills || G.hero.skills;
    SLOT_KEYS.forEach(([k], i) => {
      const el = skillEls[k], s = sk[i]; let cur, max;
      if (s.stocks) { cur = p.stk[k] > 0 ? 0 : (p.rch[k] || 0); max = Math.max(maxCd[k] || 1, p.rch[k] || 0); maxCd[k] = max; el.querySelector('em').textContent = p.stk[k] > 0 ? p.stk[k] : ''; }
      else { cur = p.cd[k] || 0; if (cur > (maxCd[k] || 0)) maxCd[k] = cur; max = maxCd[k] || 1; el.querySelector('em').textContent = ''; }
      el.classList.toggle('rdy', cur <= 0);
      el.querySelector('i').style.height = Math.max(0, Math.min(1, cur / max)) * 100 + '%';
    });
    { const es = $('#eqslot'); if (es) {
      if (G.equip !== eqId) { eqId = G.equip; es.style.display = eqId ? '' : 'none'; if (eqId) { const q = EQUIP[eqId]; es.querySelector('b').innerHTML = icon('eq_' + eqId, q.col, 30); es.title = q.name + ': ' + q.desc; es.style.borderColor = q.col; } }
      if (eqId) { const cur = G.eqCd || 0; es.classList.toggle('rdy', cur <= 0); es.querySelector('i').style.height = Math.max(0, Math.min(1, cur / (G.eqMax || 1))) * 100 + '%'; es.querySelector('em').textContent = cur > 0 ? Math.ceil(cur) : ''; }
    } }
    document.querySelectorAll('.tbtn[data-k]').forEach(b => { const el = skillEls[b.dataset.k]; if (el) b.classList.toggle('cd', !el.classList.contains('rdy')); });
    // vokter
    const bb = $('#bossbox'), bs = G.boss && !G.boss.dead ? G.boss : null;
    if (bs) { bb.classList.remove('hide'); $('#bossname').textContent = bs.def ? bs.def.name : 'Vokter'; $('#bossfill').style.width = Math.max(0, bs.hp / bs.max * 100) + '%'; } else bb.classList.add('hide');
    // pil mot teleporteren
    const ta = $('#tarrow');
    if (tp.state === 'idle' || (tp.state === 'charging' && !tp.inside) || tp.state === 'ready') {
      const s = view.project(tp.x, tp.y + 3, tp.z), off = s.behind || s.x < 40 || s.x > innerWidth - 40 || s.y < 60 || s.y > innerHeight - 60;
      if (off) {
        ta.classList.remove('hide');
        const f = view.fwd(), dx = tp.x - p.x, dz = tp.z - p.z, rx = -f.z, rz = f.x;
        const sx = dx * rx + dz * rz, sy = dx * f.x + dz * f.z, ang = Math.atan2(sx, sy);
        const cx = innerWidth / 2, cy = innerHeight / 2, k = Math.min((cx - 50) / Math.max(0.01, Math.abs(Math.sin(ang))), (cy - 90) / Math.max(0.01, Math.abs(Math.cos(ang))));
        let ax = cx + Math.sin(ang) * k - 14; const ay = cy - Math.cos(ang) * k - 14;
        if (ax > innerWidth - 310 && ay < 250) ax = innerWidth - 310; // unngå HUD-tekst og minikart øverst til høyre
        ta.style.transform = `translate(${ax}px,${ay}px) rotate(${ang}rad)`;
      } else if (s.x > 0) { ta.classList.remove('hide'); ta.style.transform = `translate(${s.x - 14}px,${s.y - 60}px) rotate(3.14159rad)`; }
    } else ta.classList.add('hide');
  };
  return R;
}
