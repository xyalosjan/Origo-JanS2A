'use strict';
const $=s=>document.getElementById(s),canvas=$('c'),ctx=canvas.getContext('2d');
const KEY='s2a-neon-bastion-v2';
const PERMS=[
 {k:'dmg',n:'Kalibrert løp',d:'+8 % grunnskade per nivå',i:'bullet',base:30,step:22},
 {k:'hp',n:'Komposittskrog',d:'+18 start-HP per nivå',i:'shield',base:30,step:22},
 {k:'rate',n:'Kjølesystem',d:'+5 % skuddtakt per nivå',i:'rate',base:35,step:25},
 {k:'start',n:'Forhåndslading',d:'Start hver runde ett nivå høyere',i:'star',base:60,step:45},
 {k:'cred',n:'Innsamler',d:'+12 % kreditter per nivå',i:'coin',base:40,step:30},
 {k:'reroll',n:'Re-rull',d:'+1 re-rull per nivåoppgang',i:'cycle',base:50,step:40},
 {k:'pulse',n:'Kjernepuls',d:'+30 % overbelastningsskade per nivå',i:'burst',base:45,step:32}
];
const CORES=[
 {k:'cstart',n:'Kvantesprang',d:'+1 startnivå (stabler med forhåndslading)',i:'star',cost:2},
 {k:'luck',n:'Flaks',d:'+8 % sjanse for sjeldne valg',i:'cycle',cost:3},
 {k:'cdmg',n:'Kjernekraft',d:'+20 % all skade',i:'burst',cost:4},
 {k:'chp',n:'Nano-skjold',d:'+40 maks HP',i:'shield',cost:3}
];
const ACHS=[
 {k:'first',n:'Første blod',d:'Klar bølge 1',i:'drop',test:st=>st.bestWave>=1},
 {k:'ten',n:'Ti bølger',d:'Nå bølge 10',i:'flag',test:st=>st.bestWave>=10},
 {k:'win',n:'Bastionen holder',d:'Fullfør alle 15 bølgene',i:'crown',test:st=>st.wins>0},
 {k:'kills',n:'Slakter',d:'500 fiender totalt',i:'skull',test:st=>st.kills>=500},
 {k:'runs',n:'Erfaren',d:'Spill 10 runder',i:'cycle',test:st=>st.runs>=10},
 {k:'lab',n:'Forsker',d:'Kjøp 10 verkstedoppgraderinger',i:'flask',test:st=>Object.values(st.perms||{}).reduce((a,b)=>a+b,0)>=10}
];
function icon(name,c='#6fffd1'){
 const p={
 bullet:'<circle cx="24" cy="24" r="6" fill="'+c+'"/><path d="M24 6v8M24 34v8M6 24h8M34 24h8" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round"/>',
 rate:'<path d="M27 5 13 27h9l-3 16 15-23h-9z" fill="'+c+'"/>',
 shield:'<path d="M24 5l15 6v11c0 10-7 16-15 20-8-4-15-10-15-20V11z" fill="none" stroke="'+c+'" stroke-width="2.6"/><path d="M24 15v16M17 23h14" stroke="'+c+'" stroke-width="2.2"/>',
 star:'<path d="M24 5l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="none" stroke="'+c+'" stroke-width="2.4"/>',
 coin:'<circle cx="24" cy="24" r="16" fill="none" stroke="'+c+'" stroke-width="2.6"/><path d="M24 12v24M29 18c-1-2-3-3-5-3-3 0-5 2-5 4s2 3 5 4 5 2 5 4-2 4-5 4c-2 0-4-1-5-3" fill="none" stroke="'+c+'" stroke-width="2.2"/>',
 cycle:'<path d="M38 18a15 15 0 10-4 18" fill="none" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round"/><path d="M39 9v10H29" fill="none" stroke="'+c+'" stroke-width="2.6"/>',
 burst:'<circle cx="24" cy="24" r="5" fill="'+c+'"/><path d="M24 4v9M24 35v9M4 24h9M35 24h9M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round"/>',
 drop:'<path d="M24 4c8 11 14 17 14 25a14 14 0 01-28 0C10 21 16 15 24 4z" fill="none" stroke="'+c+'" stroke-width="2.6"/>',
 flag:'<path d="M13 5v38M13 8h20l-4 7 4 7H13" fill="none" stroke="'+c+'" stroke-width="2.6" stroke-linejoin="round"/>',
 crown:'<path d="M6 34h36L38 14l-9 8-5-11-5 11-9-8z" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linejoin="round"/>',
 skull:'<path d="M10 40v-4c0-3 2-5 5-6-2-3-3-7-3-11a12 12 0 0124 0c0 4-1 8-3 11 3 1 5 3 5 6v4" fill="none" stroke="'+c+'" stroke-width="2.4"/><circle cx="19" cy="22" r="2.4" fill="'+c+'"/><circle cx="29" cy="22" r="2.4" fill="'+c+'"/>',
 flask:'<path d="M19 6h10M22 6v12L12 38h24L26 18V6" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linejoin="round"/>',
 laser:'<path d="M7 41 41 7M20 38l-3 3M31 25l3-3" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round"/>',
 orb:'<circle cx="24" cy="24" r="7" fill="none" stroke="'+c+'" stroke-width="2.4"/><ellipse cx="24" cy="24" rx="18" ry="8" fill="none" stroke="'+c+'" stroke-width="1.8" transform="rotate(25 24 24)"/>',
 emp:'<circle cx="24" cy="24" r="5" fill="'+c+'"/><circle cx="24" cy="24" r="11" fill="none" stroke="'+c+'" stroke-width="2"/><circle cx="24" cy="24" r="18" fill="none" stroke="'+c+'" stroke-width="1.6" opacity=".6"/>',
 multi:'<path d="M24 40V14M14 40V22M34 40V22" stroke="'+c+'" stroke-width="2.8" stroke-linecap="round"/><path d="M24 8l-4 7h8zM14 16l-3 6h6zM34 16l-3 6h6z" fill="'+c+'"/>',
 pierce:'<path d="M36 24H8M28 14l10 10-10 10" fill="none" stroke="'+c+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><rect x="8" y="18" width="8" height="12" fill="none" stroke="'+c+'" stroke-width="2"/>',
 heart:'<path d="M24 41C12 33 5 26 5 18a9 9 0 0119-4 9 9 0 0119 4c0 8-7 15-19 23z" fill="none" stroke="'+c+'" stroke-width="2.6"/>'
 };
 return '<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">'+(p[name]||p.burst)+'</svg>';
}
function load(){
 let d={credits:40,cores:0,perms:{},coresBought:{},stats:{bestWave:0,wins:0,runs:0,kills:0},ach:[]};
 try{let j=JSON.parse(localStorage.getItem(KEY)||'null');if(j){Object.assign(d,j);d.perms=Object.assign({},j.perms);d.coresBought=Object.assign({},j.coresBought);d.stats=Object.assign(d.stats,j.stats);d.ach=Array.isArray(j.ach)?j.ach:[]}}catch(e){}
 return d;
}
let save=load(),tab='play',run=null,mode='menu',paused=false,speed=1,last=0,clock=0,spawnT=0,fireT=0,laserT=0,empT=0,wave=0,left=0,kills=0,score=0,earned=0,xp=0,lvl=1,need=8,pending=0,cd=0,target=null,angle=-Math.PI/2,enemies=[],bullets=[],fx=[],rings=[],rerolls=0,madeAch=[];
function store(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
function p(k){return save.perms[k]||0}
function cb(k){return save.coresBought[k]||0}
function pcost(u){return u.base+p(u.k)*u.step}
function refreshRes(){$('rCred').textContent='◈ '+save.credits;$('rCore').textContent='✦ '+save.cores}
function checkAch(){for(const a of ACHS){if(!save.ach.includes(a.k)&&a.test(save.stats)){save.ach.push(a.k);save.credits+=25;madeAch.push(a.n)}}if(madeAch.length){store();refreshRes()}}
function hub(){
 mode='menu';$('game').classList.remove('on');$('view').style.display='';refreshRes();
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
 const v=$('view');
 if(tab==='play')v.innerHTML=`<section class="tab"><div class="hero"><span class="pill">◈ PERMANENT PROGRESJON</span><h3>Neon Bastion</h3><p>Forsvar kjernen mot 15 geometriske bølger og tre bosser. Velg blant tre tilfeldige oppgraderinger hver gang du når et nytt nivå.</p><button class="btn" id="go">▶ Start forsvar</button></div><h2>Beste resultat</h2><div class="statrow"><div class="stat"><b>${save.stats.bestWave}</b><small>BØLGER</small></div><div class="stat"><b>${save.stats.kills}</b><small>DRAP</small></div><div class="stat"><b>${save.stats.wins}</b><small>SEIRE</small></div></div><h2>Slik fungerer det <i>ingame</i></h2><div class="how"><p><b>Maskingevær</b> er hovedvåpenet og skyter automatisk. Skade, skuddtakt, flerskudd og gjennomtrengning gjør det sterkere.</p><p><b>Laseren</b> treffer alt i en linje og skalerer med nivåer. <b>Orbitalkjerner</b> roterer rundt tårnet og skader det de berører.</p><p><b>EMP</b> gir periodisk områdeskade og bremser fiender. <b>Kritiske treff</b> dobler skaden ved sjansen din.</p><p><b>Overbelastning</b> er din aktive evne: skyver alt tilbake og gjør områdeskade. Kjøp <b>Kjernepuls</b> i verkstedet for å øke den.</p></div><h2>Permanent <i>outgame</i></h2><div class="how"><p>Kreditter ◈ tjenes i hver runde, også når du taper. Bruk dem i <b>Verkstedet</b> på skade, skrog, skuddtakt, startnivå, kredittbonus og re-rull. Kjerner ✦ får du av bosser og seire.</p></div></section>`;
 if(tab==='lab')v.innerHTML=`<section class="tab"><h2>Verksted · kreditter <i>◈ ${save.credits}</i></h2><div class="grid">${PERMS.map(u=>{let c=pcost(u),max=p(u.k)>=12;return `<button class="card ${max?'max':save.credits<c?'poor':''}" data-perm="${u.k}">${icon(u.i,max?'#7dffd5':'#6fffd1')}<b>${u.n}</b><small>${u.d}</small><span class="lvl">NIVÅ ${p(u.k)}${max?' · MAKS':''}</span><span class="buy">${max?'Ferdig':'◈ '+c}</span></button>`}).join('')}</div><h2>Kjerneoppgraderinger <i>✦ ${save.cores}</i></h2><div class="grid">${CORES.map(u=>{let lv=cb(u.k),c=u.cost+lv;return `<button class="card ${save.cores<c?'poor':''}" data-core="${u.k}">${icon(u.i,u.k==='cdmg'?'#ff9d7a':'#b79bff')}<b>${u.n}</b><small>${u.d}</small><span class="lvl">NIVÅ ${lv}</span><span class="buy">✦ ${c}</span></button>`}).join('')}</div></section>`;
 if(tab==='ach')v.innerHTML=`<section class="tab"><h2>Statistikk</h2><div class="statrow"><div class="stat"><b>${save.stats.runs}</b><small>RUNDER</small></div><div class="stat"><b>${save.stats.kills}</b><small>DRAP</small></div><div class="stat"><b>${save.stats.wins}</b><small>SEIRE</small></div></div><h2>Prestasjoner <i>${save.ach.length}/${ACHS.length}</i></h2>${ACHS.map(a=>{let d=save.ach.includes(a.k);return `<div class="ach ${d?'done':''}">${icon(a.i,d?'#7dffd5':'#64809f')}<div><b>${a.n}</b><small>${a.d} · +25 ◈</small></div>${d?'<span class="tick">✓</span>':''}</div>`}).join('')}<h2>Data</h2><button class="btn ghost" id="reset">Nullstill all progresjon</button></section>`;
 if(tab==='play')$('go').onclick=startRun;
 v.querySelectorAll('[data-perm]').forEach(b=>b.onclick=()=>{let u=PERMS.find(x=>x.k===b.dataset.perm),c=pcost(u);if(p(u.k)<12&&save.credits>=c){save.credits-=c;save.perms[u.k]=p(u.k)+1;store();hub();checkAch()}});
 v.querySelectorAll('[data-core]').forEach(b=>b.onclick=()=>{let u=CORES.find(x=>x.k===b.dataset.core),c=u.cost+cb(u.k);if(save.cores>=c){save.cores-=c;save.coresBought[u.k]=cb(u.k)+1;store();hub();checkAch()}});
 if(tab==='ach')$('reset').onclick=()=>{if(confirm('Slette all progresjon?')){save.credits=0;save.cores=0;save.perms={};save.coresBought={};save.stats={bestWave:0,wins:0,runs:0,kills:0};save.ach=[];store();refreshRes();hub()}};
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(mode!=='menu'&&!confirm('Forlate runden?'))return;tab=b.dataset.tab;hub()});
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0)}new ResizeObserver(resize).observe(canvas);
function startRun(){
 let lvStart=p('start')+cb('cstart'),dmgBase=13*(1+.08*p('dmg'))*(1+.2*cb('cdmg'));
 run={maxHp:100+18*p('hp')+40*cb('chp'),hp:100+18*p('hp')+40*cb('chp'),dmg:dmgBase*(1+.05*lvStart),rate:3.4*(1+.05*p('rate')),multi:1,pierce:0,laser:0,orbs:0,emp:0,regen:0,crit:0,pulse:1+.3*p('pulse')};
 enemies=[];bullets=[];fx=[];rings=[];wave=kills=score=earned=xp=pending=cd=0;lvl=1+lvStart;need=8+lvStart*3;clock=spawnT=fireT=laserT=empT=0;target=null;speed=1;paused=false;rerolls=p('reroll');madeAch=[];
 save.stats.runs++;store();mode='play';tab='play';$('view').style.display='none';$('game').classList.add('on');$('bSpeed').firstChild.textContent='1×';$('bPause').firstChild.textContent='II';resize();nextWave();
}
function nextWave(){wave++;left=7+wave*3;spawnT=.5;if(wave%5===0)spawn(true);$('caption').textContent=wave%5===0?'⚠ BOSS':'BØLGE '+wave}
const POOL=[
 {k:'dmg',n:'Kinetisk ladning',i:'bullet',r:'common',d:'+30 % skade på maskingeværet',f:r=>{r.dmg*=1.3}},
 {k:'rate',n:'Hurtigmating',i:'rate',r:'common',d:'+22 % skuddtakt',f:r=>{r.rate*=1.22}},
 {k:'multi',n:'Flerskudd',i:'multi',r:'rare',d:'+1 kule i vifte (maks 5)',f:r=>{r.multi++},ok:r=>r.multi<5},
 {k:'pierce',n:'Gjennomtrengning',i:'pierce',r:'rare',d:'Kulene treffer én fiende mer (maks 4)',f:r=>{r.pierce++},ok:r=>r.pierce<4},
 {k:'laser',n:'Prismelaser',i:'laser',r:'epic',d:'Laserstråle som treffer alle i linjen. +skade per nivå',f:r=>{r.laser++}},
 {k:'orb',n:'Orbitalkjerne',i:'orb',r:'epic',d:'Roterende kjerne som skader alt den berører (maks 5)',f:r=>{r.orbs++},ok:r=>r.orbs<5},
 {k:'emp',n:'EMP-utladning',i:'emp',r:'rare',d:'Periodisk områdeskade som bremser fiender',f:r=>{r.emp++}},
 {k:'regen',n:'Reparasjonsnano',i:'heart',r:'common',d:'+0,8 HP per sekund',f:r=>{r.regen+=.8}},
 {k:'hp',n:'Forsterket skrog',i:'shield',r:'common',d:'+30 maks HP og reparer 45 HP',f:r=>{r.maxHp+=30;r.hp=Math.min(r.maxHp,r.hp+45)}},
 {k:'crit',n:'Kritisk matrise',i:'star',r:'rare',d:'+10 % sjanse for dobbel skade (maks 60 %)',f:r=>{r.crit+=.1},ok:r=>r.crit<.59}
];
function rollChoices(){
 let luck=cb('luck')*.08,pool=POOL.filter(u=>!u.ok||u.ok(run)),picked=[];
 while(picked.length<3&&pool.length){
  let w=pool.map(u=>u.r==='common'?1:u.r==='rare'?.55+luck:.25+luck*1.5),tot=w.reduce((a,b)=>a+b,0),n=Math.random()*tot,idx=0;
  while(n>w[idx]&&idx<w.length-1){n-=w[idx];idx++}
  picked.push(pool.splice(idx,1)[0]);
 }
 return picked;
}
function levelUp(){
 mode='upgrade';let opts=rollChoices();
 $('sheet').innerHTML=`<span class="kicker">NIVÅ ${lvl}</span><h2>Velg oppgradering</h2><p class="sub">Bygg kombinasjonen din. ${rerolls>0?'Du har '+rerolls+' re-rull igjen.':'Ingen re-rull igjen.'}</p>${opts.map((u,i)=>`<button class="pick" data-pick="${i}">${icon(u.i,u.r==='epic'?'#d69bff':u.r==='rare'?'#63c6ff':'#9fe6c7')}<div class="txt"><b>${u.n}<span class="tag ${u.r}">${u.r==='epic'?'episk':u.r==='rare'?'sjelden':'vanlig'}</span></b><small>${u.d}</small></div></button>`).join('')}<div class="rowbtns">${rerolls>0?'<button class="btn ghost" id="re">↻ Re-rull ('+rerolls+')</button>':''}</div>`;
 $('overlay').hidden=false;
 $('sheet').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{let u=opts[+b.dataset.pick];u.f(run);pending--;if(pending>0)levelUp();else{mode='play';$('overlay').hidden=true}});
 if(rerolls>0)$('re').onclick=()=>{rerolls--;levelUp()};
}
function spawn(boss){
 let a=Math.PI+Math.random()*Math.PI,rx=Math.max(100,W*.5),ry=H*.9,t=boss?3:Math.random()<.2?2:Math.random()<.45?1:0,hp=(16+wave*6)*[1,1.9,.6,26][t];
 enemies.push({x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,r:[10,14,8,30][t],hp,max:hp,sp:[19,12,34,7][t]*(1+wave*.035),t,slow:0,hit:0,atk:0,col:['#ffbe6b','#b893ff','#ff6f95','#ff556f'][t]});
}
function hurt(e,d){
 if(e.hp<=0)return;e.hp-=d;e.hit=.08;
 if(e.hp<=0){
  kills++;save.stats.kills++;score+=e.t===3?200:10;earned+=e.t===3?12:1;xp+=e.t===3?12:1;
  for(let i=0;i<6;i++){let a=Math.random()*6.28;fx.push({x:e.x,y:e.y,vx:Math.cos(a)*65,vy:Math.sin(a)*65,life:.45,c:e.col})}
  if(target===e)target=null;
 }
}
function blast(rad,d,c,push){
 rings.push({x:cx,y:cy,r:10,max:rad,life:.55,c});
 for(const e of enemies){let dx=e.x-cx,dy=e.y-cy,di=Math.hypot(dx,dy);if(di<rad){hurt(e,d);e.slow=2;if(push&&di){e.x+=dx/di*push;e.y+=dy/di*push}}}
}
function overcharge(){if(mode!=='play'||paused||cd>0)return;cd=15;blast(Math.max(W,H),run.dmg*2.4*run.pulse,'#7bffd8',80)}
function finish(win){
 if(mode==='end')return;mode='end';
 let bonus=Math.round(earned*(1+.12*p('cred'))),cores=win?5:Math.max(1,wave>=10?1:0);
 save.credits+=bonus;save.cores+=cores;save.stats.bestWave=Math.max(save.stats.bestWave,wave);if(win)save.stats.wins++;store();checkAch();
 let a=madeAch.length?'<p class="sub" style="color:#7dffd5">Prestasjon: '+madeAch.join(', ')+' (+25 ◈)</p>':'';
 $('sheet').innerHTML=`<span class="kicker">${win?'SEIER':'RUNDE OVER'}</span><h2>${win?'Bastionen holder!':'Kjernen falt'}</h2><p class="sub">Bølge ${wave}/15 · ${kills} fiender · ${score} poeng<br>+${bonus} ◈ kreditter${cores?' · +'+cores+' ✦ kjerner':''}</p>${a}<button class="btn" id="again">↻ Spill igjen</button><div style="height:8px"></div><button class="btn ghost" id="toHub">Tilbake til menyen</button>`;
 $('overlay').hidden=false;$('again').onclick=()=>{$('overlay').hidden=true;startRun()};$('toHub').onclick=()=>{$('overlay').hidden=true;hub()};
}
function update(dt){
 clock+=dt;cd=Math.max(0,cd-dt);run.hp=Math.min(run.maxHp,run.hp+run.regen*dt);spawnT-=dt;
 if(left>0&&spawnT<=0){spawn();left--;spawnT=Math.max(.15,.8-wave*.022)}
 let alive=enemies.filter(e=>e.hp>0);if(target&&target.hp<=0)target=null;
 let aim=target||alive.reduce((a,e)=>!a||Math.hypot(e.x-cx,e.y-cy)<Math.hypot(a.x-cx,a.y-cy)?e:a,null);
 if(aim)angle=Math.atan2(aim.y-cy,aim.x-cx);
 fireT-=dt;
 if(aim&&fireT<=0){fireT=1/run.rate;for(let i=0;i<run.multi;i++){let a=angle+(i-(run.multi-1)/2)*.11;bullets.push({x:cx,y:cy,vx:Math.cos(a)*430,vy:Math.sin(a)*430,d:run.dmg*(Math.random()<run.crit?2:1),life:2,hit:new Set(),left:1+run.pierce})}}
 laserT-=dt;
 if(run.laser&&aim&&laserT<=0){laserT=2.2;const ax=Math.cos(angle),ay=Math.sin(angle);rings.push({beam:true,a:angle,life:.22});for(const e of alive){let dx=e.x-cx,dy=e.y-cy;if(dx*ax+dy*ay>0&&Math.abs(dx*ay-dy*ax)<e.r+7)hurt(e,20*run.laser)}}
 empT-=dt;if(run.emp&&empT<=0){empT=4;blast(140+18*run.emp,13*run.emp,'#a99bff')}
 for(const e of alive){
  if(e.hp<=0)continue;let dx=cx-e.x,dy=cy-e.y,di=Math.hypot(dx,dy);e.slow=Math.max(0,e.slow-dt);e.hit=Math.max(0,e.hit-dt);
  if(di>e.r+22){e.x+=dx/di*e.sp*dt*(e.slow>0?.4:1);e.y+=dy/di*e.sp*dt*(e.slow>0?.4:1)}
  else{e.atk-=dt;if(e.atk<=0){run.hp-=e.t===3?13:4;e.atk=.85;rings.push({x:cx,y:cy,r:22,max:38,life:.25,c:'#ff5d7d'})}}
  for(let i=0;i<run.orbs;i++){let a=clock*1.7+i*6.283/run.orbs;if(Math.hypot(e.x-(cx+Math.cos(a)*86),e.y-(cy+Math.sin(a)*86))<e.r+12)hurt(e,30*dt)}
 }
 for(const b of bullets){const ox=b.x,oy=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;let dx=b.x-ox,dy=b.y-oy;for(const e of alive){if(e.hp<=0||b.hit.has(e)||b.left<=0)continue;let t=Math.max(0,Math.min(1,((e.x-ox)*dx+(e.y-oy)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(e.x-ox-dx*t,e.y-oy-dy*t)<e.r+3){b.hit.add(e);hurt(e,b.d);b.left--}}}
 bullets=bullets.filter(b=>b.life>0&&b.left>0);enemies=enemies.filter(e=>e.hp>0);
 for(const q of fx){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}fx=fx.filter(q=>q.life>0);
 for(const r of rings){r.life-=dt;if(!r.beam)r.r+=(r.max-r.r)*dt*7}rings=rings.filter(r=>r.life>0);
 if(run.hp<=0){finish(false);return}
 while(xp>=need){xp-=need;lvl++;need=Math.floor(need*1.25)+2;pending++}
 if(pending){levelUp();return}
 if(!left&&!enemies.length){if(wave>=15)finish(true);else nextWave()}
}
function poly(x,y,r,n,a,col,fill){ctx.beginPath();for(let i=0;i<n;i++){let t=a+i*6.283/n;ctx.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}ctx.closePath();ctx.fillStyle=fill||'#16223a';ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke()}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.strokeStyle='#172a41';ctx.lineWidth=1;
 for(let x=0;x<W;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
 for(let y=0;y<H;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.save();ctx.shadowColor='#2f6d8c';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(cx,cy,84,0,6.283);ctx.strokeStyle='#2a5068';ctx.stroke();ctx.restore();
 for(const e of enemies){poly(e.x,e.y,e.r,e.t===0?4:e.t===2?3:6,e.t===2?1.57:clock*.2,e.hit?'#fff':e.col);ctx.fillStyle=e.col;ctx.fillRect(e.x-e.r,e.y-e.r-7,2*e.r*Math.max(0,e.hp/e.max),3);if(target===e){ctx.beginPath();ctx.arc(e.x,e.y,e.r+6,0,6.283);ctx.strokeStyle='#fff';ctx.stroke()}}
 ctx.save();ctx.shadowColor='#ffe9a8';ctx.shadowBlur=8;for(const b of bullets){ctx.fillStyle='#ffe9a8';ctx.beginPath();ctx.arc(b.x,b.y,3,0,6.283);ctx.fill()}ctx.restore();
 for(const q of fx){ctx.globalAlpha=q.life/.45;ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,3,3)}ctx.globalAlpha=1;
 for(const r of rings){ctx.globalAlpha=Math.min(1,r.life*3);ctx.strokeStyle=r.c||'#8de9ff';ctx.lineWidth=r.beam?7:2;ctx.beginPath();if(r.beam){ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(r.a)*1200,cy+Math.sin(r.a)*1200)}else ctx.arc(r.x,r.y,r.r,0,6.283);ctx.stroke()}ctx.globalAlpha=1;
 ctx.save();ctx.translate(cx,cy);ctx.shadowColor='#5cffe1';ctx.shadowBlur=16;ctx.rotate(angle);ctx.fillStyle='#d6fff4';ctx.fillRect(0,-5,34,10);ctx.restore();
 poly(cx,cy,22,6,1.57,'#7dffe0','#123c42');poly(cx,cy,10,6,clock*.3,'#d6fff4','#3d8f86');
 for(let i=0;i<run.orbs;i++){let a=clock*1.7+i*6.283/run.orbs;poly(cx+Math.cos(a)*86,cy+Math.sin(a)*86,8,4,a,'#a99bff','#3b3166')}
 $('gWave').textContent=Math.max(1,wave);$('gLvl').textContent=lvl;$('gScore').textContent=score;
 $('gHp').style.width=Math.max(0,run.hp/run.maxHp*100)+'%';$('gXp').style.width=(xp/need*100)+'%';
 $('pulseLbl').textContent=cd>0?Math.ceil(cd)+' s':'Overbelast';$('bPulse').disabled=cd>0;
}
function frame(t){let dt=Math.min(.05,(t-last)/1000||0);last=t;if(mode==='play'&&!paused)for(let i=0;i<speed&&mode==='play';i++)update(dt);if(run)draw();requestAnimationFrame(frame)}
function togglePause(){if(mode!=='play')return;paused=!paused;$('bPause').firstChild.textContent=paused?'▶':'II';$('caption').textContent=paused?'PAUSE':'BØLGE '+wave}
$('bPause').onclick=togglePause;$('bPulse').onclick=overcharge;$('bSpeed').onclick=()=>{speed=speed===1?2:1;$('bSpeed').firstChild.textContent=speed+'×'};
canvas.addEventListener('pointerdown',e=>{if(mode!=='play'||paused)return;let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;target=enemies.filter(v=>Math.hypot(v.x-x,v.y-y)<v.r+26).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]||null});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&mode==='play'&&e.target.tagName!=='BUTTON'){e.preventDefault();overcharge()}if(e.code==='KeyP')togglePause()});
resize();hub();requestAnimationFrame(frame);
