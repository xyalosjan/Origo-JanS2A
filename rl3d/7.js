(function(){
if(typeof scene==='undefined')return;
scene.children.slice().forEach(function(o){
 if(!o.isSprite)return;
 var p=o.position;
 if(Math.abs(p.x-2.4)<.01&&Math.abs(p.y-2.7)<.01&&Math.abs(p.z-.9)<.01)scene.remove(o);
 if(Math.abs(p.x-2.1)<.01&&Math.abs(p.y-2.05)<.01&&Math.abs(p.z-2.0)<.01)p.set(2.1,1.15,2.0);
});
function wide(text,color,w){
 var c=document.createElement('canvas');c.width=512;c.height=64;
 var g=c.getContext('2d');g.font='bold 34px Courier New';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#000';
 g.strokeText(text,256,44);g.fillStyle=color;g.fillText(text,256,44);
 var t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;
 var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false}));
 s.scale.set(w,w*64/512,1);scene.add(s);return s;
}
wide('IKKE SVAR ETTER 666','#b02a1a',2.4).position.set(2.4,2.7,.9);

var _db=window.drawBoards;
window.drawBoards=function(){
 _db();
 var jp=(st&&st.jp)||1,g=patB.c.getContext('2d');
 g.fillStyle='#0c0a08';g.fillRect(6,136,148,20);
 g.textAlign='center';g.font='bold 12px Courier New';
 g.fillStyle=jp>1?'#ffd24a':'#8a7a60';
 g.fillText('JACKPOT '+jp+'x (x'+(10*jp)+')',80,150);
 patB.t.needsUpdate=true;
};
window.drawBoards();
})();

(function(){
if(typeof st==='undefined'||typeof startDuel==='undefined'||typeof dealerG==='undefined')return;

const css=document.createElement('style');
css.textContent=`#blk{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:25}`;
document.head.appendChild(css);
const blk=document.createElement('div');blk.id='blk';document.body.appendChild(blk);
function fade(a,ms){blk.style.transition='opacity '+ms+'ms linear';blk.style.opacity=a;return sleep(ms);}
async function zap(){blk.style.transition='none';blk.style.background='#fff';blk.style.opacity=1;await sleep(130);blk.style.background='#000';}

ITM.med={e:'💊',n:'Utløpt medisin',d:'50 %: +2 ladninger. 50 %: -1 ladning'};
ITM.inv={e:'🔀',n:'Inverter',d:'bytter live/blank på skallet i løpet'};
ITM.phone={e:'📱',n:'Burner-telefon',d:'forteller hva et senere skall er'};
ITM.adr={e:'💉',n:'Adrenalin',d:'stjel og bruk en gjenstand fra dealeren'};
['med','inv','phone','adr'].forEach(k=>{if(!ITK.includes(k))ITK.push(k);});

let dark=false,leanT=0,fallT=0,lean=0,fall=0;
const amb=scene.children.find(o=>o.isAmbientLight);
function setDark(on){
 dark=on;
 if(on){scene.fog.color.set(0x0a100e);scene.background.set(0x0a100e);}
 else{scene.fog.color.set(0x070504);scene.background.set(0x070504);scene.fog.near=2.5;scene.fog.far=11;if(amb)amb.intensity=.7;duelLight.intensity=0;tubeLight.intensity=0;}
}
const _rr=renderer.render.bind(renderer);
renderer.render=function(a,b){
 lean+=(leanT-lean)*.2;fall+=(fallT-fall)*.07;
 dealerG.rotation.x=lean+fall;
 if(dark){
  bulb.intensity*=.3;pitLight.intensity*=.35;
  scene.fog.near=.8;scene.fog.far=6.5;if(amb)amb.intensity=.2;
  duelLight.intensity=7+Math.sin(Date.now()/400)*1.2;
  tubeLight.intensity=Math.random()<.04?.4:3.2;
 }
 return _rr(a,b);
};
function dealerHit(dead){dFlinch=1;if(dead){fallT=1.45;leanT=0;}else{leanT=.6;setTimeout(()=>{leanT=0;},650);}}
function dealerRise(){fallT=0;leanT=0;}

function syncKnown(){D.known=(D.k.p[0]!==undefined)?D.k.p[0]:null;D.knownBy=D.known===null?null:'p';}
function shiftK(){['p','d'].forEach(w=>{const n={};Object.keys(D.k[w]).forEach(i=>{if(+i>0)n[+i-1]=D.k[w][i];});D.k[w]=n;});}
function cannotUse(who,id){
 const other=who==='p'?'d':'p';
 if(id==='cuffs'&&D.cuff[other])return (who==='p'?'Dealeren':'Du')+' er allerede i håndjern.';
 if(id==='saw'&&D.sawed)return 'Hagla er allerede sagd av.';
 if(id==='adr'&&!D.items[other].some(x=>x!=='adr'))return (who==='p'?'Dealeren':'Du')+' har ingenting å stjele.';
 if(id==='phone'&&D.mag.length<2)return 'Ingen skall igjen å se fram i tid.';
 if(id==='cig'&&D[who]>=D.max)return 'Full ladning – sigaretten har ingen effekt.';
 return '';
}
function grantCharm(){
 const p=CHARMS.filter(c=>!owns(c.id));
 if(!p.length){st.tickets+=4;return null;}
 const hi=p.filter(c=>c.cost>=4),pool=hi.length?hi:p,c=pool[Math.floor(Math.random()*pool.length)];
 if(st.charms.length<ACTIVE_MAX)st.charms.push(c.id);else st.stash.push(c.id);
 rebuildDesk();return c;
}

weightedHP=function(){return 2+Math.floor(Math.random()*3);};
itemsUpdate=function(){
 ['p','d'].forEach(w=>{
  itemSp[w].forEach(s=>scene.remove(s));itemSp[w]=[];
  D.items[w].forEach((id,i)=>{
   const col=i%4,row=Math.floor(i/4),x=-.6+col*.4,z=w==='p'?7.74+row*.18:8.86-row*.18;
   const s=emojiSprite(ITM[id].e,.3);s.position.set(x,1.12,z);s.userData={tag:'item',id,idx:i,who:w};itemSp[w].push(s);
  });
 });
};
dealItems=function(){
 const n=[0,2,4][D.round-1]||0;
 for(let i=0;i<n;i++)['p','d'].forEach(w=>{if(D.items[w].length<8)D.items[w].push(ITK[Math.floor(Math.random()*ITK.length)]);});
 itemsUpdate();
};
showRules=function(){
 $('rules').innerHTML='<b>SLIK SPILLER DU</b><br>Hagla har <span style="color:#ff7a6a">live</span> (røde) og <span style="color:#7ab4ff">blanke</span> (blå) skall i tilfeldig rekkefølge.<br>• <b>Skyt dealeren</b>: live tar ladninger fra ham, blank gir turen videre.<br>• <b>Skyt deg selv</b> (F): blank = du får ny tur, live = du mister en ladning.<br>• Tom for ladninger = du taper runden. I runde 1 og 2 bringer defibrillatoren deg tilbake.<br>• Fra runde 2 får begge gjenstander: lupe, øl, sigaretter, håndjern, sag, medisin, inverter, burner-telefon og adrenalin.<br><b>Klikk for å signere kontrakten og begynne.</b>';
 $('rules').style.display='block';rulesT=0;
};
promptPlayer=function(){toast('Din tur – klikk dealeren for å skyte ham, F for å skyte deg selv, klikk en gjenstand for å bruke den',3800);};

loadShells=async function(){
 const total=2+Math.floor(Math.random()*7),live=1+Math.floor(Math.random()*(total-1)),blank=total-live;
 const a=[];for(let i=0;i<live;i++)a.push(true);for(let i=0;i<blank;i++)a.push(false);
 shellSp.forEach(s=>scene.remove(s));shellSp=[];
 const sorted=a.slice().sort((x,y)=>y-x);
 sorted.forEach((l,i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.14,8),new THREE.MeshLambertMaterial({color:l?0xcc2a1a:0x4a5a7a,emissive:l?0x330000:0x0a1020}));m.position.set(-.35+i*.1,.97,8.35);scene.add(m);shellSp.push(m);});
 toast(live+' LIVE (rød) · '+blank+' BLANK (blå)',3000);
 for(let i=0;i<sorted.length;i++){beep(700+i*40,.04,'square',.04);await sleep(120);}
 await sleep(1800);
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 D.mag=a;D.liveN=live;D.blankN=blank;D.seenL=0;D.seenB=0;D.k={p:{},d:{}};syncKnown();
 shellSp.forEach(s=>scene.remove(s));shellSp=[];noise(.15,.1);beep(220,.1,'square',.05);hud();
};

startRound=async function(){
 D.rb=false;D.max=weightedHP();D.p=D.max;D.d=D.max;D.turn='p';D.cuff={p:false,d:false};D.sawed=false;D.steal=false;D.items={p:[],d:[]};D.k={p:{},d:{}};
 itemsUpdate();dealerRise();gunTarget=Math.PI/2;lampsUpdate();hud();
 toast('RUNDE '+D.round+' – '+D.max+' ladninger',2200);await sleep(1500);
 await loadShells();dealItems();
 D.busy=false;promptPlayer();
};

async function blackHit(lethal){
 shake=.25;flash(.9,'#ff2a1a');
 await fade(1,50);
 beep(3200,1.4,'sine',.03,-1800);noise(.4,.1);
 await sleep(650);
 if(!lethal)await fade(0,650);
}

useItem=async function(who,id,stolen){
 if(!stolen){const ix=D.items[who].indexOf(id);if(ix<0)return false;D.items[who].splice(ix,1);itemsUpdate();}
 const other=who==='p'?'d':'p',nm=who==='p'?'Du':'Dealeren',k=D.k[who];
 if(id==='lupe'){k[0]=D.mag[0];syncKnown();toast(who==='p'?'Lupe: nåværende skall er '+(D.mag[0]?'LIVE':'BLANK'):'Dealeren kikker i kammeret...',2400);beep(1000,.1,'triangle',.05);}
 else if(id==='beer'){const e=D.mag.shift();if(e)D.seenL++;else D.seenB++;shiftK();syncKnown();toast(nm+' kastet ut et '+(e?'LIVE':'BLANK')+' skall',2400);noise(.2,.1);beep(300,.2,'square',.05);}
 else if(id==='cig'){D[who]=Math.min(D.max,D[who]+1);lampsUpdate();toast(nm+' røykte: +1 ladning',2200);sfx.charm();}
 else if(id==='cuffs'){D.cuff[other]=true;toast(nm+' satte håndjern på '+(who==='p'?'dealeren':'deg')+': hopper over neste tur',2600);beep(500,.05,'square',.06);beep(450,.05,'square',.06,0,.08);}
 else if(id==='saw'){D.sawed=true;toast(nm+' sagde av løpet: dobbel skade',2200);noise(.35,.12);}
 else if(id==='med'){if(Math.random()<.5){D[who]=Math.min(D.max,D[who]+2);toast(nm+' tok utløpt medisin: +2 ladninger!',2400);sfx.charm();}else{D[who]=Math.max(0,D[who]-1);toast(nm+' tok utløpt medisin: -1 ladning...',2400);sfx.no();}lampsUpdate();}
 else if(id==='inv'){D.mag[0]=!D.mag[0];['p','d'].forEach(w=>{if(D.k[w][0]!==undefined)D.k[w][0]=D.mag[0];});syncKnown();toast(nm+' byttet polaritet på skallet i løpet',2400);beep(500,.1,'square',.05);beep(350,.1,'square',.05,0,.1);}
 else if(id==='phone'){const idx=1+Math.floor(Math.random()*(D.mag.length-1));k[idx]=D.mag[idx];syncKnown();toast(who==='p'?'Burner-telefon: skall nr. '+(idx+1)+' er '+(D.mag[idx]?'LIVE':'BLANK'):'Dealeren ringer et nummer...',3500);beep(1200,.08,'square',.04);beep(900,.08,'square',.04,0,.1);}
 else if(id==='adr'){if(who==='p'){D.steal=true;toast('Adrenalin! Klikk en av dealerens gjenstander for å stjele og bruke den.',4000);}sfx.charm();}
 hud();await sleep(900);
 if(D.d<=0||D.p<=0){await roundEnd(D.d<=0);return true;}
 if(!D.mag.length&&!D.over&&!D.rb){await loadShells();dealItems();}
 return false;
};

shoot=async function(by,at){
 D.busy=true;gunTarget=at==='d'?0:Math.PI;await sleep(700);
 $('rules').style.display='none';
 const live=D.mag.shift(),dmg=D.sawed?2:1;
 if(live)D.seenL++;else D.seenB++;
 shiftK();D.sawed=false;syncKnown();
 if(live){
  sfx.shot();muzzle.intensity=60;setTimeout(()=>{muzzle.intensity=0;},90);shake=.14;flash(.7,'#fff3c0');
  D[at]=Math.max(0,D[at]-dmg);lampsUpdate();hud();
  toast((at==='p'?'Du ble':'Dealeren ble')+' truffet! LIVE'+(dmg>1?' (dobbel skade)':''),2200);
  if(at==='d')dealerHit(D.d<=0);else await blackHit(D.p<=0);
 }else{beep(1300,.04,'square',.07);noise(.06,.05);toast('*klikk* Blank',1600);}
 hud();await sleep(1000);
 if(D.d<=0||D.p<=0)return roundEnd(D.d<=0);
 if(!D.mag.length){await loadShells();dealItems();}
 const keep=!live&&at===by;let nxt=keep?by:(by==='p'?'d':'p');
 if(!keep&&D.cuff[nxt]){D.cuff[nxt]=false;toast((nxt==='p'?'Du':'Dealeren')+' er i håndjern – hopper over',2200);await sleep(900);nxt=by;}
 D.turn=nxt;gunTarget=Math.PI/2;D.busy=false;
 if(D.turn==='d')await dealerTurn();else promptPlayer();
};

dealerTurn=async function(){
 if(!D||D.over)return;
 D.busy=true;await sleep(900);toast(SAY[Math.floor(Math.random()*SAY.length)],1600);await sleep(900);
 const it=()=>D.items.d;
 const U=async id=>{if(!it().includes(id)||cannotUse('d',id))return 'skip';const dead=await useItem('d',id);return dead?'dead':'ok';};
 let r;
 if(D.d<D.max){r=await U('cig');if(r==='dead')return;}
 if(D.d===1&&D.d<D.max){r=await U('med');if(r==='dead')return;}
 if(it().includes('adr')&&D.items.p.some(x=>x!=='adr')){
  const pick=['lupe','cuffs','saw','cig','phone','inv','beer','med'].find(x=>D.items.p.includes(x)&&!cannotUse('d',x));
  if(pick){
   it().splice(it().indexOf('adr'),1);D.items.p.splice(D.items.p.indexOf(pick),1);itemsUpdate();
   toast('Dealeren brukte adrenalin og stjal '+ITM[pick].n+'!',2400);await sleep(900);
   if(await useItem('d',pick,true))return;
  }
 }
 if(D.over||D.rb)return;
 if(D.k.d[0]===undefined){r=await U('lupe');if(r==='dead')return;}
 if(D.k.d[0]===undefined){r=await U('phone');if(r==='dead')return;}
 if(!D.cuff.p){r=await U('cuffs');if(r==='dead')return;}
 if(D.over||D.rb)return;
 const kn=D.k.d[0];let at;
 if(kn===true){if(it().includes('saw'))await U('saw');at='p';}
 else if(kn===false){if(it().includes('inv')){await U('inv');if(D.over||D.rb)return;at='p';if(it().includes('saw'))await U('saw');}else at='d';}
 else{
  const lv=(D.liveN-D.seenL)/Math.max(1,D.mag.length);
  at=lv>.5?'p':lv<.5?'d':(Math.random()<.5?'p':'d');
  if(at==='p'&&lv>=.67&&it().includes('saw'))await U('saw');
 }
 if(D.over||D.rb)return;
 await shoot('d',at);
};

playerShoot=async function(at){
 if(!D||D.over||D.busy||D.turn!=='p')return;
 if(D.steal){toast('Velg først en av dealerens gjenstander.',1800);return;}
 await shoot('p',at);
};
playerItem=async function(id){
 if(!D||D.over||D.busy||D.turn!=='p'||D.steal)return;
 const why=cannotUse('p',id);if(why){toast(why,2200);sfx.no();return;}
 D.busy=true;
 const dead=await useItem('p',id);
 if(!dead&&D&&!D.over&&!D.rb)D.busy=false;
};
async function stealPick(id){
 if(!D||D.over||!D.steal)return;
 if(id==='adr'){toast('Adrenalin kan ikke stjeles.',1800);return;}
 const why=cannotUse('p',id);if(why){toast(why,2200);sfx.no();return;}
 const ix=D.items.d.indexOf(id);if(ix<0)return;
 D.steal=false;D.busy=true;D.items.d.splice(ix,1);itemsUpdate();
 toast('Du stjal '+ITM[id].n+'!',1800);await sleep(600);
 const dead=await useItem('p',id,true);
 if(!dead&&D&&!D.over&&!D.rb)D.busy=false;
}
function signWaiver(){
 const r=D.wres;D.wres=null;D.waiver=false;D.busy=true;$('rules').style.display='none';
 for(let i=0;i<4;i++)setTimeout(()=>noise(.08,.06),i*130);
 toast('Signert.',1500);
 if(r)setTimeout(r,900);
}
duelClick=function(){
 if(!D||D.over)return;
 if(D.waiver){signWaiver();return;}
 if(D.busy||D.turn!=='p')return;
 raycaster.setFromCamera({x:0,y:0},camera);
 const hits=raycaster.intersectObjects([dealerG,gunG,...itemSp.p,...itemSp.d],true);
 for(const h of hits){
  let o=h.object;
  while(o){
   const ud=o.userData;
   if(ud&&ud.tag==='item'){
    if(D.steal){if(ud.who==='d')stealPick(ud.id);else toast('Velg en av dealerens gjenstander.',1800);return;}
    if(ud.who==='p'){playerItem(ud.id);return;}
    toast('Det er dealerens gjenstand.',1500);return;
   }
   if(ud&&ud.tag==='gun'){toast('Hagla: klikk dealeren for å skyte ham, F for å skyte deg selv',2200);return;}
   o=o.parent;
  }
  if(!D.steal&&isDealerObj(h.object)){playerShoot('d');return;}
 }
};
duelHover=function(){
 if(!D||D.over)return '';
 if(D.waiver)return 'Klikk: signer kontrakten';
 if(D.busy||D.turn!=='p')return 'Vent...';
 raycaster.setFromCamera({x:0,y:0},camera);
 const hits=raycaster.intersectObjects([dealerG,gunG,...itemSp.p,...itemSp.d],true);
 for(const h of hits){
  let o=h.object;
  while(o){
   const ud=o.userData;
   if(ud&&ud.tag==='item'){
    if(D.steal)return ud.who==='d'?(ud.id==='adr'?'Adrenalin kan ikke stjeles':'Klikk: stjel og bruk '+ITM[ud.id].n):'Velg en av dealerens gjenstander';
    return (ud.who==='p'?'Klikk: bruk ':'Dealerens ')+ITM[ud.id].n+' – '+ITM[ud.id].d;
   }
   if(ud&&ud.tag==='gun')return 'F: skyt deg selv';
   o=o.parent;
  }
  if(!D.steal&&isDealerObj(h.object))return 'Klikk: skyt dealeren';
 }
 return D.steal?'Velg en av dealerens gjenstander (adrenalin)':'Klikk dealeren: skyt ham · F: skyt deg selv';
};

startDuel=async function(){
 st.duel=true;st.busy=true;
 D={round:1,p:0,d:0,max:0,turn:'p',mag:[],known:null,knownBy:null,k:{p:{},d:{}},sawed:false,cuff:{p:false,d:false},items:{p:[],d:[]},busy:true,over:false,pot:150+100*st.deadline,revives:0,waiver:false,steal:false,rb:false,seenL:0,seenB:0};
 dDead=0;lean=0;fall=0;dealerRise();hud();
 toast('Du hører skritt bak deg...',1800);
 for(let i=0;i<3;i++){beep(60,.12,'sine',.12);await sleep(380);}
 sfx.thud();shake=.25;flash(.9,'#ffffff');
 await fade(1,120);
 noise(.5,.2);beep(2800,1.6,'sine',.02,-1500);
 doorTarget=0;st.seated=true;
 camera.position.set(0,1.55,7.0);yaw=Math.PI;pitch=-.75;
 setDark(true);itemsUpdate();lampsUpdate();
 await sleep(1700);
 (async()=>{for(let i=0;i<=26;i++){pitch=-.75+.5*i/26;await sleep(50);}})();
 await fade(.8,900);await fade(1,450);await fade(.45,900);await fade(1,300);await fade(0,1500);
 toast('...du våkner. Dealeren sitter rett overfor deg.',3500);
 await sleep(1200);
 showRules();D.waiver=true;D.busy=false;
 await new Promise(r=>{D.wres=r;});
 musicStart();
 await startRound();
};

roundEnd=async function(won){
 D.busy=true;D.rb=true;D.steal=false;
 if(!won)await fade(1,250);
 if(won&&D.round<3){
  toast('Du vant runde '+D.round+'!',2500);sfx.big();await sleep(2400);
  D.round++;await startRound();return;
 }
 if(!won&&D.round<3){
  toast('Alt blir svart...',1800);await sleep(1400);
  for(let i=0;i<6;i++)beep(300+i*150,.2,'sawtooth',.06,0,i*.18);
  await sleep(1400);noise(.4,.25);beep(90,.5,'square',.15,-40);await zap();shake=.3;
  D.revives++;toast('ZAP! Defibrillatoren bringer deg tilbake. Runden starter på nytt.',3200);
  await fade(0,1300);
  await startRound();return;
 }
 D.over=true;musicStop();
 if(won){
  const coins=Math.round(D.pot*(D.revives===0?1.5:1));
  st.coins+=coins;st.tickets+=8;const c=grantCharm();
  sfx.big();showBanner('DU SLO BUCK!','#7dff9a');coinRain(80);
  toast('Koffert: +'+coins+' mynter, +8 billetter'+(c?' og sjarmen '+c.n:'')+(D.revives===0?' (bonus: ingen defibrillator!)':''),6000);
 }else{
  const loss=Math.floor(st.coins/2);st.coins-=loss;
  toast('Dealeren vant. Du mistet '+loss+' mynter.',3500);sfx.fall();
 }
 hud();await sleep(won?4200:2600);
 itemSp.p.concat(itemSp.d).forEach(s=>scene.remove(s));itemSp={p:[],d:[]};
 await fade(1,900);
 camera.position.set(0,1.6,3.6);yaw=0;pitch=0;
 setDark(false);dealerRise();st.seated=false;doorTarget=0;gunTarget=Math.PI/2;
 st.duel=false;st.busy=false;D=null;hud();
 await fade(0,1300);
 if(st.spinsLeft<=0&&!st.final)setTimeout(endRound,800);
};

function challenge(){
 if(st.busy||st.duel||st.over||st.falling||panelOpen())return;
 panel(`<h2 style='color:#c0392b'>DØREN TIL BUCK</h2><p>Bak døren sitter Dealeren. Du blir slått ned bakfra og våkner ved bordet.<br>Vinn alle 3 rundene for en koffert med mynter, billetter og en gratis sjarm.<br>Taper du i runde 3, mister du halvparten av myntene.</p><button class='btn' id='go'>GÅ INN</button><button class='btn' id='cl'>Tilbake (Esc)</button>`);
 $('go').onclick=()=>{closePanel();lock();startDuel();};
 $('cl').onclick=()=>closePanel();
}
things.push({p:new THREE.Vector3(0,1.2,4.7),t:()=>'E: Åpne døren til Buck',a:challenge});
})();
