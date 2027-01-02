import {machines} from './arcade/room.js?v=6';
import {bank} from './economy.js?v=3';
import {places} from './tables.js?v=5';
import {nearby} from './nearby.js?v=3';
const $=id=>document.getElementById(id),world=$('world'),panel=$('panel'),content=$('content');
const games=[
 ['Rømmel Party 2','Party','rommel-party-2/','rommel-party-2/kupp.svg','#ffbb63','Minispillseire'],
 ['Ravenclaw Defence','Tårnforsvar','ravenclaw/','ravenclaw/field.png','#69ecfc','Beste bølge'],
 ['Fimbulnatt','Overlevelse','fimbulnatt.html','img/Fimbulnatt.png','#a999ff','Flest drap i én runde'],
 ['Rally','Bordtennis · 3D','Rally/meny.html','img/Bordtennis.png','#93ed9a','Spilletid i sekunder'],
 ['Champion Gjett','Quiz','LeagueQuiz.html','img/Champion%20Gjett.png','#ffe680','Poeng'],
 ['Geometri Tårn','Strategi','geometri-tarn.html','img/Geometri-Tarn.svg','#7eb8ff','Seire'],
 ['S2A Casino 3D','Roguelike','roguelike3d.html','img/S2A%20Casino.png','#fa90aa','Beste frist'],
 ['Bordtennis','Duell','Bordtennis-profil.html','img/Bordtennis.png','#52f5bd','Erfaringspoeng']
].map(([name,genre,url,img,color,metric],i)=>({name,genre,url,img,color,metric,x:i*8-28}));
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const pref=read('plazaProfile'),session=crypto.randomUUID(),players=new Map(),pos={x:(Math.random()-.5)*2,y:0,z:-4.4,yaw:Math.PI,pitch:-.085};
const clean=s=>String(s||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,18),num=n=>Math.min(999999999,Math.max(0,Math.trunc(+n)||0));
let name=clean(pref.name)||'Vandrer '+session.slice(0,4),color=games.find(g=>g.color===pref.color)?.color||games[Math.floor(Math.random()*8)].color;
let view,near=-1,tab='',activeBoard=-1,connected=false,channel,local;
const globals={},scores=[],detail=[],visits=read('plazaVisits'),messages=[],keys=new Set();
function records(){
 const p=Object.values(read('rommel-party-2').stats?.arcade||{}),d=read('ravnefjord.dynasty.1'),f=read('fimbulnatt_v1'),b=read('s2a_pp'),g=read('s2a-geometri-tarn-v1').stats||{},q=Object.values(read('lq_local_v2').days||{}).flatMap(day=>Object.values(day));
 scores.splice(0,8,...[p.reduce((s,o)=>s+num(o.wins),0),d.best,f.lb?.topKills?.kills,Number(read('plaza.rally'))/1000,0,g.wins,read('s2a_hi'),b.xp].map(num));
 detail.splice(0,8,p.reduce((s,o)=>s+num(o.games),0)+' minispill',num(d.runs)+' runder',num(f.stats?.runs)+' runder','Aktiv spillfane',q.filter(o=>o?.w).length+' daglige seire',num(g.kills)+' drap','Høyeste frist',num(b.wins)+' seire');refresh()
}
function rankings(i){
 let rows=[[name,scores[i]],...[...players.values()].map(u=>[u.name,u.scores[i]])].filter(r=>r[1]>0).sort((a,b)=>b[1]-a[1]);
 const global=globals[i],label=global?'Global topp':i===4?'Global utilgjengelig':'I lobbyen';
 return [global||rows,label,(i===4?'':('Du  '+scores[i]+'   ·   '))+detail[i]]
}
function refresh(){
 games.forEach((_,i)=>view?.board(i,...rankings(i)));
 if(tab==='rank'&&panel.open)showRank(activeBoard);
 $('status').textContent=(connected?'● Online':local?'● Lokal':'Frakoblet')+'  ·  '+(1+players.size)
}
async function publicScores(){
 if(!window.S2A)return;
 for(const i of [4,2])try{
  const res=await (i===4?S2A.sb.from('leaderboard').select('username,pts,wins').order('pts',{ascending:false}).order('wins',{ascending:false}).limit(20):fetch("https://hxhuyolaviqrfpherhtg.supabase.co/rest/v1/saves?select=username,lb:fimbulnatt-%3Elb&limit=1000",{headers:{apikey:"sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja"}}).then(async r=>r.ok?{data:await r.json()}:{error:true}));
  if(!res.error&&Array.isArray(res.data)){globals[i]=res.data.map(o=>[clean(o.username)||'Spiller',num(i===4?o.pts:o.lb?.topKills?.kills)]).filter(r=>r[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,20);refresh()}
 }catch{}
}
function node(tag,text,parent=content){let e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function notify(text){let s=node('span',text,$('feed'));if($('feed').childElementCount>4)$('feed').firstChild.remove();setTimeout(()=>s.remove(),5200)}
function openPanel(type,title){keys.clear();document.exitPointerLock?.();tab=type;$('heading').textContent=title;content.replaceChildren();if(!panel.open)panel.showModal()}
$('close').onclick=()=>panel.close();panel.onclose=()=>{if(panel.open)return;tab='';keys.clear();content.replaceChildren();document.activeElement?.blur()};
function launch(i){bank.visit(i);visits[i]=num(visits[i])+1;save('plazaVisits',visits)}
function link(i){let a=node('a','Spill ↗');a.href=games[i].url;a.target='_blank';a.rel='noopener';a.className='gold';a.style.display='inline-block';a.onclick=()=>launch(i)}
function showRank(i){
 activeBoard=i;openPanel('rank',games[i].name);
 let [rows,label,personal]=rankings(i);node('small',label+' · '+games[i].metric);
 let list=node('ol','');rows.slice(0,10).forEach(([n,s])=>node('li',n+'   —   '+s.toLocaleString('nb'),list));
 if(!rows.length)node('p','Ingen registrerte resultater.');
 node('p',personal+' · '+num(visits[i])+' portalbesøk');
 node('p',globals[i]?'Fra spillets toppliste.':i===4?'Kunne ikke hente poengene nå.':'Lokale spilldata fra denne nettleseren og delte rekorder fra spillere her nå.');link(i)
}
$('rank').onclick=()=>showRank(near);$('play').onclick=()=>launch(near);
function travel(i){go(games[i].x,-6.8,0)}
function map(){
 openPanel('map','Solhavn');
 if(view){
  const zones=node('div','');zones.className='grid';
  for(const [label,x,z,yaw] of [['Fiskebrygga',0,20,Math.PI],['Fisketorget',-8.15,7.95,1.57],['Havnepuben',-16.4,5,1.57],['Spillsalen',34.47,5.45,0],['Kasinoet',16.4,5,-1.57],['Bålplassen',6.6,9,-1.57],['Portalrekken',0,-3,0]]){
   let btn=node('button',label,zones);btn.style.setProperty('--c','#fdd689');btn.onclick=()=>go(x,z,yaw)
  }
 }
 node('small','Spillportaler');
 let grid=node('div','');grid.className='grid';
 games.forEach((g,i)=>{let b=node('button',g.name,grid);b.style.setProperty('--c',g.color);b.onclick=()=>view?travel(i):showRank(i)})
}
$('map').onclick=map;
function profile(){
 openPanel('profile','Din vandrer');node('p','Velg visningsnavn og kappe. Navn og bevegelser er synlige i lobbyen.');
 let f=node('form',''),input=node('input','',f);input.value=name;input.maxLength=18;input.required=true;
 let select=node('select','',f);games.forEach((g,i)=>{let opt=node('option',['Gull','Is','Lilla','Grønn','Sol','Blå','Rosa','Mint'][i],select);opt.value=g.color;opt.selected=g.color===color});
 let ok=node('button','Lagre',f);ok.className='gold';
 function check(text,key){let l=node('label','',node('p','')),c=node('input','',l);c.type='checkbox';c.style.width='auto';c.checked=!!pref[key];l.append(' '+text);return c}
 let share=check('Del mine lokale spillrekorder mens jeg er her','share'),mute=check('Skjul chat','mute');
 node('p','På plassen nå · '+[name,...[...players.values()].map(u=>u.name)].join(', '));
 node('p','Hvert 30. sekund får du 3 mynter og 2 XP her, eller 10 mynter og 8 XP ved aktiv spilling. Hvert nivå krever 100 XP. Lagres i denne nettleseren.');
 node('p','E bruker nærmeste sted. Trykk direkte på kort, sjetonger og spaker. Q eller Esc går fra bordet. T åpner chat. V styrer tale. H skjuler alt. Trykk Esc for å frigjøre musen.');
 node('small',view?.gpu?'Grafikk · WebGPU':'Grafikk · WebGL');let renderer=node('button',location.search.includes('gpu=1')?'Bruk WebGL':'Prøv WebGPU');renderer.onclick=()=>{location.search=location.search.includes('gpu=1')?'?v=3':'?gpu=1'};let options=node('div','');for(const [mode,label] of [['low','Lett'],['auto','Auto'],['high','Høy']]){let b=node('button',label,options);b.onclick=()=>{view?.qualityMode(mode);pref.quality=mode;save('plazaProfile',pref);notify('Grafikk · '+label)}}
 f.onsubmit=e=>{e.preventDefault();name=clean(input.value)||name;color=select.value;Object.assign(pref,{name,color,share:share.checked,mute:mute.checked});save('plazaProfile',pref);panel.close();send('join');refresh()}
}
$('profile').onclick=profile;
function message(s){if(pref.mute)return;messages.push(s);if(messages.length>40)messages.shift();if(tab==='chat'&&panel.open){$('log').textContent=messages.join('\n');$('log').scrollTop=1e6}else notify(s)}
let lastChat=0;
function chat(){
 openPanel('chat','Samtale');if(pref.mute){node('p','Slå på chat i profilen din.');return}
 let scope=node('select','');for(let [k,label] of [['near','I nærheten · 12 m'],['chat','Hele havna']]){let opt=node('option',label,scope);opt.value=k}
 let log=node('div',messages.join('\n'));log.id='log';log.style.whiteSpace='pre-wrap';log.scrollTop=1e6;
 let f=node('form',''),input=node('input','',f);input.maxLength=120;input.placeholder='Skriv melding …';node('button','Send',f);input.focus();
 f.onsubmit=e=>{e.preventDefault();let t=input.value.trim();if(!t||Date.now()-lastChat<900)return;lastChat=Date.now();send(scope.value,t);message((scope.value==='near'?'Nær · ':'Havn · ')+name+' · '+t);input.value=''}
}
$('chat').onclick=chat;
function send(kind,msg){
 let packet={id:session,name,color,voice:voice.id(),...pos,kind,msg,scores:pref.share?scores:[],ts:Date.now()};
 if(connected)channel.send({type:'broadcast',event:'state',payload:packet}).catch(()=>{});
 local?.postMessage(packet)
}
function receive(p){
 if(!p||typeof p.id!=='string'||p.id===session||p.id.length!==36||![p.x,p.y,p.z,p.yaw,p.ts].every(Number.isFinite)||Math.abs(p.x)>43||Math.abs(p.z)>27||Math.abs(p.y)>4||!games.some(g=>g.color===p.color))return;
 let u=players.get(p.id);if(u&&u.ts>=p.ts)return;
 if(p.kind==='bye'){players.delete(p.id);refresh();return}
 if(!u&&players.size>=100)return;
 let next={voice:/^havna-[a-f0-9-]{36}$/.test(p.voice)?p.voice:null,name:clean(p.name)||'Vandrer',color:p.color,x:p.x,y:p.y,z:p.z,yaw:p.yaw,ts:p.ts,seen:Date.now(),chat:u?.chat||0,scores:games.map((_,i)=>num(p.scores?.[i]))};
 players.set(p.id,next);
 if((p.kind==='chat'||p.kind==='near'&&Math.hypot(pos.x-p.x,pos.z-p.z)<12)&&typeof p.msg==='string'&&Date.now()-next.chat>800){message((p.kind==='near'?'Nær · ':'Havn · ')+next.name+' · '+p.msg.slice(0,120));next.chat=Date.now()}
 if(!u||next.name!==u.name||next.scores.join()!=u.scores.join())refresh();
 if(!u&&p.kind==='join'&&!document.hidden)send('here')
}
function connect(){
 try{local=new BroadcastChannel('jans2a-solhavn-1');local.onmessage=e=>receive(e.data)}catch{}
 if(window.S2A)try{
  channel=S2A.sb.channel('jans2a-solhavn-1').on('broadcast',{event:'state'},({payload})=>receive(payload)).subscribe(state=>{connected=state==='SUBSCRIBED';refresh();if(connected)send('join')})
 }catch{}
 send('join');refresh()
}
setInterval(()=>{if(!document.hidden)send('here');for(let [id,u] of players)if(Date.now()-u.seen>15000){players.delete(id);refresh()}},4500);
window.addEventListener('pagehide',()=>send('bye'));
document.addEventListener('visibilitychange',()=>{keys.clear();if(!document.hidden){records();send('join');publicScores()}else send('bye')});
window.addEventListener('storage',e=>{if(!document.hidden&&e.key!=='plazaVisits'&&!e.key?.includes('harbor'))records()});

const voice=nearby(players,pos,notify,()=>{$('voice').textContent=voice.on()?'● Mikrofon på · V':'Tale av · V';send('here')});
$('voice').onclick=()=>{
 if(voice.on()){voice.stop();return}
 openPanel('voice','Nærprat');
 node('p','Med mikrofonen på kan du snakke med inntil seks spillere innenfor ni meter. Lyden går direkte mellom nettleserne. Andre spillere kan høre og ta opp det du sier.');
 node('p','Trykk V for å slå av. Mikrofonen slås av når du bytter fane.');
 let b=node('button','Slå på mikrofon');b.className='gold';b.onclick=()=>{panel.close();voice.start()}
};
function wallet(){$('wallet').textContent='Nivå '+bank.level()+'  ·  '+(bank.xp()%100)+'/100 XP　 ◈ '+bank.balance()+'　 Fisk '+bank.inventory()}
addEventListener('harbor-wallet',wallet);wallet();
let task=null,chair=null,back=null;
function go(x,z,yaw){chair=null;Object.assign(pos,{x,y:0,z,yaw,pitch:-.07});vy=0;panel.close();proximity()}
function sit(seat){
 if(chair){Object.assign(pos,back);chair=null}
 else{back={...pos};chair=seat;Object.assign(pos,{x:seat.x,z:seat.z,yaw:seat.yaw,pitch:-.12,y:-.36})}
 vy=0;keys.clear();proximity();send('move')
}
function startGame(mode){keys.clear();view.physical.enter(mode)}
function proximity(){
 let best=7.3,i=-1;games.forEach((g,j)=>{let d=Math.hypot(pos.x-g.x,pos.z+13);if(d<best){best=d;i=j}});
 let label='',x=pos.x,z=pos.z;task=null;
 const dist=(a,b)=>Math.hypot(x-a,z-b);
 function action(text,fn){label=text;task=fn;i=-1}
 if(chair)action('Reis deg',()=>sit(null));
 else if(x>=27.45&&z>0&&z<10){
  const n=view.arcade.nearest(x,z);
  if(n>=0)action(machines[n].name+' · Sett deg',()=>{keys.clear();view.arcade.enter(n)})
 }else if(x>25.5&&x<27.45&&Math.abs(z-5)<1.24)action('Spillsalen',()=>go(34.47,5.45,0))
 else if(z>=18)action('Fisk',()=>startGame('fish'));
 else if(dist(-10.65,7.95)<3.25)action('Selg fisk',()=>startGame('market'));
 else if(x>15.35&&x<27&&z>0&&z<10){
  let best=3.3
  for(const [game,name,cx,cz] of places){
   const d=dist(cx,cz);
   if(d<best){best=d;action(name,()=>startGame(game))}
  }
 }else {
  let closest=1.85,seat;
  for(let pt of view.port.seats){let d=dist(pt.x,pt.z);if(d<closest&&![...players.values()].some(u=>u.y<-.2&&Math.hypot(u.x-pt.x,u.z-pt.z)<.38)){closest=d;seat=pt}}
  if(seat)action('Sett deg',()=>sit(seat))
 }
 if(i===near&&$('use').dataset.label===label)return;
 near=i;$('prompt').hidden=i<0&&!task;
 $('use').hidden=!task;$('use').dataset.label=label;$('use').textContent=label+' · E';
 for(let id of ['title','rank','play'])$(id).hidden=i<0;
 if(i>=0){$('title').textContent=games[i].name;$('play').href=games[i].url}
}
$('use').onclick=()=>task?.();
function look(x,y){pos.yaw-=x*.0025;pos.pitch=Math.min(1.32,Math.max(-1.3,pos.pitch-y*.0025))}
function lock(){if(!view?.arcade.active&&!view?.physical.active&&!panel.open&&!document.pointerLockElement&&matchMedia('(pointer:fine)').matches)try{world.requestPointerLock?.()?.catch(()=>{})}catch{}}
let drag;
world.onpointerdown=e=>{if(e.pointerType==='mouse')lock();else{drag={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId)}};
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===world&&!view?.arcade.active&&!view?.physical.active&&!panel.open)look(e.movementX,e.movementY)});
world.onpointermove=e=>{if(drag?.id!==e.pointerId)return;look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY};
world.onpointerup=world.onpointercancel=()=>drag=null;
for(let b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)};b.onlostpointercapture=()=>keys.delete(b.dataset.k)}
document.addEventListener('keydown',e=>{
 if(e.code==='KeyV'&&voice.on()&&!e.target.closest('input,textarea')){voice.stop();return}if(panel.open||e.target.closest('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
 if(view?.arcade.active){if(e.code==='KeyQ')view.arcade.leave();return}
 if(view?.physical.active){
  e.preventDefault()
  if(e.code==='Escape'||e.code==='KeyQ')view.physical.leave()
  if(e.code==='KeyE'||e.code==='Space')view.physical.press()
  return
 }
 if(e.code==='KeyT'||e.code==='Enter'&&e.target===document.body){e.preventDefault();chat();return}
 if(e.code==='KeyM')return map();
 if(e.code==='KeyV')return $('voice').click();
 if(e.code==='KeyP')return profile();
 if(e.code==='KeyH')return document.body.classList.toggle('clean');
 if(e.code==='KeyE'){if(task)task();else if(near>=0)$('play').click();return}
 if(near>=0&&e.code==='KeyR')return showRank(near);
 if(e.code==='Space')e.preventDefault();
 if(/^Key[WASD]$/.test(e.code))lock();
 keys.add(e.code)
});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
function clear(x,z){const inside=x>=26.7&&x<41.53&&z>.47&&z<9.53&&(x<27.5?z>3.7&&z<6.3:z>3.12)
 const outside=Math.abs(x)<31.35&&(x<26.7||z<-.22||z>10.22)
 return (inside||outside)&&z>-11.5&&z<25.65&&(z<15.65||Math.abs(x)<2.55)&&!view.port.solid(x,z)}
let last=performance.now(),vy=0,sent=0,prev='',walletTime=last;
setInterval(()=>{let now=performance.now();bank.tick((now-walletTime)/1000);walletTime=now},1000);
function tick(now){
 const dt=Math.max(0,Math.min(.07,(now-last)/1000));last=now;
 if(!panel.open&&!view.arcade.active&&!view.physical.active){
  const k=s=>Number(keys.has(s)),x=k('KeyD')-k('KeyA'),z=Math.max(k('KeyW'),k('ArrowUp'))-Math.max(k('KeyS'),k('ArrowDown')),v=dt*(k('ShiftLeft')?8:4.6)/Math.max(1,Math.hypot(x,z));
  pos.yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*2.2;
  if(!chair){
   let c=Math.cos(pos.yaw),s=Math.sin(pos.yaw),n=Math.ceil(v/.12);
   for(let i=0;i<n;i++){let nx=pos.x+v*(x*c-z*s)/n,nz=pos.z-v*(z*c+x*s)/n;if(clear(nx,pos.z))pos.x=nx;if(clear(pos.x,nz))pos.z=nz}
   if(k('Space')&&!pos.y)vy=5.5;
   vy-=15*dt;pos.y=Math.max(0,pos.y+vy*dt);
  }
  proximity();
  let snap=[pos.x,pos.y,pos.z,pos.yaw].map(n=>n.toFixed(2)).join();
  if(now-sent>130&&snap!==prev){send('move');sent=now;prev=snap}
 }
 view.render(dt,now/1000,players);requestAnimationFrame(tick)
}
records();connect();publicScores();
try{
 const {createWorld}=await import('./quay-view.js?v=6');
 view=await createWorld(world,games,pos);if(new URLSearchParams(location.search).has('sal'))go(34.47,5.45,0);view.qualityMode(pref.quality||'auto');refresh();requestAnimationFrame(tick)
}catch(err){console.error(err);map()}

