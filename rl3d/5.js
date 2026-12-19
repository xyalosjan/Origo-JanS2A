(function(){
const css=document.createElement('style');
css.textContent=`
#hud,#debt{background:#000;border:0;padding:6px 16px;font-family:Impact,'Arial Narrow',sans-serif;letter-spacing:2px;color:#fff}
#hud{font-size:34px;line-height:1.1}#debt{font-size:34px;line-height:1.1;text-align:right}
#hud small,#debt small{font-size:14px;color:#ff9a3a;letter-spacing:1px;display:block;font-family:'Courier New',monospace;font-weight:bold}
.btn{background:#000;border:3px solid #000;color:#fff;font-family:Impact,'Arial Narrow',sans-serif;letter-spacing:1px;font-size:17px}
.btn:hover:not(:disabled){border-color:#ff7a1a;color:#ff9a3a}
.card{background:#000;border-color:#ff7a1a}
#phone{position:fixed;inset:0;background:rgba(0,0,0,.84);display:none;font-family:Impact,'Arial Narrow',sans-serif;color:#fff;z-index:30}
#phone canvas{position:absolute;left:3%;top:10%;height:80%;image-rendering:pixelated}
#phsay{position:absolute;left:30%;right:5%;top:10%;height:22%;background:#000;padding:22px;font-size:34px;letter-spacing:3px;box-sizing:border-box;overflow:hidden}
#phcards{position:absolute;left:30%;right:5%;top:38%;display:flex;gap:14px}
.phc{flex:1;background:#000;border:4px solid #000;padding:16px;min-height:220px;cursor:pointer;position:relative}
.phc:hover{border-color:#ff7a1a}
.phc h4{margin:0 0 12px;color:#ff9a3a;font-size:21px;letter-spacing:2px;font-weight:normal;padding-right:44px}
.phc p{margin:0;font-size:21px;letter-spacing:2px}
.phc .ic{position:absolute;right:12px;top:10px;font-size:34px}
#phbtn{position:absolute;right:5%;bottom:7%;display:flex;gap:14px}
#winamt{position:fixed;top:4%;left:50%;transform:translateX(-50%);background:#000;color:#fff;font:bold 60px Impact,'Arial Narrow',sans-serif;padding:4px 40px;letter-spacing:5px;display:none;z-index:20;pointer-events:none;white-space:nowrap}
#winamt.pop{animation:pop .45s ease-out}
@keyframes starfall{from{transform:translateY(-12vh) rotate(0)}to{transform:translateY(112vh) rotate(540deg)}}
.star{position:fixed;top:0;z-index:19;pointer-events:none;animation:starfall linear forwards}
#banner{font-size:100px;-webkit-text-stroke:7px #ff2bd6;paint-order:stroke fill;color:#ffe600!important;font-family:Impact,'Arial Narrow',sans-serif;z-index:21}
`;
document.head.appendChild(css);
const ph=document.createElement('div');ph.id='phone';
ph.innerHTML='<canvas id="phcv" width="64" height="120"></canvas><div id="phsay"></div><div id="phcards"></div><div id="phbtn"><button class="btn" id="phre"></button><button class="btn" id="phbye" style="color:#ff9a3a">\u00abKOM STRAKS TILBAKE\u00bb</button></div>';
document.body.appendChild(ph);
let phoneOpen=false,phTimer=null;
window.panelOpen=function(){return $('panel').style.display==='flex'||phoneOpen;};

function drawPhone(){const c=$('phcv'),g=c.getContext('2d');g.clearRect(0,0,64,120);g.save();g.translate(32,60);g.rotate(-.32);g.translate(-32,-60);
 g.fillStyle='#d8261c';g.fillRect(24,10,16,100);
 g.fillStyle='#a81410';g.fillRect(14,4,36,22);g.fillRect(14,94,36,22);
 g.fillStyle='#ff6a50';g.fillRect(27,28,3,64);g.fillRect(17,7,30,3);g.fillRect(17,97,30,3);
 g.fillStyle='#1a0808';for(let i=0;i<9;i++){g.fillRect(20+(i%3)*8,12+Math.floor(i/3)*4,2,2);g.fillRect(20+(i%3)*8,100+Math.floor(i/3)*4,2,2);}
 for(let i=0;i<260;i++){g.fillStyle=Math.random()<.5?'rgba(255,140,90,.55)':'rgba(70,6,4,.55)';g.fillRect(14+Math.floor(Math.random()*36),4+Math.floor(Math.random()*112),2,2);}
 g.restore();}
function mumble(){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(rnd(85,150),t);o.frequency.linearRampToValueAtTime(rnd(80,170),t+.08);f.type='bandpass';f.frequency.value=rnd(350,1400);f.Q.value=6;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(f);f.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.1);}catch(e){}}
function gibberish(){const S=['MRR','HGH','BLO','VRR','NNH','GHA','KRR','MM','HRM','OOH','BLA','ZZH','GRU','FWA','DRR'];const n=4+Math.floor(Math.random()*4);const o=[];for(let i=0;i<n;i++){let w=S[Math.floor(Math.random()*S.length)];if(Math.random()<.6)w+=S[Math.floor(Math.random()*S.length)].toLowerCase();o.push(w.toUpperCase());}return o.join(' ')+(Math.random()<.5?'...':'?');}
function speak(){const el=$('phsay'),txt=gibberish();let i=0;el.textContent='';clearInterval(phTimer);
 phTimer=setInterval(()=>{if(i>=txt.length){clearInterval(phTimer);return;}const ch=txt[i++];el.textContent+=ch;if(/[A-Za-z]/.test(ch)&&Math.random()<.85)mumble();if(Math.random()<.08)noise(.04,.02);},48);}
function freeCharm(){const p=CHARMS.filter(c=>!owns(c.id));if(!p.length){st.tickets+=2;toast('Ingen flere sjarmer \u2013 +2 billetter');return;}const c=p[Math.floor(Math.random()*p.length)];if(st.charms.length<ACTIVE_MAX)st.charms.push(c.id);else st.stash.push(c.id);rebuildDesk();toast('Gratis sjarm: '+c.n);}
const UP=[
 {t:'KAN DU KJ\u00d8PE MEG ENERGIDRIKK?',d:'+1 spinn per runde, for alltid.',ic:'\u26a1',f:()=>{st.sb=(st.sb||0)+1;}},
 {t:'JEG TENKER P\u00c5 STRATEGIER!',d:'Rader betaler +1 mer.',ic:'\u25a4',f:()=>{st.pm.row++;}},
 {t:'JEG TENKER P\u00c5 STRATEGIER!',d:'Kolonner betaler +1 mer.',ic:'\u25a5',f:()=>{st.pm.col++;}},
 {t:'JEG TENKER P\u00c5 STRATEGIER!',d:'Diagonaler betaler +1 mer.',ic:'\u25e2',f:()=>{st.pm.diag++;}},
 {t:'JEG HAR INVESTERT LITT!',d:'+5 % rente.',ic:'\ud83d\udcc8',f:()=>{st.rb=(st.rb||0)+.05;}},
 {t:'JEG FANT NOEN BILLETTER!',d:'+3 billetter.',ic:'\ud83c\udf9f\ufe0f',f:()=>{st.tickets+=3;}},
 {t:'NOEN SKYLDTE MEG PENGER!',d:'+20 mynter.',ic:'\ud83e\ude99',f:()=>{st.coins+=20;}},
 {t:'SKAL VI HANDLE?',d:'Gratis tilfeldig sjarm.',ic:'\ud83c\udf40',f:freeCharm},
 {t:'JEG SNAKKET MED BANKEN!',d:'Gjelden synker 10 %.',ic:'\ud83d\udcc9',f:()=>{st.debt=Math.max(0,Math.round(st.debt*.9));}}
];
function rollOffers(){const p=UP.slice().sort(()=>Math.random()-.5),out=[];for(const u of p){if(out.length<3&&!out.some(o=>o.t===u.t))out.push(u);}return out;}
function renderPhone(){const box=$('phcards');box.innerHTML='';rollOffers().forEach(u=>{const d=document.createElement('div');d.className='phc';d.innerHTML='<span class="ic">'+u.ic+'</span><h4>'+u.t+'</h4><p>'+u.d+'</p>';
  d.onclick=()=>{u.f();st.phonePending=false;sfx.buy();hidePhone();hud();drawStore();toast(u.d,2600);};box.appendChild(d);});
 $('phre').textContent='REROLL (-1 \ud83c\udf9f\ufe0f)';$('phre').disabled=st.tickets<1;}
function showPhone(){phoneOpen=true;if(document.pointerLockElement)document.exitPointerLock();ph.style.display='block';drawPhone();renderPhone();speak();sfx.ring();}
function hidePhone(){phoneOpen=false;ph.style.display='none';clearInterval(phTimer);}
$('phre').onclick=()=>{if(st.tickets<1)return;st.tickets--;sfx.click();hud();renderPhone();speak();};
$('phbye').onclick=()=>{st.phoneSnooze=Date.now()+30000;hidePhone();};
window.usePhone=function(){if(st.busy||st.duel||st.over||panelOpen())return;if(!st.phonePending){sfx.no();toast('Telefonen er stille.');return;}showPhone();};
things[4].t=()=>st.phonePending?'E: Ta telefonen (den ringer!)':'Telefonen er stille';

const tkG=grp(-2.15,0,.6,Math.PI/2);
box(.9,1.5,.55,M(metal('#5a4a2a')),0,.75,0,tkG);box(.7,.45,.06,L(0x0a0a0a),0,1.2,.29,tkG);box(.5,.1,.06,L(0x222222),0,.7,.29,tkG);box(.4,.22,.05,L(0x000000),0,.35,.29,tkG);
const tkS=canvasPlane(.62,.36,128,72,0,1.2,.33,0,tkG);
const tkL=label('BILLETTER','#ffb347',1.2);tkL.position.set(-1.7,1.85,.6);
const tkLight=new THREE.PointLight(0xffb347,2.5,3.5,2);tkLight.position.set(-1.4,1.5,.6);scene.add(tkLight);
const bnS=canvasPlane(1.1,.55,176,88,-2.46,2.35,.6,Math.PI/2);
const priceT=()=>10+3*(st.tb||0);
function drawTk(){const g=tkS.c.getContext('2d');g.fillStyle='#120a02';g.fillRect(0,0,128,72);g.fillStyle='#ffb347';g.font='bold 14px Courier New';g.textAlign='center';g.fillText('1 BILLETT',64,26);g.font='bold 22px Courier New';g.fillText(priceT()+' \u03a6',64,54);tkS.t.needsUpdate=true;
 const h=bnS.c.getContext('2d');h.fillStyle='#050505';h.fillRect(0,0,176,88);h.strokeStyle='#ff7a1a';h.lineWidth=3;h.strokeRect(2,2,172,84);h.fillStyle='#ff9a3a';h.font='bold 13px Courier New';h.textAlign='center';h.fillText('FRISTBONUS',88,22);h.fillStyle='#fff';h.font='bold 15px Courier New';h.fillText('10 \u03a6',88,44);h.fillText('+'+(3+4*Math.max(0,3-st.round))+' BILLETTER',88,66);bnS.t.needsUpdate=true;}
things.push({p:new THREE.Vector3(-1.6,1.2,.6),t:()=>'E: Kj\u00f8p billett ('+priceT()+' mynter)',a:()=>{if(st.busy||st.duel||st.over||panelOpen())return;const p=priceT();if(st.coins<p){sfx.no();toast('Du trenger '+p+' mynter.');return;}st.coins-=p;st.tickets++;st.tb=(st.tb||0)+1;sfx.coin();toast('+1 billett',1600);hud();}});

const rS=canvasPlane(.7,.95,112,152,2.46,1.9,-4.15,-Math.PI/2);
{const g=rS.c.getContext('2d');g.fillStyle='#b9a37a';g.fillRect(0,0,112,152);g.strokeStyle='#5a4a2a';g.lineWidth=3;g.strokeRect(3,3,106,146);g.fillStyle='#3a2a14';g.font='bold 16px Courier New';g.textAlign='center';g.fillText('RARITET',56,26);
 [['Vanlig','#6c7a62'],['Uvanlig','#2f9e2f'],['Sjelden','#1d6fa5'],['Legendarisk','#c8861a'],['Mystisk','#a03ad0']].forEach((r,i)=>{g.fillStyle=r[1];g.fillRect(14,40+i*22,10,10);g.font='bold 13px Courier New';g.textAlign='left';g.fillText(r[0],30,50+i*22);});rS.t.needsUpdate=true;}
const lcl=label('LYKKESJARMER','#e8c87a',1.5);lcl.position.set(1.8,2.85,-3.0);
const grf=label('IKKE SVAR ETTER 666','#b02a1a',2.2);grf.position.set(2.4,2.7,.9);
const cam=grp(2.3,3.0,-4.7,-Math.PI/2+.4);box(.3,.18,.45,L(0x2a2a2a),0,0,0,cam);box(.1,.1,.2,B(0xff1010),0,0,.3,cam);
const tube=new THREE.PointLight(0xdfffe0,5,7,2);tube.position.set(0,3.2,-3.4);scene.add(tube);box(1.4,.08,.3,B(0xf4fff0),0,3.36,-3.4);
for(let i=0;i<2;i++){const bt=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.3,8),L(0x7a3a12));bt.position.set(-1.7+i*.18,.15,-.4);scene.add(bt);const nk=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,.12,8),L(0x7a3a12));nk.position.set(-1.7+i*.18,.36,-.4);scene.add(nk);}
const shG=grp(2.35,0,-1.9,-Math.PI/2);[-.45,.45].forEach(x=>box(.06,1.8,.06,M(metal('#3a4a3a')),x,.9,0,shG));[.55,1.1,1.65].forEach(y=>box(1.0,.05,.4,M(metal('#3a4a3a')),0,y,0,shG));
box(.2,.25,.2,L(0xb8862b),-.25,.7,0,shG);box(.15,.2,.15,L(0xc8c8b8),.2,.68,0,shG);box(.25,.18,.25,L(0x8a3a1a),.1,1.23,0,shG);box(.22,.3,.18,L(0x4a6a3a),-.25,1.28,0,shG);

const _h0=window.hud;
window.hud=function(){
 if(st.duel&&D){$('hud').innerHTML=duelHudHTML();}
 else{$('hud').innerHTML='<span style="color:#ffb000">\u03a6</span> '+st.coins+'<small>SPINN IGJEN: '+st.spinsLeft+' \u00b7 RENTE '+Math.round((rate()+(st.rb||0))*100)+'%</small>';}
 $('debt').innerHTML=st.tickets+' <span style="color:#8bd43a">\u2618</span><small>FRIST '+st.deadline+' \u00b7 RUNDE '+Math.min(st.round,3)+'/3 \u00b7 GJELD '+Math.max(0,st.debt-st.paid)+'</small>';
 drawATM();drawBoards();drawTk();};


const _end=window.endRound,_clr=window.clearDeadline;
window.endRound=function(){const r0=st.round,fin=st.final,extra=Math.min(12,Math.floor(st.coins*(st.rb||0)));_end();if(!fin&&!st.final&&st.round>r0&&!st.over){st.spinsLeft+=(st.sb||0);}if(!fin&&extra>0&&r0<=3){st.coins+=extra;hud();}};
window.clearDeadline=function(){_clr();st.spinsLeft+=(st.sb||0);hud();};

const wa=document.createElement('div');wa.id='winamt';document.body.appendChild(wa);let waT=0;
function showWin(d){wa.textContent='+'+d+' \u03a6';wa.style.display='block';wa.classList.remove('pop');void wa.offsetWidth;wa.classList.add('pop');clearTimeout(waT);waT=setTimeout(()=>{wa.style.display='none';},3200);}
function confetti(n){for(let i=0;i<n;i++){const s=document.createElement('span');s.className='star';s.textContent='\u2605';s.style.left=(Math.random()*98)+'vw';s.style.fontSize=(18+Math.random()*30)+'px';s.style.color=Math.random()<.7?'#ff2b7a':'#ffd800';s.style.animationDuration=(2+Math.random()*2.4)+'s';s.style.animationDelay=(Math.random()*.9)+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),5200);}}
const _bw=window.bigWin;window.bigWin=function(t){confetti(30+t*30);return _bw(t);};
let lastDl=1,lastCoins=0,mqT=0;
function marquee(t,col){const g=marq.c.getContext('2d');g.fillStyle='#120c0a';g.fillRect(0,0,160,44);g.strokeStyle='#e8b923';g.lineWidth=3;g.strokeRect(2,2,156,40);g.fillStyle=col||'#ffd24a';g.font='bold 26px Courier New';g.textAlign='center';g.fillText(t,80,32);marq.t.needsUpdate=true;}
setInterval(()=>{if(!st)return;
 if(st.phonePending===undefined)st.phonePending=true;
 if(st.deadline>lastDl){st.phonePending=true;st.tb=0;}
 lastDl=st.deadline;
 if(st.coins>lastCoins&&!st.duel&&lastCoins>0){marquee('+'+(st.coins-lastCoins)+' \u03a6','#ffffff');mqT=Date.now()+3000;showWin(st.coins-lastCoins);}
 lastCoins=st.coins;
 if(mqT&&Date.now()>mqT){marquee('S2A SLOTS');mqT=0;}
},200);
setInterval(()=>{if(st&&st.phonePending&&!st.duel&&!st.over&&!phoneOpen&&!panelOpen()&&Date.now()>(st.phoneSnooze||0)){sfx.ring();phoneRing=1.2;}},3300);
setInterval(()=>{if(!st)return;if(st.over){localStorage.removeItem('s2a_save');return;}if(!st.duel&&!st.busy&&!phoneOpen)localStorage.setItem('s2a_save',JSON.stringify(st));},4000);
const sv=localStorage.getItem('s2a_save');
if(sv){try{const sd=JSON.parse(sv);const b=document.createElement('button');b.className='btn';b.style.cssText='margin-top:12px;font-size:20px;border-color:#ff7a1a';b.textContent='FORTSETT LAGRET SPILL (frist '+sd.deadline+')';
 b.onclick=e=>{e.stopPropagation();st=Object.assign(newState(),sd,{duel:false,busy:false,seated:false,falling:false,over:false});floorM.visible=true;rebuildDesk();drawStore();hud();drawScreen();toast('Spillet er lastet.',2500);$('start').onclick();};$('start').appendChild(b);}catch(e){}}
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&phoneOpen){st.phoneSnooze=Date.now()+30000;hidePhone();}
 if(e.code==='KeyM'&&AC){if(AC.state==='running'){AC.suspend();toast('Lyd av (M)',1500);}else{AC.resume();toast('Lyd p\u00e5 (M)',1500);}}
 if(e.code==='KeyH'&&!st.duel&&!phoneOpen&&!panelOpen()){panel('<h2 style="color:#ffb347">HJELP</h2><div class="card" style="text-align:left;line-height:1.7">WASD g\u00e5 \u00b7 Shift l\u00f8p \u00b7 Mus se \u00b7 E bruk \u00b7 M lyd av/p\u00e5 \u00b7 H hjelp<br><b>Slot:</b> E ved spaken. 3 like p\u00e5 en linje betaler. Rader \u00d71, kolonner \u00d71, diagonaler \u00d72 (oppgrader i butikken eller via telefonen). 2+ linjer = kombo.<br><b>Minibank:</b> betal gjelden f\u00f8r 3 runder er over.<br><b>Butikk:</b> kj\u00f8p sjarmer og m\u00f8nsteroppgraderinger med billetter. <b>Skuffer:</b> lagre/selg sjarmer.<br><b>Billetter:</b> maskinen p\u00e5 venstre vegg selger dem. <b>Telefon:</b> ring ved ny frist \u2013 ingen forst\u00e5r hva den sier.<br><b>3 hodeskaller:</b> d\u00f8rer \u00e5pnes og Dealeren venter.</div><button class="btn" id="cl">Lukk (Esc)</button>');$('cl').onclick=()=>closePanel();}
});
st.phonePending=true;lastDl=st.deadline;lastCoins=st.coins;
hud();
})();

