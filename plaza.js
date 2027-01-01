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
].map(([name,genre,url,img,color,metric],i)=>({name,genre,url,img,color,metric,a:i*Math.PI/4}));
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const pref=read('plazaProfile'),session=crypto.randomUUID(),players=new Map(),pos={x:(Math.random()-.5)*2,y:0,z:-5.8,yaw:0,pitch:.035};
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
$('close').onclick=()=>panel.close();panel.onclose=()=>{tab='';keys.clear()};
function launch(i){visits[i]=num(visits[i])+1;save('plazaVisits',visits)}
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
function travel(i){let a=games[i].a;pos.x=Math.sin(a)*8;pos.z=-Math.cos(a)*8;pos.yaw=-a;pos.pitch=0;panel.close();proximity()}
function map(){
 openPanel('map','Velg portal');node('p',view?'Reis direkte til en inngang.':'Velg et spill for å se topplisten og spille.');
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
 f.onsubmit=e=>{e.preventDefault();name=clean(input.value)||name;color=select.value;Object.assign(pref,{name,color,share:share.checked,mute:mute.checked});save('plazaProfile',pref);panel.close();send('join');refresh()}
}
$('profile').onclick=profile;
function message(s){if(pref.mute)return;messages.push(s);if(messages.length>40)messages.shift();if(tab==='chat'&&panel.open){$('log').textContent=messages.join('\n');$('log').scrollTop=1e6}else notify(s)}
let lastChat=0;
function chat(){
 openPanel('chat','Lobbychat');if(pref.mute){node('p','Slå på chat i profilen din.');return}
 let log=node('div',messages.join('\n'));log.id='log';log.style.whiteSpace='pre-wrap';log.scrollTop=1e6;
 let f=node('form',''),input=node('input','',f);input.maxLength=120;input.placeholder='Skriv til alle på plassen …';node('button','Send',f);input.focus();
 f.onsubmit=e=>{e.preventDefault();let t=input.value.trim();if(!t||Date.now()-lastChat<900)return;lastChat=Date.now();send('chat',t);message(name+' · '+t);input.value=''}
}
$('chat').onclick=chat;
function send(kind,msg){
 let packet={id:session,name,color,...pos,kind,msg,scores:pref.share?scores:[],ts:Date.now()};
 if(connected)channel.send({type:'broadcast',event:'state',payload:packet}).catch(()=>{});
 local?.postMessage(packet)
}
function receive(p){
 if(!p||typeof p.id!=='string'||p.id===session||p.id.length!==36||![p.x,p.y,p.z,p.yaw,p.ts].every(Number.isFinite)||Math.hypot(p.x,p.z)>16||Math.abs(p.y)>4||!games.some(g=>g.color===p.color))return;
 let u=players.get(p.id);if(u&&u.ts>=p.ts)return;
 if(p.kind==='bye'){players.delete(p.id);refresh();return}
 if(!u&&players.size>=100)return;
 let next={name:clean(p.name)||'Vandrer',color:p.color,x:p.x,y:p.y,z:p.z,yaw:p.yaw,ts:p.ts,seen:Date.now(),chat:u?.chat||0,scores:games.map((_,i)=>num(p.scores?.[i]))};
 players.set(p.id,next);
 if(p.kind==='chat'&&typeof p.msg==='string'&&Date.now()-next.chat>800){message(next.name+' · '+p.msg.slice(0,120));next.chat=Date.now()}
 if(!u||next.name!==u.name||next.scores.join()!=u.scores.join())refresh();
 if(!u&&p.kind==='join'&&!document.hidden)send('here')
}
function connect(){
 try{local=new BroadcastChannel('jans2a-plaza-1');local.onmessage=e=>receive(e.data)}catch{}
 if(window.S2A)try{
  channel=S2A.sb.channel('jans2a-plaza-1').on('broadcast',{event:'state'},({payload})=>receive(payload)).subscribe(state=>{connected=state==='SUBSCRIBED';refresh();if(connected)send('join')})
 }catch{}
 send('join');refresh()
}
setInterval(()=>{if(!document.hidden)send('here');for(let [id,u] of players)if(Date.now()-u.seen>15000){players.delete(id);refresh()}},4500);
window.addEventListener('pagehide',()=>send('bye'));
document.addEventListener('visibilitychange',()=>{keys.clear();if(!document.hidden){records();send('join');publicScores()}else send('bye')});
window.addEventListener('storage',e=>{if(!document.hidden&&e.key!=='plazaVisits')records()});
function proximity(){
 let best=6.6,i=-1;games.forEach((g,j)=>{let d=Math.hypot(pos.x-13*Math.sin(g.a),pos.z+13*Math.cos(g.a));if(d<best){best=d;i=j}});
 if(i===near)return;near=i;$('prompt').hidden=i<0;
 if(i>=0){$('title').textContent=games[i].name;$('play').href=games[i].url}
}
function look(x,y){pos.yaw-=x*.003;pos.pitch=Math.min(1.32,Math.max(-1.3,pos.pitch-y*.003))}
let drag;
world.onpointerdown=e=>{if(document.pointerLockElement)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};world.setPointerCapture(e.pointerId)};
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===world&&!panel.open)look(e.movementX,e.movementY)});
world.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;look(dx,dy);drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy)};
world.onpointerup=e=>{if(drag?.d<4&&e.pointerType==='mouse')world.requestPointerLock?.()?.catch(()=>{});drag=null};
world.onpointercancel=()=>drag=null;
for(let b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)};b.onlostpointercapture=()=>keys.delete(b.dataset.k)}
document.addEventListener('keydown',e=>{
 if(panel.open||e.target.closest('input,select,textarea')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.repeat)return;
 if(e.code==='KeyT'||e.code==='Enter'&&e.target===document.body){e.preventDefault();chat();return}
 if(e.code==='KeyM')return map();
 if(near>=0&&e.code==='KeyE')return $('play').click();
 if(near>=0&&e.code==='KeyR')return showRank(near);
 if(e.code==='Space')e.preventDefault();keys.add(e.code)
});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
let last=performance.now(),vy=0,sent=0,prev='';
function tick(now){
 const dt=Math.min(.07,(now-last)/1000);last=now;
 if(!panel.open){
  const k=s=>Number(keys.has(s)),x=k('KeyD')-k('KeyA'),z=Math.max(k('KeyW'),k('ArrowUp'))-Math.max(k('KeyS'),k('ArrowDown')),v=dt*(k('ShiftLeft')?8:4.6)/Math.max(1,Math.hypot(x,z));
  pos.yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*2.2;
  let c=Math.cos(pos.yaw),s=Math.sin(pos.yaw);
  pos.x+=v*(x*c-z*s);pos.z-=v*(z*c+x*s);
  const scale=11.6/Math.max(11.6,Math.hypot(pos.x,pos.z));pos.x*=scale;pos.z*=scale;
  if(k('Space')&&!pos.y)vy=5.5;
  vy-=15*dt;pos.y=Math.max(0,pos.y+vy*dt);
  proximity();
  let snap=[pos.x,pos.y,pos.z,pos.yaw].map(n=>n.toFixed(2)).join();
  if(now-sent>130&&snap!==prev){send('move');sent=now;prev=snap}
 }
 view.render(dt,now/1000,players);requestAnimationFrame(tick)
}
records();connect();publicScores();
try{
 const {createWorld}=await import('./portal-world.js?v=2');
 view=createWorld(world,games,pos);refresh();requestAnimationFrame(tick)
}catch(err){console.error(err);map()}
