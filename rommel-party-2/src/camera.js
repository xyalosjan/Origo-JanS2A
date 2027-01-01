import {THREE as T} from './gfx.js';
const V=T.Vector3;
const sprint=new Set(['hammer','roofs','wake']);
const shared=new Set(['forge','prism','trail','memory','beam','cross','pendulum','lava','bankshot','meteors','boxes']);
const gates=new Set(['zig','bounce','drift']);
export function lensName(id){
 return id==='prism'||id==='forge'?'Sidekamera':id==='shooter'?'Skulderkamera':shared.has(id)?'Felles oversikt':id==='kiln'?'Klatrekamera':sprint.has(id)?'Følgekamera':'Spillerkamera'
}
function framing(game,a,slot,dt){
 const id=game.constructor.id,cam=slot.camera,aspect=cam.aspect;
 const pos=a.pos,at=slot.target.copy(pos),off=slot.offset;
 const velocity=Math.hypot(a.vel.x,a.vel.z);
 let fov=59;
 if(sprint.has(id)){
   const water=id==='wake';
   at.x=pos.x*.89+T.MathUtils.clamp(a.vel.x*.1,-.7,.7);
   at.y=.95+T.MathUtils.clamp(pos.y,-.4,4)*.42;
   at.z-=water?3.4:2.45;
   off.set(0,water?4.45:4.3,water?9.2:8.05);
   fov=61+Math.min(6,velocity*.48)+(a.boost>0?4:0);
 }else if(id==='kiln'){
   // Follow landings, absorbing the vertical bounce between rungs.
   const base=a.score*game.rise;
   at.set(pos.x*.54,base+3.05+T.MathUtils.clamp(pos.y-base,-3,3)*.19,0);
   off.set(0,2.25,13.6);fov=54
 }else if(id==='prism'){
   at.set(.74*pos.x,1.6+.63*pos.y,0);off.set(0,2.6,13.5)
 }else if(id==='shooter'){
   const {o,d}=game.aimRay(a,a.head??a.yaw,a.pitch??-.15);if(a.pitch==null){o.x=a.pos.x-d.x*3.4;o.z=a.pos.z-d.z*3.4;o.y=a.pos.y+2.85;o.x=T.MathUtils.clamp(o.x,.1-game.half,game.half-.1);o.z=T.MathUtils.clamp(o.z,.1-game.half,game.half-.1)}
   cam.position.copy(o);cam.lookAt(at.copy(o).addScaledVector(d,10));cam.fov=53;cam.updateProjectionMatrix();return
 }else{
   const gate=gates.has(id)&&game.gates?.[a.gate]?.position;
   const close=id==='clubhouse'||id==='bomb'||id==='snow'||id==='keys';
   at.set(pos.x*.82,.65+T.MathUtils.clamp(pos.y,-.3,2)*.23,pos.z*.82-.85);
   if(gate)at.lerp(gate,.36);
   off.set(0,gate?6.7:close?4.9:6.4,gate?8.2:close?7.7:8.6);
   if(id==='trail'||id==='boxes')off.set(0,12.5,7.3);
   if(id==='clubhouse')off.set(0,3.5,6.4);
 }
 off.multiplyScalar(Math.min(1.8,Math.max(1,1.05/aspect)));
 const k=1-Math.exp(-dt*(id==='kiln'?6.5:11));
 if(slot.actor!==a||slot.focus.distanceToSquared(at)>144){slot.focus.copy(at);slot.actor=a;cam.fov=fov}
 slot.focus.lerp(at,k);
 cam.fov+=(fov-cam.fov)*(1-Math.exp(-dt*6));
 cam.position.copy(slot.focus).add(off);
 cam.lookAt(slot.focus);cam.updateProjectionMatrix()
}

// Render extra cameras only. Actors, particles, physics and replay run once per tick.
export function cameras(game,hud){
 const id=game.constructor.id,locals=game.actors.filter(a=>a.p.seat!=null&&a.p.kind==='human').sort((a,b)=>a.p.seat-b.p.seat);
 const spectator=!locals.length,shooter=id==='shooter';
 if(shooter&&locals.length===1)return null;
 const rail=document.createElement('div');rail.className='seatViews';hud.append(rail);
 const slots=(spectator?[null]:locals).map(owner=>{
   const frame=document.createElement('div'),tag=document.createElement('span');
   frame.className='cameraPane';frame.append(tag);rail.append(frame);
   if(shooter)frame.classList.add('scope');
   return {owner,frame,tag,camera:new T.PerspectiveCamera(59,1,.12,600),target:new V(),focus:new V(),offset:new V()}
 });
 let mode=spectator||shared.has(id)||locals.length>4?-1:0;
 let button;
 const distance=id==='kiln'||(id==='roofs'||id==='hammer')&&Number.isFinite(game.goal);
 const bar=distance?document.createElement('div'):null;
 const pins=bar?game.actors.map(a=>{
   const pin=document.createElement('i');pin.style.setProperty('--tone',a.p.color);
   if(locals.includes(a))pin.className='mine';bar.append(pin);return pin
 }):[];
 if(bar){bar.className='raceRibbon';hud.append(bar)}
 
 const labels=()=>spectator?(mode<0?'Oversikt':game.actors[mode].p.name):mode<0?'Oversikt':mode===1?'Førsteperson':slots.length>1?'Delt skjerm':'Følg';
 function change(){
   mode=spectator?(mode+2)%(game.actors.length+1)-1:mode<0?0:mode===0&&(id==='hammer'||id==='roofs')?1:-1;
   for(const slot of slots)slot.actor=null;
   if(button)button.textContent='C · '+labels()
 }
 function key(ev){if(ev.code==='KeyC'&&!ev.repeat&&!game.done&&!ev.target.closest?.('input,select,textarea,.breakTime'))change()}
 const clean=()=>{removeEventListener('keydown',key);rail.remove();bar?.remove();delete game.drawViews;hud.classList.remove('multiCam')};
 game.drawViews=(renderer,main,dt)=>{
   const active=mode>=0&&game.stage0==='play'&&!game.done;
   rail.hidden=!active;
   if(bar){
     bar.hidden=game.done||game.stage0!=='play'||slots.length>1;
     if(!bar.hidden)game.actors.forEach((a,i)=>{
       const fraction=a.finished?1:id==='kiln'?a.score/game.top:T.MathUtils.clamp((2-a.pos.z)/(2-game.goal),0,1);
       pins[i].style.left=(100*fraction).toFixed(2)+'%';
     })
   }
   hud.classList.toggle('multiCam',active&&slots.length>1);
   if(!active)return false;
   const count=slots.length;
   const w=innerWidth,h=innerHeight,cols=count===1?1:count===2&&w/h<1.48?1:count<=4?2:w/h>1.7?Math.ceil(count/2):Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/cols);
   const alive=game.actors.filter(a=>a.alive&&!a.finished);
   const split=count>1;
   if(split){renderer.setScissorTest(true);renderer.shadowMap.autoUpdate=false}
   try{
    for(const [i,s] of slots.entries()){
      const owner=s.owner||game.actors[mode];
      const a=owner.alive&&!owner.finished?owner:alive[i%alive.length]||owner;
      const row=Math.floor(i/cols),col=i%cols,n=Math.min(cols,count-row*cols);
      const x=Math.floor(w*col/n),y=Math.floor(h*row/rows),width=Math.floor(w*(col+1)/n)-x,height=Math.floor(h*(row+1)/rows)-y;
      const rect=[x,y,width,height].join('/');
      if(rect!==s.rect){
       s.rect=rect;s.frame.style.cssText='left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px;--player:'+owner.p.color;
      }
      const name=(a!==owner?owner.p.name+' · ser på ':'')+a.p.name+(split?'  ·  '+game.tally(a):'');
      if(s.tag.textContent!==name)s.tag.textContent=name;
      s.tag.hidden=!split&&!spectator&&a===owner;
      s.camera.aspect=width/height;
      framing(game,a,s,dt);
      const first=!spectator&&mode===1,body=a.toon.root.visible;
      if(first){const c=s.camera;c.position.set(a.pos.x,a.pos.y+1.74,a.pos.z);c.lookAt(a.pos.x,a.pos.y-.75,a.pos.z-8);c.fov=84;c.updateProjectionMatrix();a.toon.root.visible=false}
      const visible=a.tag.visible;
      if(shooter||first)a.tag.visible=false;
      try{
        if(!split)main(s.camera);
        else{
          renderer.shadowMap.needsUpdate=i===0;
          renderer.setViewport(x,h-y-height,width,height);
          renderer.setScissor(x,h-y-height,width,height);
          renderer.render(game.scene,s.camera)
        }
      }finally{a.tag.visible=visible;a.toon.root.visible=body}
    }
   }finally{
     if(split){renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.shadowMap.autoUpdate=true}
   }
   return true
 };
 return {mount(parent){
   button=document.createElement('button');button.className='btn';button.textContent='C · '+labels();
   button.onclick=change;parent.prepend(button);addEventListener('keydown',key)
 },clean}
}

export function demoCamera(game){
 const s={camera:game.camera,target:new V(),focus:new V(),offset:new V()};
 if(shared.has(game.constructor.id))return ()=>{};
 return dt=>{if(!game.done)framing(game,game.alive[0]||game.actors[0],s,dt)}
}
