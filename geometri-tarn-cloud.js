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
const P_spawn=spawn;spawn=function(t){if(t===4)return P_spawn(t);if(t===undefined){const q=Math.random();t=q<.5?0:q<.72?1:q<.9?2:3;if(run.wave<3&&t===3)t=0;if(run.ch>=3&&run.wave>=4&&Math.random()<.1)t=5}const d=ET[t],m=30+Math.random()*50,p=Math.random();let x,y;if(p<.4){x=Math.random()*W;y=-m}else if(p<.63){x=-m;y=Math.random()*H}else if(p<.86){x=W+m;y=Math.random()*H}else{x=Math.random()*W;y=H+m}if(desktopArena.matches){
 // Use a fixed-width front. Side entries visibly phase in just inside the rails.
 if(p<.4||p>=.86){x=cx+(x/W-.5)*900;y=cy+(p<.4?-547-m:413+m)}
 else{x=cx+(p<.63?-457:457);y=cy+(y/H-.57)*865}
}
const hp=hpOf(run.wave||1)*d.h;enemies.push({x,y,r:d.r,hp,max:hp,sp:d.sp*(1+run.wave*.03),t,slow:0,hit:0,atk:0,col:d.col,s:d.s,rot:Math.random()*6})};
const zmq=matchMedia('(min-width:800px)'),zst=document.createElement('style');zst.textContent='@media(min-width:800px){#stage{max-width:720px}#gtL{right:calc(50% + 372px)}#gtR{left:calc(50% + 372px)}#gtL,#gtR{width:min(340px,calc(50vw - 396px))}}@media(min-width:800px) and (max-width:1100px){#gtL,#gtR{display:none!important}}';document.head.appendChild(zst);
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
const P_start2=startChapter;startChapter=function(n){P_start2(n);const m=M();run.my=m.eq||0;run.k0=0;if(run.my===5){run.coinB*=1.3;run.ps.xp*=1.25}};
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
const P_act4=act;act=function(a,v){if(a==='lab'){const d=LAB.find(x=>x.k===v),l=lab(v),c=lc(d,l);if(d&&l<d.m&&save.coins>=c){save.coins-=c;save.lab[v]=l+1;st();ach();hub()}return}P_act4(a,v)};
/* Ekko-augment: kun runde plasser */
CH.push({t:'aug',n:'Ekko-augment',v:[1,1,1,2],u:'ekko',p:0});
GL.aug='<path d="M6 34l10-10-10-10M20 34l10-10-10-10M34 34l10-10-10-10"/>';
addChip=function(){const w=Math.random()*100,r=w<70?0:w<94?1:w<99.5?2:3,P=CH.filter(x=>x.t!=='aug'),t=P[Math.floor(Math.random()*P.length)].t;save.chips.push({id:save.nid++,t,r})};
const augAt=i=>{const c=save.chips.find(x=>x.id===save.eq[i]);return c&&c.t==='aug'?c:null};
const echoN=()=>{let n=0;for(const i of [4,7]){const c=augAt(i);if(c)n+=CH.find(x=>x.t==='aug').v[c.r]*2}return n};
const P_hub3=hub;hub=function(){if(Array.isArray(save.eq))for(let i=0;i<save.eq.length;i++)if(i!==4&&i!==7&&augAt(i))save.eq[i]=null;P_hub3()};
const P_tc3=tChips;tChips=function(){let h=P_tc3();for(const c of save.chips)if(c.t==='aug'){const v=CH.find(x=>x.t==='aug').v[c.r];h=h.replace(new RegExp('(data-a="eq" data-v="'+c.id+'"[^>]*>(?:(?!</button>).)*?<small class="r\\d">)[^<]*(</small>)'),'$1'+RN[c.r]+' \u00b7 +'+v+' ekko-skudd (\u00d72 i rund plass) \u00b7 bare runde plasser$2')}return h};
const P_act5=act;act=function(a,v){if(a==='eq'){const c=save.chips.find(x=>x.id===+v);if(c&&c.t==='aug'){const nn=Math.max(save.slots,save.eq.length);save.eq=Array.from({length:nn},(_,k)=>save.eq[k]||null);const s=[4,7].find(i=>i<save.slots&&!save.eq[i]);if(s===undefined)return;save.eq[s]=c.id;st();hub();return}}P_act5(a,v)};
const P_start3=startChapter;startChapter=function(n){P_start3(n);run.echo=echoN();pend.length=0};
const pend=[];
function xline(a,d,w){const ax=Math.cos(a),ay=Math.sin(a);for(const e of enemies){if(e.hp<=0)continue;const dx=e.x-cx,dy=e.y-cy;if(dx*ax+dy*ay>0&&Math.abs(dx*ay-dy*ax)<e.r+w)hit(e,d)}}
const P_upd3=update;update=function(dt){P_upd3(dt);const r=run,n=r&&r.echo;if(!r)return;
if(pend.length){const G=gm(),cb=r.cb||{};for(const p of pend){p.t-=dt;if(p.t>0)continue;p.done=1;if(p.k==='b')bullets.push(p.o);else if(p.k==='g')gren.push(p.o);else if(p.k==='z'){const d=14*(1+.45*(lv('zap')-1))*G;for(const q of enemies)if(q.hp>0&&p.pts.some(s=>s.x===q.x&&s.y===q.y))hit(q,d)}else if(p.k==='l'){rings.push({beam:1,a:p.a,life:.22,c:p.c,w:p.w,xp:1});xline(p.a,16*(1+.5*(lv('laser')-1))*G*(cb.prism?1.6:1),6+lv('laser'))}else if(p.k==='s'){rings.push({beam:1,a:p.a,life:.25,c:p.c,w:4,xp:1});xline(p.a,55*(1+.6*(lv('sniper')-1))*G*(cb.rail?1.8:1),5)}}for(let i=pend.length-1;i>=0;i--)if(pend[i].done)pend.splice(i,1)}
if(!n||mode!=='play'||pend.length>600)return;
for(const b of bullets){if(b.xp)continue;b.xp=1;for(let j=1;j<=n;j++)pend.push({t:.01*j,k:'b',o:Object.assign({},b,{hit:new Set(),xp:1})})}
for(const q of gren){if(q.xp)continue;q.xp=1;for(let j=1;j<=n;j++)pend.push({t:.01*j,k:'g',o:{x:q.x,y:q.y,tx:q.tx,ty:q.ty,t:0,L:q.L,xp:1}})}
for(const q of rings){if(q.xp)continue;q.xp=1;
if(q.bolt&&q.c!=='#ffe27a'){for(let j=1;j<=n;j++)pend.push({t:.01*j,k:'z',pts:q.bolt.slice()})}
else if(q.beam&&q.c==='#ff6bd6'){for(let j=1;j<=n;j++)pend.push({t:.01*j,k:'l',a:q.a,c:q.c,w:q.w})}
else if(q.beam&&q.c==='#ffe27a'){for(let j=1;j<=n;j++)pend.push({t:.01*j,k:'s',a:q.a,c:q.c})}}
};
const P_fin3=finish;finish=function(win){const was=mode;P_fin3(win);if(win&&mode==='end'&&was!=='end'&&run&&!run.endless&&Math.random()<.08){const w=Math.random()*100,r=w<70?0:w<92?1:w<99?2:3;save.chips.push({id:save.nid++,t:'aug',r});st();const sh=$('sheet');if(sh)sh.insertAdjacentHTML('afterbegin','<div class="row" style="border-color:#ffd75e">'+svg('aug','#ffd75e')+'<div><b>Drop: Ekko-augment ('+RN[r]+')</b><small>Passer bare i de runde plassene. Hvert skudd skytes to ganger.</small></div></div>')}};
/* Evolusjoner: nytt våpen når en kombinasjon nås */
const live=()=>enemies.filter(e=>e.hp>0),rnd=(a,n)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
const EV={
storm:{n:'Stormsentrum',i:'zap',col:'#7fd8ff',p:3.2,t:'5 lyn',f:G=>{for(const e of rnd(live(),5)){hit(e,26*G);e.slow=Math.max(e.slow||0,1.2);rings.push({bolt:[{x:e.x+(Math.random()-.5)*30,y:-10},{x:e.x,y:e.y}],life:.25,c:'#7fd8ff',xp:1})}rings.push({x:cx,y:cy,r:10,max:120,life:.4,c:'#7fd8ff',xp:1})}},
cluster:{n:'Klaseregn',i:'grenade',col:'#ff8a3d',p:3.6,t:'6 granater',f:G=>{for(const e of rnd(live(),6))blastAt(e.x+(Math.random()-.5)*30,e.y+(Math.random()-.5)*30,48,16*G,.5,0,'#ff8a3d')}},
prism:{n:'Prismastråle',i:'laser',col:'#ff6bd6',p:2.6,t:'3 stråler',f:G=>{for(const e of rnd(live(),3)){const a=Math.atan2(e.y-cy,e.x-cx);rings.push({beam:1,a,life:.3,c:'#ff6bd6',w:9,xp:1});xline(a,30*G,8)}}},
squad:{n:'Luftangrep',i:'jets',col:'#ffe27a',p:2.6,t:'4 angrep',f:G=>{for(const e of rnd(live(),4))blastAt(e.x,e.y,42,22*G,0,0,'#ffe27a')}},
sing:{n:'Hendelseshorisont',i:'hole',col:'#b46bff',p:6,t:'1 sone',f:G=>{const al=live();if(!al.length)return;let best=al[0],bn=-1;for(const e of al){let k=0;for(const q of al)if(Math.hypot(q.x-e.x,q.y-e.y)<110)k++;if(k>bn){bn=k;best=e}}const bx=best.x,by=best.y;for(const q of al)if(q!==best&&Math.hypot(q.x-bx,q.y-by)<150){q.x+=(bx-q.x)*.6+(Math.random()-.5)*14;q.y+=(by-q.y)*.6+(Math.random()-.5)*14}blastAt(bx,by,100,30*G,2.2,0,'#b46bff')}},
rail:{n:'Railgun-salve',i:'sniper',col:'#fff0a0',p:3.2,t:'3 skudd',f:G=>{for(const e of live().sort((a,b)=>b.hp-a.hp).slice(0,3)){const a=Math.atan2(e.y-cy,e.x-cx);rings.push({beam:1,a,life:.3,c:'#fff0a0',w:6,xp:1});xline(a,70*G,7)}}}};
for(const k in EV)SKC['evo_'+k]=EV[k].col;
window.evoSk=id=>({id,n:EV[id.slice(4)].n+' (evo)',i:EV[id.slice(4)].i});
window.evoInfo=id=>{const e=EV[id.slice(4)];return e?[1/e.p,e.t]:[0,1]};
const P_rc=recalc;recalc=function(){const b=Object.keys(run.cb||{});P_rc();for(const k in run.cb)if(!b.includes(k)&&EV[k]&&run.evo&&!run.evo[k]){run.evo[k]=1;run.evT[k]=.6;ban('★ EVOLUSJON: '+EV[k].n.toUpperCase());snd(660,.2,.05);run.shake=10;rings.push({x:cx,y:cy,r:10,max:200,life:.6,c:EV[k].col,xp:1})}};
const P_start4=startChapter;startChapter=function(n){P_start4(n);run.evo={};run.evT={}};
const P_upd4=update;update=function(dt){P_upd4(dt);const r=run;if(!r||!r.evo||mode!=='play')return;for(const k in r.evo){r.evT[k]=(r.evT[k]===undefined?EV[k].p:r.evT[k])-dt*(r.ps.rate||1);if(r.evT[k]<=0){r.evT[k]=EV[k].p;window.__evoC='evo_'+k;try{EV[k].f(gm())}finally{window.__evoC=null}}}};
const P_draw4=draw;draw=function(){P_draw4();const r=run;if(r&&r.evo){const bar=$('sbar');for(const k in r.evo)if(!bar.querySelector('[data-evo="'+k+'"]'))bar.insertAdjacentHTML('beforeend','<div class="sb" data-evo="'+k+'" style="--c:'+EV[k].col+'">'+svg(EV[k].i,'#fff')+'<em>EVO</em></div>')}};
/* Oppgraderingsskjerm og utstyr (som i Geometry Tower) */
const ust=st=>[1,2,3].map(k=>`<b class="${k<=st?'on':''}">★</b>`).join('');
const stOf=l=>l>=5?3:l>=3?2:1;
const ust_css=document.createElement('style');ust_css.textContent='.sheet.up{background:#2a0a1299;border:0;box-shadow:none;max-width:540px;padding:8px 10px}.utitle{font:900 46px system-ui;text-align:center;color:#fff;-webkit-text-stroke:3px #3a0a14;paint-order:stroke fill;text-shadow:0 5px 0 #3a0a14;margin:6px 0 16px}.ubar{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;background:#ffffff18;padding:10px 8px 8px;border-radius:4px}.us{aspect-ratio:1;background:#3a0a14;border:2px solid #fff;display:grid;place-items:center}.us svg{width:62%;height:62%}.ust{display:flex;justify-content:center;gap:2px;background:#8c8c8c;margin-top:3px;padding:1px 0}.ust b{font-size:11px;color:#2a2a2a;line-height:1}.ust b.on{color:#ffb400}.ulv{text-align:center;color:#ffd0d4;font:800 13px system-ui;margin:10px 0 0;letter-spacing:2px}.ucards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}.uc{background:#3a0a14;border:3px solid #d89200;border-radius:4px;padding:0;text-align:center;display:flex;flex-direction:column;color:#fff;overflow:hidden}.uh{background:#d89200;color:#fff;font:900 14px system-ui;padding:8px 4px;min-height:36px;display:grid;place-items:center}.ui{width:62%;margin:12px auto;aspect-ratio:1;background:#5a1d27;display:grid;place-items:center}.ui svg{width:72%;height:72%}.ud{font:800 12.5px/1.25 system-ui;padding:0 6px 10px;min-height:62px}.uc .ust{margin:0;padding:7px 0;background:#6b2a3a;gap:6px}.uc .ust b{font-size:19px;color:#14070b}.uc .ust b.on{color:#ffb400}.eqw{display:grid;grid-template-columns:1fr 1.35fr 1fr;gap:8px;align-items:center}.eqc{display:flex;flex-direction:column;gap:8px}.eq{background:#8a2c3c;border:3px solid #d98a99;aspect-ratio:1.1;position:relative;display:grid;place-items:center;color:#fff;border-radius:2px}.eq svg{width:52%;height:52%}.eq b{position:absolute;left:6px;bottom:3px;font:900 14px system-ui}.eq small{position:absolute;right:5px;bottom:4px;font:800 10px system-ui;color:#ffd776}.eq .lbl{position:absolute;top:3px;left:6px;font:800 9px system-ui;color:#ffd0d4}.eq.max{border-color:#6fffd1}.eq.poor{opacity:.65}.eqm{text-align:center}.eqg svg{width:62%;height:auto;aspect-ratio:1}.eqs{background:#2a0a12;border:2px solid #000;color:#fff;font:900 17px system-ui;padding:6px;margin:6px 0}.upall{background:#e0a21b;color:#3a2400;font:900 15px system-ui;padding:9px 10px;border:2px solid #fff4c4;width:100%;display:block}';document.head.appendChild(ust_css);
levelUp=function(){mode='upgrade';snd(660,.12);run.opts=roll();const ids=['mg',...Object.keys(run.sk)],sl=Array.from({length:6},(_,i)=>{const id=ids[i];if(!id)return '<div><div class="us"></div><div class="ust">'+ust(0)+'</div></div>';const s=SK.find(x=>x.id===id),l=id==='mg'?mgl():lv(id);return `<div><div class="us">${svg(s.i,SKC[id])}</div><div class="ust">${ust(stOf(l))}</div></div>`}).join(''),cards=run.opts.map((o,i)=>`<button class="uc" data-a="pick" data-v="${i}"><div class="uh">${o.n}</div><div class="ui">${svg(o.i,'#fff')}</div><div class="ud">${o.d}</div><div class="ust">${ust(Math.min(3,(o.r||0)+1))}</div></button>`).join('');sheet(`<div class="utitle">Oppgrader</div><div class="ubar">${sl}</div><div class="ulv">NIVÅ ${run.lvl}</div><div class="ucards">${cards}</div>`,'up')};
const IC={atk:'mg',rate:'zap',crit:'sniper',hp:'emp',armor:'shield',regen:'plus'},nf=n=>Math.round(n).toLocaleString('nb-NO');
tLab=function(){const sl=k=>{const d=LAB.find(x=>x.k===k),l=lab(k),c=lc(d,l),mx=l>=d.m;return `<button class="eq ${mx?'max':save.coins<c?'poor':''}" data-a="lab" data-v="${k}" ${mx?'disabled':''}>${svg(IC[k],'#fff')}<span class="lbl">${d.n}</span><b>Lv.${l}</b><small>${mx?'MAKS':'◈ '+nf(c)}</small></button>`},p=pstats(),eco=['coin','xp'].map(k=>{const d=LAB.find(x=>x.k===k),l=lab(k),c=lc(d,l),mx=l>=d.m;return `<button class="card ${mx?'max':save.coins<c?'poor':''}" data-a="lab" data-v="${k}" ${mx?'disabled':''}>${svg(k,'#6fffd1')}<b>${d.n}</b><small>${d.d}</small><span class="l">NIVÅ ${l}/${d.m}</span><span class="p">${mx?'MAKS':'◈ '+nf(c)}</span></button>`}).join('');return `<section class="tab"><h2>Utstyr <i>◈ ${nf(save.coins)}</i></h2><div class="eqw"><div class="eqc">${['atk','rate','crit'].map(sl).join('')}</div><div class="eqm"><div class="eqg">${svg('mg','#fff')}</div><div class="eqs">ATK ${nf(p.dmg*1000)}</div><div class="eqs">HP ${nf(p.hp)}</div><button class="upall" data-a="laball">Oppgrader alle ⬆</button></div><div class="eqc">${['hp','armor','regen'].map(sl).join('')}</div></div><div class="grid2" style="margin-top:12px">${eco}</div></section>`};
const P_act6=act;act=function(a,v){if(a==='laball'){for(const k of ['atk','rate','crit','hp','armor','regen','coin','xp']){const d=LAB.find(x=>x.k===k),l=lab(k),c=lc(d,l);if(d&&l<d.m&&save.coins>=c){save.coins-=c;save.lab[k]=l+1}}st();ach();hub();return}P_act6(a,v)};
window.__gtc={sync:cloudSync,mkSet,hsh,mkGet,MY,M};
})();
