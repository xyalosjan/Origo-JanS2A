async function startDuel(){
 st.duel=true;st.busy=true;D={round:1,p:0,d:0,max:0,turn:'p',mag:[],known:null,sawed:false,cuff:{p:false,d:false},items:{p:[],d:[]},busy:true,over:false,pot:Math.max(60,st.debt)};
 hud();toast('Dealeren venter...',3000);sfx.thud();shake=.06;
 doorTarget=1;await sleep(1000);
 duelLight.intensity=14;tubeLight.intensity=6;
 let dy=((Math.PI-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;const ty=yaw+dy;
 st.seated=true;
 await glide(0,1.6,4.0,ty*.5+yaw*.5,0,700);await glide(0,1.6,6.2,ty,0,1000);await glide(0,1.55,7.0,ty,-.25,900);yaw=Math.PI;pitch=-.25;
 musicStart();toast(SAY[0],2500);showRules();await sleep(1200);
 await startRound();
}
async function startRound(){
 D.max=weightedHP();D.p=D.max;D.d=D.max;D.turn='p';D.cuff={p:false,d:false};D.sawed=false;D.known=null;
 lampsUpdate();hud();toast('RUNDE '+D.round+' \u2013 '+D.max+' ladninger',2200);await sleep(1500);
 await loadShells();dealItems();
 D.busy=false;promptPlayer();
}
async function loadShells(){
 const live=1+Math.floor(Math.random()*3)+(D.round>1?1:0),blank=1+Math.floor(Math.random()*3)+(D.round>1?1:0);
 const a=[];for(let i=0;i<live;i++)a.push(true);for(let i=0;i<blank;i++)a.push(false);
 shellSp.forEach(s=>scene.remove(s));shellSp=[];
 const sorted=a.slice().sort((x,y)=>y-x);
 sorted.forEach((l,i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.14,8),new THREE.MeshLambertMaterial({color:l?0xcc2a1a:0x4a5a7a,emissive:l?0x330000:0x0a1020}));m.position.set(-.35+i*.1,.97,8.35);scene.add(m);shellSp.push(m);});
 toast(live+' LIVE (r\u00f8d) \u00b7 '+blank+' BLANK (gr\u00e5)',3000);for(let i=0;i<sorted.length;i++){beep(700+i*40,.04,'square',.04);await sleep(120);}
 await sleep(1800);
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 D.mag=a;D.liveN=live;D.blankN=blank;D.seenL=0;D.seenB=0;D.known=null;shellSp.forEach(s=>scene.remove(s));shellSp=[];noise(.15,.1);beep(220,.1,'square',.05);hud();
}
function dealItems(){
 const n=[0,2,4][D.round-1];D.items={p:[],d:[]};
 for(let i=0;i<n;i++){D.items.p.push(ITK[Math.floor(Math.random()*ITK.length)]);D.items.d.push(ITK[Math.floor(Math.random()*ITK.length)]);}
 itemsUpdate();
}
let duelUIs='',rulesT=0;
function bolts(n){n=Math.max(n,0);return '<span class="bolt">'+'\u26a1'.repeat(n)+'</span><span class="lost">'+'\u26a1'.repeat(Math.max(D.max-n,0))+'</span>';}
function duelUI(){
 const el=$('duelui'),hp=$('help');
 if(!(st.duel&&D&&st.seated)){if(duelUIs!=='off'){el.style.display='none';hp.style.display='none';$('rules').style.display='none';$('debt').style.display='block';duelUIs='off';}return;}
 const mine=D.turn==='p'&&!D.busy&&!D.over,turn=D.over?'':(D.turn==='p'?(D.busy?'...':'DIN TUR'):'DEALERENS TUR');
 const Lk=D.liveN===undefined?'?':D.liveN-D.seenL,Bk=D.blankN===undefined?'?':D.blankN-D.seenB;
 let h='<div class="row"><div class="pl"><b>DU</b><br>'+bolts(D.p)+'</div><div><div class="turn '+(D.turn==='p'?'mine':'theirs')+'">'+turn+'</div><div>Runde '+D.round+'/3 \u00b7 '+D.mag.length+' skall igjen</div><div>Fortsatt i hagla: <span class="liv">\ud83d\udd34 '+Lk+' live</span> \u00b7 <span class="bla">\u26aa '+Bk+' blank</span></div></div><div class="pl"><b>DEALER</b><br>'+bolts(D.d)+'</div></div>';
 if(D.sawed)h+='<div class="note">\ud83e\ude9a Neste skudd gj\u00f8r dobbel skade</div>';
 if(D.knownBy==='p'&&D.known!==null)h+='<div class="note">\ud83d\udd0d Du vet at neste skall er '+(D.known?'LIVE':'BLANK')+'</div>';
 if(D.cuff.d)h+='<div class="note">\u26d3\ufe0f Dealeren er i h\u00e5ndjern</div>';
 if(D.cuff.p)h+='<div class="note">\u26d3\ufe0f Du er i h\u00e5ndjern</div>';
 const key=h+mine;
 if(key!==duelUIs){duelUIs=key;el.innerHTML=h;el.style.display='block';$('debt').style.display='none';
  hp.innerHTML='<span class="chip"><b>KLIKK</b> p\u00e5 dealeren = skyt ham</span><span class="chip"><b>F</b> eller h\u00f8yreklikk = skyt deg selv</span><span class="chip"><b>KLIKK</b> p\u00e5 gjenstand = bruk den</span>';
  hp.style.display='block';hp.className='ov'+(mine?'':' dim');}
}
function showRules(){$('rules').innerHTML='<b>SLIK SPILLER DU</b><br>Hagla har <span style="color:#ff7a6a">live</span> (r\u00f8de) og <span style="color:#bbbbbb">blanke</span> (gr\u00e5) skall i tilfeldig rekkef\u00f8lge.<br>\u2022 <b>Skyt dealeren</b>: live tar en ladning fra ham.<br>\u2022 <b>Skyt deg selv</b>: blank = du f\u00e5r en ny tur, live = du mister en ladning.<br>\u2022 Den som g\u00e5r tom for ladninger (\u26a1) taper runden.<br>\u2022 Gjenstandene p\u00e5 bordet hjelper deg \u2013 pek p\u00e5 dem for \u00e5 se hva de gj\u00f8r.';$('rules').style.display='block';rulesT=performance.now()+14000;}
function promptPlayer(){toast('Din tur \u2013 klikk dealeren for \u00e5 skyte ham, F for \u00e5 skyte deg selv',3500);}
async function useItem(who,id){
 const arr=D.items[who],ix=arr.indexOf(id);if(ix<0)return;arr.splice(ix,1);itemsUpdate();const other=who==='p'?'d':'p';
 const nm=who==='p'?'Du':'Dealeren';
 if(id==='lupe'){D.known=D.mag[0];D.knownBy=who;toast(who==='p'?'Lupe: neste skudd er '+(D.mag[0]?'LIVE':'BLANK'):'Dealeren kikker i kammeret...',2200);beep(1000,.1,'triangle',.05);}
 else if(id==='beer'){const e=D.mag.shift();if(e)D.seenL++;else D.seenB++;D.known=null;toast(nm+' kastet ut en '+(e?'LIVE':'blank')+' skall',2200);noise(.2,.1);beep(300,.2,'square',.05);}
 else if(id==='cig'){if(D[who]<D.max)D[who]++;lampsUpdate();toast(nm+' r\u00f8ykte: +1 ladning',2200);sfx.charm();}
 else if(id==='cuffs'){D.cuff[other]=true;toast(nm+' satte h\u00e5ndjern p\u00e5 '+(who==='p'?'dealeren':'deg')+': hopper over neste tur',2600);beep(500,.05,'square',.06);beep(450,.05,'square',.06,0,.08);}
 else if(id==='saw'){D.sawed=true;toast(nm+' sagde av l\u00f8pet: dobbel skade',2200);noise(.35,.12);}
 hud();await sleep(900);
 if(!D.mag.length&&!D.over){await loadShells();dealItems();}
}
async function shoot(by,at){
 D.busy=true;gunTarget=at==='d'?0:Math.PI;await sleep(700);
 $('rules').style.display='none';const live=D.mag.shift(),dmg=D.sawed?2:1;if(live)D.seenL++;else D.seenB++;D.sawed=false;D.known=null;
 if(live){sfx.shot();muzzle.intensity=60;setTimeout(()=>{muzzle.intensity=0;},90);shake=.12;flash(.7,'#fff3c0');D[at]=Math.max(0,D[at]-dmg);lampsUpdate();
  if(at==='d')dFlinch=1;else{shake=.2;flash(.8,'#ff2a1a');}toast((at==='p'?'Du ble':'Dealeren ble')+' truffet! LIVE',2000);}
 else{beep(1300,.04,'square',.07);noise(.06,.05);toast('*klikk* Blank',1600);}
 hud();await sleep(1100);
 if(D.d<=0||D.p<=0)return roundEnd(D.d<=0);
 if(!D.mag.length){await loadShells();dealItems();}
 let keep=!live&&at===by;let nxt=keep?by:(by==='p'?'d':'p');
 if(!keep&&D.cuff[nxt]){D.cuff[nxt]=false;toast((nxt==='p'?'Du':'Dealeren')+' er i h\u00e5ndjern \u2013 hopper over',2200);await sleep(900);nxt=by;}
 D.turn=nxt;gunTarget=Math.PI/2;D.busy=false;
 if(D.turn==='d')await dealerTurn();else promptPlayer();
}
async function dealerTurn(){
 if(!D||D.over)return;D.busy=true;await sleep(900);toast(SAY[Math.floor(Math.random()*SAY.length)],1600);await sleep(900);
 const it=()=>D.items.d;
 if(it().includes('cig')&&D.d<D.max)await useItem('d','cig');
 if(D.known===null&&it().includes('lupe')&&D.mag.length>1)await useItem('d','lupe');
 if(!D.cuff.p&&it().includes('cuffs'))await useItem('d','cuffs');
 if(D.known===false&&it().includes('beer'))await useItem('d','beer');
 if(D.over)return;
 const lv=D.mag.filter(x=>x).length/D.mag.length;let at;
 if(D.known===true){at='p';if(it().includes('saw'))await useItem('d','saw');}
 else if(D.known===false)at='d';
 else at=lv>=.5?'p':'d';
 await shoot('d',at);
}
async function playerShoot(at){
 if(!D||D.over||D.busy||D.turn!=='p')return;
 await shoot('p',at);
}
async function playerItem(id){
 if(!D||D.over||D.busy||D.turn!=='p')return;D.busy=true;await useItem('p',id);D.busy=false;
}
function duelClick(){
 if(!D||D.over||D.busy||D.turn!=='p')return;
 raycaster.setFromCamera({x:0,y:0},camera);
 const hits=raycaster.intersectObjects([dealerG,gunG,...itemSp.p],true);
 for(const h of hits){let o=h.object;while(o){if(o.userData&&o.userData.tag){const t=o.userData.tag;
  if(t==='item'){playerItem(o.userData.id);return;}if(t==='gun'){toast('Hagla: klikk dealeren for \u00e5 skyte ham, F for \u00e5 skyte deg selv',2200);return;}}o=o.parent;}
  if(isDealerObj(h.object)){playerShoot('d');return;}}
}
function isDealerObj(o){while(o){if(o===dealerG)return true;o=o.parent;}return false;}
function duelHover(){
 if(!D||D.over)return '';if(D.busy||D.turn!=='p')return 'Vent...';
 raycaster.setFromCamera({x:0,y:0},camera);
 const hits=raycaster.intersectObjects([dealerG,gunG,...itemSp.p],true);
 for(const h of hits){let o=h.object;while(o){if(o.userData&&o.userData.tag==='item')return 'Klikk: bruk '+ITM[o.userData.id].n+' \u2013 '+ITM[o.userData.id].d;if(o.userData&&o.userData.tag==='gun')return 'F: skyt deg selv';o=o.parent;}
  if(isDealerObj(h.object))return 'Klikk: skyt dealeren';}
 return 'Klikk dealeren: skyt ham \u00b7 F: skyt deg selv';
}
async function roundEnd(won){
 D.busy=true;
 if(won&&D.round<3){toast('Du vant runde '+D.round+'!',2500);sfx.big();dDead=0;D.round++;await sleep(2200);await startRound();return;}
 D.over=true;musicStop();
 if(won){dDead=1;toast('Du slo Dealeren! Pott +'+D.pot,3500);sfx.big();st.coins+=D.pot;}
 else{const loss=Math.floor(st.coins/2);st.coins-=loss;toast('Dealeren vant. Du mistet '+loss+' mynter.',3500);sfx.fall();}
 hud();await sleep(2600);
 itemSp.p.concat(itemSp.d).forEach(s=>scene.remove(s));itemSp={p:[],d:[]};
 await glide(0,1.6,6.2,Math.PI,0,900);await glide(0,1.6,3.6,0,0,1300);
 st.seated=false;doorTarget=0;duelLight.intensity=0;tubeLight.intensity=0;dDead=0;dFlinch=0;gunTarget=Math.PI/2;
 st.duel=false;st.busy=false;D=null;hud();
 if(st.spinsLeft<=0&&!st.final)setTimeout(endRound,800);
}
function panel(h){$('panel').innerHTML=h;$('panel').style.display='flex';if(document.pointerLockElement)document.exitPointerLock();}
function closePanel(force){if(st.duel&&!force)return;$('panel').style.display='none';}
function panelOpen(){return $('panel').style.display==='flex';}
function newRun(){st=newState();st.spinsLeft=roundSpins();grid=['c','l','v','b','d','c','l','v','b'];winCells=[];floorM.visible=true;restock();rebuildDesk();hud();drawScreen();toast('Betal gjelden før fristen går ut.',3500);}

let yaw=Math.PI/2,pitch=0,locked=false,phoneRing=0,started=false;let vx=0,vz=0,skipMove=0;const keys={};
function lock(){cv.requestPointerLock();}
$('start').onclick=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();started=true;lock();};
cv.addEventListener('click',()=>{if(!locked){if(!panelOpen())lock();return;}if(st.duel)duelClick();});cv.addEventListener('contextmenu',e=>{e.preventDefault();if(st.duel&&locked)playerShoot('p');});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;skipMove=3;for(const k in keys)keys[k]=false;vx=0;vz=0;if(started)$('startTxt').textContent='Pause – klikk for å fortsette';$('start').style.display=(locked||panelOpen())?'none':'flex';});
document.addEventListener('mousemove',e=>{if(!locked)return;if(skipMove>0){skipMove--;return;}const mx=Math.abs(e.movementX)>120?0:e.movementX,my=Math.abs(e.movementY)>120?0:e.movementY;yaw-=mx*.0022;pitch=Math.max(-1.3,Math.min(1.3,pitch-my*.0022));if(st.seated&&!(D&&D.busy&&D.over)){yaw=Math.max(Math.PI-1.1,Math.min(Math.PI+1.1,yaw));pitch=Math.max(-.7,Math.min(.5,pitch));}});
document.addEventListener('keydown',e=>{
 keys[e.code]=true;
 if(e.code==='KeyE'&&locked&&!panelOpen()&&!st.duel){const n=nearest();if(n)n.a();}
 if(e.code==='KeyF'&&locked&&st.duel)playerShoot('p');
 if(e.code==='KeyB'&&e.shiftKey&&e.altKey&&locked&&!panelOpen()&&!st.duel&&!st.busy&&!st.over)startDuel();
 if(e.code==='Escape'&&panelOpen()&&!st.duel&&!st.over)closePanel();
});
document.addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;vx=0;vz=0;});
function nearest(){let b=null,bd=2.3;for(const t of things){const d=Math.hypot(camera.position.x-t.p.x,camera.position.z-t.p.z);if(d<bd){bd=d;b=t;}}return b;}
newRun();

const clock=new THREE.Clock();let tAcc=0;
function loop(){
 const dt=Math.min(clock.getDelta(),.05);tAcc+=dt;
 if(locked&&!panelOpen()&&!st.falling&&!st.seated){
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0);const sp=(keys.ShiftLeft?4.5:2.8);
  const tx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*sp,tz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*sp,kk=1-Math.exp(-12*dt);
  vx+=(tx-vx)*kk;vz+=(tz-vz)*kk;camera.position.x+=vx*dt;camera.position.z+=vz*dt;
  camera.position.x=Math.max(-1.25,Math.min(1.5,camera.position.x));camera.position.z=Math.max(window.CZ?CZ(-4.2):-4.2,Math.min(4.2,camera.position.z));
 }
 if(st.falling)camera.position.y-=dt*7;else if(!st.seated&&(camera.position.y<1.5||camera.position.y>1.7))camera.position.y=1.6;
 gunYaw+=(gunTarget-gunYaw)*(1-Math.exp(-9*dt));gunG.rotation.y=gunYaw;
 doorT+=(doorTarget-doorT)*(1-Math.exp(-3.5*dt));doorMesh.position.y=1.25+doorT*2.4;doorMesh.visible=doorT<.97;
 dFlinch=Math.max(0,dFlinch-dt*2);dHead.rotation.x=-dFlinch*.5+Math.sin(tAcc*1.6)*.03;dHead.position.y=1.85+Math.sin(tAcc*1.3)*.012;dealerG.rotation.x=(dDead?Math.min(1.2,(dealerG.rotation.x||0)+dt*1.2):0);
 const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;shake*=.9;if(shake<.001)shake=0;
 camera.rotation.set(pitch+sy,yaw+sx,0);
 bulbG.rotation.z=Math.sin(tAcc*1.1)*.07;bulbG.rotation.x=Math.cos(tAcc*.9)*.06;
 bulb.intensity=22+Math.sin(tAcc*7)*1.5+(Math.random()<.015?-14:0);
 pitLight.intensity=8+Math.sin(tAcc*3)*2;
 bulbs.forEach((b,i)=>b.material.color.set(winFlash>0?(Math.random()<.5?0xffffff:0xff40a0):(((Math.floor(tAcc*4)+i)%2)?0xffd24a:0x553300)));
 if(winFlash>0){winFlash-=dt;slotLight.intensity=5+9*Math.abs(Math.sin(tAcc*14));}else slotLight.intensity=5;
 doorLamp.intensity=(st.final&&!st.over)?(Math.sin(tAcc*8)>0?6:0):0;
 const fl=$('flash');if(+fl.style.opacity>0)fl.style.opacity=Math.max(0,+fl.style.opacity-dt*1.5);
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.v.y-=7*dt;p.m.position.addScaledVector(p.v,dt);if(p.m.position.y<.05){p.m.position.y=.05;p.v.y*=-.35;p.v.x*=.6;p.v.z*=.6;}if(p.life<=0){scene.remove(p.m);parts.splice(i,1);}}
 for(let i=floaters.length-1;i>=0;i--){const f=floaters[i];f.life-=dt;f.s.position.y+=dt*.6;f.s.material.opacity=Math.min(1,f.life);if(f.life<=0){scene.remove(f.s);floaters.splice(i,1);}}
 deskSprites.forEach(s=>{if(s.userData.pop>0){s.userData.pop-=dt;s.position.y=s.userData.base+Math.sin(s.userData.pop*10)*.12;}else s.position.y=s.userData.base;});
 if(phoneRing>0){phoneRing-=dt;phG.position.z=(phG.userData.z0||2.0)+Math.sin(tAcc*60)*.012;shake=Math.max(shake,.01);}else phG.position.z=(phG.userData.z0||2.0);
 if(st.final&&!st.over&&st.count>0&&!st.busy){st.count-=dt;$('count').style.display='block';$('count').textContent=Math.ceil(st.count);if(st.count<=0){$('count').style.display='none';gameOver();}}
 else if(!st.final)$('count').style.display='none';
 if(toastT&&performance.now()>toastT){$('toast').textContent='';toastT=0;}
 if(rulesT&&performance.now()>rulesT){$('rules').style.display='none';rulesT=0;}
 duelUI();
 const p=$('prompt');
 if(st.seated&&D&&!D.over){const hv=duelHover();if(hv&&locked){p.style.display='block';p.textContent=hv;}else p.style.display='none';}
 else{const n=nearest();if(n&&locked&&!panelOpen()&&!st.duel){p.style.display='block';p.textContent=n.t();}else p.style.display='none';}
 renderer.render(scene,camera);requestAnimationFrame(loop);
}
loop();


