import {sfx} from './audio.js';
import {CHARS,CHAR} from './chars.js';
import {COLORS} from './gfx.js';
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const NAMES=['Jan','Kari','Ola','Nora','Per','Lise','Truls','Mia'];
const LEVELS=[['Lett',.3],['Normal',.6],['Vanskelig',.82],['Nådeløs',1]];
let faces=new Map();
export const setFaces=m=>faces=m;
const face=(p,size='')=>`<img src="${faces.get(p.char)||''}" alt="" style="--c:${p.color}">`;

export function screen(html,cls=''){const s=$('screen');s.innerHTML=`<div class="panel ${cls}">${html}</div>`;s.hidden=false;return s}
export function hideScreen(){const s=$('screen');s.hidden=true;s.innerHTML=''}
function bind(root,map){root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{sfx('click');map[b.dataset.a]?.()})}

export function menu(h){
  const s=screen(`<h1>Rømmel<br>Party 2</h1><p class="sub">Norsk partykaos for 2–8 spillere</p><div class="menu">
    <button class="btn big" data-a="online">Spill på nett</button>
    <button class="btn big" data-a="board">Brettspill</button>
    <button class="btn big" data-a="minigame">Minispill</button>
    <button class="btn" data-a="settings">Innstillinger</button>
    <button class="btn" data-a="howto">Slik spiller du</button></div>`,'menu-p');
  bind(s,h);
}
export function error(title,detail){
  screen(`<h2>${esc(title)}</h2><p>${detail}</p><button class="btn" onclick="location.reload()">Last inn på nytt</button>`,'err');
}
export function howto(back){
  const s=screen(`<h2>Slik spiller du</h2><ul class="how">
  <li><b>Mål:</b> Flest pokaler når siste runde er ferdig. Gå til den gylne ruta med 3 nøkler for å kjøpe en.</li>
  <li><b>Tur:</b> Bruk eventuelt én gjenstand, kast terningen og gå. I veiskiller velger du retning.</li>
  <li><b>Ruter:</b> gul = nøkkel, oransje = gjenstand, brun = kiste, turkis = butikk, rød = fare, grønn = helse, lilla = duell.</li>
  <li><b>Minispill:</b> Etter hver runde spiller alle samtidig. Vinneren får 2 nøkler, nummer to får 1.</li>
  <li><b>Brettet:</b> Klikk, eller bruk tastene 1–9 og mellomrom. C viser oversikten.</li>
  <li><b>Minispill-taster:</b> 1: WASD, mellomrom, F. 2: piltaster, Enter, høyre Shift. 3: IJKL, U, O. 4: nummertastatur 8456, 0, 9. Håndkontroller virker også.</li></ul>
  <button class="btn" data-a="back">Tilbake</button>`);
  bind(s,{back});
}
export function settings(state,persist,onChange,back){
  const st=state.settings;
  const s=screen(`<h2>Innstillinger</h2><div class="form">
  <label><span>Lydeffekter</span><input type="checkbox" id="s-sfx" ${st.sfx?'checked':''}></label>
  <label><span>Musikk</span><input type="checkbox" id="s-mus" ${st.music?'checked':''}></label>
  <label><span>Skjermrystelse</span><input type="checkbox" id="s-shake" ${st.shake!==false?'checked':''}></label>
  <label><span>Volum</span><input type="range" id="s-vol" min="0" max="1" step=".05" value="${st.volume}"></label>
  <label><span>Robotnivå</span><select id="s-bot">${LEVELS.map(([n,v])=>`<option value="${v}" ${Math.abs(v-st.botSkill)<.05?'selected':''}>${n}</option>`).join('')}</select></label>
  <p class="sub">${state.stats.matches} kamper spilt.</p></div>
  <button class="btn" data-a="back">Lagre og tilbake</button>`);
  const upd=()=>{st.sfx=$('s-sfx').checked;st.music=$('s-mus').checked;st.shake=$('s-shake').checked;st.volume=+$('s-vol').value;st.botSkill=+$('s-bot').value;persist();onChange()};
  s.querySelectorAll('input,select').forEach(e=>e.onchange=upd);
  bind(s,{back});
}

/** Character picker: every player gets their own figure. */
export function pickChar(slots,n,i,done){
  const taken=new Map(slots.slice(0,n).map((p,j)=>[p.char,j]));taken.delete(slots[i].char);
  const card=c=>`<button class="btn ${slots[i].char===c.id?'on':''}" data-c="${c.id}" style="--c:${COLORS[i]}" ${taken.has(c.id)?'disabled':''}><img src="${faces.get(c.id)}" alt=""><span>${c.name}</span>${taken.has(c.id)?`<small>${esc(slots[taken.get(c.id)].name)}</small>`:''}</button>`;
  const s=screen(`<h2>${esc(slots[i].name)}: velg figur</h2>
    <p class="sub">Dine Hyper3D-figurer</p><div class="chars">${CHARS.filter(c=>c.file).map(card).join('')}</div>
    <p class="sub">Lekefigurer</p><div class="chars">${CHARS.filter(c=>!c.file).map(card).join('')}</div>
    <button class="btn" data-a="back">Tilbake</button>`,'wide');
  bind(s,{back:done});
  s.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sfx('reveal');slots[i].char=b.dataset.c;done()});
}
export function setup({title,min,max,count,humans,rounds,saved=[],onStart,onBack,rounds_on=true}){
  let n=count,r=rounds;
  const defaults=['engi','redcoat','adventurer','bandit','captain','chaos','merc','bounty'];
  const slots=Array.from({length:8},(_,i)=>({name:NAMES[i],kind:i<humans?'human':'bot',char:CHAR[saved[i]]?saved[i]:defaults[i],color:COLORS[i]}));
  // never let two players share a figure
  const used=new Set();for(const p of slots){if(used.has(p.char))p.char=CHARS.find(c=>!used.has(c.id)&&!saved.includes(c.id))?.id||CHARS.find(c=>!used.has(c.id)).id;used.add(p.char)}
  const render=()=>{
    const s=screen(`<h2>${esc(title)}</h2>
      <div class="row"><label>Spillere <select id="n">${Array.from({length:max-min+1},(_,i)=>min+i).map(v=>`<option ${v===n?'selected':''}>${v}</option>`).join('')}</select></label>
      ${rounds_on?`<label>Runder <select id="r">${[3,6,8,10,12,15].map(v=>`<option ${v===r?'selected':''}>${v}</option>`).join('')}</select></label>`:''}</div>
      <p class="sub">Trykk på bildet for å bytte figur.</p>
      <div class="slots">${slots.slice(0,n).map((p,i)=>`<div class="slot" style="--c:${p.color}">
        <button class="face" data-f="${i}" aria-label="Velg figur for ${esc(p.name)}">${face(p)}</button>
        <div class="line"><input data-n="${i}" value="${esc(p.name)}" maxlength="12" aria-label="Navn"><select data-k="${i}"><option value="human" ${p.kind==='human'?'selected':''}>Menneske</option><option value="bot" ${p.kind==='bot'?'selected':''}>Robot</option></select></div>
        <small>${CHAR[p.char].name}</small></div>`).join('')}</div>
      <div class="row"><button class="btn" data-a="back">Tilbake</button><button class="btn big" data-a="go">Start</button></div>`,'wide');
    s.querySelector('#n').onchange=e=>{n=+e.target.value;render()};
    const rs=s.querySelector('#r');if(rs)rs.onchange=()=>r=+rs.value;
    s.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{sfx('click');pickChar(slots,n,+b.dataset.f,()=>{
      // a bot or unused seat that held the chosen figure gets a free one
      const mine=slots[+b.dataset.f];const set=new Set(slots.slice(0,n).map(p=>p.char));
      slots.forEach((p,j)=>{if(j>=n&&p.char===mine.char)p.char=CHARS.find(c=>!set.has(c.id)).id});render()})});
    s.querySelectorAll('[data-n]').forEach(e=>e.oninput=()=>slots[+e.dataset.n].name=e.value.trim()||NAMES[+e.dataset.n]);
    s.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>slots[+e.dataset.k].kind=e.value);
    bind(s,{back:onBack,go:()=>{
      // players added later may collide with a chosen figure
      const seen=new Set();for(const p of slots.slice(0,n)){if(seen.has(p.char))p.char=CHARS.find(c=>!seen.has(c.id)).id;seen.add(p.char)}
      onStart({players:slots.slice(0,n).map(({name,kind,char,color})=>({name,kind,char,color})),rounds:r});
    }});
  };
  render();
}

/** Bottom score cards during a minigame. */
export function mgBar(actors,game){
  const el=$('mgbar');if(!actors){el.innerHTML='';el.dataset.last='';return}
  const html=actors.map(a=>`<div class="sc ${a.alive?'':'out'}" style="--c:${a.p.color}">${face(a.p.ref||a.p)}<b>${esc(String(game.tally(a)))}</b><small>${esc(a.p.name)}</small></div>`).join('');
  if(html!==el.dataset.last){el.innerHTML=html;el.dataset.last=html}
}
export function hud(G){
  const h=$('hud');if(!G){h.hidden=true;$('log').innerHTML='';return}
  h.hidden=false;
  $('round').textContent=G.finalRound?'SISTE RUNDE':`Runde ${Math.max(1,G.round)}/${G.rounds}`;
  const worth=p=>p.goblets*1000+p.keys,place=p=>1+G.players.filter(q=>worth(q)>worth(p)).length;
  const html=G.players.map(p=>`<div class="pc ${p.id===G.currentId?'on':''}" style="--c:${p.color}">${face(p)}
    <div class="pn"><em>${place(p)}.</em> ${esc(p.name)}${p.cactus?' 🫎':''}${p.waste?' 🐟':''}</div>
    <div class="hp"><i style="width:${Math.max(0,p.hp)/p.maxHp*100}%"></i></div>
    <div class="st">🔑 ${p.keys} · 🏆 ${p.goblets} · 🎒 ${p.items.length}</div></div>`).join('');
  if(html!==h.dataset.last){$('players').innerHTML=html;h.dataset.last=html}
}
export function log(t){
  const l=$('log');const d=document.createElement('div');d.textContent=t;l.append(d);
  while(l.children.length>4)l.firstChild.remove();
  setTimeout(()=>d.remove(),9000);
}
export function banner(t){const b=$('banner');b.textContent=t;b.hidden=!t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
export function count(t){const b=$('count');b.textContent=t;b.hidden=!t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}

export function choose(p,title,options){
  return new Promise(res=>{
    const a=$('ask');a.hidden=false;
    a.innerHTML=`<div class="ask-t" style="border-color:${p.color}"><b>${esc(title)}</b></div><div class="ask-o">${options.map((o,i)=>`<button class="btn ${i?'':'big'} opt" data-i="${i}"><kbd>${i+1}</kbd>${esc(o.label)}</button>`).join('')}</div><div class="ask-d" id="ask-d"></div>`;
    const done=i=>{removeEventListener('keydown',kd);a.hidden=true;a.innerHTML='';sfx('click');res(options[i].value)};
    const kd=e=>{if(e.repeat||e.target.tagName==='INPUT')return;const k=parseInt(e.key,10)-1;if(k>=0&&k<options.length)done(k);else if(e.code==='Space'){e.preventDefault();done(0)}};
    addEventListener('keydown',kd);
    a.querySelectorAll('.opt').forEach(b=>{b.onclick=()=>done(+b.dataset.i);b.onmouseenter=b.onfocus=()=>{$('ask-d').textContent=options[+b.dataset.i].desc||''}});
  });
}
export function closeAsk(){const a=$('ask');a.hidden=true;a.innerHTML=''}

export function mgIntro(G,players,keys,auto,delay=1500){
  return new Promise(res=>{
    const s=screen(`<p class="sub">MINISPILL</p><h2>${esc(G.title)}</h2><p><b>${esc(G.goal)}</b><br>${esc(G.controls)}</p>
      <div class="res">${players.map((p,i)=>`<div class="rr"><span>${face(p)}${esc(p.name)}</span><small>${esc(keys[i])}</small></div>`).join('')}</div>
      ${auto?'':'<button class="btn big" data-a="go">Klar</button>'}`);
    if(auto)return setTimeout(res,delay);
    const go=()=>{removeEventListener('keydown',kd);res()},kd=e=>{if(e.code==='Enter'&&!e.repeat){e.preventDefault();sfx('click');go()}};
    addEventListener('keydown',kd);bind(s,{go});
  });
}
export function mgResults(G,out,auto,delay=2200){
  return new Promise(res=>{
    const s=screen(`<h2>${esc(G.title)}: resultat</h2><div class="res">${out.map((o,i)=>`<div class="rr ${i?'':'f'}"><span>${i+1}. ${face(o.player)}${esc(o.player.name)}</span><span>${esc(o.score)}</span></div>`).join('')}</div>${auto?'':'<button class="btn big" data-a="go">Fortsett</button>'}`);
    if(auto)return setTimeout(res,delay);
    bind(s,{go:res});
  });
}
export function results(rank,{onAgain,onMenu}){
  sfx('win');
  const s=screen(`<h2>${esc(rank[0].player.name)} vinner</h2><table class="tbl"><tr><th>#</th><th>Spiller</th><th>Pokaler</th><th>Nøkler</th><th>Skade</th><th>Minispill</th></tr>
  ${rank.map(r=>`<tr class="${r.rank===1?'f':''}"><td>${r.rank}</td><td>${esc(r.player.name)}</td><td>${r.goblets}</td><td>${r.keys}</td><td>${r.damage}</td><td>${r.mini}</td></tr>`).join('')}</table>
  <div class="row"><button class="btn big" data-a="again">Spill igjen</button><button class="btn" data-a="menu">Meny</button></div>`,'wide');
  bind(s,{again:onAgain,menu:onMenu});
}
export function pickMinigame(list,onPick,onBack){
  const s=screen(`<h2>Velg minispill</h2><div class="menu"><button class="btn big" data-a="r">Tilfeldig</button>${list.map(m=>`<button class="btn" data-m="${m.id}">${esc(m.title)} · <span class="sub">${esc(m.goal)}</span></button>`).join('')}<button class="btn" data-a="back">Tilbake</button></div>`);
  bind(s,{r:()=>onPick(null),back:onBack});
  s.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{sfx('click');onPick(b.dataset.m)});
}
