(function(){
if(!window.S2A)return;
var last=localStorage.getItem('s2a_save');
function clean(){Array.prototype.slice.call($('start').querySelectorAll('button')).forEach(function(x){if(x.id!=='cloudCont')x.remove();});}
function mk(sd){
var old=document.getElementById('cloudCont');if(old)old.remove();
var b=document.createElement('button');b.id='cloudCont';b.className='btn';
b.style.cssText='margin-top:12px;font-size:20px;border-color:#ff7a1a';
b.textContent='FORTSETT LAGRET SPILL (frist '+sd.deadline+')';
b.onclick=function(e){e.stopPropagation();st=Object.assign(newState(),sd,{duel:false,busy:false,seated:false,falling:false,over:false});floorM.visible=true;rebuildDesk();drawStore();hud();drawScreen();toast('Spillet er lastet.',2500);$('start').onclick();};
$('start').appendChild(b);
}
async function pull(){
var cc=document.getElementById('cloudCont');
if(!S2A.user){if(cc)cc.remove();return;}
var d=await S2A.load('roguelike3d');
var lt=+localStorage.getItem('s2a_save_t')||0;
if(d){
if(d.hi>hi())localStorage.setItem('s2a_hi',d.hi);
if(d.save&&(d.t||0)>=lt){
localStorage.setItem('s2a_save',JSON.stringify(d.save));
localStorage.setItem('s2a_save_t',String(d.t||0));
last=JSON.stringify(d.save);
clean();mk(d.save);return;
}
if(d.save===null&&(d.t||0)>=lt){
localStorage.removeItem('s2a_save');last=null;clean();return;
}
}
last=null;
}
S2A.onChange(pull);
setInterval(function(){
var cur=localStorage.getItem('s2a_save');
if(cur===last)return;
last=cur;
var t=Date.now();
localStorage.setItem('s2a_save_t',String(t));
if(S2A.user)S2A.save('roguelike3d',{hi:hi(),save:cur?JSON.parse(cur):null,t:t});
},5000);
})();

(function(){
if(typeof st==='undefined'||typeof things==='undefined')return;
const CFG={startCoins:2,debt1:15,lever:[2,4,7,11,17,26,38],loans:[[10,2],[15,3],[25,5]]};
const TUT_KEY='s2a3d_tutdone';
const leverCost=()=>CFG.lever[st.deadline-1]||Math.round(38*Math.pow(1.4,st.deadline-7));
const needPay=()=>st.paidRound===false&&st.spinNo===0&&st.spinsLeft>0&&!st.final;
const tutOn=()=>!!st&&!st.tutDone&&st.deadline===1&&!st.duel&&!st.over;

const css=document.createElement('style');
css.textContent=`
#tut{position:fixed;top:8px;left:50%;transform:translateX(-50%);width:min(560px,44vw);z-index:31;background:rgba(0,0,0,.9);border:3px solid #ffd24a;padding:10px 14px;font:bold 15px 'Courier New',monospace;color:#fff;line-height:1.45;display:none;pointer-events:none}
#tut b{color:#ffd24a}#tut small{display:block;color:#8a7a60;margin-top:4px;font-size:12px}
@keyframes tglow{0%,100%{box-shadow:0 0 0 0 rgba(255,210,74,0)}50%{box-shadow:0 0 18px 6px rgba(255,210,74,.85)}}
.tuthi{animation:tglow 1s infinite;border-color:#ffd24a!important}
#phhead{position:absolute;left:30%;right:5%;top:33%;font:22px Impact,'Arial Narrow',sans-serif;letter-spacing:3px;color:#ffb347}
.phc{padding-bottom:36px!important}
.phc .rar{position:absolute;left:16px;bottom:10px;font-size:13px;letter-spacing:2px}
.phc.r-U{border-color:#2f6a2f}.phc.r-R{border-color:#2a5a8a}.phc.r-L{border-color:#8a6a10}.phc.r-D{border-color:#8a1a10}
`;
document.head.appendChild(css);

scene.children.slice().forEach(o=>{
 if(!o.isMesh||!o.geometry||o.geometry.type!=='BoxGeometry')return;
 const p=o.position,h=(x,y,z)=>Math.abs(p.x-x)<.01&&Math.abs(p.y-y)<.01&&Math.abs(p.z-z)<.01;
 if(h(0,.45,-1.6)||h(0,.85,-1.9)||h(-.25,.22,-1.35)||h(.25,.22,-1.35))scene.remove(o);
});

function spawn(){camera.position.set(0,1.6,4.0);yaw=0;pitch=0;}
spawn();
const _nr=newRun;newRun=function(){_nr();spawn();};

nearest=function(){
 let b=null,bs=.82;
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 for(const t of things){
  const dx=t.p.x-camera.position.x,dz=t.p.z-camera.position.z,d=Math.hypot(dx,dz);
  if(d>2.4)continue;
  const dot=d<.05?1:(dx*fx+dz*fz)/d;
  if(dot>bs){bs=dot;b=t;}
 }
 return b;
};

function fresh(s){s.coins=CFG.startCoins;s.debt=CFG.debt1;s.paidRound=false;s.loan=0;s.phonePending=true;s.tutStep='phone';s.tutDone=!!localStorage.getItem(TUT_KEY);}
const _ns=newState;newState=function(){const s=_ns();fresh(s);return s;};
if(st.deadline===1&&st.round===1&&st.spinNo===0&&st.paid===0&&st.charms.length===0){fresh(st);hud();}

const _ev=evaluate;
evaluate=function(res){const r=_ev(res);if(r.jackpot&&(st.jp||1)>1){r.total+=symVal(res[0])*10*((st.jp||1)-1);}return r;};

const _er=window.endRound;
window.endRound=function(){const r=st.round,d=st.deadline;_er();if(st.round>r||st.deadline>d)st.paidRound=false;};
const _cd=window.clearDeadline;
window.clearDeadline=function(){_cd();st.paidRound=false;};

function openLever(){
 const more=st.spinsLeft,fewer=Math.max(2,Math.round(more*3/7)),c=leverCost();
 panel(`<h2 style='color:#ffb347'>START RUNDE ${st.round}/3</h2><p>Å trekke i spaken koster mynter hver runde.<br>Du har <b>${st.coins}</b> 🪙 · pris <b>${c}</b> 🪙.<br><span style='font-size:13px;color:#b8a98a'>Flere spinn = flere sjanser til gevinst. Færre spinn = like billig, men du får 3 bonusbilletter til butikken.</span></p><div id='lv'></div><button class='btn' id='cl'>Lukk (Esc)</button>`);
 const opts=[
  {t:more+' SPINN',d:'Koster '+c+' 🪙. Flest sjanser til mynter.',cost:c,n:more,tk:0,hi:true},
  {t:fewer+' SPINN + 3 🎟️',d:'Koster '+c+' 🪙. Færre spinn, men 3 bonusbilletter.',cost:c,n:fewer,tk:3}
 ];
 if(st.coins<c)opts.push({t:'NØDSPINN: 1 SPINN',d:'Gratis, fordi du ikke har råd til spaken.'+(st.phonePending?' Tips: ring telefonen og ta et lån i stedet.':''),cost:0,n:1,tk:0});
 opts.forEach(o=>{
  const d=document.createElement('div');d.className='card'+(o.hi&&tutOn()?' tuthi':'');
  d.innerHTML=`<b>${o.t}</b><br><span style='font-size:13px;color:#b8a98a'>${o.d}</span><br>`;
  const b=document.createElement('button');b.className='btn';b.textContent=o.cost?('Betal '+o.cost+' 🪙'):'Ta nødspinn';b.disabled=st.coins<o.cost;
  b.onclick=()=>{st.coins-=o.cost;st.spinsLeft=o.n;st.tickets+=o.tk;st.paidRound=true;sfx.coin();hud();drawScreen();closePanel();toast('Trekk i spaken! ('+o.n+' spinn)',2500);};
  d.appendChild(b);$('lv').appendChild(d);
 });
 $('cl').onclick=()=>closePanel();
}
const _pull=pull;
pull=async function(){
 if(st.busy||st.duel||st.over||st.falling||panelOpen())return;
 if(needPay()){openLever();return;}
 return _pull();
};
things[0].t=()=>needPay()?'E: Start runde '+st.round+' (koster '+leverCost()+' 🪙)':(st.spinsLeft>0?'E: Trekk i spaken ('+st.spinsLeft+' spinn igjen)':'Ingen spinn igjen');

let myPhone=false,phT=null,offers=[];
const ph=$('phone');
const head=document.createElement('div');head.id='phhead';ph.appendChild(head);
window.panelOpen=function(){return $('panel').style.display==='flex'||myPhone;};
const RC={C:'#9aa48a',U:'#6ad46a',R:'#5aa8ff',L:'#ffd24a',D:'#ff4a3a'};
const RN={C:'VANLIG',U:'UVANLIG',R:'SJELDEN',L:'LEGENDARISK',D:'RISIKO'};
function drawPh(){const g=$('phcv').getContext('2d');g.clearRect(0,0,64,120);g.save();g.translate(32,60);g.rotate(-.32);g.translate(-32,-60);g.fillStyle='#d8261c';g.fillRect(24,10,16,100);g.fillStyle='#a81410';g.fillRect(14,4,36,22);g.fillRect(14,94,36,22);g.fillStyle='#ff6a50';g.fillRect(27,28,3,64);g.fillRect(17,7,30,3);g.fillRect(17,97,30,3);for(let i=0;i<260;i++){g.fillStyle=Math.random()<.5?'rgba(255,140,90,.55)':'rgba(70,6,4,.55)';g.fillRect(14+Math.floor(Math.random()*36),4+Math.floor(Math.random()*112),2,2);}g.restore();}
function mumble(){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(rnd(85,150),t);o.frequency.linearRampToValueAtTime(rnd(80,170),t+.08);f.type='bandpass';f.frequency.value=rnd(350,1400);f.Q.value=6;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(f);f.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.1);}catch(e){}}
function say(txt){const el=$('phsay');el.textContent='';el.style.fontSize=txt.length>110?'24px':'30px';let i=0;clearInterval(phT);phT=setInterval(()=>{if(i>=txt.length){clearInterval(phT);return;}const ch=txt[i++];el.textContent+=ch;if(/[A-Za-zÆØÅæøå]/.test(ch)&&Math.random()<.8)mumble();},32);}
const greet=()=>['Noe nytt?','Går det bra?','Hvordan går det?','Er det noe du vil snakke om?','Hva skjer?'][Math.floor(Math.random()*5)]+' Jeg har noen tilbud til deg. Velg ett av dem.';
function freeCharm(){const p=CHARMS.filter(c=>!owns(c.id));if(!p.length){st.tickets+=2;toast('Ingen flere sjarmer – +2 billetter');return;}const c=p[Math.floor(Math.random()*p.length)];if(st.charms.length<ACTIVE_MAX)st.charms.push(c.id);else st.stash.push(c.id);rebuildDesk();toast('Gratis sjarm: '+c.n);}
function loanOpt(i,hi){const c=CFG.loans[i][0],f=CFG.loans[i][1];return{t:['LITE LÅN','MIDDELS LÅN','STORT LÅN'][i],d:'+'+c+' 🪙 med en gang. Gjelden din øker med '+(c+f)+' ('+f+' i rente). Betal i minibanken, ellers faller du i gropen!',ic:'🏦',r:'D',hi:!!hi,f:()=>{st.coins+=c;st.debt+=c+f;st.loan=(st.loan||0)+c;}};}
function pool(){return[
 {t:'KAN JEG LÅNE LITT GRØNT?',d:'+5 billetter.',ic:'🎟️',r:'C',f:()=>{st.tickets+=5;}},
 {t:'JEG KAN IKKE GI OPP NÅ!',d:'Jackpot-gevinsten dobles for alltid.',ic:'💎',r:'C',f:()=>{st.jp=(st.jp||1)*2;}},
 {t:'KJÆRE DAGBOK...',d:'+1 valg her på telefonen, for alltid.',ic:'📖',r:'U',f:()=>{st.opts=(st.opts||0)+1;}},
 {t:'KAN DU KJØPE MEG ENERGIDRIKK?',d:'+1 spinn per runde, for alltid.',ic:'⚡',r:'C',f:()=>{st.sb=(st.sb||0)+1;}},
 {t:'JEG TENKER PÅ STRATEGIER!',d:'Rader betaler +1 mer.',ic:'▤',r:'U',f:()=>{st.pm.row++;}},
 {t:'JEG TENKER PÅ STRATEGIER!',d:'Kolonner betaler +1 mer.',ic:'▥',r:'U',f:()=>{st.pm.col++;}},
 {t:'JEG TENKER PÅ STRATEGIER!',d:'Diagonaler betaler +1 mer.',ic:'◢',r:'U',f:()=>{st.pm.diag++;}},
 {t:'JEG HAR INVESTERT LITT!',d:'+5 % rente.',ic:'📈',r:'R',f:()=>{st.rb=(st.rb||0)+.05;}},
 {t:'NOEN SKYLDTE MEG PENGER!',d:'+20 mynter.',ic:'🪙',r:'C',f:()=>{st.coins+=20;}},
 {t:'SKAL VI HANDLE?',d:'Gratis tilfeldig sjarm.',ic:'🍀',r:'R',f:freeCharm},
 {t:'JEG SNAKKET MED BANKEN!',d:'Gjelden synker 10 %.',ic:'📉',r:'R',f:()=>{st.debt=Math.max(0,Math.round(st.debt*.9));}}
];}
function rollOffers(){const n=3+(st.opts||0),p=pool().concat([loanOpt(Math.floor(Math.random()*3))]).sort(()=>Math.random()-.5),out=[];for(const u of p){if(out.length<n&&!out.some(o=>o.d===u.d))out.push(u);}return out;}
const tutPhone=()=>tutOn()&&!(st.loan>0);
function renderCards(tp){
 const box=$('phcards');box.innerHTML='';
 head.textContent=tp?'VELG ETT AV 3 LÅN ▼  (du må låne for å komme i gang)':'VELG 1 AV '+offers.length+' TILBUD ▼   (reroll: 1 🎟️ gir nye)';
 offers.forEach(u=>{const d=document.createElement('div');d.className='phc r-'+u.r+(u.hi?' tuthi':'');
  d.innerHTML=`<span class='ic'>${u.ic}</span><h4>${u.t}</h4><p>${u.d}</p><span class='rar' style='color:${RC[u.r]}'>${RN[u.r]}</span>`;
  d.onclick=()=>{u.f();st.phonePending=false;sfx.buy();closePhone();hud();drawStore();toast(u.d,3500);};
  box.appendChild(d);});
 $('phre').textContent='REROLL (-1 🎟️)';$('phre').disabled=st.tickets<1;
}
function openPhone(){
 myPhone=true;if(document.pointerLockElement)document.exitPointerLock();
 ph.style.display='block';drawPh();sfx.ring();
 const tp=tutPhone();
 offers=tp?[loanOpt(0),loanOpt(1,true),loanOpt(2)]:rollOffers();
 $('phbye').style.display=tp?'none':'';$('phre').style.display=tp?'none':'';
 renderCards(tp);
 say(tp?'Hei der! Du er blakk, ikke sant? Du kan ikke engang starte spilleautomaten. Jeg kan låne deg mynter, men du MÅ betale tilbake med rente i minibanken før runde 3 er over. Gjør du ikke det, faller du i gropen. Velg et lån!':greet());
}
function closePhone(){myPhone=false;ph.style.display='none';clearInterval(phT);}
window.usePhone=function(){
 if(st.busy||st.duel||st.over||panelOpen())return;
 if(!st.phonePending){sfx.no();toast('Telefonen er stille.');return;}
 openPhone();
};
$('phre').onclick=()=>{if(st.tickets<1)return;st.tickets--;sfx.click();hud();offers=rollOffers();renderCards(false);say(greet());};
$('phbye').onclick=()=>{st.phoneSnooze=Date.now()+30000;closePhone();};

const tutEl=document.createElement('div');tutEl.id='tut';document.body.appendChild(tutEl);
function mkArrow(){const c=document.createElement('canvas');c.width=64;c.height=96;const g=c.getContext('2d');g.fillStyle='#ffd24a';g.strokeStyle='#000';g.lineWidth=5;g.beginPath();g.moveTo(20,4);g.lineTo(44,4);g.lineTo(44,48);g.lineTo(58,48);g.lineTo(32,92);g.lineTo(6,48);g.lineTo(20,48);g.closePath();g.stroke();g.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false}));s.scale.set(.3,.45,1);s.renderOrder=999;s.visible=false;scene.add(s);return s;}
const arrow=mkArrow();let arrowBase=null;
function stepNow(){
 let s=st.tutStep||'phone';
 if(s==='phone'&&st.loan>0)s='lever';
 if(s==='lever'&&st.paidRound!==false)s='spin';
 if(s==='spin'&&(st.round>1||st.final))s='atm';
 if(s==='atm'&&st.paid>0)s='shop';
 if(s==='shop'){const open=$('panel').style.display==='flex'&&$('panel').textContent.indexOf('BUTIKKEN')>=0;if(open)st.shopSeen=true;else if(st.shopSeen||st.charms.length+st.stash.length>0)s='end';}
 return s;
}
function tutText(s){
 if(s==='phone')return['1/5 · TELEFONEN RINGER','Du er blakk og kan ikke starte spillet. Gå til den <b>røde telefonen</b> på høyre vegg (pila), se på den og trykk <b>E</b>. Velg et <b>lån</b>. Lånet må betales tilbake med rente.'];
 if(s==='lever')return['2/5 · SPILLEAUTOMATEN','Gå til <b>spilleautomaten</b> (pila), se på den og trykk <b>E</b>. Hver runde koster mynter å starte. Velg hvor mange <b>spinn</b> du vil ha.'];
 if(s==='spin')return['3/5 · SPINN!','Se på automaten og trykk <b>E</b> for hvert spinn ('+st.spinsLeft+' igjen). <b>3 like på en linje</b> (rad, kolonne eller diagonal) gir mynter. Tabellene på bakveggen viser hva symbolene er verdt. Se opp for hodeskallene (Buck)!'];
 if(s==='atm')return['4/5 · MINIBANKEN','Runde 1 er ferdig! Gå til <b>Minibanken</b> (pila), se på den og trykk <b>E</b> for å betale inn mynter. Du må betale <b>all gjeld ('+Math.max(0,st.debt-st.paid)+')</b> før runde 3 er over, ellers faller du i gropen!'];
 return['5/5 · BUTIKKEN','Billetter 🎟️ kjøper <b>sjarmer</b> som gir bonuser. Gå til <b>butikken</b> (pila), se på den og trykk <b>E</b>. Lukk med <b>Esc</b> når du er ferdig.'];
}
function tutPos(s){const _r=tutPos0(s);return window.CZ?[_r[0],_r[1],CZ(_r[2])]:_r;}
function tutPos0(s){
 if(s==='phone')return[2.35,2.15,2.0];
 if(s==='lever'||s==='spin')return[-1.7,2.2,-1.9];
 if(s==='atm')return[-1.6,2.5,2.5];
 return[1.6,2.6,-3.0];
}
function endTut(skip){
 st.tutDone=true;try{localStorage.setItem(TUT_KEY,'1');}catch(e){}
 tutEl.style.display='none';arrow.visible=false;arrowBase=null;
 if(!skip)toast('Tutorial ferdig! Nå styrer du selv. Betal all gjeld før runde 3 er over.',5000);
}
function tick(){
 if(!st)return;
 if(!st.tutDone&&st.deadline>1){endTut(true);return;}
 if(!tutOn()){tutEl.style.display='none';arrow.visible=false;return;}
 const s=stepNow();st.tutStep=s;
 if(s==='end'){endTut(false);return;}
 const T=tutText(s);tutEl.innerHTML='<b>'+T[0]+'</b><br>'+T[1]+'<small>T = hopp over tutorial</small>';
 const shown=$('start').style.display==='none';
 tutEl.style.display=shown?'block':'none';
 arrowBase=tutPos(s);arrow.visible=shown&&!myPhone&&$('panel').style.display!=='flex';
}
setInterval(tick,150);
setInterval(()=>{if(arrowBase&&arrow.visible){arrow.position.set(arrowBase[0],arrowBase[1]+Math.sin(Date.now()/180)*.08,arrowBase[2]);const k=1+Math.sin(Date.now()/150)*.1;arrow.scale.set(.3*k,.45*k,1);}},33);
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&myPhone&&!tutPhone()){st.phoneSnooze=Date.now()+30000;closePhone();}
 if(e.code==='KeyT'&&tutOn()&&!panelOpen())endTut(true);
});
})();
