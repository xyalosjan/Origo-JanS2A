(function(){
if(typeof things==='undefined'||typeof renderer==='undefined'||typeof newRun==='undefined')return;
for(let i=things.length-1;i>=0;i--){
 try{if(String(things[i].t()).indexOf('Buck')>=0)things.splice(i,1);}catch(e){}
}
function canRestart(){
 if(!st||st.duel||st.over||st.falling||st.busy)return false;
 if(typeof panelOpen==='function'&&panelOpen())return false;
 return true;
}
const sty=document.createElement('style');
sty.textContent='body.inbuck #start,body.inbuck #tutBtn,body.inbuck #tutOverlay{display:none!important}';
document.head.appendChild(sty);
const startEl=document.getElementById('start');
if(startEl&&!document.getElementById('bigReset')){
 const rbtn=document.createElement('button');
 rbtn.id='bigReset';rbtn.className='btn';rbtn.textContent='RESET SPILL';
 rbtn.style.cssText='margin-top:18px;font-size:22px;padding:12px 36px;border-color:#c0392b;color:#ff8a7a;font-weight:bold';
 rbtn.onclick=e=>{e.stopPropagation();if(!canRestart())return;newRun();if(typeof lock==='function')lock();};
 startEl.appendChild(rbtn);
}
if(!document.getElementById('tutBtn')){
 const tbtn=document.createElement('button');
 tbtn.id='tutBtn';tbtn.className='btn';tbtn.textContent='? TUTORIAL';
 tbtn.style.cssText='position:fixed;left:10px;bottom:10px;z-index:60;font-size:16px;padding:10px 22px;border-color:#b8862b;color:#ffd24a;font-weight:bold';
 tbtn.onclick=e=>{e.stopPropagation();showTut();};
 document.body.appendChild(tbtn);
}
const tut=document.createElement('div');
tut.id='tutOverlay';
tut.style.cssText='position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.9);padding:16px;overflow:auto';
tut.innerHTML=`<div style='max-width:560px;background:#1a120c;border:2px solid #b8862b;padding:18px 22px;font:14px Courier New,monospace;color:#e7dccb;line-height:1.6'><h2 style='color:#ffd24a;margin:0 0 10px'>SLIK SPILLER DU</h2>
<p><b style='color:#ffd24a'>Mal:</b> Betal ned gjelden i minibanken for hver frist. Klarer du ikke det, er det game over.</p>
<p><b style='color:#ffd24a'>Bevegelse:</b> WASD gar, Shift loper, mus ser rundt, E bruker eller apner, Esc pause.</p>
<p><b style='color:#ffd24a'>Automaten:</b> Ga til spaken og trykk E for a spinne. Tre like pa en linje gir mynter. Buck-symbolet er sjelden og far deg inn i duellen.</p>
<p><b style='color:#ffd24a'>Minibanken:</b> Trykk E for a betale inn mynter mot gjelden.</p>
<p><b style='color:#ffd24a'>Butikken og skuffene:</b> Kjøp sjarmer og linje-oppgraderinger for billetter. Sjarmer gir bonuser nar du spinner.</p>
<p><b style='color:#ffd24a'>Buck-duellen:</b> Tre runder med hagle mot dealeren. Vinner du, far du kofferten med mynter og billetter. Taper du, tar dealeren en straff: mynter, ellers billetter, ellers en charm.</p>
<p><b style='color:#ffd24a'>Knapper:</b> R = reset spill, Esc = pause, Shift+Alt+B = start duellen.</p>
<button class='btn' id='tutClose' style='margin-top:14px;width:100%'>Lukk</button></div>`;
document.body.appendChild(tut);
function showTut(){ if(typeof st!=='undefined'&&(st.duel||st.over))return; tut.style.display='flex'; }
document.getElementById('tutClose').onclick=()=>{ tut.style.display='none'; };

document.addEventListener('pointerlockchange',()=>{
 if(st&&st.duel&&document.pointerLockElement!==cv){
  const c=document.getElementById('contract');
  if(!c||c.style.display!=='flex')toast('Klikk på skjermen for å fortsette',2500);
 }
});

if(typeof loadShells==='function'&&typeof glide==='function'){
 const _ls=loadShells;
 loadShells=async function(){
  if(!D||!st.duel)return _ls();
  D.holding=false;D.aimSelf=false;
  await glide(0,1.5,7.1,Math.PI,-.65,500);
  const iv=setInterval(()=>{try{shellSp.forEach(m=>{if(!m.userData.big){m.userData.big=1;m.scale.setScalar(1.6);}});}catch(e){}},40);
  try{await _ls();}finally{clearInterval(iv);}
  await glide(0,1.78,7.05,Math.PI,-.52,500);
  if(D)D.holding=false;
 };
}

try{
 const g=mask.c.getContext('2d'),W=64,H=72;
 g.fillStyle='#cfc8b8';g.fillRect(0,0,W,H);
 for(let i=0;i<220;i++){g.fillStyle='rgba(60,50,40,'+(Math.random()*.18)+')';g.fillRect(Math.random()*W,Math.random()*H,2,2);}
 g.fillStyle='#0a0606';g.beginPath();g.ellipse(19,25,10,12,-.15,0,7);g.fill();g.beginPath();g.ellipse(45,25,10,12,.15,0,7);g.fill();
 g.fillStyle='#ff3a2a';g.fillRect(18,27,3,3);g.fillRect(44,27,3,3);
 g.fillStyle='#ffb0a0';g.fillRect(18,27,1,1);g.fillRect(44,27,1,1);
 g.fillStyle='#2a2018';g.fillRect(8,12,18,2);g.fillRect(38,12,18,2);
 g.fillStyle='#3a3026';g.fillRect(30,34,4,5);
 g.fillStyle='#060303';g.beginPath();g.moveTo(5,44);g.quadraticCurveTo(32,72,59,44);g.quadraticCurveTo(32,58,5,44);g.fill();
 g.fillStyle='#e8e2cc';
 for(let k=0;k<10;k++){const x=9+k*4.6,y=45+Math.sin((k+.5)/10*Math.PI)*6;g.fillRect(x,y,3,3);g.fillRect(x,y+4,3,3);}
 mask.t.needsUpdate=true;
}catch(e){}

const ICONS={
 lupe:g=>{g.beginPath();g.arc(26,26,15,0,7);g.fillStyle='rgba(160,215,255,.6)';g.fill();g.lineWidth=7;g.strokeStyle='#000';g.stroke();g.lineWidth=4;g.strokeStyle='#d8c070';g.stroke();g.lineCap='round';g.beginPath();g.moveTo(37,37);g.lineTo(54,54);g.lineWidth=11;g.strokeStyle='#000';g.stroke();g.lineWidth=6;g.strokeStyle='#6a3a1a';g.stroke();g.fillStyle='#fff';g.fillRect(17,17,5,3);},
 beer:g=>{const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h);g.strokeStyle='#000';g.lineWidth=3;g.strokeRect(x,y,w,h);};R(20,14,24,40,'#d8a020');R(20,28,24,14,'#b02a1a');R(20,10,24,6,'#cfcfcf');g.fillStyle='#fff';g.fillRect(24,18,3,8);},
 cig:g=>{g.save();g.translate(32,32);g.rotate(-.6);const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h);};R(-24,-5,14,10,'#d88a3a');R(-10,-5,28,10,'#f2f2ea');R(18,-5,6,10,'#ff4a1a');g.strokeStyle='#000';g.lineWidth=3;g.strokeRect(-24,-5,48,10);g.restore();g.fillStyle='rgba(200,200,200,.6)';g.beginPath();g.arc(50,12,4,0,7);g.arc(55,6,3,0,7);g.fill();},
 cuffs:g=>{g.lineCap='round';[[20,38],[44,38]].forEach(p=>{g.beginPath();g.arc(p[0],p[1],11,0,7);g.lineWidth=9;g.strokeStyle='#000';g.stroke();g.lineWidth=5;g.strokeStyle='#c8c8d0';g.stroke();});g.beginPath();g.moveTo(26,18);g.lineTo(38,18);g.lineWidth=8;g.strokeStyle='#000';g.stroke();g.lineWidth=4;g.strokeStyle='#c8c8d0';g.stroke();},
 saw:g=>{g.fillStyle='#7a4a22';g.fillRect(6,24,14,22);g.strokeStyle='#000';g.lineWidth=3;g.strokeRect(6,24,14,22);g.beginPath();g.moveTo(20,26);g.lineTo(58,26);g.lineTo(58,38);for(let i=0;i<7;i++){g.lineTo(54-i*5,38+(i%2?-3:4));}g.lineTo(20,44);g.closePath();g.fillStyle='#b8b8c0';g.fill();g.stroke();},
 med:g=>{const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h);g.strokeStyle='#000';g.lineWidth=3;g.strokeRect(x,y,w,h);};R(22,24,20,30,'#e8a020');R(24,12,16,12,'#f2f2ea');R(22,34,20,14,'#f2f2ea');g.fillStyle='#d8261c';g.fillRect(30,36,4,10);g.fillRect(27,39,10,4);},
 inv:g=>{const A=(a0,a1)=>{g.beginPath();g.arc(32,32,16,a0,a1);g.lineWidth=9;g.strokeStyle='#000';g.stroke();g.lineWidth=5;g.strokeStyle='#6ad4ff';g.stroke();const px=32+16*Math.cos(a1),py=32+16*Math.sin(a1),tx=-Math.sin(a1),ty=Math.cos(a1),nx=Math.cos(a1),ny=Math.sin(a1);g.beginPath();g.moveTo(px+tx*10,py+ty*10);g.lineTo(px+nx*8,py+ny*8);g.lineTo(px-nx*8,py-ny*8);g.closePath();g.fillStyle='#6ad4ff';g.fill();g.lineWidth=2;g.strokeStyle='#000';g.stroke();};A(.3,2.6);A(3.44,5.74);},
 phone:g=>{const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h);g.strokeStyle='#000';g.lineWidth=3;g.strokeRect(x,y,w,h);};R(38,4,4,10,'#222');R(20,10,24,46,'#2a2a2a');R(23,15,18,18,'#4dff7a');g.fillStyle='#888';for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.fillRect(24+j*6,38+i*5,4,3);},
 adr:g=>{g.save();g.translate(32,32);g.rotate(-.7);const R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h);};R(-20,-6,34,12,'rgba(230,240,255,.85)');R(-18,-4,22,8,'#ff4a6a');R(14,-3,10,6,'#cccccc');R(24,-8,3,16,'#cccccc');g.strokeStyle='#000';g.lineWidth=3;g.strokeRect(-20,-6,34,12);g.strokeRect(24,-8,3,16);g.beginPath();g.moveTo(-20,0);g.lineTo(-31,0);g.lineWidth=2;g.strokeStyle='#ddd';g.stroke();g.restore();}
};
const iconMap={};
Object.keys(ITM).forEach(id=>{iconMap[ITM[id].e]=id;});
const _es=emojiSprite;
emojiSprite=function(e,s){
 const id=iconMap[e];
 if(!id||!ICONS[id])return _es(e,s);
 const c=document.createElement('canvas');c.width=c.height=64;
 try{ICONS[id](c.getContext('2d'));}catch(x){return _es(e,s);}
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));
 const k=(s||.35)*1.3;sp.scale.set(k,k,1);scene.add(sp);return sp;
};

const rb=document.createElement('button');
rb.className='btn';rb.textContent='Restart spill (R)';
rb.style.cssText='position:fixed;right:10px;bottom:10px;z-index:26;display:none';
document.body.appendChild(rb);
function restartMain(){if(!canRestart())return;newRun();}
rb.onclick=restartMain;
addEventListener('keydown',e=>{
 if(e.code!=='KeyR'||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;
 if(!canRestart())return;
 restartMain();
});
const _p=renderer.render;
renderer.render=function(a,b){
 if(st.duel&&st.seated&&camera.position.z<5.3){camera.position.set(0,1.78,7.05);yaw=Math.PI;pitch=-.52;}
 document.body.classList.toggle('inbuck',!!(st&&st.duel));
 rb.style.display=(st&&!st.duel&&!st.over&&!st.falling)?'block':'none';
 const tb=document.getElementById('tutBtn');
 if(tb)tb.style.display=(st&&(st.duel||st.over))?'none':'block';
 return _p(a,b);
};
})();
