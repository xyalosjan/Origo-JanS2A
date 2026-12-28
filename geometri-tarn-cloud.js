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
const zmq=matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)'),zst=document.createElement('style');zst.textContent='@media(min-width:900px) and (hover:hover) and (pointer:fine){#stage{max-width:720px}#gtL{right:calc(50% + 372px)}#gtR{left:calc(50% + 372px)}#gtL,#gtR{width:min(340px,calc(50vw - 396px))}}@media(min-width:900px) and (hover:hover) and (pointer:fine) and (max-width:1100px){#gtL,#gtR{display:none!important}}';document.head.appendChild(zst);
function fit(){const r=$('stage').getBoundingClientRect();if(!r.width)return;const pc=zmq.matches,z=pc?.8:1,d=Math.min(devicePixelRatio||1,2);W=r.width/z;H=r.height/z;cv.width=r.width*d;cv.height=r.height*d;g.setTransform(d*z,0,0,d*z,0,0);cx=W/2;cy=H*(pc?.56:.5)}
if(window.ResizeObserver)new ResizeObserver(fit).observe($('stage'));
if(zmq.addEventListener)zmq.addEventListener('change',fit);
cv.addEventListener('pointerdown',e=>{if(mode!=='play'||paused||!run)return;e.stopImmediatePropagation();const b=cv.getBoundingClientRect(),k=W/b.width,x=(e.clientX-b.left)*k,y=(e.clientY-b.top)*k;target=enemies.filter(v=>Math.hypot(v.x-x,v.y-y)<v.r+28).sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y))[0]||null},true);
const P_upd=update;update=function(dt){const r=run;if(r&&r.t&&r.ps&&r.ps.rate>1){const x=dt*(r.ps.rate-1);for(const k in r.t)if(k!=='mg')r.t[k]-=x}P_upd(dt)};
window.__gtc={sync:cloudSync,mkSet,hsh,mkGet};
})();
