// 11.js – kompakt CloverPit-celle, Blender-modeller (LUCKY CHARMS-butikk, Buck-rekvisitter),
// presise trykkpunkter, symbolverdi-tavler, gulv og login-plassering.
try{(function(){
if(typeof THREE==='undefined'||typeof scene==='undefined'||typeof slotG==='undefined')return;
const V3=THREE.Vector3;
const K=.62,Z=z=>HL-(HL-z)*K;window.CK=K;window.CZ=Z;
const LM=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0});
const css=document.createElement('style');
css.textContent="#s2aBtn{top:auto!important;bottom:58px!important;right:14px!important;left:auto!important;opacity:.72;font:12px 'Courier New',monospace!important;background:#000!important;border:2px solid #333!important;border-radius:0!important}#s2aBtn:hover{opacity:1}"+
"#hud,#debt{top:10px!important;box-shadow:0 0 0 3px #000;}#tutbtn,#helpbtn{bottom:54px!important}.bla{color:#c8c8c8!important}";
document.head.appendChild(css);

// ---------- 1. skjul gammel butikk/hylle/etiketter ----------
const nearP=(o,x,y,z,e=.06)=>Math.abs(o.position.x-x)<e&&(y==null||Math.abs(o.position.y-y)<e)&&Math.abs(o.position.z-z)<e;
try{storeG.visible=false;}catch(e){}
try{sl2.visible=false;}catch(e){}try{dl.visible=false;}catch(e){}try{drG.visible=false;}catch(e){}
let clkG=null;const flasks=[];
scene.children.forEach(o=>{
 if(o.isSprite&&nearP(o,1.8,2.85,-3.0,.2))o.visible=false;
 if(!o.isMesh&&nearP(o,2.35,0,-1.9))o.visible=false;
 if(!o.isMesh&&nearP(o,-1.95,1.0,-2.45))clkG=o;
 if(!o.isMesh&&(nearP(o,-1.85,.92,-2.62)||nearP(o,-1.95,.92,-2.72)))flasks.push(o);
});

// ---------- 2. komprimer rommet langs z ----------
const tg=window.charmTable;const skip=new Set([camera,tg,...deskSprites]);
scene.updateMatrixWorld(true);
const bb=new THREE.Box3();
function axisZ(o){const e=o.matrixWorld.elements;const c=[Math.abs(e[2]),Math.abs(e[6]),Math.abs(e[10])];return c.indexOf(Math.max(...c));}
function proc(o,oz){ // oz = forelders verdens-z (forelder urotert/uskalert)
 if(skip.has(o))return;
 if(o.isPoints){const a=o.geometry.attributes.position;let mx=-1e9;for(let i=0;i<a.count;i++)mx=Math.max(mx,a.getZ(i)+o.position.z);
  if(mx<=HL+.05){for(let i=0;i<a.count;i++)a.setZ(i,Z(a.getZ(i)+o.position.z)-o.position.z);a.needsUpdate=true;o.geometry.computeBoundingSphere();}return;}
 const wz=oz+o.position.z;
 bb.setFromObject(o);
 const has=isFinite(bb.min.z);
 if(has&&bb.max.z>HL+.3)return; // tilhører Buck-rommet / korridoren
 if(!has){if(wz<HL-.02)o.position.z=Z(wz)-oz;return;}
 const sz=bb.max.z-bb.min.z;
 if(sz>3){
  const flat=Math.abs(o.rotation.x)+Math.abs(o.rotation.y)+Math.abs(o.rotation.z)<1e-3&&Math.abs(o.scale.x-1)+Math.abs(o.scale.y-1)+Math.abs(o.scale.z-1)<1e-3;
  if(!o.isMesh&&o.children.length&&flat){o.children.slice().forEach(c=>proc(c,wz));return;}
  const ax=axisZ(o);o.scale.setComponent(ax,o.scale.getComponent(ax)*K);
  const c=(bb.min.z+bb.max.z)/2;o.position.z=(Z(c)-(c-wz)*K)-oz;return;
 }
 if(wz<HL-.02&&wz>-HL-1.5)o.position.z=Z(wz)-oz;
}
scene.children.slice().forEach(o=>proc(o,0));
things.forEach(t=>{if(t.p&&t.p.z<HL-.02&&t.p.z>-HL-1.5)t.p.z=Z(t.p.z);});
try{phG.userData.z0=phG.position.z;}catch(e){}
const NZ=Z(-HL); // nordvegg

// ---------- 3. gulv: fin stålrist ----------
try{
 const c=grate.image;c.width=64;c.height=64;const g=c.getContext('2d');
 g.fillStyle='#050505';g.fillRect(0,0,64,64);
 const bar=(x,y,w,h)=>{g.fillStyle='#2b2e2a';g.fillRect(x,y,w,h);g.fillStyle='#4a4f47';g.fillRect(x,y,w,1);g.fillRect(x,y,1,h);g.fillStyle='#161816';g.fillRect(x,y+h-1,w,1);};
 for(let i=0;i<4;i++){bar(0,i*16,64,4);bar(i*16,0,4,64);}
 for(let i=0;i<90;i++){g.fillStyle='rgba('+(60+Math.random()*40|0)+','+(40+Math.random()*20|0)+',20,'+(Math.random()*.35)+')';g.fillRect(Math.random()*64,Math.random()*64,2,2);}
 grate.wrapS=grate.wrapT=THREE.RepeatWrapping;grate.repeat.set(2*HW/.48,2*HL*K/.48);
 grate.magFilter=THREE.NearestFilter;grate.minFilter=THREE.LinearMipmapLinearFilter;grate.generateMipmaps=true;grate.anisotropy=8;grate.needsUpdate=true;
 floorM.material.transparent=false;floorM.material.alphaTest=0;floorM.material.needsUpdate=true;
 pit1.material.color.set(0x0a0806);
}catch(e){console.error(e);}

// ---------- 4. spilleautomat: klokke, trykkpunkter ----------
slotG.updateMatrixWorld(true);
if(clkG){slotG.add(clkG);clkG.position.set(-.36,1.03,.62);clkG.rotation.set(-.3,0,0);clkG.scale.setScalar(.85);}
flasks.forEach((f,i)=>{scene.add(f);f.position.set(-2.35+i*.12,0,NZ+.35+i*.1);});
things[0].p.copy(slotG.localToWorld(new V3(0,1.45,.45)));
const btnT=things.find(t=>t.p&&Math.abs(t.p.x+1.55)<.05&&Math.abs(t.p.y-1)<.05);
if(btnT){btnT.p.copy(slotG.localToWorld(new V3(.42,1.0,.7)));btnT.isBtn=true;btnT.small=true;}

// ---------- 5. charm-bordet mot nordveggen ----------
if(tg){tg.rotation.y=0;tg.position.set(-1.15,0,NZ+.5);tg.updateMatrixWorld(true);try{rebuildDesk();}catch(e){console.error(e);}}

// ---------- 6. presis sikting ----------
nearest=function(){
 const cp=Math.cos(pitch),f=new V3(-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp);let b=null,bs=-9;
 for(const t of things){if(!t.p||t.off)continue;const dx=t.p.x-camera.position.x,dy=t.p.y-camera.position.y,dz=t.p.z-camera.position.z;
  if(Math.hypot(dx,dz)>2.5)continue;const d=Math.hypot(dx,dy,dz)||.01;const dot=(dx*f.x+dy*f.y+dz*f.z)/d;
  if(dot<(t.small?.962:.86))continue;const s=dot-d*.015+(t.small?.02:0);if(s>bs){bs=s;b=t;}}
 return b;};

// ---------- 7. modell-laster ----------
const loader=window.GLTFLoader?new GLTFLoader():null;
function lamb(root){root.traverse(o=>{if(!o.isMesh)return;const m=o.material;
 const n=new THREE.MeshLambertMaterial({color:m.color,map:m.map||null,emissive:m.emissive||0,emissiveIntensity:m.emissiveIntensity||1,transparent:m.transparent||m.opacity<1,opacity:m.opacity,depthWrite:!(m.opacity<1)});
 if(n.map){n.map.magFilter=THREE.NearestFilter;n.map.colorSpace=THREE.SRGBColorSpace;}o.material=n;});return root;}
function glb(name,cb){if(!loader){console.warn('GLTFLoader mangler');return;}
 loader.load('rl3d/m/'+name+'.glb?v=3',g=>{try{cb(lamb(g.scene));}catch(e){console.error(e);}},undefined,e=>console.error('GLB',name,e));}
function canvasOn(node,w,h,cw,ch){const c=document.createElement('canvas');c.width=cw;c.height=ch;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true}));node.add(m);return{c,t,m};}

// ---------- 8. LUCKY CHARMS-butikken ----------
const price=id=>window.charmPrice?charmPrice(id):cInfo(id).cost;
const amaxF=()=>window.amax?amax():ACTIVE_MAX;
const RRC=()=>{if(st.rrD!==st.deadline){st.rrD=st.deadline;st.rrN=0;}return 3+3*st.rrN;};
restock=function(){const out=[],ids=CHARMS.map(c=>c.id);const pool=CHARMS.slice();
 while(out.length<4&&pool.length){const tot=pool.reduce((a,c)=>a+RW(c.cost),0);let r=Math.random()*tot,i=0;for(;i<pool.length;i++){r-=RW(pool[i].cost);if(r<0)break;}i=Math.min(i,pool.length-1);
  const c=pool.splice(i,1)[0];out.push(window.rollTier?rollTier(c.id):c.id);}
 st.offers=out;try{drawStore();}catch(e){}};
if(st&&(!st.offers||st.offers.length<4))restock();
const store={slots:[],plates:[],sig:''};
function buy(i){if(st.busy||st.duel||st.over||panelOpen())return;const id=st.offers[i];
 if(!id){sfx.no();toast('Tom boks \u2013 trykk den r\u00f8de knappen for nytt utvalg.',2200);return;}
 const c=cInfo(id),pr=price(id);
 if(st.tickets<pr){sfx.no();toast('Du trenger '+pr+' billetter (\u2618).',2000);return;}
 if(st.charms.length>=amaxF()&&st.stash.length>=STASH_MAX){sfx.no();toast('Ingen plass \u2013 selg en charm i skuffene.',2200);return;}
 st.tickets-=pr;if(st.charms.length<amaxF())st.charms.push(id);else{st.stash.push(id);toast('Bordet er fullt \u2013 lagt i skuffene',2400);}
 st.offers[i]=null;sfx.buy();try{rebuildDesk();}catch(e){}hud();toast('Kj\u00f8pte '+c.n,1800);}
function reroll(){if(st.busy||st.duel||st.over||panelOpen())return;const p=RRC();
 if(st.coins<p){sfx.no();toast('Nytt utvalg koster '+p+' mynter.',2000);return;}
 st.coins-=p;st.rrN++;restock();sfx.lever();hud();toast('Nytt utvalg',1200);}
const tierOf=id=>{const c=cInfo(id);return ((RAR(c)||[])[1]||'')+(c.tn?' \u2022 Trait: '+c.tn:'');};
function drawPlate(pl,txt,col){const g=pl.c.getContext('2d');g.fillStyle='#050505';g.fillRect(0,0,128,32);g.font="bold 24px 'Courier New',monospace";g.textAlign='center';g.textBaseline='middle';
 g.shadowColor=col;g.shadowBlur=8;g.fillStyle=col;g.fillText(txt,64,17);pl.t.needsUpdate=true;}
function syncStore(){if(!store.root)return;const sig=st.offers.join(',')+'|'+st.tickets+'|'+st.coins+'|'+RRC();if(sig===store.sig)return;store.sig=sig;
 for(let i=0;i<4;i++){const s=store.slots[i];if(!s)continue;const id=st.offers[i];
  if(s.id!==id){if(s.g){s.n.remove(s.g);s.g=null;}s.id=id;if(id){try{const g=window.mkCharm?mkCharm(id):null;if(g){g.position.set(0,0,0);g.scale.setScalar(.62);g.position.y=.02;s.n.add(g);s.g=g;try{window.addAura&&addAura(g,id);}catch(e){}}}catch(e){console.error(e);}}}
  if(id&&s.g&&!s.g.userData.aura&&window.addAura){try{addAura(s.g,id);}catch(e){}}
  if(id){const pr=price(id);drawPlate(store.plates[i],pr+' \u2618',st.tickets>=pr?'#7dff6a':'#ff9a2a');}else drawPlate(store.plates[i],'SOLGT','#555');}
 drawPlate(store.plates[4],RRC()+' \u03a6',st.coins>=RRC()?'#ffd24a':'#ff6a3a');}
glb('lucky',root=>{
 root.position.set(HW-.3,0,.3);root.rotation.y=-Math.PI/2;scene.add(root);store.root=root;root.updateMatrixWorld(true);
 const N=n=>root.getObjectByName(n);
 for(let i=0;i<4;i++){const n=N('charm_box'+i);store.slots[i]={n,id:undefined,g:null};
  const pn=N('plate_box'+i);const pl=canvasOn(pn,.29,.07,128,32);store.plates[i]=pl;
  const wp=root.localToWorld(N('box'+i).position.clone().add(new V3(0,.17,0)));
  things.push({p:wp,small:true,t:()=>{const id=st.offers[i];if(!id)return'Tom boks';const c=cInfo(id);return'E: Kj\u00f8p '+c.n+(tierOf(id)?' ['+tierOf(id)+']':'')+' \u2013 '+price(id)+' \u2618 \u00b7 '+c.d;},a:()=>buy(i)});}
 store.plates[4]=canvasOn(N('plate_reroll'),.29,.07,128,32);
 things.push({p:root.localToWorld(N('reroll').position.clone().add(new V3(0,.12,0))),small:true,t:()=>'E: Nytt utvalg ('+RRC()+' mynter)',a:reroll});
 const sf=canvasOn(N('signface'),1.16,.24,512,104);const g=sf.c.getContext('2d');g.font="900 64px Impact,'Arial Narrow',sans-serif";g.textAlign='center';g.textBaseline='middle';
 g.lineWidth=8;g.strokeStyle='#1a0c04';g.strokeText('LUCKY CHARMS',256,56);g.fillStyle='#f2d27a';g.fillText('LUCKY CHARMS',256,56);sf.t.needsUpdate=true;
 const sp=N('reroll_btn');if(sp)store.btn=sp;
 // skuffene = gammel things[3]
 things[3].p.copy(root.localToWorld(new V3(0,.55,.3)));things[3].t=()=>'E: \u00c5pne skuffene (charms, salg, m\u00f8nster)';
 const L=new THREE.PointLight(0xffd8a0,4,3.2,2);L.position.copy(root.localToWorld(new V3(0,2.0,.9)));scene.add(L);
 try{stLight.position.copy(L.position);}catch(e){}
 store.sig='';syncStore();
});
scene.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;if(o.isMesh&&p&&Math.abs(p.width-.7)<.01&&Math.abs(p.height-.95)<.01&&o.position.x>2)o.position.set(HW-.04,1.75,1.55);});
{const sb2=new THREE.Box3(new V3(1.3,-1,-.5),new V3(HW+.5,4,1.25)),tb=new THREE.Box3();
 scene.children.forEach(o=>{if(o.isMesh||o.isLight||o===store.root||!o.children.length)return;tb.setFromObject(o);if(isFinite(tb.min.x)&&sb2.containsBox(tb))o.visible=false;});
 scene.children.forEach(o=>{if(!o.isMesh&&o.children.length===3&&Math.abs(o.position.z-8.3)<.01&&Math.abs(o.position.x)<.01&&o.children.some(c=>c.geometry&&c.geometry.type==='ConeGeometry'))o.visible=false;});}
// gammel butikk av
if(things[2])things[2].off=true;
setInterval(()=>{try{syncStore();if(store.btn)store.btn.position.y=store.btn.userData.y0??(store.btn.userData.y0=store.btn.position.y);}catch(e){}},250);
// skuffe-panel: lenke til mønsteroppgraderinger
try{const _rc=renderCharms;renderCharms=function(){const r=_rc.apply(this,arguments);try{const p=document.getElementById('panel');if(p&&!p.querySelector('#toShop')){const b=document.createElement('button');b.id='toShop';b.textContent='M\u00f8nsteroppgraderinger';b.style.cssText='margin-top:10px';b.onclick=()=>{try{renderShop();}catch(e){openShop();}};p.appendChild(b);}}catch(e){}return r;};}catch(e){}

// ---------- 9. symbolverdi-tavler på dørveggen ----------
function board(x){const c=document.createElement('canvas');c.width=384;c.height=448;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const fr=new THREE.Mesh(new THREE.BoxGeometry(1.42,1.62,.05),LM(0x1c1a14));fr.position.set(x,1.75,HL-.04);scene.add(fr);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1.32,1.52),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,1.75,HL-.075);m.rotation.y=Math.PI;scene.add(m);return{c,t};}
const sb=board(1.65),pb=board(-1.65);
try{scene.children.forEach(o=>{if(o.isMesh&&o.material&&(o.material.map===symB.t||o.material.map===patB.t))o.visible=false;});}catch(e){}
const pct=w=>{const s=w.reduce((a,x)=>a+x,0);return k=>(100*w[KEYS.indexOf(k)]/s);};
function drawBoardsX(){try{
 const g=sb.c.getContext('2d');g.fillStyle='#0c0b08';g.fillRect(0,0,384,448);g.strokeStyle='#5a4a2a';g.lineWidth=4;g.strokeRect(6,6,372,436);
 g.fillStyle='#f2d27a';g.font="900 40px Impact,'Arial Narrow',sans-serif";g.textAlign='center';g.fillText('SYMBOLER',192,50);
 g.font="bold 17px 'Courier New',monospace";g.fillStyle='#9a8a60';g.fillText('verdi \u00b7 sjanse',192,76);
 const w=weights(),P=pct(w);const rowH=Math.min(48,350/KEYS.length);
 KEYS.forEach((k,i)=>{const y=96+i*rowH;try{sprite(g,k,46,y+rowH/2,Math.floor(rowH*.8/8));}catch(e){g.fillStyle='#fff';g.fillText(k,40,y+rowH/2);}
  g.textAlign='left';g.font="bold 26px 'Courier New',monospace";g.fillStyle='#ffd24a';g.fillText(symVal(k)+' \u03a6',90,y+rowH/2+9);
  g.textAlign='right';g.fillStyle='#8adf7a';g.fillText(P(k).toFixed(1)+'%',360,y+rowH/2+9);g.textAlign='center';});
 g.fillStyle='#ff7a4a';g.font="bold 20px 'Courier New',monospace";g.fillText('SYMBOLMULT \u00d7'+(st.svm||1),192,432);
 sb.t.needsUpdate=true;
 const h=pb.c.getContext('2d');h.fillStyle='#0c0b08';h.fillRect(0,0,384,448);h.strokeStyle='#5a4a2a';h.lineWidth=4;h.strokeRect(6,6,372,436);
 h.drawImage(patB.c,0,0,patB.c.width,patB.c.height,22,22,340,404);
 pb.t.needsUpdate=true;
}catch(e){console.error(e);}}
const _db=drawBoards;drawBoards=function(){const r=_db.apply(this,arguments);drawBoardsX();return r;};
drawBoards();setInterval(drawBoardsX,1500);

// ---------- 10. mynter/tekst i den nye geometrien ----------
spawnCoins=function(n){slotG.updateMatrixWorld(true);const b=slotG.localToWorld(new V3(0,.8,.55));for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.02,6),coinM);m.position.set(b.x+rnd(-.1,.1),b.y,b.z+rnd(-.2,.2));scene.add(m);parts.push({m,v:new V3(rnd(.6,1.4),rnd(1,2.2),rnd(-.6,.6)),life:2});}};
try{const _ft=floatText;floatText=function(t,c,x,y,z){if(!(st&&st.duel)&&z<HL-.02&&z>-HL-1)z=Z(z);return _ft.call(this,t,c,x,y,z);};}catch(e){}
try{const _cr=coinRain;coinRain=function(n){const k=parts.length;_cr(n);for(let i=k;i<parts.length;i++){const m=parts[i].m;if(m&&m.position.z<HL)m.position.z=rnd(NZ+.3,HL-.3);}};}catch(e){}

// ---------- 10b. Blender-modeller som erstatter klossene ----------
const findG=(x,z,n)=>scene.children.find(o=>!o.isMesh&&o.children.length>=n&&Math.abs(o.position.x-x)<.06&&Math.abs(o.position.z-z)<.06);
const isBox=o=>o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&o.material&&o.material.type==='MeshLambertMaterial';
function swap(g,name,hide){if(!g)return console.warn('mangler gruppe',name);glb(name,m=>{g.children.slice().forEach(c=>{if(c.isMesh&&hide(c))c.visible=false;});g.add(m);});}
swap(slotG,'slot',isBox);
swap(tg,'ctable',c=>isBox(c)&&c.material.color.getHex()!==0xd8d0b0);
swap(findG(-2.15,Z(2.5),5),'atm',isBox);
try{swap(tkG,'tick',isBox);}catch(e){}
try{swap(phG,'phone',c=>true);}catch(e){}
try{swap(toiletG,'toilet',c=>true);}catch(e){}
swap(scene.children.find(o=>!o.isMesh&&o.children.length===5&&Math.abs(o.position.z-8.3)<.01&&o.children[0].geometry&&o.children[0].geometry.parameters.width===1.9),'btable',c=>isBox(c)&&c.material.color.getHex()===0x2a1c10);
glb('cell',m=>{scene.add(m);});

// ---------- 11. Buck-rommet: Blender-rekvisitter og lys ----------
const ZE_=13.2;
glb('buck',root=>{root.position.set(0,0,ZE_-.45);root.rotation.y=Math.PI;scene.add(root);
 const lamp=root.getObjectByName('lamp');if(lamp){scene.attach(lamp);lamp.position.set(0,0,8.3);lamp.rotation.set(0,0,0);}
 const cab=root.getObjectByName('cables');if(cab){cab.scale.set(1,1,1);}
 window.buckProps=root;});
const top=new THREE.SpotLight(0xfff0d8,0,6,.62,.55,1.2);top.position.set(0,3.05,8.3);top.target.position.set(0,.9,8.3);scene.add(top);scene.add(top.target);
const back=new THREE.PointLight(0x7a2a1a,0,5,2);back.position.set(0,2.4,11.6);scene.add(back);
const _r=renderer.render.bind(renderer);let last=0;
renderer.render=function(s,c){try{const d=!!(st&&st.duel);top.intensity=d?26:0;back.intensity=d?3:0;
 const b=document.getElementById('s2aBtn');if(b)b.style.display=d?'none':'';}catch(e){}return _r(s,c);};
})();}catch(e){console.error('11.js',e);}
