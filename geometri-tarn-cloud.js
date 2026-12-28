(function(){
'use strict';
/* ---------- Kontolagring (Supabase via S2A) ---------- */
const CG='geometri_tarn',MK='gt-cloud-v1',NL=String.fromCharCode(10);
let csync=0,cT=null,cst='';
const hasProg=s=>!!s&&((s.stats&&s.stats.runs>0)||Object.keys(s.ch||{}).length>0||(s.pl&&(s.pl.lvl>1||s.pl.xp>0)));
const dsc=s=>'nivå '+((s.pl&&s.pl.lvl)||1)+', '+((s.stats&&s.stats.runs)||0)+' runder, sist spilt '+new Date(s.last||0).toLocaleString('nb-NO');
const hsh=s=>{const o=Object.assign({},s);delete o.last;delete o.day;delete o.streak;const j=JSON.stringify(o);let h=0;for(let i=0;i<j.length;i++)h=(h*31+j.charCodeAt(i))|0;return h};
const mkGet=()=>{try{return JSON.parse(localStorage.getItem(MK))||{}}catch(e){return{}}},mkSet=(u,s)=>{try{localStorage.setItem(MK,JSON.stringify({u,l:s.last,h:hsh(s)}))}catch(e){}};
const cloudOn=()=>!!(window.S2A&&S2A.user&&S2A.username);
function lsave(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
async function cloudPush(){if(!cloudOn()||csync)return;try{await S2A.save(CG,save);mkSet(S2A.user.id,save);if(cst!=='col')cst='ok'}catch(e){cst='err'}}
async function cloudSync(){if(!cloudOn()||csync)return;csync=1;const u=S2A.user.id;
try{const r=await S2A.sb.from('saves').select(CG).eq('user_id',u).maybeSingle();
if(r.error){cst='col';return}
const cl=r.data&&r.data[CG]&&Object.keys(r.data[CG]).length?r.data[CG]:null,mk=mkGet(),same=mk.u===u,pull=()=>{save=load(cl);lsave();mkSet(u,save)},push=async()=>{await S2A.save(CG,save);mkSet(u,save)};
if(!cl){if(!hasProg(save))mkSet(u,save);else if(mk.u&&!same&&!confirm('Denne enheten har lagring fra en annen konto. OK = ta den med til denne kontoen. Avbryt = start på nytt.')){save=defSave();lsave();await push()}else await push()}
else if(!hasProg(save))pull();
else if(same){const cch=cl.last!==mk.l,lch=hsh(save)!==mk.h;if(cch&&!lch)pull();else if(!cch&&lch)await push();else if(cch&&lch){if(confirm('Lagringen er endret både på kontoen ('+dsc(cl)+') og på denne enheten ('+dsc(save)+').'+NL+NL+'OK = bruk kontolagringen.'+NL+'Avbryt = bruk denne enhetens lagring.'))pull();else await push()}else mkSet(u,save)}
else if(hsh(cl)===hsh(save))mkSet(u,save);
else if(confirm('Fant lagring på kontoen ('+dsc(cl)+') og på denne enheten ('+dsc(save)+').'+NL+NL+'OK = bruk kontolagringen.'+NL+'Avbryt = bruk denne enhetens lagring.'))pull();else await push();
cst='ok'}catch(e){cst='err'}finally{csync=0;if(mode==='menu')hub()}}
const P_st=st;st=function(){P_st();if(cloudOn()&&!csync){clearTimeout(cT);cT=setTimeout(()=>{cT=null;cloudPush()},2500)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cT){clearTimeout(cT);cT=null;cloudPush()}});
window.addEventListener('pagehide',()=>{if(cT){clearTimeout(cT);cT=null;cloudPush()}});
function cloudBox(){const t=cloudOn()?(cst==='col'?'Databasen mangler kolonnen geometri_tarn (jsonb) i tabellen saves. Til den er lagt til lagres fremgangen bare på denne enheten.':cst==='err'?'Kunne ikke synkronisere akkurat nå. Fremgangen er lagret på denne enheten.':'Fremgangen lagres på kontoen '+S2A.username+' og følger deg mellom enheter.'):'Logg inn (knappen øverst til høyre) for å lagre fremgangen på kontoen din og bruke den på flere enheter.';return `<h2>Konto</h2><div class="row"><div><b>Kontolagring</b><small>${t}</small></div></div>${cloudOn()?'<button class="btn g" data-a="csync">Synkroniser nå</button>':''}`}
if(window.S2A&&S2A.onChange)S2A.onChange(()=>{cloudSync()});
const P_act2=act;act=function(a,v){if(a==='csync'){cloudSync().then(()=>cloudPush()).then(()=>{if(mode==='menu')hub()});return}P_act2(a,v)};
const P_tMore2=tMore;tMore=function(){return P_tMore2().replace('<h2>Lyd</h2>',cloudBox()+'<h2>Lyd</h2>')};
const P_spawn=spawn;spawn=function(t){if(t===4)return P_spawn(t);if(t===undefined){const q=Math.random();t=q<.5?0:q<.72?1:q<.9?2:3;if(run.wave<3&&t===3)t=0;if(run.ch>=3&&run.wave>=4&&Math.random()<.1)t=5}const d=ET[t],m=30+Math.random()*50,p=Math.random();let x,y;if(p<.4){x=Math.random()*W;y=-m}else if(p<.63){x=-m;y=Math.random()*H}else if(p<.86){x=W+m;y=Math.random()*H}else{x=Math.random()*W;y=H+m}const hp=hpOf(run.wave||1)*d.h;enemies.push({x,y,r:d.r,hp,max:hp,sp:d.sp*(1+run.wave*.03),t,slow:0,hit:0,atk:0,col:d.col,s:d.s,rot:Math.random()*6})};
const zmq=matchMedia('(min-width:800px)'),zst=document.createElement('style');zst.textContent='@media(min-width:800px){#stage{max-width:720px}#gtL{right:calc(50% + 372px)}#gtR{left:calc(50% + 372px)}#gtL,#gtR{width:min(340px,calc(50vw - 396px))}}@media(min-width:800px) and (max-width:1100px){#gtL,#gtR{display:none!important}}';document.head.appendChild(zst);
function fit(){const r=$('stage').getBoundingClientRect();if(!r.width)return;const pc=zmq.matches,z=pc?.8:1,d=Math.min(devicePixelRatio||1,2);W=r.width/z;H=r.height/z;cv.width=r.width*d;cv.height=r.height*d;g.setTransform(d*z,0,0,d*z,0,0);cx=W/2;cy=H*.57}
if(window.ResizeObserver)new ResizeObserver(fit).observe($('stage'));
if(zmq.addEventListener)zmq.addEventListener('change',fit);
cv.addEventListener('pointerdown',e=>{if(mode!=='play'||paused||!run)return;e.stopImmediatePropagation();const b=cv.getBoundingClientRect(),k=W/b.width,x=(e.clientX-b.left)*k,y=(e.clientY-b.top)*k;target=enemies.filter(v=>Math.hypot(v.x-x,v.y-y)<v.r+28).sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y))[0]||null},true);
const P_upd=update;update=function(dt){const r=run;if(r&&r.t&&r.ps&&r.ps.rate>1){const x=dt*(r.ps.rate-1);for(const k in r.t)if(k!=='mg')r.t[k]-=x}P_upd(dt)};
/* Mytisk utstyr */
const MY=[{id:1,n:'Stormhjertet',i:'zap',d:'1 % sjanse ved treff: kjedelyn som hopper 8 ganger for 5× skade.'},{id:2,n:'Vulkankjerne',i:'grenade',d:'1 % sjanse ved treff: eksplosjon rundt målet for 8× skade.'},{id:3,n:'Frysepuls',i:'emp',d:'1 % sjanse ved treff: alle fiender senkes kraftig i 2,5 sekunder.'},{id:4,n:'Blodpakt',i:'hp',d:'3 % sjanse per drap: du får tilbake 6 % av maks HP.'},{id:5,n:'Skjebnemynten',i:'coin',d:'+30 % mynter og +25 % XP i hver runde.'}];
const M=()=>save.myth||(save.myth={own:[],eq:0,pity:0});
const P_load=load;load=function(s){const d=P_load(s);try{const j=s||JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.myth&&typeof j.myth==='object')d.myth=j.myth}catch(e){}return d};
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.myth)save.myth=j.myth}catch(e){}
let inMy=0;
function chain(e,d){const seen=new Set([e]),pts=[{x:e.x,y:e.y}];let cur=e;for(let i=0;i<8;i++){let nx=null,bd=150;for(const q of enemies){if(q.hp<=0||seen.has(q))continue;const k=Math.hypot(q.x-cur.x,q.y-cur.y);if(k<bd){bd=k;nx=q}}if(!nx)break;seen.add(nx);hit(nx,d*5);pts.push({x:nx.x,y:nx.y});cur=nx}rings.push({bolt:pts,life:.25,c:'#ffe27a',xp:1})}
const P_hit2=hit;hit=function(e,d){P_hit2(e,d);if(inMy||!run||!run.my||e.hp===undefined||Math.random()>.01)return;inMy=1;try{if(run.my===1)chain(e,d);else if(run.my===2){blastAt(e.x,e.y,90,d*8,0,0,'#ff8a3d')}else if(run.my===3){for(const q of enemies)if(q.hp>0)q.slow=Math.max(q.slow||0,2.5);rings.push({x:cx,y:cy,r:10,max:Math.max(W,H),life:.5,c:'#8de9ff'})}}finally{inMy=0}};
const P_start2=startChapter;startChapter=function(n){P_start2(n);fit();const m=M();run.my=m.eq||0;run.k0=0;if(run.my===5){run.coinB*=1.3;run.ps.xp*=1.25}};
const P_upd2=update;update=function(dt){const r=run;let k=r?r.kills:0;P_upd2(dt);if(r&&r.my===4&&r.kills>(r.k0||0)){const n=r.kills-(r.k0||0);for(let i=0;i<n;i++)if(Math.random()<.03){r.hp=Math.min(r.max,r.hp+r.max*.06);rings.push({x:cx,y:cy,r:10,max:60,life:.4,c:'#ff6b6b'})}}if(r)r.k0=r.kills};
const P_fin2=finish;finish=function(win){const was=mode;P_fin2(win);if(win&&mode==='end'&&was!=='end'&&run&&!run.endless){const m=M(),left=MY.filter(x=>!m.own.includes(x.id));if(left.length){m.pity=(m.pity||0)+1;if(Math.random()<Math.min(1,.12*m.pity)){const it=left[Math.floor(Math.random()*left.length)];m.own.push(it.id);m.pity=0;st();const sh=$('sheet');if(sh)sh.insertAdjacentHTML('afterbegin','<div class="row" style="border-color:#ff5d7d">'+svg(it.i,'#ff5d7d')+'<div><b>Mytisk drop: '+it.n+'</b><small>'+it.d+' Utrust det under Utstyr.</small></div></div>')}else st()}}};
function mythBox(){const m=M(),h=MY.map(x=>{const own=m.own.includes(x.id),on=m.eq===x.id;return `<div class="row${own?'':' lk'}"${on?' style="border-color:#ff5d7d"':''}>${svg(x.i,own?'#ff5d7d':'#6b7a95')}<div><b>${x.n}${on?' · utrustet':''}</b><small>${own?x.d:'Dropper fra sjefer.'}</small></div>${own?`<button class="btn ${on?'g':''}" style="width:auto;min-height:36px;padding:0 12px;margin-left:auto" data-a="mq" data-v="${x.id}">${on?'Fjern':'Utrust'}</button>`:''}</div>`}).join('');return `<section class="tab"><h2>Mytisk utstyr <i>1 om gangen</i></h2>${h}<p class="cap">Dropper når du vinner et kapittel: 12 % sjanse, og 12 % mer for hver seier uten drop.</p></section>`}
const P_tc2=tChips;tChips=function(){return mythBox()+P_tc2()};
const P_act3=act;act=function(a,v){if(a==='mq'){const m=M(),id=+v;if(m.own.includes(id)){m.eq=m.eq===id?0:id;st();hub()}return}P_act3(a,v)};
/* Flere verkstednivåer */
const LABX={atk:100,hp:100,rate:80,crit:70,regen:60,coin:80,xp:60,armor:45};
LAB.forEach(d=>{if(d.o===undefined){d.o=d.m;d.m=LABX[d.k]||d.m;if(d.k==='armor')d.d='-1 % skade tatt (maks 45)'}});
const lc=(d,l)=>l<d.o?Math.round(d.b*Math.pow(1.3,l)):Math.round(d.b*Math.pow(1.3,d.o)*Math.pow(1.12,l-d.o+1));
const P_ps=pstats;pstats=function(){const p=P_ps();p.armor=Math.min(.45,lab('armor')*.01);return p};
tLab=function(){return `<section class="tab"><h2>Verksted <i>◈ ${save.coins}</i></h2><div class="grid2">${LAB.map(d=>{const l=lab(d.k),c=lc(d,l),mx=l>=d.m;return `<button class="card ${mx?'max':save.coins<c?'poor':''}" data-a="lab" data-v="${d.k}" ${mx?'disabled':''}>${svg(d.k,'#6fffd1')}<b>${d.n}</b><small>${d.d}</small><span class="l">NIVÅ ${l}/${d.m}</span><span class="p">${mx?'MAKS':'◈ '+c}</span></button>`}).join('')}</div></section>`};
const P_act4=act;act=function(a,v){if(a==='lab'){const d=LAB.find(x=>x.k===v),l=lab(v),c=lc(d,l);if(d&&l<d.m&&save.coins>=c){save.coins-=c;save.lab[v]=l+1;st();ach();hub()}return}P_act4(a,v)};
/* Ekstra prosjektil */
const XP1={n:'Ekstra prosjektil',i:'mg',r:2,col:'#ffd75e',d:'+1 prosjektil for alle våpen som skyter (maks 3)'};
const P_roll=roll;roll=function(){const o=P_roll(),r=run;if(o&&o.length&&r&&(r.xp1||0)<3&&r.lvl>=2&&Math.random()<.3)o[Math.floor(Math.random()*o.length)]=Object.assign({f:()=>{r.xp1=(r.xp1||0)+1}},XP1);return o};
function xline(a,d,w){const ax=Math.cos(a),ay=Math.sin(a);for(const e of enemies){if(e.hp<=0)continue;const dx=e.x-cx,dy=e.y-cy;if(dx*ax+dy*ay>0&&Math.abs(dx*ay-dy*ax)<e.r+w)hit(e,d)}}
const P_upd3=update;update=function(dt){P_upd3(dt);const r=run,n=r&&r.xp1;if(!n||mode!=='play')return;const G=gm(),cb=r.cb||{},seen={};
for(const b of bullets){if(b.xp)continue;b.xp=1;const k=b.c||'mg';if(seen[k])continue;seen[k]=1;for(let j=1;j<=n;j++){const a=Math.atan2(b.vy,b.vx)+(j%2?1:-1)*.13*Math.ceil(j/2),v=Math.hypot(b.vx,b.vy);bullets.push(Object.assign({},b,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,hit:new Set(),xp:1}))}}
const al=enemies.filter(e=>e.hp>0);
for(const q of gren){if(q.xp)continue;q.xp=1;for(let j=0;j<n&&al.length;j++){const t=al[Math.floor(Math.random()*al.length)];gren.push({x:q.x,y:q.y,tx:t.x,ty:t.y,t:0,L:q.L,xp:1})}}
for(const q of rings){if(q.xp)continue;q.xp=1;
if(q.bolt&&q.c!=='#ffe27a'){const L=lv('zap'),d=14*(1+.45*(L-1))*G;for(let j=0;j<n;j++){const l=q.bolt[q.bolt.length-1];let nx=null,bd=130;for(const e of al){if(e.hp<=0||q.bolt.some(p=>p.x===e.x&&p.y===e.y))continue;const m=Math.hypot(e.x-l.x,e.y-l.y);if(m<bd){bd=m;nx=e}}if(!nx)break;hit(nx,d);q.bolt.push({x:nx.x,y:nx.y})}}
else if(q.beam&&q.c==='#ff6bd6'){const L=lv('laser'),d=16*(1+.5*(L-1))*G*(cb.prism?1.6:1);for(let j=1;j<=n;j++){const a=q.a+(j%2?1:-1)*.16*Math.ceil(j/2);rings.push({beam:1,a,life:.22,c:q.c,w:q.w,xp:1});xline(a,d,6+L)}}
else if(q.beam&&q.c==='#ffe27a'){const L=lv('sniper'),d=55*(1+.6*(L-1))*G*(cb.rail?1.8:1),s=al.slice().sort((a,b)=>b.hp-a.hp);for(let j=1;j<=n&&s[j];j++){const a=Math.atan2(s[j].y-cy,s[j].x-cx);rings.push({beam:1,a,life:.25,c:q.c,w:4,xp:1});xline(a,d,5)}}}
};
window.__gtc={sync:cloudSync,mkSet,hsh,mkGet,MY,M};
})();
