/* 12.js: rarity, nye charms, traits og aura */
try{(function(){
const B=id=>String(id||'').split('~')[0];
const cnt=id=>st.charms.filter(x=>B(x)===id).length;
const X=()=>{if(!st.x)st.x={sva:{c:0,l:0,v:0,b:0,d:0,s:0},rsm:1,rl:0,pent:1,tarot:0,rot:0,dry:0,spins:0,space:0,smP:0,pmP:0,hg:0,trigN:0,trigS:0,rr:0,midas:false,pony:false,memo:{},cl:0};return st.x;};
const addC=(n,why)=>{if(n<=0)return;st.coins+=n;try{floatText('+'+n+' '+why,'#7dff9a',-1.2,2.1,-1.5);}catch(e){}};
const boostAll=(n,why)=>{const s=X().sva;for(const k in s)s[k]+=n;toast('\u2605 '+why+': alle symboler +'+n+' permanent',2000);};

/* ---------- nye charms ---------- */
const NEW=[
 // katter
 ['chonky','🐈','Chonky Cat',1,2,'Når 5+ mønstre treffer i ett spinn, tjener du 2x renten din.'],
 ['swole','💪','Swole Cat',3,3,'Når 7+ mønstre treffer i ett spinn, tjener du 4x renten din.'],
 ['cosmic','🌌','Kosmisk katt',4,6,'Når 3+ mønstre treffer: 3x renten og Luck +2 neste spinn.'],
 // hamsa
 ['fingers','🖐️','Ti-fingers Hamsa',4,5,'Mønstre utløses to ganger i første og siste spinn av runden, og Luck +4 i siste spinn.'],
 // pepper
 ['rpepper','🫑','Rød pepper',0,1,'Tilfeldig (20 %): Luck +5 i dette spinnet.'],
 ['rotpep','🥀','Råtten pepper',3,2,'Tilfeldig (10 %): Luck +X. X øker med 3 hver gang 3+ mønstre treffer. Nullstilles ved frist.'],
 ['gpep','🌟','Gyllen pepper',3,2,'Tilfeldig (15 %): Luck +10 i dette spinnet.'],
 ['bpep','⚫','Svart pepper',4,4,'Tilfeldig (7 %): Luck +3 resten av runden (stabler).'],
 // hestesko
 ['ghorse','🧲','Gyllen hestesko',3,4,'Charms som utløses tilfeldig, utløses 3x så ofte.'],
 // mynter og rente
 ['stonks','📈','Stonks',0,2,'+5 % rente ved slutten av hver runde.'],
 ['fidel','💳','Fidelity Card',1,2,'Charms i butikken koster 1 mindre.'],
 ['cpot','🍯','CloverPot',1,2,'Ved frist: +1 billett per 3 billetter du har (maks +5).'],
 ['cpet','🐾','CloverPet',3,1,'Symbolmultiplikator +1 per 5 billetter du har.'],
 ['hglass','⏳','Timeglass',0,1,'Ved frist: +3, så +2, så +1 billett. Kastes etterpå.'],
 ['d6','⚅','D6',2,2,'Gratis nytt butikkutvalg etter hver runde.'],
 // symboler og mønstre
 ['pentacle','⛧','Pentacle',1,3,'Symbolmultiplikator +1. Bonusen vokser med 1 når 4+ mønstre treffer.'],
 ['tarot','🃏','Tarotkort',2,2,'Symbolmultiplikator +X. X øker med 1 når en charm utløses i spinnet, nullstilles ellers (maks 6).'],
 ['necro','📕','Necronomicon',1,3,'Mønstermultiplikator +2. Hodeskallen dukker opp litt oftere.'],
 ['mush','🍄','Sopp',0,2,'For hvert mønster etter det andre i ett spinn: alle symboler +1 permanent.'],
 ['vine','🍲','Vines suppe',3,3,'Når 4+ mønstre treffer: alle symboler dobles resten av runden (maks 8x).'],
 ['calc','🧮','Ødelagt kalkulator',1,3,'Tilfeldig (35 %): mønstrene utløses én gang til.'],
 ['discA','💿','Plate A',0,1,'Hvert 7. spinn: mønstrene utløses én gang til.'],
 ['discB','📀','Plate B',0,1,'Hvert 7. spinn: Luck +7.'],
 ['train','🚂','Leketog',0,1,'Etter 2 spinn uten gevinst: Luck +5, +2 for hvert ekstra tørt spinn.'],
 ['steam','🚞','Damplokomotiv',3,2,'Etter 3 spinn uten gevinst: alle symboler +2 permanent.'],
 ['bullet','🚄','Lyntog',4,5,'Spinn uten gevinst: alle symboler +3 permanent.'],
 ['aceh','♥️','Hjerter ess',0,3,'Når 3+ mønstre treffer: kirsebær +3 og sitron +5 permanent.'],
 ['aced','♦️','Ruter ess',0,3,'Når 3+ mønstre treffer: diamant +5 permanent.'],
 ['aces','♠️','Spar ess',0,3,'Hver 7. gang en charm utløses: sjuer +5 permanent.'],
 // beskyttelse og jackpot
 ['bible','📖','Den hellige bibel',0,1,'Stopper Dealeren (3 hodeskaller). 50 % sjanse for at den kastes etterpå.'],
 ['rosary','📿','Rosenkrans',0,1,'Tilfeldig (35 %): stopper Dealeren (3 hodeskaller).'],
 ['pony','🦄','One Trick Pony',2,2,'Neste spinn blir jackpot. Kastes etterpå.'],
 ['ankh','☥','Ankh',2,2,'Når du er i ferd med å tape, får du 2 ekstra runder. Kastes etterpå.'],
 // rød knapp
 ['redrock','🔴','Rød skinnende stein',0,1,'Rød knapp: Luck +4 neste spinn.'],
 ['ringbell','🛎️','Rituell bjelle',0,3,'Rød knapp: alle symboler +2 permanent.'],
 ['midas','👑','Midas Touch',3,3,'Rød knapp: resten av runden får symboler i mønstre +2 permanent.'],
 // plass
 ['prop','📜','Eiendomsbevis',1,2,'Plass til 2 flere charms på bordet.'],
 ['beach','🏨','Strandhotell',4,5,'Plass til 3 flere charms på bordet.'],
 // instant
 ['voucher','🎟️','Kløverkupong',0,2,'Tar ikke plass. Gir straks +4 billetter.',1],
 ['brief','💼','Mistet koffert',0,2,'Tar ikke plass. Gir straks mynter lik 30 % av gjenstående gjeld.',1],
 ['house','🏠','Papphus',0,2,'Tar ikke plass. +1 permanent plass på bordet.',1],
 ['battery','🔋','Bilbatteri',0,2,'Tar ikke plass. Lader den røde knappen på nytt.',1],
 ['crowbar','🪓','Brekkjern',1,2,'Tar ikke plass. Nytt butikkutvalg og reroll-prisen nullstilles.',1],
 ['cig','🚬','Sigaretter',0,3,'Tar ikke plass. Alle symboler +1 permanent og nytt utvalg.',1],
 ['trash','🗑️','Søppelspann',4,4,'Tar ikke plass. Symbolmultiplikator +1 permanent.',1],
 ['dump','🚮','Container',4,5,'Tar ikke plass. Mønstermultiplikator +1 permanent.',1]
];
NEW.forEach(a=>{if(!cInfo(a[0])||cInfo(a[0]).id!==a[0])CHARMS.push({id:a[0],e:a[1],n:a[2],r:a[3],cost:a[4],d:a[5],inst:!!a[6]});});

/* ---------- traits (som i spillet) ---------- */
const TR={
 amb:{n:'Ambisiøs',g:'֍',c1:'#ff7a1a',c2:'#d02a10',gc:'#ffb040',cost:3,d:'Mønstermultiplikator +1'},
 avid:{n:'Ivrig',g:'✦',c1:'#ffe04a',c2:'#ffa21a',gc:'#fff6b0',cost:2,d:'Symbolmultiplikator +2'},
 dev:{n:'Lumsk',g:'6',c1:'#d0202a',c2:'#5a060c',gc:'#ff3a2a',cost:-1,d:'Hodeskallen dukker opp litt oftere'},
 flor:{n:'Blomstrende',g:'✽',c1:'#c8ff3a',c2:'#7ad01a',gc:'#a8ff4a',cost:1,d:'+3 billetter når fristen er klart'},
 gamb:{n:'Gambler',g:'Ω',c1:'#ffe23a',c2:'#2fc46a',gc:'#ff9a1a',cost:1,d:'Gratis nytt butikkutvalg ved hver frist'},
 obs:{n:'Besatt',g:'∞',c1:'#7af6ff',c2:'#c49aff',gc:'#5ae8ff',cost:3,d:'Det siste mønsteret utløses én gang til'},
 spec:{n:'Spekulativ',g:'⬆',c1:'#ff9ae8',c2:'#ffe86a',gc:'#ffe23a',cost:2,d:'+3 % rente ved slutten av hver runde'}
};
const TK=Object.keys(TR);
const tcnt=t=>st.charms.filter(x=>String(x).split('~')[1]===t).length;
function variant(id,t){const b=cInfo(id),vid=b.id+'~'+t;if(!CHARMS.find(c=>c.id===vid))CHARMS.push(Object.assign({},b,{id:vid,cost:Math.max(0,b.cost+TR[t].cost),trait:t,tn:TR[t].n,d:b.d+' \u2022 Trait '+TR[t].n+': '+TR[t].d+'.'}));return vid;}
window.TRAITS=TR;

/* ---------- butikk: rarity-vekter, traits, Fidelity ---------- */
const RWT=[10,6,3,1.2,.35];
window.charmPrice=id=>Math.max(0,cInfo(id).cost-cnt('fidel'));
restock=function(){const own=new Set(st.charms.concat(st.stash).map(B));
 const pool=CHARMS.filter(c=>!c.trait&&(c.inst||!own.has(c.id)));const out=[];
 while(out.length<4&&pool.length){const tot=pool.reduce((a,c)=>a+RWT[c.r||0],0);let r=Math.random()*tot,i=0;for(;i<pool.length;i++){r-=RWT[pool[i].r||0];if(r<0)break;}i=Math.min(i,pool.length-1);
  const c=pool.splice(i,1)[0];out.push(!c.inst&&Math.random()<.1?variant(c.id,TK[Math.floor(Math.random()*TK.length)]):c.id);}
 st.offers=out;try{drawStore();}catch(e){}};
window.restock=restock;
if(st&&st.offers&&st.offers.some(o=>o&&!cInfo(o)))restock();

/* ---------- plass ---------- */
window.amax=()=>6+(st.x?st.x.space:0)+2*cnt('prop')+3*cnt('beach');
setInterval(()=>{try{ACTIVE_MAX=amax();}catch(e){}},300);

/* ---------- multiplikatorer ---------- */
const SM=()=>{const x=X();return 1+(has('pentacle')?x.pent*cnt('pentacle'):0)+(has('tarot')?x.tarot:0)+(has('cpet')?Math.floor(st.tickets/5)*cnt('cpet'):0)+2*tcnt('avid')+x.smP;};
const PM=()=>{const x=X();return 1+2*cnt('necro')+tcnt('amb')+x.pmP;};
window.SM=SM;window.PM=PM;
const _sv=symVal;
symVal=function(k){if(k==='k')return 0;const x=X();return Math.round((_sv(k)+(x.sva[k]||0))*SM()*x.rsm);};
const _w=weights;
weights=function(l){const w=_w(l);const i=KEYS.indexOf('k');if(i>=0)w[i]+=1.2*cnt('necro')+.4*tcnt('dev');return w;};

/* trig: gyllen hestesko 3x, telling for tarot og spar ess */
const _tr=trig;
trig=function(id,p){if(has('ghorse'))p*=has('shoe')?1.5:3;return _tr(id,p);};
charmFx=function(id){const c=cInfo(id);toast('\u2605 '+c.n+'!',1400);try{sfx.charm();}catch(e){}const s=deskSprites.find(x=>B(x.userData.id)===B(id));if(s)s.userData.pop=.6;
 const x=X();x.trigS++;x.trigN++;if(has('aces')&&x.trigN%7===0&&B(id)!=='aces'){x.sva.s+=5;setTimeout(()=>charmFx('aces'),300);}};

/* ---------- pre-spinn (første gen-kall per spinn) ---------- */
const memo=(k,f)=>{const x=X(),key=st.deadline+'.'+st.round+'.'+st.spinNo+'.'+k;if(!(key in x.memo)){x.memo={...Object.fromEntries(Object.entries(x.memo).filter(([a])=>a.startsWith(st.deadline+'.'+st.round+'.'+st.spinNo+'.'))),[key]:f()};}return x.memo[key];};
function preLuck(){const x=X();let L=0;x.trigS=0;x.spins++;
 if(trig('rpepper',.20))L+=5;
 if(has('rotpep')&&trig('rotpep',.10))L+=x.rot;
 if(trig('gpep',.15))L+=10;
 if(trig('bpep',.07))x.rl+=3;
 L+=x.rl;
 if(has('train')&&x.dry>=2){L+=5+2*(x.dry-2);charmFx('train');}
 if(has('discB')&&x.spins%7===0){L+=7;charmFx('discB');}
 if(x.rr){L+=x.rr;x.rr=0;}
 if(has('fingers')&&st.spinsLeft===0){L+=4;charmFx('fingers');}
 if(x.cl){L+=x.cl;x.cl=0;}
 if(L>0){try{floatText('LUCK +'+L,'#b6ff7a',-1.3,2.55,-1.5);sfx.luck();}catch(e){}}
 return L;}
const _gen=gen;
gen=function(l){const x=X();const add=memo('luck',preLuck);
 if(x.pony&&!memo('ponyUsed',()=>false)){x.pony=false;memo('ponyUsed',()=>true);const ks='lvbds';const k=ks[Math.floor(Math.random()*ks.length)];
  const i=st.charms.findIndex(c=>B(c)==='pony');if(i>=0){st.charms.splice(i,1);try{rebuildDesk();}catch(e){}}toast('\u2605 One Trick Pony: JACKPOT!',2200);return Array(9).fill(k);}
 return _gen((l||0)+add);};

/* ---------- evaluate: multiplikatorer, beskyttelse ---------- */
const _ev=evaluate;
evaluate=function(res){const ev=_ev(res);const x=X();
 if(ev.buck){const blk=memo('blk',()=>{if(has('bible')){charmFx('bible');if(Math.random()<.5){const i=st.charms.findIndex(c=>B(c)==='bible');if(i>=0){st.charms.splice(i,1);setTimeout(()=>{try{rebuildDesk();}catch(e){}toast('Bibelen ble kastet',1800);},400);}}return true;}if(trig('rosary',.35))return true;return false;});
  if(blk){ev.buck=false;ev.lines=ev.lines.filter(l=>!l.buck);toast('Dealeren ble stoppet',1800);}}
 let m=PM();
 if(ev.count>0){
  if(has('fingers')&&(st.spinNo===1||st.spinsLeft===0)&&memo('fing',()=>{charmFx('fingers');return true;}))m*=2;
  if(memo('calc',()=>trig('calc',.35)))m*=2;
  if(has('discA')&&x.spins%7===0&&memo('discA',()=>{charmFx('discA');return true;}))m*=2;
 }
 if(m!==1){ev.total=Math.round(ev.total*m);ev.lines.forEach(l=>{l.val=Math.round(l.val*m);});}
 const ob=tcnt('obs');if(ob&&ev.lines.length){const last=[...ev.lines].reverse().find(l=>!l.buck);if(last){ev.total+=last.val*ob;last.val*=1+ob;}}
 x.lastEv=ev;return ev;};

/* ---------- post-spinn ---------- */
function post(){const x=X(),ev=x.lastEv||{count:0,total:0,lines:[]};const n=ev.count;
 if(n>=5&&has('chonky')){charmFx('chonky');addC(2*interest(),'Chonky');}
 if(n>=7&&has('swole')){charmFx('swole');addC(4*interest(),'Swole');}
 if(n>=3&&has('cosmic')){charmFx('cosmic');addC(3*interest(),'Kosmisk');x.cl=2;}
 if(n>=4&&has('pentacle')){x.pent++;charmFx('pentacle');}
 if(has('tarot')){if(x.trigS>0)x.tarot=Math.min(6,x.tarot+1);else x.tarot=0;}
 if(n>=3&&has('rotpep'))x.rot+=3;
 if(n>=4&&has('vine')){x.rsm=Math.min(8,x.rsm*2);charmFx('vine');}
 if(n>=3&&has('aceh')){x.sva.c+=3;x.sva.l+=5;charmFx('aceh');}
 if(n>=3&&has('aced')){x.sva.d+=5;charmFx('aced');}
 if(n>2&&has('mush')){const k=n-2;for(const s in x.sva)x.sva[s]+=k;charmFx('mush');}
 if(x.midas&&ev.lines.length){const rs=grid;ev.lines.forEach(l=>{if(!l.buck){const s=rs[l.ln[0]];if(s in x.sva)x.sva[s]+=2;}});}
 const dryNow=!(ev.total>0);
 if(dryNow){x.dry++;if(has('bullet')){charmFx('bullet');boostAll(3,'Lyntog');}if(has('steam')&&x.dry>=3){charmFx('steam');boostAll(2,'Damplokomotiv');}}else x.dry=0;
 try{hud();drawScreen();}catch(e){}}
const _pl=pull;
pull=async function(){const n0=st.spinNo,d0=st.deadline,r0=st.round;await _pl.apply(this,arguments);
 if((st.spinNo!==n0||st.round!==r0||st.deadline!==d0)&&X().lastEv){try{post();}catch(e){console.error(e);}X().lastEv=null;}};

/* ---------- runde og frist ---------- */
const _er=window.endRound;
window.endRound=endRound=function(){const x=X();
 const pct=.05*cnt('stonks')+.03*tcnt('spec');if(pct>0){const b=Math.min(12,Math.floor(st.coins*pct));if(b>0){addC(b,'rente-bonus');}}
 const r=_er.apply(this,arguments);
 x.rl=0;x.rsm=1;x.midas=false;
 if(has('d6')||tcnt('gamb')){setTimeout(()=>{restock();toast('\u2605 Gratis nytt utvalg i butikken',1800);},600);}
 return r;};
const _cd=window.clearDeadline;
window.clearDeadline=clearDeadline=function(){const x=X();const r=_cd.apply(this,arguments);
 if(has('cpot')){const b=Math.min(5,Math.floor(st.tickets/3));st.tickets+=b;charmFx('cpot');}
 if(has('hglass')){x.hg++;st.tickets+=4-x.hg;charmFx('hglass');if(x.hg>=3){const i=st.charms.findIndex(c=>B(c)==='hglass');if(i>=0)st.charms.splice(i,1);x.hg=0;try{rebuildDesk();}catch(e){}}}
 const f=tcnt('flor');if(f)st.tickets+=3*f;
 x.rot=0;try{hud();}catch(e){}return r;};
const _go=gameOver;
gameOver=function(){if(!st.over&&has('ankh')){const i=st.charms.findIndex(c=>B(c)==='ankh');st.charms.splice(i,1);st.final=false;st.count=0;st.round=2;st.spinNo=0;st.spinsLeft=roundSpins();try{$('count').style.display='none';}catch(e){}
  try{rebuildDesk();hud();drawScreen();flash(.4,'#ffd24a');}catch(e){}toast('\u2625 ANKH: du fikk 2 ekstra runder',3200);return;}
 return _go.apply(this,arguments);};

/* ---------- rød knapp ---------- */
try{const bt=things.find(t=>t.isBtn);if(bt){const a0=bt.a;bt.a=function(){const b0=st.btnDl;const r=a0.apply(this,arguments);if(st.btnDl!==b0){const x=X();
 if(has('redrock')){x.rr=4*cnt('redrock');charmFx('redrock');}
 if(has('ringbell')){boostAll(2*cnt('ringbell'),'Rituell bjelle');charmFx('ringbell');}
 if(has('midas')){x.midas=true;charmFx('midas');}}return r;};}}catch(e){console.error(e);}

/* ---------- instant-charms ---------- */
setInterval(()=>{try{if(!st||st.busy)return;let ch=false;
 ['charms','stash'].forEach(a=>{for(let i=st[a].length-1;i>=0;i--){const id=B(st[a][i]),c=cInfo(id);if(!c||!c.inst)continue;st[a].splice(i,1);ch=true;const x=X();
  if(id==='voucher')st.tickets+=4;
  if(id==='brief'){addC(Math.ceil(.3*Math.max(0,st.debt-st.paid)),'koffert');}
  if(id==='house')x.space++;
  if(id==='battery'){st.btnDl=null;}
  if(id==='crowbar'){st.rrN=0;restock();}
  if(id==='cig'){for(const s in x.sva)x.sva[s]+=1;restock();}
  if(id==='trash')x.smP++;
  if(id==='dump')x.pmP++;
  toast('\u2605 '+c.n+': '+c.d.replace('Tar ikke plass. ',''),2600);try{sfx.charm();}catch(e){}}});
 if(ch){try{rebuildDesk();hud();}catch(e){}}}catch(e){}},200);

/* ---------- pony aktiveres ved kjøp ---------- */
setInterval(()=>{try{if(st&&has('pony'))X().pony=true;}catch(e){}},250);

/* ---------- AURA ---------- */
const radial=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(.6,'rgba(255,255,255,.15)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const spark=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.2,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);g.fillStyle='#fff';g.fillRect(30,4,4,56);g.fillRect(4,30,56,4);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const glyphT={};const glyph=(ch,col)=>{const k=ch+col;if(glyphT[k])return glyphT[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='bold 46px serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=10;g.fillStyle=col;g.fillText(ch,32,34);g.shadowBlur=0;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=2;g.strokeText(ch,32,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return glyphT[k]=t;};
const AU=[];
const SPM=(tex,col,op)=>new THREE.SpriteMaterial({map:tex,color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op});
window.addAura=function(g,id){if(!g||!id)return;const c=cInfo(id);if(!c)return;
 if(g.userData.aura){g.remove(g.userData.aura);const j=AU.indexOf(g.userData.aura);if(j>=0)AU.splice(j,1);}
 const r=c.r||0,col=new THREE.Color(RTIERS[r].c);const a=new THREE.Group();a.userData={r,col,ph:Math.random()*6,g,sp:[],gl:[]};
 const halo=new THREE.Sprite(SPM(radial,col,.35+.1*r));halo.scale.setScalar(.34+.06*r);halo.position.y=.16;halo.renderOrder=5;a.add(halo);a.userData.halo=halo;
 const ring=new THREE.Mesh(new THREE.RingGeometry(.115,.16+.012*r,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.034;ring.renderOrder=5;a.add(ring);a.userData.ring=ring;
 if(r>=1){const beam=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.32+.08*r,24,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.10+.03*r,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));beam.position.y=.03+(.32+.08*r)/2;beam.renderOrder=4;a.add(beam);a.userData.beam=beam;}
 const ns=r>=2?3+r*2:0;for(let i=0;i<ns;i++){const s=new THREE.Sprite(SPM(spark,col,.9));s.scale.setScalar(.035);s.userData={a:i/ns*Math.PI*2,h:.06+Math.random()*.25,rad:.13+Math.random()*.05,sp:.6+Math.random()*.8};a.add(s);a.userData.sp.push(s);}
 const t=c.trait&&TR[c.trait];
 if(t){const n=4;for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glyph(t.g,t.gc),transparent:true,depthWrite:false}));s.scale.setScalar(.06);s.userData={a:i/n*Math.PI*2,h:.08+.07*(i%3),rad:.17};a.add(s);a.userData.gl.push(s);}
  const c1=new THREE.Color(t.c1),c2=new THREE.Color(t.c2);const tgt=g.userData.inner||g;const box=new THREE.Box3().setFromObject(tgt);const h=Math.max(.001,box.max.y-box.min.y);const tmp=new THREE.Vector3();
  tgt.traverse(o=>{if(o.isSprite&&o.material&&!a.children.includes(o)){o.material=o.material.clone();o.material.color.copy(c1).lerp(c2,.4);}
   else if(o.isMesh&&o.material&&!o.userData.base0){o.getWorldPosition(tmp);const f=Math.min(1,Math.max(0,(box.max.y-tmp.y)/h));o.material=o.material.clone();o.material.color.copy(c1).lerp(c2,f);if(o.material.emissive){o.material.emissive.copy(c1).lerp(c2,f).multiplyScalar(.35);}o.userData.trf=f;}});
  a.userData.tr={c1,c2,tgt};}
 g.add(a);g.userData.aura=a;AU.push(a);};
const _R12=renderer.render;
renderer.render=function(s,cam){try{const t=performance.now()/1000;
 for(let i=AU.length-1;i>=0;i--){const a=AU[i],u=a.userData;let p=u.g;while(p&&p.parent)p=p.parent;if(!u.g.parent||p!==scene||u.g.userData.aura!==a){AU.splice(i,1);continue;}
  const k=.5+.5*Math.sin(t*(1.6+.4*u.r)+u.ph);
  if(u.r>=4){u.col.setHSL((t*.15+u.ph)%1,.85,.6);u.halo.material.color.copy(u.col);u.ring.material.color.copy(u.col);if(u.beam)u.beam.material.color.copy(u.col);u.sp.forEach((s,j)=>s.material.color.setHSL((t*.15+u.ph+j*.08)%1,.9,.65));}
  u.halo.material.opacity=(.22+.08*u.r)*(.75+.5*k);u.halo.scale.setScalar((.32+.06*u.r)*(.92+.12*k));
  u.ring.material.opacity=.45+.35*k;u.ring.rotation.z=t*.5;
  if(u.beam){u.beam.material.opacity=(.06+.03*u.r)*(.6+.6*k);}
  u.sp.forEach(s=>{const d=s.userData;d.a+=.016*d.sp;s.position.set(Math.cos(d.a)*d.rad,d.h+.05*Math.sin(t*2+d.a*3),Math.sin(d.a)*d.rad);s.material.opacity=.5+.5*Math.sin(t*5+d.a*7);s.scale.setScalar(.025+.02*Math.max(0,Math.sin(t*4+d.a*5)));});
  u.gl.forEach(s=>{const d=s.userData;d.a+=.008;s.position.set(Math.cos(d.a)*d.rad,d.h+.03*Math.sin(t*1.5+d.a*2),Math.sin(d.a)*d.rad);});
  if(u.tr){const sh=.5+.5*Math.sin(t*1.3+u.ph);u.tr.tgt.traverse(o=>{if(o.isMesh&&o.userData.trf!=null){const f=(o.userData.trf*.7+sh*.3);o.material.color.copy(u.tr.c1).lerp(u.tr.c2,f);}});}
 }
 }catch(e){}return _R12.call(renderer,s,cam);};

/* aura på bordet */
const _rb=rebuildDesk;
rebuildDesk=function(){const r=_rb.apply(this,arguments);try{deskSprites.forEach(g=>{if(g.isGroup||g.isObject3D)addAura(g,g.userData.id);});}catch(e){console.error(e);}return r;};
window.rebuildDesk=rebuildDesk;
try{rebuildDesk();}catch(e){}
/* aura på butikkmodeller som allerede er laget */
try{scene.traverse(o=>{});}catch(e){}
window.__rl12=true;
})();}catch(e){console.error('12.js',e);}
