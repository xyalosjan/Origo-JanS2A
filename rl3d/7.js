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
const V3=THREE.Vector3;
for(let i=things.length-1;i>=0;i--){try{if(String(things[i].t()).indexOf('Buck')>=0)things.splice(i,1);}catch(e){}}

const css=document.createElement('style');
css.textContent=`
#duelui{background:rgba(0,0,0,.55)!important;border:1px solid #3a3a30!important;min-width:300px!important}
#contract{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.82)}
#paper{width:min(520px,92vw);max-height:92vh;overflow:auto;background:#cdb9b4;color:#120808;padding:22px 28px;font-family:'Courier New',monospace;box-shadow:0 0 40px #000;position:relative}
#paper h2{font:900 34px Impact,'Arial Narrow',sans-serif;letter-spacing:1px;margin:0 0 8px;text-align:center;border-bottom:4px solid #120808}
#paper p{font-size:11px;line-height:1.35;margin:6px 0;text-align:justify}
#paper .nm{display:flex;align-items:flex-end;gap:10px;margin-top:16px;font:900 22px Impact,sans-serif}
#paper input{flex:1;min-width:0;font:italic 28px 'Brush Script MT','Segoe Script',cursive;background:transparent;border:0;border-bottom:3px solid #120808;color:#1a0a0a;outline:0}
#paper button{margin-top:14px;width:100%;padding:10px;font:900 20px Impact,sans-serif;background:#120808;color:#cdb9b4;border:0;cursor:pointer}
#paper::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 20% 80%,rgba(120,0,20,.35),transparent 18%),radial-gradient(circle at 80% 20%,rgba(120,0,20,.3),transparent 15%);pointer-events:none}
`;
document.head.appendChild(css);
const blk=document.createElement('div');blk.id='blk';blk.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:25';document.body.appendChild(blk);
const lensEl=document.createElement('div');lensEl.style.cssText='position:fixed;left:50%;top:52%;width:52vmin;height:52vmin;transform:translate(-50%,-50%);border-radius:50%;border:10px solid #2a1c14;box-shadow:0 0 0 120vmax rgba(0,0,0,.72),inset 0 0 50px rgba(170,210,255,.35);pointer-events:none;display:none;z-index:24';document.body.appendChild(lensEl);
const ct=document.createElement('div');ct.id='contract';
ct.innerHTML=`<div id='paper'><h2>GENERAL RELEASE OF LIABILITY</h2><p>Ved å signere erklærer du at du frivillig deltar i et spill med 12-gauge hagle, med livet ditt som innsats. Klubben er ikke ansvarlig for tap av liv, lemmer, minner eller mynter.</p><p>Du bekrefter at skarpe skall er skarpe, at blanke skall ikke er en garanti, og at Dealeren ikke tar imot klager.</p><p>Vinner du tre runder, går du herfra med kofferten. Taper du, forsvinner du fra alle registre. Defibrillatoren er kun tilgjengelig i runde 1 og 2.</p><div class='nm'>ENTER NAME:<input id='cname' maxlength='14' autocomplete='off' spellcheck='false'></div><button id='csign'>SIGNER</button></div>`;
document.body.appendChild(ct);
function fade(a,ms){blk.style.transition='opacity '+ms+'ms linear';blk.style.opacity=a;return sleep(ms);}
async function zap(){blk.style.transition='none';blk.style.background='#fff';blk.style.opacity=1;await sleep(130);blk.style.background='#000';}

ITM.med={e:'💊',n:'Utløpt medisin',d:'50 %: +2 ladninger. 50 %: -1 ladning'};
ITM.inv={e:'🔀',n:'Inverter',d:'bytter live/blank på skallet i kammeret'};
ITM.phone={e:'📱',n:'Burner-telefon',d:'forteller hva et senere skall er'};
ITM.adr={e:'💉',n:'Adrenalin',d:'stjel og bruk en gjenstand fra dealeren'};
ITM.lupe.d='viser om skallet i kammeret er live eller blank';
ITM.beer.d='kaster ut skallet i kammeret og viser hva det var';
ITM.cig.d='gir +1 ladning';
ITM.cuffs.d='dealeren hopper over neste tur';
ITM.saw.d='neste skudd gjør dobbel skade';
['med','inv','phone','adr'].forEach(k=>{if(!ITK.includes(k))ITK.push(k);});

let contractOpen=false;
const _po=window.panelOpen;
window.panelOpen=function(){return contractOpen||_po();};

const brickT=(rx,ry)=>ctex(128,128,(g,w,h)=>{g.fillStyle='#120a08';g.fillRect(0,0,w,h);for(let r=0;r<8;r++){const y=r*16,off=(r%2)*16;for(let c=-1;c<5;c++){const x=c*32+off,s=Math.floor(Math.random()*30);g.fillStyle='rgb('+(66+s)+','+(32+s/2)+','+(28+s/2)+')';g.fillRect(x+1,y+1,30,14);}}for(let i=0;i<500;i++){g.fillStyle='rgba(0,0,0,'+rnd(.1,.4)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2);}for(let y=70;y<h;y++){g.fillStyle='rgba(0,0,0,'+((y-70)/140)+')';g.fillRect(0,y,w,1);}},rx,ry);
function feltTex(){return ctex(512,350,(g,w,h)=>{
 g.fillStyle='#4f5a44';g.fillRect(0,0,w,h);
 for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'#434d3a':'#5d6a4e';g.fillRect(Math.random()*w,Math.random()*h,2,2);}
 g.strokeStyle='#d6d2b4';g.lineWidth=3;
 [24,73,278,326].forEach(y=>[94,202,310,418].forEach(x=>g.strokeRect(x-45,y-20,90,40)));
 g.beginPath();g.arc(256,175,95,0,Math.PI*2);g.stroke();
 g.strokeRect(146,160,220,30);for(let i=1;i<8;i++){g.beginPath();g.moveTo(146+i*27.5,160);g.lineTo(146+i*27.5,190);g.stroke();}
 for(let i=0;i<30;i++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(Math.random()*w,Math.random()*h,rnd(10,40),rnd(3,10));}
 g.strokeStyle='#1a1410';g.lineWidth=8;g.strokeRect(0,0,w,h);
},1,1);}
scene.children.forEach(o=>{
 if(!o.isMesh||!o.geometry||o.geometry.type!=='BoxGeometry')return;
 const p=o.position;
 if(Math.abs(p.z-ZC)<.01&&Math.abs(Math.abs(p.x)-(HW+.1))<.01)o.material=M(brickT(3,1.4),0x9a9a9a);
 if(Math.abs(p.z-ZE)<.01&&Math.abs(p.x)<.01)o.material=M(brickT(2,1.4),0x9a9a9a);
});
fl2.material=M(concrete(3,3),0x555555);
tableG.children[0].material=M(feltTex(),0xd0d0d0);

function speaker(x,z){
 const g=grp(x,0,z,Math.PI/2);box(.8,1.2,.55,L(0x1c1a18),0,.6,0,g);
 [.82,.32].forEach(y=>{const c=canvasPlane(.5,.5,64,64,0,y,.28,0,g),k=c.c.getContext('2d');k.fillStyle='#0c0b0a';k.fillRect(0,0,64,64);k.strokeStyle='#4a4640';k.lineWidth=3;k.beginPath();k.arc(32,32,26,0,7);k.stroke();k.beginPath();k.arc(32,32,12,0,7);k.stroke();c.t.needsUpdate=true;});
}
speaker(-2.3,10.4);speaker(-2.3,11.5);
{const g=grp(2.35,0,10.6,-Math.PI/2);box(.7,.9,1.3,L(0x1a1816),0,.45,0,g);box(.5,.3,.9,L(0x22201c),0,1.05,0,g);const c=canvasPlane(.7,.18,96,24,0,1.05,.46,0,g),k=c.c.getContext('2d');k.fillStyle='#050a05';k.fillRect(0,0,96,24);k.fillStyle='#4dff7a';for(let i=0;i<8;i++)k.fillRect(6+i*11,8,6,8);c.t.needsUpdate=true;}
function stageLight(x){
 const g=grp(x,3.0,9.4,0);box(.03,.8,.03,L(0x0a0a0a),0,.4,0,g);
 const h=new THREE.Mesh(new THREE.CylinderGeometry(.14,.3,.5,8),L(0x111111));h.rotation.x=.9;g.add(h);
 const l=new THREE.Mesh(new THREE.CircleGeometry(.26,10),B(0x7a3220));l.position.set(0,-.18,.2);l.rotation.x=.9-Math.PI/2+Math.PI;g.add(l);
}
stageLight(-1.4);stageLight(1.4);

{
 const gg=mask.c.getContext('2d');
 gg.fillStyle='#a8a296';gg.fillRect(0,0,64,72);
 for(let i=0;i<160;i++){gg.fillStyle='rgba(0,0,0,.22)';gg.fillRect(Math.random()*64,Math.random()*72,2,2);}
 gg.fillStyle='#030303';gg.beginPath();gg.ellipse(20,26,9,11,0,0,7);gg.fill();gg.beginPath();gg.ellipse(44,26,9,11,0,0,7);gg.fill();
 gg.fillStyle='#ff1a10';gg.fillRect(19,28,3,3);gg.fillRect(43,28,3,3);
 gg.fillStyle='#050000';gg.fillRect(8,46,48,18);
 gg.fillStyle='#d8d2c0';
 for(let k=0;k<9;k++){gg.beginPath();gg.moveTo(8+k*5.4,46);gg.lineTo(10.7+k*5.4,56);gg.lineTo(13.4+k*5.4,46);gg.fill();gg.beginPath();gg.moveTo(8+k*5.4,64);gg.lineTo(10.7+k*5.4,55);gg.lineTo(13.4+k*5.4,64);gg.fill();}
 gg.strokeStyle='#2a2620';gg.lineWidth=1;gg.beginPath();gg.moveTo(32,2);gg.lineTo(30,14);gg.lineTo(34,22);gg.moveTo(6,34);gg.lineTo(14,40);gg.stroke();
 mask.t.needsUpdate=true;
}
dHead.scale.set(1.25,1.25,1.25);

gunG.children.slice().forEach(c=>{if(c!==muzzle)gunG.remove(c);});
const steel=M(metal('#34322e')),wood=M(metal('#5a3a1e'));
const barG=new THREE.Group();barG.position.set(0,0,.1);gunG.add(barG);
{const b=new THREE.Mesh(new THREE.CylinderGeometry(.028,.03,1.0,10),steel);b.rotation.x=Math.PI/2;b.position.set(0,0,.5);barG.add(b);box(.02,.03,.02,L(0x222222),0,.04,.98,barG);}
const tube=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.78,8),steel);tube.rotation.x=Math.PI/2;tube.position.set(0,-.06,.5);gunG.add(tube);
box(.085,.12,.36,steel,0,-.01,-.05,gunG);
box(.088,.012,.12,L(0x050505),0,.052,-.03,gunG);
const stock=box(.07,.14,.5,wood,0,-.03,-.46,gunG);stock.rotation.x=-.1;
const pumpG=new THREE.Group();pumpG.position.set(0,-.06,.5);gunG.add(pumpG);box(.09,.08,.3,wood,0,0,0,pumpG);

const dispG=grp(1.28,1.02,8.35,Math.PI+.35);
box(.62,.42,.1,L(0x151515),0,0,0,dispG);
const dsp=canvasPlane(.54,.34,224,144,0,0,.056,0,dispG);
const dispL=new THREE.PointLight(0x55ff77,0,3,2);dispL.position.set(1.0,1.2,8.2);scene.add(dispL);
dispG.visible=false;
function bolt(g,x,y,s,col){g.fillStyle=col;g.beginPath();g.moveTo(x+.6*s,y);g.lineTo(x,y+.55*s);g.lineTo(x+.45*s,y+.55*s);g.lineTo(x+.3*s,y+s);g.lineTo(x+.95*s,y+.4*s);g.lineTo(x+.5*s,y+.4*s);g.closePath();g.fill();}
function drawDisp(){
 const g=dsp.c.getContext('2d');g.fillStyle='#020a04';g.fillRect(0,0,224,144);g.textAlign='left';g.font='bold 14px Courier New';
 [['DEALER','d',8],['DEG','p',70]].forEach(r=>{g.fillStyle='#4dff7a';g.fillText(r[0],10,r[2]+10);for(let i=0;i<(D?D.max:4);i++)bolt(g,10+i*40,r[2]+16,36,(D&&i<D[r[1]])?'#6bff8c':'#14331c');});
 g.fillStyle='#2a7a40';g.font='bold 11px Courier New';g.fillText(D?'RUNDE '+D.round+'/3':'',10,138);
 for(let y=0;y<144;y+=3){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,y,224,1);}
 dsp.t.needsUpdate=true;
}
lampsUpdate=function(){hpL.p.concat(hpL.d).forEach(m=>{m.visible=false;});drawDisp();};
drawDisp();

const pc=document.createElement('canvas');pc.width=256;pc.height=350;
{const g=pc.getContext('2d');g.fillStyle='#cdb9b4';g.fillRect(0,0,256,350);g.fillStyle='#120808';g.font='bold 22px Impact';g.textAlign='center';g.fillText('GENERAL RELEASE',128,34);g.fillText('OF LIABILITY',128,58);for(let i=0;i<22;i++)g.fillRect(24,76+i*10,208-Math.random()*40,3);g.font='bold 14px Impact';g.textAlign='left';g.fillText('ENTER NAME:',24,330);g.fillRect(110,334,120,2);}
const pTex=new THREE.CanvasTexture(pc);pTex.colorSpace=THREE.SRGBColorSpace;
const paperMesh=new THREE.Mesh(new THREE.PlaneGeometry(.42,.57),new THREE.MeshBasicMaterial({map:pTex}));
paperMesh.rotation.x=-Math.PI/2;paperMesh.rotation.z=.12;paperMesh.position.set(.05,.945,7.85);paperMesh.visible=false;scene.add(paperMesh);
const chShell=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.14,10),new THREE.MeshBasicMaterial({color:0xff2a1a}));chShell.rotation.z=Math.PI/2;chShell.visible=false;scene.add(chShell);
const cuffSp=emojiSprite('⛓️',.32);cuffSp.position.set(0,1.3,9.3);cuffSp.visible=false;
const tableL=new THREE.PointLight(0xffe0b0,0,5,2);tableL.position.set(0,2.3,8.0);scene.add(tableL);

let dark=false,leanT=0,fallT=0,lean=0,fall=0,pumpT=0,sawT=1;
const amb=scene.children.find(o=>o.isAmbientLight);
function lowRes(on){const RS=on?Math.max(2.6,innerWidth/760):Math.max(1.5,innerWidth/1280),w=Math.max(320,Math.floor(innerWidth/RS)),h=Math.max(200,Math.floor(innerHeight/RS));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function setDark(on){
 dark=on;const c=on?0x050808:0x070504;scene.fog.color.set(c);scene.background.set(c);
 cv.style.filter=on?'contrast(1.3) saturate(.55) sepia(.3) hue-rotate(-14deg) brightness(.92)':'';
 lowRes(on);
 if(!on){scene.fog.near=2.5;scene.fog.far=11;if(amb)amb.intensity=.7;duelLight.intensity=0;tubeLight.intensity=0;tableL.intensity=0;}
}
addEventListener('resize',()=>{if(dark)lowRes(true);});

const fx=[];
function addFx(m,v,life,g,floorY,fo){scene.add(m);fx.push({m,v,life,t:life,g:g||0,fy:floorY,fo:!!fo});}
function ejectShell(live){
 gunG.updateMatrixWorld(true);
 const m=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.09,8),new THREE.MeshBasicMaterial({color:live?0xd8281a:0x9a9a9a}));
 m.position.copy(gunG.localToWorld(new V3(0,.08,-.03)));
 addFx(m,new V3(rnd(-.3,.3),1.7,rnd(-.7,.7)),2.2,6,.95);
 beep(1800,.05,'triangle',.04);
}
function blood(){
 const hp=dHead.getWorldPosition(new V3());
 for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.04,.04,.04),new THREE.MeshBasicMaterial({color:0xff3b8d,transparent:true}));m.position.copy(hp);addFx(m,new V3(rnd(-1.2,1.2),rnd(.4,2.2),rnd(-3.6,-.4)),1.5,5,undefined,true);}
}
function smoke(x,y,z){
 for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.07),new THREE.MeshBasicMaterial({color:0x8a8a84,transparent:true,opacity:.5}));m.position.set(x+rnd(-.08,.08),y,z+rnd(-.08,.08));addFx(m,new V3(rnd(-.1,.1),rnd(.2,.5),rnd(-.1,.1)),2.2,0,undefined,true);}
}
async function pump(){pumpT=1;noise(.05,.12);beep(160,.06,'square',.08);await sleep(230);noise(.06,.12);beep(110,.08,'square',.08);await sleep(170);}
function dealerHit(dead){dFlinch=1;if(dead){fallT=1.45;leanT=0;}else{leanT=.6;setTimeout(()=>{leanT=0;},650);}}
function dealerRise(){fallT=0;leanT=0;}

const gp=new V3(-.5,.97,8.3);let gyawC=Math.PI/2,gpitC=0,lastT=Date.now();
const angDiff=(a,b)=>((a-b+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
function gunTargetPose(){
 if(D&&D.holding&&!D.dg){
  const Y=yaw,P=pitch,fw=new V3(-Math.sin(Y)*Math.cos(P),Math.sin(P),-Math.cos(Y)*Math.cos(P)),rt=new V3(Math.cos(Y),0,-Math.sin(Y));
  if(D.aimSelf)return{p:camera.position.clone().addScaledVector(fw,.5).addScaledVector(rt,.04).add(new V3(0,-.14,0)),yaw:Y,pitch:-.25,fast:true};
  return{p:camera.position.clone().addScaledVector(fw,.6).addScaledVector(rt,.2).add(new V3(0,-.2,0)),yaw:Y+Math.PI,pitch:-P*.9+.02,fast:true};
 }
 if(D&&D.dg)return{p:new V3(-.1,1.15,9.3),yaw:D.dgAim==='p'?Math.PI:0,pitch:0};
 return{p:new V3(-.5,.97,8.3),yaw:Math.PI/2,pitch:0};
}
const _R=renderer.render.bind(renderer);
renderer.render=function(a,b){
 const now=Date.now(),dt=Math.min(.05,(now-lastT)/1000);lastT=now;
 lean+=(leanT-lean)*.2;fall+=(fallT-fall)*.07;dealerG.rotation.x=lean+fall;
 const T=gunTargetPose(),r=T.fast?.5:.14;
 gp.lerp(T.p,r);gyawC+=angDiff(T.yaw,gyawC)*r;gpitC+=(T.pitch-gpitC)*r;
 gunG.position.copy(gp);gunG.rotation.set(gpitC,gyawC,window.__gunRoll?__gunRoll():0,'YXZ');
 if(pumpT>0)pumpT=Math.max(0,pumpT-.045);
 pumpG.position.z=.5-.2*Math.sin(Math.PI*(1-pumpT));
 barG.scale.z+=(sawT-barG.scale.z)*.2;
 dispG.visible=!!(D&&st.duel);dispL.intensity=dispG.visible?1.4:0;
 cuffSp.visible=!!(D&&D.cuff&&D.cuff.d);
 if(dark){
  bulb.intensity*=.25;pitLight.intensity*=.3;
  scene.fog.near=2.2;scene.fog.far=9.5;if(amb)amb.intensity=.38;
  duelLight.intensity=5+Math.sin(now/400);
  tubeLight.intensity=Math.random()<.04?.4:2.4;
  tableL.intensity=11+Math.sin(now/230)*.6;
 }
 for(let i=fx.length-1;i>=0;i--){
  const f=fx[i];f.t-=dt;f.v.y-=f.g*dt;f.m.position.addScaledVector(f.v,dt);
  if(f.fy!==undefined&&f.m.position.y<f.fy){f.m.position.y=f.fy;f.v.y*=-.3;f.v.x*=.5;f.v.z*=.5;}
  if(f.fo&&f.m.material)f.m.material.opacity=Math.max(0,f.t/f.life);
  if(f.t<=0){scene.remove(f.m);fx.splice(i,1);}
 }
 return _R(a,b);
};

function syncKnown(){D.known=(D.k.p[0]!==undefined)?D.k.p[0]:null;D.knownBy=D.known===null?null:'p';}
function shiftK(){['p','d'].forEach(w=>{const n={};Object.keys(D.k[w]).forEach(i=>{if(+i>0)n[+i-1]=D.k[w][i];});D.k[w]=n;});}
function cannotUse(who,id){
 const other=who==='p'?'d':'p';
 if(id==='cuffs'&&D.cuff[other])return (who==='p'?'Dealeren':'Du')+' er allerede i håndjern.';
 if(id==='saw'&&D.sawed)return 'Hagla er allerede sagd av.';
 if(id==='adr'&&!D.items[other].some(x=>x!=='adr'))return (who==='p'?'Dealeren':'Du')+' har ingenting å stjele.';
 if(id==='phone'&&D.mag.length<2)return 'Ingen skall igjen å se fram i tid.';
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
   const s=emojiSprite(ITM[id].e,.3);s.position.set(x,1.05,z);s.userData={tag:'item',id,idx:i,who:w};itemSp[w].push(s);
  });
 });
};
dealItems=function(){
 const n=D.round>1?2+Math.floor(Math.random()*4):0;
 for(let i=0;i<n;i++)['p','d'].forEach(w=>{if(D.items[w].length<8)D.items[w].push(ITK[Math.floor(Math.random()*ITK.length)]);});
 itemsUpdate();
};
promptPlayer=function(){toast('Din tur – klikk haglen for å ta den opp, eller klikk en gjenstand for å bruke den',3800);};

loadShells=async function(){
 const total=2+Math.floor(Math.random()*7),live=1+Math.floor(Math.random()*(total-1)),blank=total-live;
 const a=[];for(let i=0;i<live;i++)a.push(true);for(let i=0;i<blank;i++)a.push(false);
 shellSp.forEach(s=>scene.remove(s));shellSp=[];
 const sorted=a.slice().sort((x,y)=>y-x);
 sorted.forEach((l,i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.14,8),new THREE.MeshLambertMaterial({color:l?0xff1050:0xb4b4b4,emissive:l?0xa00030:0x3a3a3a}));m.position.set(-(sorted.length-1)*.1+i*.2,1.02,8.62);scene.add(m);shellSp.push(m);});
 toast(live+' LIVE (rød) · '+blank+' BLANK (grå)',3200);
 for(let i=0;i<sorted.length;i++){beep(700+i*40,.04,'square',.04);await sleep(120);}
 await sleep(2200);
 
 await sleep(500);
 gunG.updateMatrixWorld(true);
 const port=gunG.localToWorld(new V3(0,.08,-.03));
 const order=shellSp.map((m,i)=>i).sort(()=>Math.random()-.5);
 for(const i of order){
  const m=shellSp[i],from=m.position.clone(),t0=performance.now();let k=0;
  while(k<1){k=Math.min(1,(performance.now()-t0)/260);m.position.lerpVectors(from,port,k);m.position.y+=Math.sin(k*Math.PI)*.12;await sleep(16);}
  scene.remove(m);beep(520,.04,'square',.05);noise(.04,.06);await sleep(110);
 }
 shellSp=[];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 D.mag=a;D.liveN=live;D.blankN=blank;D.seenL=0;D.seenB=0;D.k={p:{},d:{}};syncKnown();
 await pump();hud();
};

startRound=async function(){
 D.rb=false;D.max=weightedHP();D.p=D.max;D.d=D.max;D.turn='p';D.cuff={p:false,d:false};D.sawed=false;sawT=1;D.steal=false;D.holding=false;D.aimSelf=false;D.dg=false;D.items={p:[],d:[]};D.k={p:{},d:{}};
 itemsUpdate();dealerRise();lampsUpdate();hud();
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
async function peek(live){
 const p0=camera.position.clone(),y0=yaw,pt0=pitch;
 await glide(-.45,1.22,7.95,Math.PI-.2,-.49,600);
 chShell.material.color.set(live?0xff2a1a:0xa0a0a0);
 gunG.updateMatrixWorld(true);chShell.position.copy(gunG.localToWorld(new V3(0,.075,-.02)));chShell.visible=true;lensEl.style.display='block';
 beep(900,.12,'triangle',.05);
 await sleep(1800);
 chShell.visible=false;lensEl.style.display='none';
 await glide(p0.x,p0.y,p0.z,y0,pt0,600);
}
async function sawAnim(){
 const g=new THREE.Group();box(.34,.03,.1,L(0x8a8a8a),0,0,0,g);box(.1,.1,.06,L(0x3a2a1a),-.2,.05,0,g);scene.add(g);
 gunG.updateMatrixWorld(true);const base=gunG.localToWorld(new V3(0,.1,.78));g.position.copy(base);
 for(let i=0;i<14;i++){g.position.x=base.x+Math.sin(i*1.4)*.1;g.position.y=base.y-i*.004;noise(.07,.1);beep(260+Math.random()*80,.05,'sawtooth',.05);await sleep(85);}
 scene.remove(g);sawT=.5;
 const piece=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.5,8),L(0x2b2b2b));piece.rotation.z=Math.PI/2;piece.position.copy(gunG.localToWorld(new V3(0,0,.95)));
 addFx(piece,new V3(.3,.5,.1),2.2,7,.95);
}

useItem=async function(who,id,stolen){
 if(!stolen){const ix=D.items[who].indexOf(id);if(ix<0)return false;D.items[who].splice(ix,1);itemsUpdate();}
 const other=who==='p'?'d':'p',nm=who==='p'?'Du':'Dealeren',k=D.k[who];
 if(id==='lupe'){
  if(who==='p'){await peek(D.mag[0]);}else{leanT=-.3;beep(1000,.1,'triangle',.05);await sleep(900);leanT=0;}
  k[0]=D.mag[0];syncKnown();toast(who==='p'?'Lupe: skallet i kammeret er '+(D.mag[0]?'LIVE':'BLANK'):'Dealeren kikker i kammeret...',2600);
 }
 else if(id==='beer'){noise(.5,.08);beep(300,.2,'square',.05);await sleep(500);const e=D.mag.shift();if(e)D.seenL++;else D.seenB++;shiftK();syncKnown();await pump();ejectShell(e);toast(nm+' drakk en øl og kastet ut et '+(e?'LIVE':'BLANK')+' skall',2600);}
 else if(id==='cig'){D[who]=Math.min(D.max,D[who]+1);lampsUpdate();smoke(0,1.2,who==='p'?7.4:9.4);noise(.4,.04);toast(nm+' røykte'+(D[who]>=D.max?'':': +1 ladning'),2200);sfx.charm();}
 else if(id==='cuffs'){D.cuff[other]=true;toast(nm+' satte håndjern på '+(who==='p'?'dealeren':'deg')+': hopper over neste tur',2600);beep(500,.05,'square',.06);beep(450,.05,'square',.06,0,.08);}
 else if(id==='saw'){toast(nm+' sager av løpet...',1800);await sawAnim();D.sawed=true;toast('Dobbel skade neste skudd',2000);}
 else if(id==='med'){if(Math.random()<.5){D[who]=Math.min(D.max,D[who]+2);toast(nm+' tok utløpt medisin: +2 ladninger!',2400);sfx.charm();}else{D[who]=Math.max(0,D[who]-1);toast(nm+' tok utløpt medisin: -1 ladning...',2400);sfx.no();}lampsUpdate();}
 else if(id==='inv'){D.mag[0]=!D.mag[0];['p','d'].forEach(w=>{if(D.k[w][0]!==undefined)D.k[w][0]=D.mag[0];});syncKnown();noise(.15,.1);toast(nm+' byttet polaritet på skallet i kammeret',2400);beep(500,.1,'square',.05);beep(350,.1,'square',.05,0,.1);}
 else if(id==='phone'){const idx=1+Math.floor(Math.random()*(D.mag.length-1));k[idx]=D.mag[idx];syncKnown();toast(who==='p'?'Burner-telefon: skall nr. '+(idx+1)+' er '+(D.mag[idx]?'LIVE':'BLANK'):'Dealeren ringer et nummer...',3500);beep(1200,.08,'square',.04);beep(900,.08,'square',.04,0,.1);}
 else if(id==='adr'){if(who==='p'){D.steal=true;toast('Adrenalin! Klikk en av dealerens gjenstander for å stjele og bruke den.',4000);}sfx.charm();}
 hud();await sleep(700);
 if(D.d<=0||D.p<=0){await roundEnd(D.d<=0);return true;}
 if(!D.mag.length&&!D.over&&!D.rb){await loadShells();dealItems();}
 return false;
};

shoot=async function(by,at){
 D.busy=true;
 if(by==='d'){D.dg=true;D.dgAim=at;await sleep(1100);}else{await sleep(600);}
 await sleep(500);
 const live=D.mag.shift(),dmg=D.sawed?2:1;
 if(live)D.seenL++;else D.seenB++;
 shiftK();D.sawed=false;sawT=1;syncKnown();
 if(live){
  sfx.shot();muzzle.intensity=60;setTimeout(()=>{muzzle.intensity=0;},90);shake=.14;flash(.7,'#fff3c0');
  D[at]=Math.max(0,D[at]-dmg);lampsUpdate();hud();
  toast((at==='p'?'Du ble':'Dealeren ble')+' truffet! LIVE'+(dmg>1?' (dobbel skade)':''),2200);
  if(at==='d'){dealerHit(D.d<=0);blood();}else await blackHit(D.p<=0);
 }else{beep(1300,.04,'square',.07);noise(.06,.05);toast('*klikk* Blank',1600);}
 hud();await sleep(700);
 if(D.d<=0||D.p<=0){D.holding=false;D.aimSelf=false;D.dg=false;return roundEnd(D.d<=0);}
 await pump();ejectShell(live);await sleep(800);
 D.holding=false;D.aimSelf=false;D.dg=false;await sleep(500);
 if(!D.mag.length){await loadShells();dealItems();}
 const keep=!live&&at===by;let nxt=keep?by:(by==='p'?'d':'p');
 if(!keep&&D.cuff[nxt]){D.cuff[nxt]=false;toast((nxt==='p'?'Du':'Dealeren')+' er i håndjern – hopper over',2200);await sleep(900);nxt=by;}
 D.turn=nxt;D.busy=false;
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

function pickUp(selfAim){
 if(!D||D.over||D.busy||D.turn!=='p'||D.steal||contractOpen)return;
 D.holding=true;D.aimSelf=!!selfAim;sfx.click();
 toast('Haglen i hånden: klikk dealeren for å skyte ham · F = sikt på deg selv · Q = legg ned',3500);
}
playerShoot=async function(){
 if(!D||D.over||D.busy||D.turn!=='p'||contractOpen)return;
 if(D.steal){toast('Velg først en av dealerens gjenstander.',1800);return;}
 if(!D.holding){pickUp(true);return;}
 D.aimSelf=!D.aimSelf;sfx.click();
};
async function fire(at){
 if(!D||D.over||D.busy||D.turn!=='p'||!D.holding)return;
 await shoot('p',at);
}
playerItem=async function(id){
 if(!D||D.over||D.busy||D.turn!=='p'||D.steal||D.holding)return;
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
addEventListener('keydown',e=>{
 if(e.code==='KeyQ'&&D&&D.holding&&!D.busy&&D.turn==='p'){D.holding=false;D.aimSelf=false;sfx.click();}
});
duelClick=function(){
 if(!D||D.over||contractOpen)return;
 if(D.busy||D.turn!=='p')return;
 raycaster.setFromCamera({x:0,y:0},camera);
 if(D.holding){
  if(D.aimSelf){fire('p');return;}
  if(raycaster.intersectObjects([dealerG],true).length){fire('d');return;}
  toast('Sikt på dealeren · F = sikt på deg selv · Q = legg ned',1800);return;
 }
 const hits=raycaster.intersectObjects([gunG,...itemSp.p,...itemSp.d],true);
 for(const h of hits){
  let o=h.object;
  while(o){
   const ud=o.userData;
   if(ud&&ud.tag==='item'){
    if(D.steal){if(ud.who==='d')stealPick(ud.id);else toast('Velg en av dealerens gjenstander.',1800);return;}
    if(ud.who==='p'){playerItem(ud.id);return;}
    toast('Det er dealerens gjenstand.',1500);return;
   }
   if(ud&&ud.tag==='gun'){if(D.steal)toast('Velg først en av dealerens gjenstander.',1800);else pickUp(false);return;}
   o=o.parent;
  }
 }
 if(raycaster.intersectObjects([dealerG],true).length)toast('Ta opp haglen først (klikk på den).',1800);
};
duelHover=function(){
 if(!D||D.over||contractOpen)return '';
 if(D.busy||D.turn!=='p')return 'Vent...';
 raycaster.setFromCamera({x:0,y:0},camera);
 if(D.holding){
  if(D.aimSelf)return 'Klikk: skyt deg selv · F: sikt på dealeren · Q: legg ned';
  return raycaster.intersectObjects([dealerG],true).length?'Klikk: skyt dealeren · F: sikt på deg selv · Q: legg ned':'Sikt på dealeren · F: sikt på deg selv · Q: legg ned';
 }
 const hits=raycaster.intersectObjects([gunG,...itemSp.p,...itemSp.d],true);
 for(const h of hits){
  let o=h.object;
  while(o){
   const ud=o.userData;
   if(ud&&ud.tag==='item'){
    if(D.steal)return ud.who==='d'?(ud.id==='adr'?'Adrenalin kan ikke stjeles':'Klikk: stjel og bruk '+ITM[ud.id].n):'Velg en av dealerens gjenstander';
    return (ud.who==='p'?'Klikk: bruk ':'Dealerens ')+ITM[ud.id].n+' – '+ITM[ud.id].d;
   }
   if(ud&&ud.tag==='gun')return 'Klikk: ta opp haglen';
   o=o.parent;
  }
 }
 return D.steal?'Velg en av dealerens gjenstander (adrenalin)':'Klikk haglen for å ta den opp · klikk en gjenstand for å bruke den';
};

function contract(){
 return new Promise(res=>{
  contractOpen=true;if(document.pointerLockElement)document.exitPointerLock();
  const inp=$('cname');inp.value=(window.S2A&&S2A.username)||'';paperMesh.visible=true;ct.style.display='flex';setTimeout(()=>inp.focus(),60);
  let done=false;
  const sign=()=>{
   if(done)return;done=true;
   if(!inp.value.trim())inp.value='GJEST';
   for(let i=0;i<5;i++)setTimeout(()=>noise(.08,.06),i*120);
   lock();
   setTimeout(()=>{ct.style.display='none';paperMesh.visible=false;contractOpen=false;toast('Signert: '+inp.value.trim(),1800);res();},800);
  };
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')sign();};
  $('csign').onclick=sign;
 });
}

startDuel=async function(){
 st.duel=true;st.busy=true;
 D={round:1,p:0,d:0,max:0,turn:'p',mag:[],known:null,knownBy:null,k:{p:{},d:{}},sawed:false,cuff:{p:false,d:false},items:{p:[],d:[]},busy:true,over:false,pot:150+100*st.deadline,revives:0,waiver:false,steal:false,rb:false,seenL:0,seenB:0,holding:false,aimSelf:false,dg:false,dgAim:'p'};
 dDead=0;lean=0;fall=0;dealerRise();sawT=1;barG.scale.z=1;hud();
 toast('Du hører skritt bak deg...',1800);
 for(let i=0;i<3;i++){beep(60,.12,'sine',.12);await sleep(380);}
 sfx.thud();shake=.25;flash(.9,'#ffffff');
 await fade(1,120);
 noise(.5,.2);beep(2800,1.6,'sine',.02,-1500);
 doorTarget=0;st.seated=true;
 camera.position.set(0,1.78,7.05);yaw=Math.PI;pitch=-.85;
 setDark(true);itemsUpdate();lampsUpdate();
 await sleep(1700);
 (async()=>{for(let i=0;i<=26;i++){pitch=-.85+.49*i/26;await sleep(50);}})();
 await fade(.8,900);await fade(1,450);await fade(.45,900);await fade(1,300);await fade(0,1500);
 toast('...du våkner. Dealeren sitter rett overfor deg. En kontrakt ligger på bordet.',3500);
 await sleep(1500);
 await contract();
 musicStart();
 await startRound();
};

roundEnd=async function(won){
 D.busy=true;D.rb=true;D.steal=false;D.holding=false;D.aimSelf=false;D.dg=false;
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
  if(st.coins>0){const loss=Math.min(st.coins,Math.max(1,Math.floor(st.coins/2)));st.coins-=loss;toast('Dealeren vant. Du mistet '+loss+' mynter.',3500);}
  else if(st.tickets>0){const loss=Math.min(st.tickets,Math.max(1,Math.floor(st.tickets/2)));st.tickets-=loss;toast('Ingen mynter igjen. Dealeren tok '+loss+' billetter.',3500);}
  else{const pool=st.charms.concat(st.stash);if(pool.length){const id=pool[Math.floor(Math.random()*pool.length)];const arr=st.charms.includes(id)?st.charms:st.stash;arr.splice(arr.indexOf(id),1);if(typeof rebuildDesk==='function')rebuildDesk();toast('Ingen mynter eller billetter. Dealeren tok satsen «'+cInfo(id).n+'».',4000);}else toast('Dealeren vant. Du hadde ingenting igjen å ta.',3500);}
  sfx.fall();
 }
 hud();await sleep(won?4200:2600);
 itemSp.p.concat(itemSp.d).forEach(s=>scene.remove(s));itemSp={p:[],d:[]};
 await fade(1,900);
 camera.position.set(0,1.6,3.6);yaw=0;pitch=0;
 setDark(false);dealerRise();sawT=1;st.seated=false;doorTarget=0;
 st.duel=false;st.busy=false;D=null;hud();
 await fade(0,1300);
 if(st.spinsLeft<=0&&!st.final)setTimeout(endRound,800);
};

// ===================== BUCK V2: Blender-utstyr, kameravinkler, skudd og utdeling som i Buckshot Roulette =====================
try{
const TOP=.932,SEAT={x:0,y:1.78,z:7.05,yaw:Math.PI,pitch:-.36};
const TRAY=new V3(-.55,TOP,8.3);
const GS=.55;gunG.scale.setScalar(GS);
let grollC=0,dgT0=0;const GM={};window.__GM=GM;let MZ=1.105;
const casings=[];const itemModels=[];
// liv-skjermen: venstre side av bordet sett fra stolen (skjermens høyre side), vinklet inn mot spilleren
dispG.scale.setScalar(.75);dispG.position.set(-1.15,TOP+.222,8.05);dispG.rotation.set(0,Math.PI-.5,0);dispL.position.set(-1.0,1.45,7.9);
const stand=new THREE.Mesh(new THREE.BoxGeometry(.62,TOP,.4),new THREE.MeshLambertMaterial({color:0x1d1512}));stand.position.set(-1.22,TOP/2,8.0);stand.rotation.y=-.5;scene.add(stand);

// ---------- kritt på bordet ----------
const chalk=(()=>{const W=950,H=650,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const X=x=>(x+.95)*500,Z=z=>(z-7.65)*500;
 g.strokeStyle='rgba(236,230,206,.88)';g.lineWidth=5;g.lineCap='round';
 const R=(x0,z0,x1,z1)=>{g.strokeRect(X(Math.min(x0,x1)),Z(Math.min(z0,z1)),Math.abs(x1-x0)*500,Math.abs(z1-z0)*500);};
 g.beginPath();g.arc(X(0),Z(8.3),.43*500,0,7);g.stroke();
 g.beginPath();g.moveTo(X(-.93),Z(8.3));g.lineTo(X(.93),Z(8.3));g.stroke();
 R(-.21,7.68,.21,7.99);R(-.21,8.61,.21,8.92);
 for(const w of['p','d'])for(const s of[-1,1])for(let c2=0;c2<2;c2++)for(let r=0;r<2;r++){const p=slotPos(w,(s>0?0:4)+r*2+c2);R(p.x-.12,p.z-.11,p.x+.12,p.z+.11);}
 g.fillStyle='rgba(236,230,206,.85)';g.font='bold 30px Courier New';g.textAlign='center';
 const T=(t,x,z)=>{g.save();g.translate(X(x),Z(z));g.rotate(Math.PI);g.fillText(t,0,10);g.restore();};
 T('DEALER',0,8.98);
 for(let i=0;i<900;i++){g.fillStyle='rgba(30,40,20,'+(Math.random()*.25)+')';g.fillRect(Math.random()*W,Math.random()*H,3+Math.random()*6,2);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.3),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.9}));
 m.rotation.x=-Math.PI/2;m.position.set(0,TOP+.0015,8.3);m.visible=false;scene.add(m);return m;})();
function slotPos(w,i){const side=i<4?1:-1,k=i%4,col=k%2,row=Math.floor(k/2);
 return{x:side*(.42+col*.27),z:w==='p'?7.8+row*.24:8.8-row*.24,rot:(w==='p'?0:Math.PI)+((i*37)%7-3)*.08};}

// ---------- undertekst i svart boks (som i spillet) ----------
const sub=document.createElement('div');sub.id='bsub';
sub.style.cssText='position:fixed;left:50%;bottom:11%;transform:translateX(-50%);z-index:35;background:#000;color:#e8e8e8;font:bold 26px "Courier New",monospace;letter-spacing:4px;padding:16px 46px;display:none;white-space:pre;text-align:center;pointer-events:none';
document.body.appendChild(sub);let subTO=0;
function subtitle(t,ms){sub.textContent=t;sub.style.display='block';clearTimeout(subTO);if(ms)subTO=setTimeout(()=>{sub.style.display='none';},ms);}
function subOff(){sub.style.display='none';}

// ---------- kamerahjelpere ----------
function lookYP(from,to){const d=to.clone().sub(from).normalize();return{yaw:Math.atan2(-d.x,-d.z),pitch:Math.asin(d.y)};}
async function camTo(p,tgt,ms){const a=lookYP(p,tgt);await glide(p.x,p.y,p.z,yaw+angDiff(a.yaw,yaw),a.pitch,ms);}
async function camSeat(ms){await glide(SEAT.x,SEAT.y,SEAT.z,yaw+angDiff(SEAT.yaw,yaw),SEAT.pitch,ms||450);}
async function camDisp(hold){
 dispG.updateMatrixWorld(true);const c=dispG.localToWorld(new V3(0,0,.056)),n=dispG.localToWorld(new V3(0,0,1)).sub(dispG.getWorldPosition(new V3())).normalize();
 const p0=camera.position.clone(),y0=yaw,pt0=pitch;
 await camTo(c.clone().addScaledVector(n,.62).add(new V3(0,.16,0)),c,520);
 drawDisp();await sleep(hold||1300);
 await glide(p0.x,p0.y,p0.z,y0,pt0,480);
}
window.bCam={camTo,camSeat,camDisp,SEAT};

// ---------- liv-skjerm som i spillet: DEALER | navn, lyn under ----------
function pname(){const e=document.getElementById('cname');const v=e&&e.value?e.value.trim():'';return(v||'DU').toUpperCase().slice(0,8);}
drawDisp=function(){
 const g=dsp.c.getContext('2d'),W=224,H=144;g.fillStyle='#010201';g.fillRect(0,0,W,H);
 const col='#d6ffd0';g.strokeStyle=col;g.fillStyle=col;g.lineWidth=3;
 g.font='bold 22px "Courier New",monospace';g.textAlign='left';g.fillText('DEALER',8,26);
 g.beginPath();g.moveTo(96,6);g.lineTo(96,34);g.moveTo(4,36);g.lineTo(W-4,36);g.moveTo(112,36);g.lineTo(112,H-6);g.moveTo(150,36);g.lineTo(150,14);g.stroke();
 g.textAlign='right';g.fillText(pname(),W-8,30);
 if(D){const sp=Math.min(26,96/Math.max(1,D.max));
  for(let i=0;i<D.d;i++)bolt(g,8+i*sp,48,30,col);
  for(let i=0;i<D.p;i++)bolt(g,W-38-i*sp,84,30,col);}
 for(let y=0;y<H;y+=3){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,y,W,1);}
 dsp.t.needsUpdate=true;
};

// ---------- haglens positurer ----------
gunTargetPose=function(){
 const Y=yaw,fl=new V3(-Math.sin(Y),0,-Math.cos(Y)),rt=new V3(Math.cos(Y),0,-Math.sin(Y)),cp=camera.position;
 if(D&&D.holding&&!D.dg){
  if(D.aimSelf)return{p:cp.clone().addScaledVector(fl,.76).addScaledVector(rt,.05).add(new V3(0,-.19,0)),yaw:Y,pitch:-.2,roll:0,fast:true};
  const P=pitch,fw=new V3(-Math.sin(Y)*Math.cos(P),Math.sin(P),-Math.cos(Y)*Math.cos(P));
  return{p:cp.clone().addScaledVector(fw,.42).addScaledVector(rt,.17).add(new V3(0,-.16,0)),yaw:Y+Math.PI,pitch:-P*.9+.04,roll:-.12,fast:true};
 }
 if(D&&D.dg){
  if(!dgT0)dgT0=Date.now();const t=Date.now()-dgT0;
  if(t<750)return{p:new V3(0,1.32,9.4),yaw:-Math.PI/2,pitch:0,roll:0};
  if(D.dgAim==='p')return{p:new V3(.02,1.34,9.3),yaw:Math.PI,pitch:-.2,roll:0};
  return{p:new V3(0,1.02,9.62),yaw:Math.PI,pitch:-Math.PI/2+.12,roll:0};
 }
 dgT0=0;
 return{p:new V3(-.04,TOP+.022,8.36),yaw:-.42,pitch:0,roll:Math.PI/2};
};
window.__gunRoll=()=>{const T=gunTargetPose();grollC+=((T.roll||0)-grollC)*(T.fast?.5:.14);return grollC;};

// ---------- Blender-modellene ----------
function lamb2(root){root.traverse(o=>{if(!o.isMesh)return;const m=o.material;
 const n=new THREE.MeshLambertMaterial({color:m.color,map:m.map||null,emissive:m.emissive||0,emissiveIntensity:m.emissiveIntensity||1,transparent:m.transparent||m.opacity<1,opacity:m.opacity,depthWrite:!(m.opacity<1)});
 if(n.map){n.map.magFilter=THREE.NearestFilter;n.map.colorSpace=THREE.SRGBColorSpace;}o.material=n;});return root;}
function applyGear(){
 const gun=GM.gun;
 if(gun){
  const keep=new Set([muzzle,barG,pumpG]);
  gunG.children.slice().forEach(c=>{if(!keep.has(c))gunG.remove(c);});
  barG.children.slice().forEach(c=>barG.remove(c));pumpG.children.slice().forEach(c=>pumpG.remove(c));
  gun.children.slice().forEach(c=>{
   if(c.name==='gun_barrel'){c.position.sub(barG.position);barG.add(c);}
   else if(c.name==='gun_pump'){c.position.sub(pumpG.position);pumpG.add(c);}
   else gunG.add(c);
  });
  const bb=new THREE.Box3();barG.updateMatrixWorld(true);
  muzzle.position.set(0,.02,MZ+.05);
 }
 if(GM.hpbox){dispG.children[0].visible=false;const h=GM.hpbox;h.position.set(0,0,0);dispG.add(h);}
 if(GM.shell_tray){const t=GM.shell_tray;t.position.copy(TRAY);scene.add(t);t.visible=false;GM._tray=t;}
 if(D)itemsUpdate();
}
function loadGear(){
 if(GM._l||!window.GLTFLoader)return;GM._l=1;
 new GLTFLoader().load('rl3d/m/gear.glb?v=2',g=>{GM._ok=1;try{g.scene.traverse(o=>{if(o.name)o.name=o.name.replace(/\.?\d{3}$/,'');});lamb2(g.scene);g.scene.children.slice().forEach(c=>{GM[c.name]=c;});applyGear();}catch(e){console.error('gear',e);}},undefined,e=>console.error('gear.glb',e));
}
loadGear();setTimeout(loadGear,1500);
function fitClone(src,maxDim){const m=src.clone(true);const b=new THREE.Box3().setFromObject(m),s=b.getSize(new V3());const k=maxDim/Math.max(s.x,s.y,s.z);m.scale.setScalar(k);return m;}
function shellModel(live,lying){
 const src=GM[live?'shell_live':'shell_blank'];
 const g=new THREE.Group();
 if(src){const m=src.clone(true);m.scale.setScalar(1.05);if(lying){m.rotation.x=Math.PI/2;m.position.set(0,.025,-.05);}g.add(m);}
 else{const m=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.1,10),new THREE.MeshLambertMaterial({color:live?0xb01818:0x5a5a5a}));if(lying){m.rotation.x=Math.PI/2;m.position.y=.024;}else m.position.y=.05;g.add(m);}
 return g;
}

// ---------- gjenstander i kritrutene ----------
const IMAP={beer:['it_beer',1.55],cig:['it_cig',1.6],cuffs:['it_cuffs',1.6],saw:['it_saw',1.5],lupe:['it_lupe',1.6],phone:['it_phone',1.7],inv:['it_inv',1.7],med:['it_med',1.6],adr:['it_adr',1.6]};
itemsUpdate=function(){
 itemModels.forEach(m=>scene.remove(m));itemModels.length=0;
 ['p','d'].forEach(w=>{
  itemSp[w].forEach(s=>scene.remove(s));itemSp[w]=[];
  D.items[w].forEach((id,i)=>{
   const P=slotPos(w,i);
   const s=emojiSprite(ITM[id].e,.26);s.position.set(P.x,TOP+.1,P.z);s.userData={tag:'item',id,idx:i,who:w};
   const im=IMAP[id];
   if(im&&GM[im[0]]){
    s.material.transparent=true;s.material.opacity=0;s.material.depthWrite=false;
    const m=GM[im[0]].clone(true);m.scale.setScalar(im[1]);m.position.set(P.x,TOP,P.z);m.rotation.y=P.rot;scene.add(m);itemModels.push(m);m.userData.sp=s;s.userData.model=m;
   }
   itemSp[w].push(s);
  });
 });
};
// fjern modeller når spriten fjernes andre steder
function syncItemModels(){for(let i=itemModels.length-1;i>=0;i--){const m=itemModels[i];if(!m.userData.sp.parent){scene.remove(m);itemModels.splice(i,1);}}}

// ---------- utdeling: kassen åpnes på din side, gjenstandene legges i rutene én og én ----------
let dealing=null;
async function dealAnim(prevP,prevD){
 const newP=D.items.p.length-prevP;if(newP<=0)return;
 const hide=[];itemSp.p.slice(prevP).forEach(s=>hide.push(s));itemSp.d.slice(prevD).forEach(s=>hide.push(s));
 hide.forEach(s=>{if(s.userData.model)s.userData.model.visible=false;});
 D.busy=true;
 await camTo(new V3(0,TOP+1.02,7.25),new V3(0,TOP,8.02),650);
 let cs=null,lid=null;
 if(GM.case){cs=GM.case.clone(true);cs.position.set(0,TOP,7.84);scene.add(cs);lid=cs.getObjectByName('case_lid');}
 noise(.08,.1);beep(140,.08,'square',.06);
 if(lid){for(let k=0;k<=1;k+=.08){lid.rotation.x=1.95*k*k*(3-2*k);await sleep(16);}lid.rotation.x=1.95;}
 await sleep(250);
 for(const s of itemSp.p.slice(prevP)){
  const m=s.userData.model;if(!m)continue;const to=m.position.clone(),from=new V3(0,TOP+.06,7.84),t0=performance.now();m.visible=true;let k=0;
  while(k<1){k=Math.min(1,(performance.now()-t0)/420);const e=k*k*(3-2*k);m.position.lerpVectors(from,to,e);m.position.y+=Math.sin(e*Math.PI)*.16;await sleep(16);}
  m.position.copy(to);beep(300,.05,'triangle',.06);noise(.03,.06);D.busy=true;await sleep(260);
 }
 if(lid){for(let k=1;k>=0;k-=.1){lid.rotation.x=1.95*k;await sleep(16);}}
 noise(.08,.12);beep(90,.1,'square',.07);await sleep(200);
 if(cs)scene.remove(cs);
 // dealerens gjenstander dukker opp på hans side
 await camSeat(520);
 for(const s of itemSp.d.slice(prevD)){if(s.userData.model){s.userData.model.visible=true;beep(260,.04,'triangle',.04);await sleep(180);}}
}
const _deal=dealItems;
dealItems=function(){
 const pp=D.items.p.length,pd=D.items.d.length;_deal();
 dealing=dealAnim(pp,pd).catch(e=>console.error(e)).finally(()=>{dealing=null;});
 return dealing;
};

// ---------- tomhylser blir liggende (maks 2) ----------
ejectShell=function(live){
 gunG.updateMatrixWorld(true);
 const m=shellModel(live,true);m.position.copy(gunG.localToWorld(new V3(.05,.06,0)));scene.add(m);
 casings.push(m);while(casings.length>2)scene.remove(casings.shift());
 const v=new V3(rnd(-.5,.5),1.4,rnd(-.25,.35));let spin=rnd(-14,14);let last=performance.now();
 (async()=>{for(let i=0;i<120;i++){const now=performance.now(),dt=Math.min(.04,(now-last)/1000);last=now;v.y-=6.5*dt;m.position.addScaledVector(v,dt);m.rotation.y+=spin*dt;m.rotation.z+=spin*.5*dt;
   const lo=TOP+.001;if(m.position.y<lo&&Math.abs(m.position.x)<.93&&m.position.z>7.68&&m.position.z<8.92){m.position.y=lo;if(Math.abs(v.y)<.5){m.rotation.z=0;break;}v.y*=-.32;v.x*=.55;v.z*=.55;spin*=.5;beep(2200,.03,'triangle',.03);}
   if(m.position.y<0)break;await sleep(16);}})();
 beep(1800,.05,'triangle',.04);
};

// ---------- skuddeffekter ----------
const flashTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,230,1)');gr.addColorStop(.25,'rgba(255,220,120,.95)');gr.addColorStop(.6,'rgba(255,120,30,.45)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
 g.strokeStyle='rgba(255,240,180,.9)';g.lineWidth=5;for(let i=0;i<9;i++){const a=i/9*6.28+Math.random()*.3;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.cos(a)*62,64+Math.sin(a)*62);g.stroke();}
 const t=new THREE.CanvasTexture(c);return t;})();
function muzzleFx(target){
 gunG.updateMatrixWorld(true);const mp=gunG.localToWorld(new V3(0,.02,MZ+.02)),dir=gunG.localToWorld(new V3(0,.02,MZ+1)).sub(mp).normalize();
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:flashTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));sp.position.copy(mp).addScaledVector(dir,.12);sp.scale.setScalar(.9);scene.add(sp);
 const L=new THREE.PointLight(0xffc070,70,7,2);L.position.copy(mp);scene.add(L);
 (async()=>{for(let i=0;i<8;i++){sp.scale.setScalar(.9+i*.12);sp.material.opacity=1-i/8;L.intensity*=.55;await sleep(16);}scene.remove(sp);scene.remove(L);})();
 for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.05),new THREE.MeshBasicMaterial({color:0x9a948a,transparent:true,opacity:.55}));m.position.copy(mp).addScaledVector(dir,rnd(0,.25));addFx(m,dir.clone().multiplyScalar(rnd(.3,1.2)).add(new V3(rnd(-.15,.15),rnd(.1,.4),rnd(-.15,.15))),rnd(1.2,2.4),-.15,undefined,true);}
 for(let i=0;i<26;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,.012),new THREE.MeshBasicMaterial({color:0xffe9a0,transparent:true}));m.position.copy(mp);const v=dir.clone().multiplyScalar(rnd(9,14)).add(new V3(rnd(-.9,.9),rnd(-.6,.6),rnd(-.9,.9)));addFx(m,v,.22,0,undefined,true);}
 gp.addScaledVector(dir,-.12);gp.y+=.05;gpitC-=.18;
}
function playerBlood(){for(let i=0;i<30;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.03),new THREE.MeshBasicMaterial({color:i%3?0xff3b8d:0xb0102a,transparent:true}));m.position.set(rnd(-.25,.25),TOP+.25,7.62);addFx(m,new V3(rnd(-.9,.9),rnd(.2,1.4),rnd(.2,1.6)),1.4,5,TOP+.004,true);}}

shoot=async function(by,at){
 D.busy=true;
 if(by==='d'){D.dg=true;D.dgAim=at;dgT0=Date.now();await sleep(1500);}else{await sleep(450);}
 await sleep(350);
 const live=D.mag.shift(),dmg=D.sawed?2:1;
 if(live)D.seenL++;else D.seenB++;
 shiftK();D.sawed=false;sawT=1;syncKnown();
 if(live){
  sfx.shot();muzzle.intensity=60;setTimeout(()=>{muzzle.intensity=0;},90);shake=.16;flash(.75,'#fff3c0');muzzleFx(at);
  D[at]=Math.max(0,D[at]-dmg);hud();
  if(at==='d'){dealerHit(D.d<=0);blood();}else{playerBlood();await blackHit(D.p<=0);}
  if(D.d>0&&D.p>0){await sleep(at==='d'?450:150);await camDisp(1300);}
  lampsUpdate();
 }else{beep(1300,.04,'square',.07);noise(.06,.05);subtitle('*KLIKK*',1100);}
 hud();await sleep(600);
 if(D.d<=0||D.p<=0){lampsUpdate();D.holding=false;D.aimSelf=false;D.dg=false;return roundEnd(D.d<=0);}
 await pump();ejectShell(live);await sleep(700);
 D.holding=false;D.aimSelf=false;D.dg=false;await sleep(450);
 if(!D.mag.length){await loadShells();await dealItems();}
 const keep=!live&&at===by;let nxt=keep?by:(by==='p'?'d':'p');
 if(!keep&&D.cuff[nxt]){D.cuff[nxt]=false;subtitle((nxt==='p'?'DU':'DEALEREN')+' ER I HÅNDJERN.',2000);await sleep(900);nxt=by;}
 D.turn=nxt;D.busy=false;
 if(D.turn==='d')await dealerTurn();else promptPlayer();
};

// ---------- lading: kameraet ned til patronbrettet, liggende patroner, undertekst ----------
loadShells=async function(){
 const total=2+Math.floor(Math.random()*7),live=1+Math.floor(Math.random()*(total-1)),blank=total-live;
 const a=[];for(let i=0;i<live;i++)a.push(true);for(let i=0;i<blank;i++)a.push(false);
 D.holding=false;D.aimSelf=false;
 shellSp.forEach(s=>scene.remove(s));shellSp=[];
 const sorted=a.slice().sort((x,y)=>y-x);
 if(GM._tray)GM._tray.visible=true;
 await camTo(new V3(TRAY.x+.06,TOP+.5,TRAY.z-.4),new V3(TRAY.x,TOP,TRAY.z+.02),620);
 for(let i=0;i<sorted.length;i++){const m=shellModel(sorted[i],true);m.position.set(TRAY.x-.2275+i*.065,TOP+.012,TRAY.z+.05);scene.add(m);shellSp.push(m);beep(700+i*40,.04,'square',.04);noise(.02,.05);await sleep(110);}
 subtitle((live===1?'1 SKARP PATRON.':live+' SKARPE PATRONER.')+' '+(blank===1?'1 BLANK.':blank+' BLANKE.'),2900);
 await sleep(3000);subOff();
 await camSeat(520);
 await sleep(250);
 gunG.updateMatrixWorld(true);
 const port=gunG.localToWorld(new V3(0,.04,.15));
 const order=shellSp.map((m,i)=>i).sort(()=>Math.random()-.5);
 for(const i of order){
  const m=shellSp[i],from=m.position.clone(),t0=performance.now();let k=0;
  while(k<1){k=Math.min(1,(performance.now()-t0)/260);m.position.lerpVectors(from,port,k);m.position.y+=Math.sin(k*Math.PI)*.12;await sleep(16);}
  scene.remove(m);beep(520,.04,'square',.05);noise(.04,.06);await sleep(110);
 }
 shellSp=[];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 D.mag=a;D.liveN=live;D.blankN=blank;D.seenL=0;D.seenB=0;D.k={p:{},d:{}};syncKnown();
 await pump();hud();
};

startRound=async function(){
 D.rb=false;D.max=weightedHP();D.p=D.max;D.d=D.max;D.turn='p';D.cuff={p:false,d:false};D.sawed=false;sawT=1;D.steal=false;D.holding=false;D.aimSelf=false;D.dg=false;D.items={p:[],d:[]};D.k={p:{},d:{}};
 itemsUpdate();dealerRise();lampsUpdate();hud();
 subtitle('RUNDE '+D.round+'.',1800);await sleep(900);
 await camDisp(1500);
 await loadShells();await dealItems();
 D.busy=false;promptPlayer();
};

// ---------- ta opp haglen: kameraet ser ned på den, så førsteperson ----------
const _pick=pickUp;
pickUp=function(selfAim){
 if(!D||D.over||D.busy||D.turn!=='p'||D.steal||contractOpen||D.holding)return _pick(selfAim);
 D.busy=true;
 (async()=>{try{
  await camTo(new V3(0,TOP+1.15,7.45),new V3(-.04,TOP,8.36),380);
  await sleep(160);
  D.busy=false;_pick(selfAim);
  await camSeat(380);
 }catch(e){D.busy=false;}})();
};

// ---------- per bilde ----------
const _R2=renderer.render;
renderer.render=function(a,b){
 const on=!!(D&&st.duel);chalk.visible=false;stand.visible=on;
 if(GM._tray)GM._tray.visible=on;
 if(!on){casings.forEach(c=>scene.remove(c));casings.length=0;if(sub.style.display!=='none'&&!st.duel)subOff();}
 syncItemModels();
 return _R2.call(renderer,a,b);
};
}catch(e){console.error('buck v2',e);}

})();
