(function(){
'use strict';
const st=document.createElement('style');
st.textContent='.ust{background:#3a0a14!important;border:1px solid #6b2a3a;border-radius:3px}.ust b{color:#ffd23a!important;opacity:1;text-shadow:0 0 6px #ffd23a55,0 1px 0 #5a3a00}.ust b.on{color:#ff3350!important;text-shadow:0 0 7px #ff335099,0 1px 0 #4a0008}'+
'.hr #bM{width:38px;height:38px;border:2px solid #ffffff77;background:#0006;border-radius:4px;color:#fff;font:700 20px system-ui;display:grid;place-items:center}.hr #bM.off{opacity:.45}';
document.head.appendChild(st);
function fixStars(){
  if(typeof run==='undefined'||!run||!run.opts||typeof mode==='undefined'||mode!=='upgrade')return;
  document.querySelectorAll('.uc').forEach(function(c,i){
    const o=run.opts[i];if(!o)return;
    const n=Math.min(3,(o.r||0)+1);
    c.querySelectorAll('.ust b').forEach(function(b,k){b.classList.toggle('on',k<n)});
  });
}
let tS=0;
new MutationObserver(function(){clearTimeout(tS);tS=setTimeout(fixStars,30)}).observe(document.body,{childList:true,subtree:true});
setInterval(function(){if(typeof mode!=='undefined'&&mode==='upgrade')fixStars()},400);
const MK='gt-music-v1';
let mus=true;try{mus=localStorage.getItem(MK)!=='off'}catch(e){}
let ac2=null,master=null,step=0,timer=null;
const SCALE=[220,261.63,293.66,329.63,392,440,523.25];
function audio(){
  if(!ac2){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac2=new A();master=ac2.createGain();master.gain.value=.05;master.connect(ac2.destination)}
  if(ac2.state==='suspended')ac2.resume();
  return ac2;
}
function note(f,tm,dur,type,vol){
  const a=ac2;if(!a)return;
  const o=a.createOscillator(),n=a.createGain(),f2=a.createBiquadFilter();
  o.type=type||'triangle';o.frequency.value=f;
  f2.type='lowpass';f2.frequency.value=1800;
  n.gain.setValueAtTime(0,tm);
  n.gain.linearRampToValueAtTime(vol||.5,tm+.02);
  n.gain.exponentialRampToValueAtTime(.001,tm+dur);
  o.connect(f2);f2.connect(n);n.connect(master);
  o.start(tm);o.stop(tm+dur+.02);
}
function tick(){
  if(!mus)return;
  const a=audio();if(!a)return;
  const now=a.currentTime+.05,bar=Math.floor(step/8)%4,root=[110,110,146.83,130.81][bar];
  if(step%8===0){note(root,now,1.6,'sine',.55);note(root*1.5,now,1.4,'sine',.25)}
  if(step%2===0)note(root*2*(step%4===0?1:1.5),now,.28,'triangle',.12);
  const idx=(step*3+bar*2)%SCALE.length;
  if(step%2===1)note(SCALE[idx],now,.22,'sine',.1);
  step++;
}
function startMus(){if(timer||!mus)return;audio();timer=setInterval(tick,260)}
function stopMus(){if(timer){clearInterval(timer);timer=null}}
function paintBtn(){const b=document.getElementById('bM');if(b)b.classList.toggle('off',!mus)}
function addBtn(){
  const hr=document.querySelector('.hud .hr');if(!hr||document.getElementById('bM'))return;
  const b=document.createElement('button');b.id='bM';b.textContent='\u266a';b.setAttribute('aria-label','Musikk');
  b.addEventListener('click',function(e){e.stopPropagation();mus=!mus;try{localStorage.setItem(MK,mus?'on':'off')}catch(err){}if(mus)startMus();else stopMus();paintBtn()});
  hr.appendChild(b);paintBtn();
}
document.addEventListener('pointerdown',function once(){startMus();document.removeEventListener('pointerdown',once)},true);
setInterval(addBtn,800);
const DOTS=Array.from({length:46},function(){return{x:Math.random(),y:Math.random(),z:.4+Math.random()*.9,p:Math.random()*6.28}});
const P_draw=draw;
draw=function(){
  P_draw();
  if(typeof mode==='undefined'||mode==='menu')return;
  const r=run;if(!r)return;
  g.save();
  for(const d of DOTS){
    const y=((d.y+clock*.012*d.z)%1)*H;
    g.globalAlpha=.12+.22*d.z;
    g.fillStyle='#ffd6dd';
    g.fillRect(((d.x*W+Math.sin(clock*.3+d.p)*10)%W+W)%W,y,d.z*2,d.z*2);
  }
  g.globalAlpha=1;
  const pulse=.5+.5*Math.sin(clock*3);
  g.globalCompositeOperation='lighter';
  g.strokeStyle='rgba(255,90,120,'+(.10+.10*pulse)+')';
  g.lineWidth=2;
  g.beginPath();g.arc(cx,cy,26+pulse*5,0,6.283);g.stroke();
  g.globalCompositeOperation='source-over';
  const vg=g.createRadialGradient(W/2,H*.55,Math.min(W,H)*.25,W/2,H*.55,Math.max(W,H)*.75);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(20,0,6,.62)');
  g.fillStyle=vg;g.fillRect(0,0,W,H);
  if(r.max&&r.hp/r.max<.3){
    const a=.10+.10*Math.sin(clock*5);
    g.fillStyle='rgba(255,40,70,'+a+')';g.fillRect(0,0,W,8);g.fillRect(0,H-8,W,8);
  }
  g.restore();
};
let combo=0,comboT=0,warned=false;
const P_h=hurt;
hurt=function(e,d){
  const alive=e&&e.hp>0;
  P_h(e,d);
  if(alive&&e&&e.hp<=0){
    if(typeof fx!=='undefined'){
      const n=e.t===4?26:9;
      for(let i=0;i<n&&fx.length<260;i++){
        const a=Math.random()*6.283,sp=40+Math.random()*160;
        fx.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.35+Math.random()*.3,c:i%3?e.col:'#ffe27a'});
      }
      if(typeof rings!=='undefined'&&rings.length<60)rings.push({x:e.x,y:e.y,r:4,max:e.r*2.2,life:.28,c:'#ffd6dd'});
    }
    comboT=2.2;combo++;
    if(combo%10===0&&run){
      run.earned=(run.earned||0)+1;
      run.hp=Math.min(run.max,run.hp+1);
      if(typeof ban==='function')ban('KOMBO x'+combo+'  +1 HP');
    }
  }
};
let lastWave=0,lastCh=-1;
const P_upd=update;
update=function(dt){
  P_upd(dt);
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  const r=run;if(!r||mode!=='play')return;
  if(r.ch!==lastCh){lastCh=r.ch;lastWave=r.wave||0;warned=false}
  if((r.wave||0)!==lastWave){
    lastWave=r.wave||0;
    if(lastWave>1&&r.hp>0){
      const heal=r.max*.06;
      r.hp=Math.min(r.max,r.hp+heal);
      if(typeof ban==='function')ban('B\u00d8LGE KLARERT  +'+Math.round(heal)+' HP');
      if(typeof snd==='function')snd(520,.09,.03);
    }
  }
  if(r.wave>=10&&!warned){warned=true;if(typeof ban==='function')ban('\u26a0 BOSS KOMMER');if(typeof snd==='function')snd(240,.25,.04)}
};
function hiRes(){
  const r=$('stage').getBoundingClientRect();if(!r.width)return;
  const d=Math.min(2.5,Math.max(2,window.devicePixelRatio||2));
  if(cv.width===Math.round(r.width*d)&&cv.height===Math.round(r.height*d))return;
  W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);
  g.setTransform(d,0,0,d,0,0);cx=W/2;cy=H*.78;
}
const P_rs=resize;resize=function(){P_rs();hiRes()};
addEventListener('resize',function(){hiRes()});
addEventListener('orientationchange',function(){setTimeout(hiRes,200)});
setInterval(function(){if(typeof mode!=='undefined'&&mode!=='menu')hiRes()},1200);
try{hiRes()}catch(e){}
const P_dr2=draw;
draw=function(){
  P_dr2();
  if(typeof mode==='undefined'||mode!=='play'||combo<2)return;
  g.save();
  g.font='900 20px system-ui';g.textAlign='center';
  g.globalAlpha=Math.min(1,comboT/1.2);
  g.fillStyle='#ffd23a';g.strokeStyle='#3a0a14';g.lineWidth=4;
  g.strokeText('KOMBO x'+combo,W/2,H*.17);g.fillText('KOMBO x'+combo,W/2,H*.17);
  g.restore();
};
const rcss=document.createElement('style');
rcss.textContent='.gtres{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 12px}'+
'.gtres div{background:#1a0509;border:2px solid #6b2a3a;border-radius:4px;padding:8px 4px;text-align:center}'+
'.gtres b{display:block;font:900 19px system-ui;color:#ffd6dd}'+
'.gtres small{display:block;font:700 9px system-ui;letter-spacing:1px;color:#c58a96;margin-top:2px}'+
'.gthint{background:#3a0a14;border-left:4px solid #ffd23a;padding:8px 10px;border-radius:3px;font-size:12px;color:#ffe0b0;margin:0 0 12px}';
document.head.appendChild(rcss);
const P_fn2=finish;
finish=function(w){
  P_fn2(w);
  const sh=document.getElementById('sheet');if(!sh||!run)return;
  const r=run,pc=r.max?Math.max(0,r.hp)/r.max:0,secs=Math.round(r.time||0);
  const mm=Math.floor(secs/60),ss=('0'+(secs%60)).slice(-2);
  const dps=secs>1?Math.round((r.kills||0)/secs*60):0;
  const box='<div class="gtres">'+
    '<div><b>'+mm+':'+ss+'</b><small>TID</small></div>'+
    '<div><b>'+(r.wave||0)+'/10</b><small>B\u00d8LGER</small></div>'+
    '<div><b>'+(r.kills||0)+'</b><small>DRAP</small></div>'+
    '<div><b>'+Math.round(pc*100)+'%</b><small>HP IGJEN</small></div>'+
    '<div><b>'+dps+'</b><small>DRAP/MIN</small></div>'+
    '<div><b>'+((save.ch&&save.ch[r.ch])||0)+'/3</b><small>STJERNER</small></div></div>';
  const stars=(save.ch&&save.ch[r.ch])||0;
  let hint='';
  if(w&&stars<3)hint='<div class="gthint">Du klarte '+Math.round(pc*100)+' % HP. Hold over 90 % for tre stjerner.</div>';
  if(!w)hint='<div class="gthint">Tips: bruk verkstedet og sett brikker i utstyret f\u00f8r du pr\u00f8ver igjen.</div>';
  const btns=sh.querySelector('.btns');
  if(btns)btns.insertAdjacentHTML('beforebegin',box+hint);
  else sh.insertAdjacentHTML('beforeend',box+hint);
};
function sixthSlot(){
  if(typeof mode==='undefined'||mode!=='upgrade'||typeof run==='undefined'||!run)return;
  const bar=document.querySelector('.ubar');if(!bar)return;
  if(bar.querySelector('[data-six]'))return;
  if(bar.children.length>=6)return;
  const ids=['mg'].concat(Object.keys(run.sk||{}));
  const id=ids[5];if(!id)return;
  const s=SK.find(function(x){return x.id===id});if(!s)return;
  const L=id==='mg'?(typeof mgl==='function'?mgl():1):lv(id);
  const n=L>=5?3:L>=3?2:1;
  let ss='';for(let k=1;k<=3;k++)ss+='<b class="'+(k<=n?'on':'')+'">\u2605</b>';
  bar.insertAdjacentHTML('beforeend','<div data-six><div class="us">'+svg(s.i,SKC[id])+'</div><div class="ust">'+ss+'</div></div>');
  bar.style.gridTemplateColumns='repeat(6,1fr)';
}
setInterval(function(){if(typeof mode!=='undefined'&&mode==='upgrade')sixthSlot()},300);
const PASSIVE=/^(Forsterket skrog|Nanoreparasjon|N\u00f8dreparasjon|Kritisk matrise|Pansring|Plyndring)\b/;
const P_rl=roll;
roll=function(){
  const o=P_rl();
  const f=o.filter(function(x){return !PASSIVE.test(x.n)});
  if(f.length>=2)return f;
  return o;
};
const P_spn=spawn;
spawn=function(t){
  const before=enemies.length;
  P_spn(t);
  if(enemies.length>before&&typeof run!=='undefined'&&run){
    const e=enemies[enemies.length-1];
    if(!e||e.t===4)return;
    const ch=run.ch||1,q=Math.random();
    if(ch>=5&&q<.10){e.hp*=.82;e.max=e.hp;e.sp*=1.35;e.elite=1;e.col='#ff9de0'}
    else if(ch>=3&&q<.20){e.hp*=1.18;e.max=e.hp;e.sp*=.9;e.arm=1;e.col='#9fd0ff'}
  }
};
const P_h3=hurt;
hurt=function(e,d){
  const alive=e&&e.hp>0;
  P_h3(e,d);
  if(alive&&e&&e.hp<=0&&e.split!==1&&typeof run!=='undefined'&&run&&run.ch>=3&&Math.random()<.22&&enemies.length<120){
    e.split=1;
    for(let i=0;i<2;i++){
      const a=Math.random()*6.283;
      spawnAt(e.x+Math.cos(a)*16,e.y+Math.sin(a)*16,0);
      const n=enemies[enemies.length-1];
      if(n){n.hp=n.max=Math.max(6,e.max*.32);n.r*=.62;n.sp*=1.2;n.col='#ffd6a0';n.mini=1}
    }
  }
};
})();
