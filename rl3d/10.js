/* rl3d/10.js – visuell ombygging: casino-cellen i CloverPit-stil og Buck-rommet i Buckshot-stil (egen tolkning) */
(function(){
if(typeof THREE==='undefined'||typeof scene==='undefined'||typeof slotG==='undefined')return;
const V3=THREE.Vector3;
const rr=(a,b)=>a+Math.random()*(b-a);
function tex(w,h,fn,rx,ry,smooth){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 if(!smooth){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;}
 if(rx||ry){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);}return t;}
const LM=(o)=>new THREE.MeshLambertMaterial(o);
const BM=(o)=>new THREE.MeshBasicMaterial(o);
function mesh(geo,mat,x,y,z,p){const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);(p||scene).add(m);return m;}
function bx(w,h,d,mat,x,y,z,p){return mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);}
function cy(r1,r2,h,mat,x,y,z,p,seg){return mesh(new THREE.CylinderGeometry(r1,r2,h,seg||12),mat,x,y,z,p);}
const hazard=(rx,ry)=>tex(64,16,(g,w,h)=>{g.fillStyle='#d8a812';g.fillRect(0,0,w,h);g.fillStyle='#0c0c0a';for(let i=-2;i<10;i++){g.beginPath();g.moveTo(i*8,0);g.lineTo(i*8+4,0);g.lineTo(i*8-4+4,h);g.lineTo(i*8-8+4,h);g.fill();}
 for(let i=0;i<60;i++){g.fillStyle='rgba(40,30,10,'+rr(.1,.4)+')';g.fillRect(Math.random()*w,Math.random()*h,rr(1,4),1);}},rx,ry);

/* ---------- CASINO: vegger, tak, lys ---------- */
const grimeWall=(rx,ry)=>tex(128,128,(g,w,h)=>{
 g.fillStyle='#2b2d28';g.fillRect(0,0,w,h);
 for(let i=0;i<2600;i++){const s=Math.floor(rr(-14,14));g.fillStyle='rgb('+(44+s)+','+(46+s)+','+(40+s)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2);}
 for(let i=0;i<14;i++){g.fillStyle='rgba(10,10,8,'+rr(.2,.5)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rr(6,22),rr(4,14),0,0,7);g.fill();}
 for(let i=0;i<22;i++){const x=Math.random()*w,y0=rr(0,h*.5);g.fillStyle='rgba(12,12,10,'+rr(.25,.55)+')';g.fillRect(x,y0,rr(1,3),rr(20,90));}
 for(let i=0;i<8;i++){g.fillStyle='rgba(90,40,14,'+rr(.15,.35)+')';g.fillRect(Math.random()*w,Math.random()*h,rr(2,6),rr(8,30));}
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);
 for(let y=h*.6;y<h;y++){g.fillStyle='rgba(0,0,0,'+((y-h*.6)/h*.9)+')';g.fillRect(0,y,w,1);}
},rx,ry);
try{[[wallR,5],[wallL,5],[wallN,2.6],[wallS,2.6]].forEach(([m,r])=>{m.map=grimeWall(r,1.6);m.color.setHex(0xa0a49a);m.needsUpdate=true;});}catch(e){console.error(e);}
try{ce.material.map=tex(64,64,(g,w,h)=>{g.fillStyle='#1c1d1a';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){const s=Math.floor(rr(-10,10));g.fillStyle='rgb('+(30+s)+','+(31+s)+','+(28+s)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2);}},3,5);ce.material.color.setHex(0x9a9a9a);ce.material.needsUpdate=true;}catch(e){}
try{document.querySelectorAll('canvas').forEach(()=>{});}catch(e){}
// rørene i taket: mørkt stål i stedet for oransje
try{if(typeof pipeM!=='undefined'){pipeM.color.setHex(0x2a2a26);}}catch(e){}
const amb0=scene.children.find(o=>o.isAmbientLight);
// vindu med gitter høyt på bakveggen (kaldt lys)
const win=mesh(new THREE.PlaneGeometry(1.6,.36),BM({map:tex(96,24,(g,w,h)=>{g.fillStyle='#e8f0e0';g.fillRect(0,0,w,h);g.fillStyle='#101010';for(let i=0;i<9;i++)g.fillRect(4+i*11,0,3,h);g.fillRect(0,0,w,2);g.fillRect(0,h-2,w,2);}),fog:false}),.6,3.05,-HL+.03);
const winL=new THREE.PointLight(0xcfe8ff,3.2,7,2);winL.position.set(.6,2.7,-HL+.6);scene.add(winL);
// grafitti ved telefonen
const graf=mesh(new THREE.PlaneGeometry(1.5,.75),BM({transparent:true,depthWrite:false,map:tex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.save();g.translate(14,30);g.rotate(-.08);g.font='bold 34px "Comic Sans MS",cursive';g.fillStyle='rgba(200,190,170,.75)';g.fillText('IKKE STOL',0,10);g.rotate(.14);g.fillText('PÅ',40,48);g.fillStyle='rgba(170,20,16,.85)';g.font='bold 40px "Comic Sans MS",cursive';g.fillText('NOEN',80,86);g.restore();
 for(let i=0;i<10;i++){g.fillStyle='rgba(150,16,12,.7)';g.fillRect(rr(90,220),rr(96,110),2,rr(6,20));}},0,0,true)}),HW-.02,2.3,3.0);graf.rotation.y=-Math.PI/2;
// fareband rundt fallemmen i gulvet
const hz=[];
{const m=BM({map:hazard(6,1)});const L1=3.6,W1=2.4;
 [[0,-L1/2,W1,0],[0,L1/2,W1,0],[-W1/2,0,L1,1],[W1/2,0,L1,1]].forEach(([x,z,l,rot])=>{const p=mesh(new THREE.PlaneGeometry(l,.14),m.clone(),x,.008,z);p.rotation.x=-Math.PI/2;if(rot)p.rotation.z=Math.PI/2;p.material.map=hazard(l*2.5,1);hz.push(p);});}


// mørkere gulvrist og svakere glød fra gropa
try{const c=grate.image,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);const w=c.width,h=c.height;g.fillStyle='#24241f';g.fillRect(0,0,w,5);g.fillRect(0,0,5,h);g.fillStyle='#4a4a40';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);g.fillStyle='rgba(90,50,20,.5)';g.fillRect(0,3,w,1);g.fillRect(3,0,1,h);grate.needsUpdate=true;}catch(e){}
/* ---------- SLOTMASKIN (CloverPit-stil) ---------- */
const cabTex=(base)=>tex(64,64,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){const s=Math.floor(rr(-18,18));g.fillStyle='rgba('+(70+s)+','+(78+s)+','+(66+s)+',.5)';g.fillRect(Math.random()*w,Math.random()*h,1,1);}
 for(let i=0;i<40;i++){g.fillStyle='rgba(20,22,18,'+rr(.3,.6)+')';g.fillRect(Math.random()*w,Math.random()*h,rr(1,4),rr(1,4));}
 for(let i=0;i<18;i++){g.fillStyle='rgba(110,46,16,'+rr(.25,.55)+')';g.fillRect(Math.random()*w,Math.random()*h,rr(1,3),rr(1,5));}
 for(let i=0;i<5;i++){const x=Math.random()*w,y=Math.random()*h;g.fillStyle='rgba(120,10,8,'+rr(.5,.85)+')';g.beginPath();g.arc(x,y,rr(1,3),0,7);g.fill();g.fillRect(x-.5,y,1,rr(3,12));}
});
const cabM=LM({map:cabTex('#4c5446')}),cabD=LM({map:cabTex('#2c302a')}),blk=LM({color:0x0a0a0a});
slotG.children.forEach(o=>{if(!o.isMesh||o===scr.p||o===marq.p||bulbs.includes(o))return;const m=o.material;if(!m||m.isMeshBasicMaterial)return;
 const p=o.geometry.parameters||{};
 if(p.height>1.5)o.material=cabM;            // hovedkropp
 else if(p.width>1.6)o.material=cabD;        // topp-boks
 else if(p.width>1.2&&p.height>1)o.material=blk; // skjermramme
 else if(p.height<.1)o.material=cabD;        // list
 else o.material=cabD;});
bulbs.forEach(b=>b.visible=false);
try{stick.material=LM({color:0x8a8a80});knob.material=LM({color:0xc81414,emissive:0x300000});knob.scale.setScalar(1.25);}catch(e){}
// sort skjermkasse med skrå kant
bx(1.32,.05,.12,cabD,0,2.22,.5,slotG);bx(1.32,.05,.12,cabD,0,.9,.5,slotG);bx(.05,1.36,.12,cabD,-.64,1.55,.5,slotG);bx(.05,1.36,.12,cabD,.64,1.55,.5,slotG);
// kontrollpanel (hylle) med hazard-sokkel og rød knapp
const shelf=bx(1.4,.08,.42,cabM,0,.86,.68,slotG);
bx(1.4,.24,.05,cabD,0,.72,.88,slotG);
const hzBase=bx(.3,.06,.3,LM({map:hazard(1.5,1)}),.42,.93,.7,slotG);
const btnCap=cy(.1,.11,.08,LM({color:0xd01010,emissive:0x500000}),.42,1.0,.7,slotG,16);
cy(.125,.125,.02,LM({color:0x2a2a28}),.42,.965,.7,slotG,16);
// rød vippebryter
bx(.08,.14,.06,LM({color:0x1a1a1a}),.62,.98,.62,slotG);const tog=bx(.03,.1,.03,LM({color:0xc01010,emissive:0x300000}),.62,1.06,.62,slotG);tog.rotation.x=.4;
// mynt-spalte og ben under
bx(.24,.04,.02,LM({color:0x050505}),-.35,.75,.91,slotG);
// ekstra blodsprut på fronten
const splat=mesh(new THREE.PlaneGeometry(1.3,1.9),BM({transparent:true,depthWrite:false,map:tex(64,96,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<26;i++){const x=Math.random()<.5?rr(0,10):rr(54,64),y=rr(0,h);g.fillStyle='rgba(110,8,6,'+rr(.5,.9)+')';g.beginPath();g.arc(x,y,rr(.6,2.2),0,7);g.fill();if(Math.random()<.4)g.fillRect(x-.5,y,1,rr(4,14));}})}),0,1.25,.481,slotG);
// gul omriss når du står ved maskinen (som i CloverPit)
const outl=new THREE.Mesh(new THREE.BoxGeometry(1.5,2.66,1.05),BM({color:0xffe020,side:THREE.BackSide,transparent:true,opacity:.9,fog:false}));outl.position.set(0,1.37,0);slotG.add(outl);outl.visible=false;

// LED-display på toppen: "spinn ⟳ : pris Φ"
let ledTxt='',ledCol='#ff7a10',ledUntil=0,lastC=-1;
function drawLed(t,col){const g=marq.c.getContext('2d');g.fillStyle='#050505';g.fillRect(0,0,160,44);g.fillStyle='#160a04';g.fillRect(4,4,152,36);
 g.font='bold 26px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=8;g.fillStyle=col;g.fillText(t,80,23);g.shadowBlur=0;
 g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<44;y+=2)g.fillRect(0,y,160,1);marq.t.needsUpdate=true;}
function ledUpdate(){if(!st)return;const now=Date.now();
 if(lastC>=0&&st.coins>lastC&&!st.duel){ledUntil=now+2600;ledCol='#ffffff';ledTxt='+'+(st.coins-lastC)+' \u03a6';}
 lastC=st.coins;
 let t,c;if(now<ledUntil){t=ledTxt;c=ledCol;}else{let cost='?';try{cost=(typeof leverCost==='function')?leverCost():'';}catch(e){}t=st.spinsLeft+' \u27f3 : '+(cost!==''?cost:'-')+'\u03a6';c='#ff7a10';}
 if(t+c!==drawLed._k){drawLed._k=t+c;drawLed(t,c);}}
setInterval(ledUpdate,150);

// skjermen: svart bakgrunn, oransje ramme, lilla rammer rundt vinnersymboler
try{drawScreen=function(){
 const g=sc.getContext('2d');g.fillStyle='#050404';g.fillRect(0,0,256,256);
 g.strokeStyle='#ff8a10';g.lineWidth=5;g.beginPath();if(g.roundRect)g.roundRect(5,32,246,218,10);else g.rect(5,32,246,218);g.stroke();
 g.fillStyle='#ff8a10';g.font='bold 18px "Courier New",monospace';g.textAlign='center';g.fillText('RUNDE '+Math.min(st.round,3)+'/3',128,22);
 for(let i=0;i<9;i++){const x=(i%3)*85+1,y=40+Math.floor(i/3)*72;const w=winCells.includes(i);
  if(w){g.fillStyle=pulse%2?'rgba(200,40,255,.25)':'rgba(200,40,255,.12)';g.fillRect(x+8,y+6,69,60);g.strokeStyle='#d040ff';g.lineWidth=4;g.strokeRect(x+8,y+6,69,60);}
  sprite(g,grid[i],x+42,y+36,w&&pulse%2?7:6);}
 g.save();g.lineCap='round';g.lineJoin='round';
 shownLines.forEach(idx=>{const ln=LINES[idx],col=SK.includes(idx)?'#ff2a1a':LCOL[idx],p=ln.map(cc);
  g.shadowColor=col;g.shadowBlur=12;g.strokeStyle=col;g.lineWidth=6;g.beginPath();g.moveTo(p[0][0],p[0][1]);g.lineTo(p[1][0],p[1][1]);g.lineTo(p[2][0],p[2][1]);g.stroke();
  g.shadowBlur=0;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(p[0][0],p[0][1]);g.lineTo(p[1][0],p[1][1]);g.lineTo(p[2][0],p[2][1]);g.stroke();});
 g.restore();
 const now=performance.now();popups=popups.filter(q=>now-q.t0<1100);
 popups.forEach(q=>{const k=(now-q.t0)/1100;g.font='bold 30px Impact,"Arial Narrow",sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#000';g.fillStyle='#ff5ad8';g.globalAlpha=1-k*k;g.strokeText(q.text,q.x,q.y-k*30);g.fillText(q.text,q.x,q.y-k*30);g.globalAlpha=1;});
 g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<256;y+=3)g.fillRect(0,y,256,1);
 stex.needsUpdate=true;};drawScreen();}catch(e){console.error(e);}

// rød knapp: én gang per frist – neste spinn utløses alle sjanse-charms du eier garantert
let push=0,forceArm=false,forceOn=false;
const btnReady=()=>st&&st.btnDl!==st.deadline;
try{const _trig=trig;trig=function(id,p){if(forceOn&&has(id)){charmFx(id);return true;}return _trig(id,p);};}catch(e){console.error(e);}
try{const _pull=pull;pull=async function(){
 if(forceArm&&!st.busy&&st.spinsLeft>0){forceArm=false;forceOn=true;const n0=st.spinsLeft;
  deskSprites.forEach((s,i)=>setTimeout(()=>{s.userData.pop=.6;},i*60));
  try{return await _pull.apply(this,arguments);}finally{forceOn=false;if(st.spinsLeft===n0&&st.btnDl===st.deadline){forceArm=true;}}}
 return _pull.apply(this,arguments);};}catch(e){console.error(e);}
things.push({p:new V3(-1.55,1.0,-1.08),
 t:()=>forceArm?'Knappen er aktiv \u2013 trekk i spaken':(btnReady()?'E: Trykk den r\u00f8de knappen (alle charms garantert neste spinn)':'R\u00f8d knapp brukt \u2013 klar igjen neste frist'),
 a:()=>{if(st.busy||st.duel||st.over||panelOpen())return;
  if(!btnReady()){try{sfx.no();}catch(e){}toast('Knappen kan bare brukes \u00e9n gang per frist.',2000);return;}
  if(!st.charms.length){try{sfx.no();}catch(e){}toast('Du har ingen charms \u00e5 aktivere.',2000);return;}
  st.btnDl=st.deadline;forceArm=true;push=1;try{sfx.lever();}catch(e){}
  deskSprites.forEach((s,i)=>setTimeout(()=>{s.userData.pop=.6;try{sfx.charm();}catch(e){}},i*110));
  toast('R\u00f8d knapp! Alle charms dine utl\u00f8ses garantert p\u00e5 neste spinn.',2600);}});

// klokke-display på charm-bordet: spinn igjen
const clk=document.createElement('canvas');clk.width=96;clk.height=40;const clkT=new THREE.CanvasTexture(clk);clkT.colorSpace=THREE.SRGBColorSpace;
const clkG=new THREE.Group();scene.add(clkG);
bx(.34,.16,.12,LM({color:0x1a1a18}),0,0,0,clkG);const clkF=mesh(new THREE.PlaneGeometry(.3,.12),BM({map:clkT}),0,0,.061,clkG);
clkG.position.set(-1.95,1.0,-2.45);clkG.rotation.y=Math.PI/2-.35;
function drawClk(){const g=clk.getContext('2d');g.fillStyle='#050302';g.fillRect(0,0,96,40);g.fillStyle='#ff6a10';g.shadowColor='#ff6a10';g.shadowBlur=6;g.font='bold 26px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('\u2229:'+(st?st.spinsLeft:0)+'/7',48,21);clkT.needsUpdate=true;}
setInterval(drawClk,400);
// flasker på bordet
[[-1.85,-2.62],[-1.95,-2.72]].forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,.92,z);scene.add(g);cy(.045,.05,.24,LM({color:0x5a2a0c,emissive:0x140600}),0,.12,0,g,8);cy(.018,.03,.1,LM({color:0x5a2a0c}),0,.29,0,g,8);cy(.046,.046,.08,LM({color:0xd8c8a0}),0,.12,0,g,8);});

/* ---------- BUCK-ROMMET (Buckshot-stil) ---------- */
// mørk rød trekant rundt filtbordet
const rail=LM({map:tex(32,32,(g,w,h)=>{g.fillStyle='#3a1210';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.fillStyle='rgba(0,0,0,'+rr(.1,.35)+')';g.fillRect(Math.random()*w,Math.random()*h,rr(2,8),1);}})});
bx(2.06,.1,.1,rail,0,.95,7.62);bx(2.06,.1,.1,rail,0,.95,8.98);bx(.1,.1,1.46,rail,-1.0,.95,8.3);bx(.1,.1,1.46,rail,1.0,.95,8.3);
bx(1.96,.04,1.36,LM({color:0x2a0c0a}),0,.81,8.3);
// kabler som henger i bue over rommet
function cable(a,b,sag,r){const mid=a.clone().add(b).multiplyScalar(.5);mid.y-=sag;const cur=new THREE.QuadraticBezierCurve3(a,mid,b);
 mesh(new THREE.TubeGeometry(cur,20,r||.018,5,false),LM({color:0x0c0c0c}));}
for(let i=0;i<9;i++){const z1=6.0+i*.85,z2=6.4+((i*3)%7)*.9;cable(new V3(-HW+.05,3.25-(i%3)*.12,z1),new V3(HW-.05,3.2-(i%2)*.15,z2),rr(.5,1.1),i%3?.016:.024);}
for(let i=0;i<6;i++){cable(new V3(-1.8+i*.7,3.35,ZE-.1),new V3(-1.5+i*.6,3.35,9.0),rr(.4,.9),.014);}
// scenelys med klaffer på hver side av dealeren (erstatter de gamle)
scene.children.filter(o=>o.isGroup&&Math.abs(o.position.y-3.0)<.01&&Math.abs(o.position.z-9.4)<.01).forEach(o=>o.visible=false);
const stageL=[];
function stage(x){const g=new THREE.Group();g.position.set(x,2.55,9.75);g.rotation.set(-.6,x>0?.55:-.55,0);scene.add(g);
 const dk=LM({color:0x161616});
 const yoke=new THREE.Mesh(new THREE.TorusGeometry(.3,.025,4,12,Math.PI),dk);yoke.rotation.z=Math.PI;g.add(yoke);
 const arm=cy(.02,.02,.8,dk,0,.6,0,g,6);
 const body=cy(.22,.26,.5,dk,0,0,0,g,12);body.rotation.x=Math.PI/2;
 const back=cy(.12,.22,.15,dk,0,0,-.31,g,12);back.rotation.x=Math.PI/2;
 const lens=mesh(new THREE.CircleGeometry(.2,14),BM({color:0x5a2a1e}),0,0,.252,g);
 [[0,.27,0],[0,-.27,0],[.27,0,1],[-.27,0,1]].forEach(([fx,fy,r])=>{const f=bx(r?.02:.42,r?.42:.02,.24,dk,fx,fy,.36,g);if(r)f.rotation.y=fx>0?.5:-.5;else f.rotation.x=fy>0?-.5:.5;});
 stageL.push(lens);return g;}
stage(-1.35);stage(1.35);
// boombox på høyttalerne + VHS-kassetter
{const g=new THREE.Group();g.position.set(-2.2,1.2,11.0);g.rotation.y=Math.PI/2;scene.add(g);
 bx(.9,.36,.22,LM({color:0x9a9488}),0,.18,0,g);bx(.9,.06,.22,LM({color:0x5a5650}),0,.39,0,g);
 [-.27,.27].forEach(x=>{const c=cy(.13,.13,.03,LM({color:0x1a1a18}),x,.17,.11,g,14);c.rotation.x=Math.PI/2;const c2=cy(.05,.05,.04,LM({color:0x3a3a36}),x,.17,.12,g,10);c2.rotation.x=Math.PI/2;});
 bx(.22,.1,.03,LM({color:0x101010}),0,.25,.11,g);const hd=new THREE.Mesh(new THREE.TorusGeometry(.3,.02,4,10,Math.PI),LM({color:0x2a2a28}));hd.position.y=.42;g.add(hd);
 for(let i=0;i<5;i++){const v=bx(.4,.05,.22,LM({color:i%2?0x1a1a1a:0x2a2622}),.1+rr(-.04,.04),-.03-i*.055,.0,g);v.rotation.y=rr(-.15,.15);}}
// rammeverk/hyller på bakveggen
for(let i=0;i<4;i++)bx(.06,3.4,.06,LM({color:0x141010}),-1.9+i*1.27,1.7,ZE-.12);
bx(HW*2,.06,.06,LM({color:0x141010}),0,3.0,ZE-.12);

// dealerens hender
try{const skin=LM({color:0x3a1c16,emissive:0x080202});
 [-.3,.3].forEach(x=>{const h=new THREE.Group();h.position.set(x,1.0,1.0);dealerG.add(h);bx(.16,.06,.18,skin,0,0,0,h);
  for(let f=0;f<4;f++){const fi=bx(.032,.035,.16,skin,-.06+f*.04,-.01,.15,h);fi.rotation.x=.35;}const th=bx(.035,.035,.1,skin,x>0?-.09:.09,0,.06,h);th.rotation.y=x>0?.6:-.6;});}catch(e){}

// 3D-gjenstander i stedet for emoji
const IM={};
function item3d(id){const g=new THREE.Group();const s=1;
 const steel=LM({color:0x6a6660}),dark=LM({color:0x1e1c1a}),red=LM({color:0x9a1612,emissive:0x200404});
 if(id==='beer'){cy(.055,.055,.17,LM({color:0x2a2a2a}),0,.085,0,g,14);cy(.056,.056,.08,LM({color:0xd8d0b8}),0,.09,0,g,14);cy(.045,.055,.015,steel,0,.177,0,g,14);}
 else if(id==='cig'){bx(.12,.16,.06,LM({color:0x3a3a30}),0,.03,0,g).rotation.x=-Math.PI/2+.0;bx(.12,.04,.061,LM({color:0xb8a040}),0,.03,-.04,g).rotation.x=-Math.PI/2;g.children.forEach(c=>{c.position.y=.03;});}
 else if(id==='lupe'){const r=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,6,16),dark);r.rotation.x=-Math.PI/2;r.position.y=.015;g.add(r);mesh(new THREE.CircleGeometry(.065,14),BM({color:0x6a8a8a,transparent:true,opacity:.35}),0,.016,0,g).rotation.x=-Math.PI/2;const hd=bx(.025,.02,.16,dark,0,.015,.15,g);}
 else if(id==='cuffs'){[-.055,.055].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,5,14),steel);r.rotation.x=-Math.PI/2;r.position.set(x,.012,0);g.add(r);});bx(.05,.012,.012,steel,0,.012,0,g);}
 else if(id==='saw'){const b=bx(.05,.01,.26,LM({color:0x9a9a94}),0,.01,0,g);bx(.06,.04,.1,LM({color:0x3a1a0c}),0,.02,-.17,g);}
 else if(id==='med'){cy(.04,.04,.1,LM({color:0xd8d0c0}),0,.05,0,g,10);cy(.042,.042,.03,LM({color:0x2a5aa0}),0,.11,0,g,10);}
 else if(id==='inv'){bx(.08,.03,.12,dark,0,.015,0,g);bx(.05,.005,.04,LM({color:0x22ff66,emissive:0x0a5020}),0,.032,-.02,g);}
 else if(id==='phone'){bx(.06,.02,.12,dark,0,.01,0,g);bx(.045,.003,.05,LM({color:0x406a5a,emissive:0x0a2a1a}),0,.021,-.02,g);}
 else if(id==='adr'){const t=cy(.016,.016,.16,LM({color:0xc8d8d0,transparent:true,opacity:.8}),0,.02,0,g,8);t.rotation.x=Math.PI/2;const n=cy(.003,.003,.06,steel,0,.02,.11,g,4);n.rotation.x=Math.PI/2;const p=cy(.02,.02,.02,red,0,.02,-.09,g,8);p.rotation.x=Math.PI/2;}
 else{bx(.1,.06,.1,dark,0,.03,0,g);}
 g.scale.setScalar(1.35);return g;}
const syncItems=()=>{try{if(typeof itemSp==='undefined')return;const live=new Set();
 ['p','d'].forEach(w=>itemSp[w].forEach(s=>{const u=s.userData||{};if(!u.id)return;live.add(s);
  if(!s.__m){s.__m=item3d(u.id);scene.add(s.__m);s.material.opacity=0;s.material.transparent=true;s.material.depthWrite=false;s.__m.rotation.y=(w==='d'?Math.PI:0)+rr(-.4,.4);}
  s.__m.position.set(s.position.x,.94,s.position.z);s.__m.visible=s.visible&&!!s.parent;}));
 scene.children.slice().forEach(o=>{if(o.__item&&!live.has(o.__src)){scene.remove(o);}});
 ['p','d'].forEach(w=>itemSp[w].forEach(s=>{if(s.__m){s.__m.__item=true;s.__m.__src=s;}}));}catch(e){}};

/* ---------- fargetone + dither i duellen ---------- */
const dcss=document.createElement('style');dcss.textContent=`#dith{position:fixed;inset:0;pointer-events:none;z-index:3;display:none;mix-blend-mode:multiply;opacity:.55;
background-image:radial-gradient(rgba(0,0,0,.55) 35%,transparent 36%),radial-gradient(rgba(0,0,0,.35) 35%,transparent 36%);background-size:4px 4px,4px 4px;background-position:0 0,2px 2px}
#dtint{position:fixed;inset:0;pointer-events:none;z-index:3;display:none;background:radial-gradient(ellipse at 50% 45%,rgba(60,70,50,.08),rgba(10,14,10,.45) 75%);mix-blend-mode:multiply}`;
document.head.appendChild(dcss);
const dith=document.createElement('div');dith.id='dith';document.body.appendChild(dith);
const dtint=document.createElement('div');dtint.id='dtint';document.body.appendChild(dtint);
const glc=document.getElementById('gl');

/* ---------- per bilde ---------- */
const _R=renderer.render;
renderer.render=function(a,b){try{
 const n=performance.now(),duel=!!(st&&st.duel);
 if(!duel){if(amb0){amb0.color.setHex(0x3c423a);amb0.intensity=.55;}if(typeof bulb!=='undefined')bulb.color.setHex(0xffe6bc);
  winL.intensity=3.2+(Math.random()<.02?-2:0);}else winL.intensity=0;
 win.visible=!duel;if(typeof pitLight!=='undefined'&&!duel&&!st.falling)pitLight.intensity=Math.min(pitLight.intensity,3.5);graf.visible=!duel;hz.forEach(p=>p.visible=!st.falling);
 // gul kontur når du ser på maskinen
 let near=false;try{const nb=nearest();near=!!nb&&nb.p.z<-.5&&nb.p.z>-2.3&&nb.p.x<-1&&!duel&&!panelOpen();}catch(e){}
 outl.visible=near;outl.material.opacity=.6+.3*Math.sin(n/180);
 push=Math.max(0,push-.06);btnCap.position.y=1.0-.04*Math.min(1,push*4);const rdy=btnReady();btnCap.material.emissive.setRGB(forceArm?(.6+.4*Math.sin(n/90)):(rdy?.25+.15*Math.sin(n/300)+push:.03),0,0);btnCap.material.color.setHex(rdy||forceArm?0xd01010:0x3a0a0a);
 // scenelys flimrer
 stageL.forEach((l,i)=>l.material.color.setRGB(duel?(.9+.1*Math.sin(n/97+i)):.35,duel?.75:.17,duel?.55:.12));
 syncItems();
 dith.style.display=duel?'block':'none';dtint.style.display=duel?'block':'none';
 if(duel&&glc){const f='contrast(1.3) saturate(.5) sepia(.3) hue-rotate(40deg) brightness(1.02)';if(glc.style.filter!==f)glc.style.filter=f;}
}catch(e){}return _R.call(renderer,a,b);};
})();
