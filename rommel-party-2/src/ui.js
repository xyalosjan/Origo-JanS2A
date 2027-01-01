import {lensName,demoCamera} from './camera.js?v=climb22';
import {awards} from './awards.js?v=velvet15';
import {seatCount,mouseNames,mouseButtons} from './input.js';
import {state as profile} from './save.js';
import {sfx,silentPreview} from './audio.js';
import {CHARS,CHAR,myLook} from './chars.js';
import {applyVideo,COLORS,getStage,setStage} from './gfx.js';
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const NAMES=['Jan','Kari','Ola','Nora','Per','Lise','Truls','Mia'];
const LEVELS=[['Lett',.3],['Normal',.6],['Vanskelig',.82],['Nådeløs',1]];
let faces=new Map();export const savePortrait=(id,img)=>faces.set(id,img);
export const setFaces=m=>faces=m;
export const face=(p,size='')=>`<img src="${faces.get(p.char)||faces.get('club'+CHAR[p.char]?.mask)||''}" alt="" style="--c:${p.color}">`;

export function screen(html,cls=''){const s=$('screen');s.innerHTML=`<div class="panel ${cls}">${html}</div>`;s.hidden=false;return s}
export function hideScreen(){const s=$('screen');s.hidden=true;s.innerHTML=''}
function bind(root,map){root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{sfx('click');map[b.dataset.a]?.()})}

export function menu(h){
  const s=screen(`<div class="brandShow">
  <svg viewBox="0 0 500 380" aria-hidden="true" class="mark">
   <defs>
    <linearGradient id="shell" x2="0" y2="1"><stop stop-color="#ffab78"/><stop offset="1" stop-color="#ed4160"/></linearGradient>
    <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff397"/><stop offset="1" stop-color="#ffa329"/></linearGradient>
    <g id="token"><circle r="41" fill="#9d2f58" stroke="#201332" stroke-width="7"/><circle cy="-5" r="40" fill="url(#gold)" stroke="#201332" stroke-width="5"/><circle cy="-5" r="32" fill="none" stroke="#fffad4" stroke-width="9" stroke-dasharray="10 15.13"/><path fill="#ab4b22" d="M0-30 17-5 0 20-17-5Z"/></g>
   </defs>
   <g stroke="#1a1033" stroke-linejoin="round" stroke-width="9">
    <path fill="#55307d" d="M59 302 123 216 89 173 145 179 118 69 202 115 254 98 313 117 391 62 363 181 406 166 376 216 440 302Z"/>
    <path fill="#ec7e9e" d="M136 104 192 144 151 169ZM368 103 311 143 351 169Z"/>
    <path fill="url(#shell)" d="M126 208Q151 130 248 128Q351 121 377 208L405 248 325 309 167 306 96 253Z"/>
    <path fill="#ffedcd" d="M130 237Q167 246 244 204Q298 239 375 243Q315 351 210 302Z"/>
    <path fill="#201332" d="M124 178Q178 147 250 188Q324 151 382 175L359 230Q316 272 251 217Q198 279 144 232Z"/>
    <path stroke="white" fill="none" stroke-linecap="round" stroke-width="13" d="M174 211Q194 184 211 207M292 205Q311 185 330 207"/>
    <path fill="#241638" d="M227 241Q250 231 272 241L251 259Z"/>
    <path fill="none" stroke-linecap="round" d="M215 269Q231 289 251 260Q273 286 288 265"/>
    <path fill="url(#gold)" d="M181 150 160 54 222 93 253 23 282 95 349 58 319 152Q251 131 181 150Z"/>
    <path fill="#4ff3cd" d="M252 74 271 102 252 125 233 102Z"/>
    <path fill="#a64673" d="M63 296Q94 235 165 289L176 325H58ZM327 325 341 280Q414 242 445 325Z"/>
   </g>
   <use href="#token" transform="translate(85 238) rotate(-22) scale(.82)"/>
   <use href="#token" transform="translate(420 254) rotate(25)"/>
   <use href="#token" transform="translate(450 102) rotate(35) scale(.52)"/>
   <use href="#token" transform="translate(58 132) rotate(-26) scale(.46)"/>
   <path fill="#fff7a5" d="M99 23 106 43 128 51 105 58 99 82 92 57 72 51 92 44ZM433 151 440 170 459 176 440 182 433 202 427 183 408 176 427 170Z"/>
  </svg>
  <h1>Rømmel<br><span>Party 2</span></h1>
  <div class="ribbon">KUPPKVELD</div></div>
  <div class="showActions"><div class="eyebrow">1–8 spillere &nbsp; / &nbsp; 24 minispill</div>
  <h2>Hvem tar potten?</h2><p>Sats brikker på vennene dine, vinn jackpoten og samle flest kroner.</p>
  <button class="btn big" data-a="party">Til spillebordet <small>Lokalt · 2–8 plasser</small></button>
  <button class="btn big" data-a="online">Spill på nett <small>Opprett eller finn rom</small></button>
  <div class="duo"><button class="btn" data-a="minigame">Minispill</button><button class="btn" data-a="board">Klassisk brett</button></div>
  <button class="btn" data-a="wardrobe">Garderobe · Min figur</button><div class="duo"><button data-a="howto">Spilleregler</button><button data-a="settings">Innstillinger</button></div></div>`,'showHome');
  bind(s,h)
}
export function error(title,detail){
  screen(`<h2>${esc(title)}</h2><p>${detail}</p><button class="btn" onclick="location.reload()">Last inn på nytt</button>`,'err');
}
export function howto(back){
  const s=screen(`<h2>Kuppkveld</h2><ul class="how"><li>Velg lokalt eller opprett et nettrom. Ledige plasser fylles av roboter.</li><li>Tipp på deg selv, en venn eller et lag. På delt skjerm tipper dere etter tur. Beveg musen for å se rundt. Andre ser hvor du ser, og innsatsen blir synlig straks du låser den. På nett har dere omtrent 22 sekunder. Du kan stå over.</li><li>Vinneren får 35 brikker, 70 i gullrunder. Slå den markerte rivalen i dusørrunder for 30 ekstra. Finalepotten får 100 ekstra. Alle får 20, også tilskuerne. Ved treff får du innsatsen ganger oddsen, avrundet ned, og opptil 30 ekstra for treff på rad. Bom koster innsatsen.</li><li>Huset åpner med 25 brikker hver runde og legger halvparten av hver innsats (avrundet ned) i en ekstra jackpot. De som treffer deler den etter innsats. Ved null treff går potten videre til neste runde eller utløper i finalen. Brikkene har ingen pengeverdi.</li><li>Har du en krone kan du låne opptil 50 ved å dra forbi saldoen. Alt over 20 går til nedbetaling. I finalen innløses en krone ved behov, og du beholder resten av verdien.</li><li>I lagkamp får førsteplass like mange poeng som antall spillere, deretter ett mindre per plass. Ved lik sum avgjør beste plassering.</li><li>Brikker blir automatisk til kroner. Flest kroner vinner, så brikker og antall treff.</li></ul><h2>Klassisk brett</h2><ul class="how">
  <li><b>Mål:</b> Flest pokaler når siste runde er ferdig. Gå til den gylne ruta med 3 nøkler for å kjøpe en.</li>
  <li><b>Tur:</b> Bruk eventuelt én gjenstand, kast terningen og gå. I veiskiller velger du retning.</li>
  <li><b>Ruter:</b> gul = nøkkel, oransje = gjenstand, brun = kiste, turkis = butikk, rød = fare, grønn = helse, lilla = duell.</li>
  <li><b>Minispill:</b> Etter hver runde spiller alle samtidig. Vinneren får 2 nøkler, nummer to får 1.</li>
  <li><b>Brettet:</b> Klikk, eller bruk tastene 1–9 og mellomrom. C viser oversikten.</li>
  <li><b>Kamera</b> · Trykk C for å bytte mellom eget kamera og oversikt. Takraset og Hammerløypa har også førsteperson. Som tilskuer kan du følge én spiller av gangen.</li><li><b>Minispill-taster:</b> 1: WASD, mellomrom, F. 2: piltaster, Enter, høyre Shift. 3: IJKL, U, O. 4: nummertastatur 8456, 0, 9. Håndkontroller virker også.</li></ul>
  <button class="btn" data-a="back">Tilbake</button>`);
  bind(s,{back});
}
export function settings(state,persist,onChange,back){
  const st=state.settings;
  const s=screen(`<h2>Innstillinger</h2><div class="form">
  <label><span>Grafikk</span><select id="s-video">${[['auto','Automatisk'],['high','Høy detaljgrad'],['fast','Ytelse']].map(([id,label])=>'<option value="'+id+'" '+((st.video||'auto')===id?'selected':'')+'>'+label+'</option>').join('')}</select></label>
  <label><span>Vis FPS og oppløsning</span><input type="checkbox" id="s-fps" ${st.showFps?'checked':''}></label>
  <label><span>Lydeffekter</span><input type="checkbox" id="s-sfx" ${st.sfx?'checked':''}></label>
  <label><span>Musikk</span><input type="checkbox" id="s-mus" ${st.music?'checked':''}></label>
  <label><span>Skjermrystelse</span><input type="checkbox" id="s-shake" ${st.shake!==false?'checked':''}></label>
  ${['Handling','Hopp'].map((label,i)=>`<label><span>Mus · ${label}</span><select id="mouse${i}">${mouseNames.map((name,b)=>`<option value="${b}" ${mouseButtons()[i]===b?'selected':''}>${name}</option>`).join('')}</select></label>`).join('')}
  <label><span>Volum</span><input type="range" id="s-vol" min="0" max="1" step=".05" value="${st.volume}"></label>
  <label><span>Robotnivå</span><select id="s-bot">${LEVELS.map(([n,v])=>`<option value="${v}" ${Math.abs(v-st.botSkill)<.05?'selected':''}>${n}</option>`).join('')}</select></label>
  <p class="sub">${state.stats.matches} kamper spilt.</p></div>
  <button class="btn" data-a="back">Lagre og tilbake</button>`);
  const upd=e=>{
    const a=$('mouse0'),j=$('mouse1'),old=mouseButtons();
    if(a.value===j.value){if(e.target===a)j.value=old[0];else a.value=old[1]}
    st.mouseAct=+a.value;st.mouseJump=+j.value;
    st.video=$('s-video').value;st.showFps=$('s-fps').checked;applyVideo();st.sfx=$('s-sfx').checked;st.music=$('s-mus').checked;st.shake=$('s-shake').checked;st.volume=+$('s-vol').value;st.botSkill=+$('s-bot').value;persist();onChange()};
  s.querySelectorAll('input,select').forEach(e=>e.onchange=upd);
  bind(s,{back});
}

/** Character picker: every player gets their own figure. */
export function pickChar(slots,n,i,done){
  const taken=new Map(slots.slice(0,n).map((p,j)=>[p.char,j]));taken.delete(slots[i].char);
  const card=c=>`<button class="btn ${slots[i].char===c.id?'on':''}" data-c="${c.id}" style="--c:${COLORS[i]}" ${taken.has(c.id)||c.unlock>profile.stats.matches?'disabled':''}><img src="${faces.get(c.id)||faces.get('club'+c.mask)}" alt=""><span>${c.name}</span>${c.unlock>profile.stats.matches?'<small>🔒 '+c.unlock+' spill</small>':''}${taken.has(c.id)?`<small>${esc(slots[taken.get(c.id)].name)}</small>`:''}</button>`;
  const s=screen(`<h2>${esc(slots[i].name)}: velg figur</h2>
    <p class="sub">Klubbgjengen</p><div class="chars">${myLook()?card(CHAR[myLook()]):""}${CHARS.filter(c=>c.mask!=null&&!c.unlock).map(card).join('')}</div><p class="sub">VIP · ${profile.stats.matches} fullførte spill</p><div class="chars">${CHARS.filter(c=>c.unlock).map(card).join('')}</div><button class="btn" data-a="back">Tilbake</button>`,'wide');
  bind(s,{back:done});
  s.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sfx('reveal');slots[i].char=b.dataset.c;done()});
}
export function setup({title,min,max,count,humans,rounds,saved=[],onStart,onBack,rounds_on=true}){
  let n=count,r=rounds;
  const defaults=Array.from({length:8},(_,i)=>'club'+i);
  const slots=Array.from({length:8},(_,i)=>({name:NAMES[i],kind:i<humans?'human':'bot',char:i===0&&myLook()?myLook():CHAR[saved[i]]&&!CHAR[saved[i]].style?saved[i]:defaults[i],color:COLORS[i]}));
  // never let two players share a figure
  const used=new Set();for(const p of slots){if(used.has(p.char))p.char=CHARS.find(c=>!c.unlock&&!used.has(c.id)&&!saved.includes(c.id))?.id||CHARS.find(c=>!used.has(c.id)).id;used.add(p.char)}
  const render=()=>{
    const s=screen(`<h2>${esc(title)}</h2>
      <div class="row"><label>Spillere <select id="n">${Array.from({length:max-min+1},(_,i)=>min+i).map(v=>`<option ${v===n?'selected':''}>${v}</option>`).join('')}</select></label>
      ${rounds_on?`<label>Runder <select id="r">${[3,6,8,10,12,15,20,30].map(v=>`<option ${v===r?'selected':''}>${v}</option>`).join('')}</select></label>`:''}</div>
      <p class="sub">Maks 8. Spiller 1–4 deler tastatur. Spiller 5–8 bruker hver sin kontroller. Trykk på bildet for å bytte figur.</p>
      <p id="devices" role="status"></p><button class="btn" id="useClub">Velg hele klubbgjengen</button><div class="slots">${slots.slice(0,n).map((p,i)=>`<div class="slot" style="--c:${p.color}">
        <button class="face" data-f="${i}" aria-label="Velg figur for ${esc(p.name)}">${face(p)}</button>
        <div class="line"><input data-n="${i}" value="${esc(p.name)}" maxlength="12" aria-label="Navn"><select data-k="${i}"><option value="human" ${p.kind==='human'?'selected':''}>Menneske</option><option value="bot" ${p.kind==='bot'?'selected':''}>Robot</option></select></div>
        <small>${CHAR[p.char].name}</small></div>`).join('')}</div>
      <div class="row"><button class="btn" data-a="back">Tilbake</button><button class="btn big" data-a="go">Start</button></div>`,'wide');
    s.querySelector('#useClub').onclick=()=>{slots.forEach((p,i)=>p.char=defaults[i]);render()};
    s.querySelector('#n').onchange=e=>{n=+e.target.value;render()};
    const rs=s.querySelector('#r');if(rs)rs.onchange=()=>r=+rs.value;
    s.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{sfx('click');pickChar(slots,n,+b.dataset.f,()=>{
      // a bot or unused seat that held the chosen figure gets a free one
      const mine=slots[+b.dataset.f];const set=new Set(slots.slice(0,n).map(p=>p.char));
      slots.forEach((p,j)=>{if(j>=n&&p.char===mine.char)p.char=CHARS.find(c=>!set.has(c.id)).id});render()})});
    s.querySelectorAll('[data-n]').forEach(e=>e.oninput=()=>slots[+e.dataset.n].name=e.value.trim()||NAMES[+e.dataset.n]);
    s.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>slots[+e.dataset.k].kind=e.value);
    bind(s,{back:onBack,go:()=>{
      const people=slots.slice(0,n).filter(p=>p.kind==='human').length;
      if(people>seatCount()){
        s.querySelector('#devices').textContent='Mangler '+(people-seatCount())+' kontrollere. Koble til og trykk på en knapp, eller velg flere roboter.';
        return
      }
      // players added later may collide with a chosen figure
      const seen=new Set();for(const p of slots.slice(0,n)){if(seen.has(p.char))p.char=CHARS.find(c=>!seen.has(c.id)).id;seen.add(p.char)}
      const start=()=>onStart({players:slots.slice(0,n).map(({name,kind,char,color})=>({name,kind,char,color})),rounds:r});
      if(rounds_on&&people>1){
        const row=screen('<h2>Er alle klare?</h2><div class="readyRow"></div><button class="btn">Tilbake</button>');
        row.querySelector('button').onclick=render;
        localReady(row.querySelector('.readyRow'),slots.slice(0,n).filter(p=>p.kind==='human'),start);
      }else start();
    }});
  };
  render();
}

/** Bottom score cards during a minigame. */
export function mgBar(actors,game){
 const el=$('mgbar');
 if(!actors){el.replaceChildren();delete el.dataset.game;return}
 if(!el.childElementCount){
   el.dataset.game=game.constructor.id;
   el.innerHTML=actors.map(a=>'<div class="sc" style="--c:'+a.p.color+'">'+face(a.p.ref||a.p)+'<b></b><small>'+esc(a.p.name)+(a.p.ref?.backing?' · ◉ '+esc(a.p.ref.backing):'')+'</small><i></i></div>').join('');
 }
 const order=game.standings(),lead=order.length>1&&game.rank(order[0])>game.rank(order[1])?order[0]:null;
 actors.forEach((a,i)=>{
   const row=el.children[i],label=row.querySelector('b'),value=String(game.tally(a));
   if(label.textContent!==value)label.textContent=value;
   row.classList.toggle('out',!a.alive);row.classList.toggle('frontRunner',lead===a);
   const meter=row.lastElementChild;
   if(a.cool>0&&a.alive){
     a.hudMax=Math.max(a.hudMax||0,a.cool);
     meter.style.transform='scaleX('+(1-a.cool/a.hudMax).toFixed(2)+')';
     meter.className='charging';
   }else if(a.hudMax){
     a.hudMax=0;meter.style.transform='';meter.className='charged';
   }
 });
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

function localReady(box,people,done){
  let left=people.length;
  box.innerHTML=people.map(p=>`<button class="btn">${esc(p.name)} · Klar</button>`).join('');
  box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    if(b.disabled)return;
    b.disabled=true;b.textContent='✓ '+people[i].name;sfx('click');
    if(!--left)done();
  });
}
export function mgIntro(G,players,keys,auto,ready,people){
  return new Promise(res=>{
    const s=screen(`<p class="sub">MINISPILL</p><h2>${esc(G.title)}</h2><p><b>${esc(G.goal)}</b><br>${esc(G.controls)}</p>
      <div class="res">${players.map((p,i)=>`<div class="rr"><span>${face(p)}${esc(p.name)}</span><small>${esc(keys[i])}</small></div>`).join('')}</div>
      <div class="readyRow"></div>
      ${auto||people.length>1?'':'<button class="btn big" data-a="go">Klar</button>'}`);
    const box=s.querySelector('.readyRow');
    if(ready)return res(ready((rows,me,yes)=>{
      const missing=rows.filter(p=>!p.ready);
      box.innerHTML=`<span>${rows.length-missing.length}/${rows.length} klare · ${missing.length?'Venter på '+missing.map(p=>esc(p.name)).join(', '):'Alle klare'}</span>`;
      if(missing.some(p=>p.id===me)){
        const b=document.createElement('button');b.className='btn';b.textContent='Klar';
        b.onclick=()=>{b.disabled=true;yes()};box.append(b);
      }
    }));
    if(people.length>1)return localReady(box,people,res);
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
const shelves=[
 ['Løp','roofs hammer wake drift kiln'],
 ['Overlevelse','forge trail lava snow boxes bomb memory cross meteors'],
 ['Kamp','prism bankshot shooter boomerang take'],
 ['Sanking','keys kupp fyr skyloot paint']
];
function recordLine(id){
 const s=profile.stats.arcade?.[id];
 return s?'Spiller 1 på denne enheten · '+s.wins+' av '+s.games+' vunnet · Beste seiersrekke '+s.best:'';
}
export function arcadeEnd(game,out){
 const close=awards(out.map(o=>o.player));
 const s=screen('<small>'+esc(game.title)+'</small><h2>'+esc(out[0].player.name)+' vinner!</h2><div class="res">'+out.map(({player:p,score},i)=>'<div class="rr '+(i?'':'f')+'"><span>'+(i+1)+'. '+face(p)+esc(p.name)+'</span><b>'+esc(score)+'</b></div>').join('')+'</div><p>'+recordLine(game.id)+'</p><div class="row"><button class="btn big" data-pick="again">Spill igjen</button><button class="btn" data-pick="other">Annet minispill</button><button class="btn" data-pick="menu">Meny</button></div>','stageEnd');
 return new Promise(resolve=>s.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{close();resolve(b.dataset.pick)}));
}
export function seriesPlan(list,first){
 const pick=pool=>pool[Math.floor(Math.random()*pool.length)];
 const plan=[list.find(g=>g.id===first)];
 const groups=shelves.map(([,ids])=>list.filter(g=>ids.split(' ').includes(g.id)));
 const rest=groups.filter(g=>!g.includes(plan[0])&&g.length);
 while(rest.length)plan.push(pick(rest.splice(Math.floor(Math.random()*rest.length),1)[0]));
 plan.push(pick(list.filter(g=>!plan.includes(g))));
 return plan;
}
export function seriesTable(plan,round,table){
 const done=round===plan.length;
 const sorted=table.slice().sort((a,b)=>b.points-a.points||b.wins-a.wins||a.place-b.place);
 const winners=sorted.filter(p=>p.points===sorted[0].points&&p.wins===sorted[0].wins);
 if(done)sfx('win');
 const html='<div class="five"><small>FEMKAMP  /  '+round+' AV 5</small><h2>'+ (done?esc(winners.map(p=>p.name).join(' & '))+' vinner!':round?'Sammenlagt':'Fem spill. Én pokal.')+'</h2>'+
 '<div class="route">'+plan.map((g,i)=>'<span class="'+(i===round?'next':i<round?'played':'')+'">'+(i<round?'✓ ':i+1+'. ')+esc(g.title)+'</span>').join('')+'</div>'+
 (round?'<div class="res">'+sorted.map((p,i)=>'<div class="rr '+(winners.includes(p)?'f':'')+'"><span>'+face(p)+esc(p.name)+'</span><span>'+p.wins+(p.wins===1?' seier · +':' seire · +')+p.gain+' &nbsp; <b>'+p.points+' p</b></span></div>').join('')+'</div>':'')+
 '<p>Sisteplass gir 1 poeng. Hver plass opp gir ett til. Seier gir 2 ekstra. Flest seire avgjør ved poenglikhet.</p><div class="row"><button class="btn" data-stop>'+(done?'Minispill':round?'Avslutt serien':'Tilbake')+'</button><button class="btn big" data-play>'+(done?'Ny femkamp':'Spill '+esc(plan[round].title))+'</button></div></div>';
 const close=round&&winners.length===1?awards(sorted):null;
 const s=screen(html,close?'stageEnd':'');
 return new Promise(finish=>{
   const resolve=value=>{close?.();finish(value)};
   s.querySelector('[data-play]').onclick=()=>resolve(true);
   s.querySelector('[data-stop]').onclick=()=>resolve(false);
 });
}
export function pickMinigame(list,onPick,onBack){
 const last=list.find(c=>c.id===profile.settings.lastPick);
 let active=last||list.find(c=>c.id==='forge')||list[0],group='Alle';
 const s=screen(`<div class="catalog"><div class="row"><button data-return>‹ Tilbake</button><strong>Minispill</strong><button data-shuffle>Tilfeldig</button></div>
 <nav>${['Alle',...shelves.map(g=>g[0])].map(g=>'<button data-group="'+g+'">'+g+'</button>').join('')}</nav>
 <div class="library"></div></div>
 <div class="demo" aria-live="polite"><div class="demoFrame"></div><div class="demoCopy"><small></small><h2></h2><b></b><p></p><div class="record"></div><div class="launchPair"><button class="btn big">Spill nå</button><button class="btn" data-five>Femkamp</button></div></div></div>`,'arcade');
 const library=s.querySelector('.library'),frame=s.querySelector('.demoFrame'),copy=s.querySelector('.demoCopy'),prior=getStage();
 let stage,game,timer,closed=false;
 function release(){
   clearTimeout(timer);
   if(stage&&getStage()===stage)setStage(prior);
   game?.dispose();game=null;stage=null
 }
 const observer=new MutationObserver(()=>{if(!frame.isConnected){closed=true;release();observer.disconnect()}});
 observer.observe(s,{childList:true});
 function preview(){
   if(closed||!frame.isConnected)return;
   release();
   game=new active(104,.7);
   const players=Array.from({length:4},(_,i)=>({name:NAMES[i],color:COLORS[i],id:i,kind:'bot',char:i?'club'+i:myLook()||'club0'}));
   silentPreview(()=>{game.init(players);game.introT=3;game.stage0='play';game.start()});
   for(const a of game.actors)a.tag.visible=false;
   let bounds,age=0;const aim=demoCamera(game);
   stage={camera:game.camera,scene:game.scene,update(dt){
     const b=frame.getBoundingClientRect();
     if(!bounds||bounds.width!==innerWidth||bounds.height!==innerHeight||bounds.top!==b.top||bounds.h!==b.height){
       if(!b.width||!b.height)return;
       bounds={width:innerWidth,height:innerHeight,top:b.top,h:b.height};
       const c=game.camera;
       c.setViewOffset(innerWidth,innerHeight,innerWidth*.5-b.left-b.width*.5,innerHeight*.5-b.top-b.height*.5,innerWidth,innerHeight);
       c.zoom=Math.min(b.height/innerHeight,b.width/(1.45*innerHeight));c.updateProjectionMatrix();
     }
     silentPreview(()=>game.update(dt));aim(dt);
     age+=dt;
     if(age>0&&(game.done&&game.finishT>1.2||age>16)){age=-999;clearTimeout(timer);timer=setTimeout(preview,30)}
   }};
   setStage(stage);
 }
 function select(g){
   active=g;
   for(const b of library.children)b.setAttribute('aria-pressed',b.dataset.id===g.id);
   copy.querySelector('small').textContent=lensName(g.id).toUpperCase()+'  ·  '+g.time+' SEK  ·  '+shelves.find(row=>row[1].split(' ').includes(g.id))[0].toUpperCase();
   copy.querySelector('h2').textContent=g.title;
   copy.querySelector('b').textContent=g.goal;copy.querySelector('p').textContent=g.controls.replace(/hold venstre(klikk| museknapp)?/i,'hold handling');
   copy.querySelector('.record').textContent=recordLine(g.id);
   clearTimeout(timer);timer=setTimeout(preview,105);
 }
 function draw(){
   const ids=shelves.find(row=>row[0]===group)?.[1].split(' ');
   const filtered=list.filter(g=>!ids||ids.includes(g.id));
   library.innerHTML=filtered.map(g=>'<button data-id="'+g.id+'">'+esc(g.title)+'<small>'+g.time+' s</small></button>').join('');
   for(const b of library.children)b.onclick=()=>select(list.find(g=>g.id===b.dataset.id));
   s.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group));
   select(filtered.includes(active)?active:filtered[0]);library.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
 }
 s.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{group=b.dataset.group;draw()});
 s.querySelector('[data-shuffle]').onclick=()=>{
   const options=Array.from(library.children).filter(b=>b.dataset.id!==active.id);
   const b=options[Math.floor(Math.random()*options.length)];
   b?.click();b?.scrollIntoView({block:'nearest'})
 };
 s.querySelector('[data-return]').onclick=()=>{closed=true;release();onBack()};
 copy.querySelector('[data-five]').onclick=()=>{closed=true;release();profile.settings.lastPick=active.id;onPick(active.id,true)};
 copy.querySelector('button').onclick=()=>{closed=true;release();profile.settings.lastPick=active.id;onPick(active.id)};
 draw();
}
