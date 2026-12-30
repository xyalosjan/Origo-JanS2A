(function(){
"use strict";
const cores=[
 ['Puls','18 % raskere maskingevær','#66edff','M14 2 4 14h7l-1 8 10-13h-7Z'],
 ['Bastion','25 % mer liv','#91fac3','M12 2 3 6v6q1 6 9 10 8-4 9-10V6Z M12 6v12'],
 ['Jeger','40 % mer skade mot bosser','#ffb464','M12 2v6m0 8v6M2 12h6m8 0h6M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0']
];
let core=0,selected=0,sector=-1;
try{core=[0,1,2].includes(+localStorage.getItem('gt.core'))?+localStorage.getItem('gt.core'):0}catch{}
const glyph=p=>'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+p+'"/></svg>';
const num=n=>String(n).padStart(2,'0');
if($('s2aBtn'))$('home').querySelector('header').append($('s2aBtn'));
const oldPlay=tPlay,oldHub=hub;
tPlay=function(){
 const n=selected&&selected<=save.unl?selected:save.unl,zone=Math.floor((n-1)/5);
 const page=sector<0?zone:sector,stars=Object.values(save.ch).reduce((a,b)=>a+b,0);
 const rows=Array.from({length:5},(_,i)=>{
  const k=page*5+i+1,locked=k>save.unl;
  return '<button data-a="mission" data-v="'+k+'" aria-label="Kapittel '+k+'" aria-pressed="'+(n===k)+'" '+(locked?'disabled':'')+'><b>'+num(k)+'</b>'+(locked?svg('lock','#8596b6'):'<span>'+'★'.repeat(save.ch[k]||0)+'☆'.repeat(3-(save.ch[k]||0))+'</span>')+'</button>'
 }).join('');
 const temp=document.createElement('div');temp.innerHTML=oldPlay();
 const endless=temp.querySelector('.endl');
 if(endless){if(endless.classList.contains('lk'))endless.querySelector('p').textContent='Fullfør kapittel 30 for å låse opp uendelige bølger og egen toppliste.';endless.querySelector('h3').textContent='∞  Endeløs';endless.querySelectorAll('button').forEach(b=>b.textContent=b.dataset.a==='board'?'Toppliste':'Spill')}
 return `<section class="deck">
 <article class="vista"><canvas id="land" width="1500" height="750"></canvas>
 <div><small>SEKTOR ${num(zone+1)} &nbsp; / &nbsp; 06</small><h1>${sectors[zone]}</h1>
 <p>Kapittel ${num(n)} &nbsp; · &nbsp; 10 bølger</p>
 <button data-a="ch" data-v="${n}">♢ &nbsp; ${BT[(n-1)%5].n} &nbsp; ↗</button></div></article>
 <article class="loadout"><div class="cap">Velg kjerne <span>Før kamp</span></div>
 ${cores.map(([name,desc,color,icon],i)=>`<button class="core" style="--tone:${color}" data-a="core" data-v="${i}" aria-pressed="${core===i}">${glyph(icon)}<span><b>${name}</b><small>${desc}</small></span><i></i></button>`).join('')}
 <button class="launch" data-a="go" data-v="${n}">Start kapittel ${n} <b>▶</b></button></article>
 <article class="route"><div class="cap">Kapitler <span>★ ${stars} / 90</span></div>
 <div class="map"><button aria-label="Forrige sektor" data-a="sector" data-v="-1" ${page===0?'disabled':''}>‹</button>${rows}<button aria-label="Neste sektor" data-a="sector" data-v="1" ${page===5?'disabled':''}>›</button></div>
 <div class="caption">${num(page+1)} &nbsp; / &nbsp; ${sectors[page]} <span>◈ ${idleRate()} / min</span></div></article>
 ${endless?.outerHTML||''}</section>
 <p class="how">Tårnet skyter automatisk. Trykk på en fiende for å prioritere den. Hvert 16. drap bremser fiendene og fjerner fiendtlige skudd.</p><div class="record">${statRow()}</div>`
};
TABS[1][1]='Våpen';
hub=function(){
 oldHub();
 $('home').classList.toggle('campaign',tab==='play');
 if($('land'))landscape($('land'),Math.floor(((selected&&selected<=save.unl?selected:save.unl)-1)/5));
};
const baseAction=act;
act=function(a,v){
 if(a==='sector'){sector=Math.min(5,Math.max(0,(sector<0?Math.floor(((selected||save.unl)-1)/5):sector)+Number(v)));hub();return}
 if(a==='mission'){if(+v>=1&&+v<=save.unl){selected=+v;hub()}return}
 if(a==='core'){
  if(!cores[+v])return;
  core=+v;try{localStorage.setItem('gt.core',v)}catch{}
  document.querySelectorAll('.core').forEach((b,i)=>b.setAttribute('aria-pressed',i===core));return
 }
 baseAction(a,v)
};
const meter=document.createElement('div');
meter.id='corehud';$('stage').append(meter);
const startBase=startChapter;
startChapter=function(n){
 selected=0;sector=-1;$('supply')?.remove();
 startBase(n);
 const r=run;
 r.core=core;r.tone=cores[core][2];r.drops=[];r.charge=0;r.limit=16;r.pulses=0;
 if(core===0)r.mgp.rate*=1.18;
 if(core===1)r.hp=r.max=Math.round(r.max*1.25);
 meter.style.color=r.tone;refresh();
};
function refresh(){
 const r=run;
 const line=cores[r.core][0]+'  ·  '+Math.ceil(Math.max(0,r.hp))+' HP  ·  Sjokkbølge '+r.charge+'/'+r.limit;
 if(meter.textContent!==line)meter.textContent=line
}
const harm=hurt;
hurt=function(e,d){
 const r=run,alive=e.hp>0;
 harm(e,d*(r.core===2&&e.t===4?1.4:1));
 if(alive&&e.hp<=0){
  r.charge++;
  if(e.t===4&&(e.mini||r.endless))r.drops.push(e.bt);
 }
};
function discharge(r){
 r.charge%=r.limit;r.pulses++;
 eb.length=0;
 for(const e of enemies)if(e.hp>0)e.slow=Math.max(e.slow||0,2.5);
 rings.push({x:cx,y:cy,r:20,max:Math.hypot(W,H)*.8,life:.55,c:r.tone});
 snd(320,.2,.025);ban('SJOKKBØLGE')
}
const prizes=[
 ['Kjøleribber','Øk skuddtakten med 12 %.',r=>r.ps.rate*=1.12],
 ['Reserveskrog','Øk maks liv med 20 % og reparer 35 % av det nye maksnivået.',r=>{r.max=Math.round(r.max*1.2);r.hp=Math.min(r.max,r.hp+.35*r.max)}],
 ['Overladning','Utløs sjokkbølgen to drap tidligere.',r=>r.limit-=2],
 ['Kritisk optikk','Øk sjansen for kritisk treff med 8 prosentpoeng.',r=>r.crit+=.08],
 ['Fusjonscelle','Øk grunnskaden med 15 %.',r=>r.ps.dmg*=1.15]
];
function chest(r){
 mode='cache';
 const id=r.drops.shift();
 const options=prizes.filter((p,i)=>(i!==2||r.limit>6)&&(i!==3||r.crit<=.92));
 const offset=(id+r.pulses)%options.length;
 r.offers=[0,1,2].map(i=>options[(i+offset)%options.length]);
 sheet('<h2>Bosskiste · '+BT[id].n+'</h2><p>Velg én bonus som varer ut runden.</p>'+r.offers.map(([title,desc],i)=>'<button class="pick loot" data-a="loot" data-v="'+i+'">'+glyph(cores[[0,1,0,2,2][prizes.indexOf(r.offers[i])]][3])+'<div><b>'+title+'</b><small>'+desc+'</small></div></button>').join(''))
}
const action=act;
act=function(a,v){
 if(mode!=='cache')return action(a,v);
 if(a!=='loot'||!run.offers?.[v])return;
 const [title,,apply]=run.offers[v];run.offers=null;apply(run);
 close();mode='play';refresh();ban(title);snd(710,.13)
};
const simulate=update;
update=function(dt){
 const r=run;
 if(mode!=='play'||paused)return;
 if(r.drops.length){chest(r);return}
 simulate(dt);
 if(mode==='play'&&r.hp>0){
  if(r.charge>=r.limit)discharge(r);
  if(r.drops.length)chest(r)
 }
 refresh()
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&mode==='play'&&!paused&&$('ov').hidden)$('bPs').click()
});
const menuPC=hub;
hub=function(){menuPC();$('view').dataset.page=tab};
const dock=document.createElement('div');
dock.id='pcDock';
dock.innerHTML=`<button id="pcPause" title="Pause">Ⅱ <kbd>Mellomrom</kbd></button>
<div class="pc-speed" aria-label="Spillhastighet">${[1,2,3].map(n=>'<button data-speed="'+n+'" title="Tast '+n+'">'+n+'×</button>').join('')}</div>
<button id="pcTarget" title="Velg målprioritet. Klikk på en fiende for å låse målet."><span id="pcAim">Nærmest</span> <kbd>T</kbd></button>
<button id="pcQuiet" aria-label="Vis eller skjul sidepaneler">Paneler <kbd>H</kbd></button>
<button id="pcFull">Fullskjerm <kbd>F</kbd></button>`;
$('stage').append(dock);
const fieldName=document.createElement('div');fieldName.id='pcMission';$('stage').append(fieldName);
const previousStart=startChapter;
startChapter=function(n){
 previousStart(n);run.priority=0;
 fieldName.textContent=sectors[Math.floor((n-1)/5)%6]+'   /   Kapittel '+num(n);
};
const tipPC=document.createElement('div');
tipPC.id='pcTip';tipPC.hidden=true;$('stage').append(tipPC);
let cursor=null;
cv.addEventListener('pointermove',e=>{
 if(!desktopArena.matches||e.pointerType!=='mouse')return;
 const b=cv.getBoundingClientRect();
 cursor={x:e.clientX-b.left,y:e.clientY-b.top,width:b.width,height:b.height}
});
cv.addEventListener('pointerleave',()=>{cursor=null;tipPC.hidden=true});
function hoverEnemy(){
 if(!cursor||!desktopArena.matches||mode!=='play'||paused){tipPC.hidden=true;return}
 const {x,y,width,height}=cursor;
 let foe=null,min=Infinity;
 for(const e of enemies){
  const distance=Math.hypot(x*W/width-e.x,y*H/height-e.y);
  if(e.hp>0&&distance<e.r+14&&distance<min){foe=e;min=distance}
 }
 if(!foe){tipPC.hidden=true;return}
 const name=foe.t===4?BT[foe.bt].n:['Vokter','Speider','Spiss','Tung drone','','Skytter'][foe.t];
 const html='<b>'+name+' · '+Math.ceil(foe.hp)+' HP</b>'+(foe===target?'Klikk i tomrom for å slippe':'Klikk for å låse målet');
 if(tipPC.innerHTML!==html)tipPC.innerHTML=html;
 tipPC.hidden=false;tipPC.style.left=Math.min(width-200,x+18)+'px';tipPC.style.top=Math.min(height-76,y+18)+'px'
}
const syncField=draw;
draw=function(){
 syncField();hoverEnemy();
 if(run?.endless&&fieldName.textContent!=='Endeløs')fieldName.textContent='Endeløs';
};
function pausePC(){
 if(mode!=='play')return;
 if($('ov').hidden)$('bPs').click();
 else if(paused&&$('sheet').querySelector('[data-a="resume"]'))act('resume')
}
function speedPC(v){
 if(mode!=='play'||paused||v===speed)return;
 $(v===3||v===1&&speed===3?'b3x':'bFf').click()
}
function cycleTarget(){
 if(mode!=='play'||paused)return;
 if(target)target=null;
 else run.priority=((run.priority||0)+1)%3
}
async function expand(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen()
 }catch{ban('Fullskjerm er ikke tilgjengelig her')}
}
$('pcPause').onclick=pausePC;
$('pcTarget').onclick=cycleTarget;
$('pcQuiet').onclick=()=>document.body.classList.toggle('pcQuiet');
$('pcFull').onclick=expand;
if(!document.fullscreenEnabled)$('pcFull').hidden=true;
for(const b of dock.querySelectorAll('[data-speed]'))b.onclick=()=>speedPC(+b.dataset.speed);
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.defaultPrevented||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
 const key=e.code,digit=Number(/^(?:Digit|Numpad)([123])$/.exec(key)?.[1]);
 if(mode==='menu'||!run)return;
 if(key==='Escape'){if(!document.fullscreenElement)pausePC();return}
 if(!desktopArena.matches)return;
 if(digit&&(mode==='upgrade'||mode==='cache')){
  const choice=$('sheet').querySelector('[data-a="'+(mode==='upgrade'?'pick':'loot')+'"][data-v="'+(digit-1)+'"]');
  if(choice){e.preventDefault();choice.click()}return
 }
 if(mode!=='play')return;
 if(key==='Space'){e.preventDefault();pausePC();return}
 if(paused||!$('ov').hidden)return;
 if(digit)speedPC(digit);
 else if(key==='KeyB')$('bBook').click();
 else if(key==='KeyT')cycleTarget();
 else if(key==='KeyH')$('pcQuiet').click();
 else if(key==='KeyF'&&document.fullscreenEnabled)expand()
});

if(window.gtArrival){
 const toast=document.createElement('div');toast.id='supply';toast.setAttribute('role','status');
 toast.innerHTML=window.gtArrival;document.body.append(toast);setTimeout(()=>toast.remove(),4200)
}

hub();
})();