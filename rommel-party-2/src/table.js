import {THREE as T,Toon,setStage,getStage,loadChars} from './gfx.js';

function cloth(){
 const c=document.createElement('canvas');c.width=1536;c.height=960;
 const g=c.getContext('2d'),grad=g.createRadialGradient(768,480,20,768,480,780);
 grad.addColorStop(0,'#148878');grad.addColorStop(.75,'#07584e');grad.addColorStop(1,'#022c30');
 g.fillStyle=grad;g.fillRect(0,0,1536,960);
 for(let i=0;i<110000;i++){
  g.fillStyle=i%2?'#00172022':'#efffd614';g.fillRect(Math.random()*1536,Math.random()*960,2,2)
 }
 g.translate(768,480);
 const shading=g.createRadialGradient(0,0,310,0,0,480);shading.addColorStop(0,'#00000000');shading.addColorStop(.90,'#0000000f');shading.addColorStop(1,'#020511cc');g.save();g.scale(1.6,1);g.fillStyle=shading;g.fillRect(-480,-480,960,960);g.restore();
 g.font='32px Georgia';g.textAlign='center';g.fillStyle='#eacc866b';g.fillText('♠     ♥     ♣     ♦',0,326);
 for(const r of [.978,.963,.55,.54]){
  g.beginPath();g.ellipse(0,0,768*r,480*r,0,0,Math.PI*2);
  g.strokeStyle=r>.6?'#ead288':'#f4dca563';g.lineWidth=r===.978?5:2;g.stroke()
 }
 g.textAlign='center';g.fillStyle='#ffe5a2';g.font='bold 68px Georgia';g.fillText('RØMMEL',0,17);
 g.font='bold 23px Georgia';g.fillText('K U P P K V E L D',0,58);
 g.font='66px Georgia';g.fillText('♛',0,-48);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export function mountTable(root,e){
 const space=root.querySelector('.floor'),previous=getStage()?.tableBack||getStage();
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,5,-5,.1,80);
 camera.position.set(0,12,16);camera.lookAt(0,0,0);
 scene.environment=previous?.scene.environment||null;scene.environmentIntensity=.55;
 scene.background=new T.Color(0x130d22);
 scene.add(new T.HemisphereLight(0xffefd9,0xb898ff,1.12));
 const key=new T.DirectionalLight(0xffdfb0,1.82);key.position.set(-4,9,4);scene.add(key);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 Object.assign(key.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:.2,far:35});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.035;key.shadow.bias=-.0006;
 const fill=new T.PointLight(0xffc484,48,19);fill.position.set(-3,5,-4);scene.add(fill);
 const rim=new T.PointLight(0xfb4167,55,14);rim.position.set(4,3,-4);scene.add(rim);
 const resources=new Set(),actors=[],pads=[],piles=[],felt=cloth();resources.add(felt);
 function mesh(parent,geo,color,x,y,z,metalness=0){
  const mat=new T.MeshStandardMaterial({color,metalness,roughness:.46});
  resources.add(mat);resources.add(geo);
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m
 }
 function disk(obj,r,h,col,x,y,z,metal=0){
  return mesh(obj,new T.CylinderGeometry(r,r,h,r>3?128:32),col,x,y,z,metal)
 }
 function oval(r,h,y,col,m=0){
  const o=disk(scene,r,h,col,0,y,0,m);o.scale.z=.62;return o
 }
 const gold=0xeeb656;
 // Continuous elliptical rails with a stitched leather cushion and a separate walnut racetrack.
 const tau=2*Math.PI;
 function finish(wood){
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const g=c.getContext('2d');g.fillStyle=wood?'#78381f':'#301920';g.fillRect(0,0,1024,256);
  for(let i=0;i<50000;i++){
   g.fillStyle=i%2?'#ffcd9e19':'#0e051433';
   g.fillRect(Math.random()*1024,Math.random()*256,wood?7:2,1.6)
  }
  if(wood)for(let j=0;j<320;j++){
   g.beginPath();g.strokeStyle=j%3?'#2308113d':'#ef9a5626';g.lineWidth=Math.random()*2;
   for(let x=0;x<=1024;x+=4)g.lineTo(x,j*.84+6*Math.sin(x*.013+j*.047)+2*Math.cos(x*.025+j*.009));g.stroke()
  }
  else{
   g.strokeStyle='#100813';g.lineWidth=5;
   for(let i=0;i<1024;i+=256){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.stroke()}
   g.setLineDash([7,5]);g.lineWidth=2;g.strokeStyle='#cba88e';
   for(const y of [74,179]){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke()}
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.repeat.x=wood?6:4;
  resources.add(map);return map
 }
 function trim(rx,rz,y,w,h,color,metal=.1,texture=null){
  const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  for(let i=0;i<=160;i++)for(let j=0;j<=24;j++){
   const a=i*tau/160,b=j*tau/24-Math.PI/2,d=Math.cos(b),k=i*25+j;
   pos.push((rx+d*w)*Math.cos(a),y+h*Math.sin(b),(rz+d*w)*Math.sin(a));uv.push(i/160,j/24);
   if(i&&j)idx.push(k-26,k-25,k,k-26,k,k-1)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const o=mesh(scene,geo,color,0,0,0,metal);o.material.side=T.DoubleSide;o.material.roughness=metal>.4?.24:.43;
  if(texture){o.material.map=texture;o.material.bumpMap=texture;o.material.bumpScale=.08}
  return o
 }
 oval(6.95,.73,-.49,0x321624);
 oval(6.98,.055,-.34,gold,.68);
 oval(6.87,.16,-.12,0x260e1b);
 trim(6.14,3.81,-.055,.59,.12,0xffffff,.1,finish(true));
 trim(6.76,4.19,.074,.33,.28,0xffffff,.04,finish(false));
 for(const r of [5.69,6.48,7.04])trim(r,r*.62,r>7?-.04:.061,.039,.043,gold,.66);
 const top=oval(5.69,.04,.03,0xffffff);top.geometry.rotateY(Math.PI/2);top.material.map=felt;top.material.roughness=.96;
 for(let i=0;i<10;i++){
  const a=(i+.5)*tau/10,x=6.07*Math.cos(a),z=3.756*Math.sin(a);
  disk(scene,.162,.064,gold,x,.087,z,.75);
  disk(scene,.139,.012,0x100d17,x,.122,z,.25);
  const lip=mesh(scene,new T.TorusGeometry(.152,.014,8,32),0xffdd92,x,.128,z,.66);lip.rotation.x=Math.PI/2;
 }
 const carpet=mesh(scene,new T.PlaneGeometry(100,100),0x331127,0,-2.23,0);carpet.rotation.x=-Math.PI/2;
 const dark=disk(scene,7.23,.02,0x170b19,0,-2.19,.4);dark.scale.z=.68;
 for(let i=-12;i<=12;i++){
  const drape=disk(scene,1,15,i%2?0x54132e:0x421129,i*1.36,2,-9.6);
  if(i%3===0){
   disk(scene,.059,13,gold,i*1.36,3,-8.36,.5);
   for(const y of [1,1.45,1.9]){
    const lamp=mesh(scene,new T.SphereGeometry(.155,16,10),gold,i*1.36,y,-8.1);
    lamp.material.emissive.set(0xffb95e);lamp.material.emissiveIntensity=2
   }
  }
 }
 const buttons=[...space.querySelectorAll('[data-side]')];
 const seated=[...e.teams.flat(),...e.players.map(p=>p.id).filter(id=>!e.teams.flat().includes(id))],scale=seated.length<=4?1.77:seated.length<=6?1.56:1.34;
 const arc=seated.length<=2?1.54:seated.length<=4?2.93:seated.length<=6?3.7:4.1;
 const calm=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let selectedSide=-1,hover=-1,elapsed=0;
 const ray=new T.Raycaster(),cursor=new T.Vector2();
 function sideAt(ev){
  cursor.set(ev.clientX/innerWidth*2-1,1-ev.clientY/innerHeight*2);
  ray.setFromCamera(cursor,camera);
  const hit=ray.intersectObjects(actors.map(a=>a.root),true)[0];
  if(!hit)return -1;
  let o=hit.object;
  while(o&&o.userData.side==null)o=o.parent;
  return o?.userData.side??-1
 }
 if(!buttons[0]?.disabled){
  space.onpointermove=ev=>{
   const btn=ev.target.closest('[data-side]');
   hover=btn?Number(btn.dataset.side):sideAt(ev);
   space.style.cursor=hover>=0?'pointer':'';
   buttons.forEach((b,i)=>b.classList.toggle('watch',hover===i))
  };
  space.onpointerleave=()=>{hover=-1;buttons.forEach(b=>b.classList.remove('watch'))};
  space.onclick=ev=>{if(ev.target===space)buttons[sideAt(ev)]?.click()}
 }
 const angle=i=>arc*(i/(seated.length-1)-.5);
 const spots=e.teams.map((team,i)=>{
  const a=angle(seated.indexOf(team[0])+(team.length-1)*.5);
  const x=4.72*Math.sin(a),z=-2.8*Math.cos(a);
  const ring=mesh(scene,new T.TorusGeometry(.38,.023,8,48),0xffce60,x*.86,.085,z*.75);
  ring.rotation.x=-Math.PI/2;pads.push(ring);
  return {x,z}
 });
 function populate(){
  if(!space.isConnected)return;
  seated.forEach((id,i)=>{
   const a=angle(i),avatar=new Toon(id,scale,e.players[id].char);
   const x=7.54*Math.sin(a),z=-4.97*Math.cos(a);
   const cushion=disk(scene,.61*scale,.28,0x631d39,x,-.42*scale,z);
   cushion.scale.z=.94;disk(scene,.59*scale,.07,gold,x,-.42*scale-.13,z,.56);
   disk(scene,.155,1.48,0x462130,x,-1.45,z,.38);
   disk(scene,.6,.12,gold,x,-2.1,z,.62);
   avatar.id=id;avatar.look=0;avatar.pitch=0;avatar.cheer=0;
   avatar.root.userData.side=e.teams.findIndex(team=>team.includes(id));
   const seat=mesh(scene,new T.SphereGeometry(1,24,16),0x691d39,x*1.095,-.35,z*1.14);
   seat.scale.set(scale*.74,1.78,.53);seat.rotation.y=-a*.72;
   avatar.root.position.set(x,-.68*scale,z);
   avatar.root.rotation.y=-a*.77;scene.add(avatar.root);actors.push(avatar)
  })
 }
 loadChars(seated.map(id=>e.players[id].char)).then(populate);
 // Reuse chip meshes even when dragging the stake slider every frame.
 const stacks=new Map();
 function stack(id){
  if(stacks.has(id))return stacks.get(id);
  const root=new T.Group(),pieces=[];scene.add(root);
  const color=e.players[id].color;
  const geom=new T.CylinderGeometry(.226,.226,.082,32);
  const colors=[];
  for(let j=0;j<geom.attributes.position.count;j++){
   const u=geom.attributes.uv.getX(j),side=j<66;
   const col=new T.Color(side&&Math.cos(u*tau*8)>.28?'#fff6df':color);
   colors.push(col.r,col.g,col.b)
  }
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.41});
  resources.add(mat);resources.add(geom);
  for(let j=0;j<8;j++){
   const m=new T.Mesh(geom,mat);root.add(m);m.position.y=.045+j*.086;
   m.rotation.y=j*1.72;m.castShadow=true;pieces.push(m)
  }
  const cap=disk(root,.151,.012,0xffedbb,0,0,0,.26);
  const inset=disk(root,.123,.014,color,0,0,0);
  const mark=mesh(root,new T.BoxGeometry(.1,.012,.1),gold,0,0,0,.35);mark.rotation.y=.785;
  const result={root,pieces,cap,inset,mark,id,start:new T.Vector3(),end:new T.Vector3(),time:0};
  stacks.set(id,result);piles.push(result);return result
 }
 function show(bets,selected){
  selectedSide=selected;
  const reveal=selected===-1;
  for(const p of piles)if(!bets[p.id]?.amount)p.root.visible=false;
  spots.forEach(({x,z},i)=>{
   const ids=e.players.filter(p=>bets[p.id]?.side===i&&bets[p.id].amount);
   pads[i].material.color.set(i===selected||ids.length?0xffdf76:0x548d81);
   ids.forEach((player,j)=>{
    const id=player.id,p=stack(id),amount=bets[id].amount,h=Math.min(8,Math.ceil(amount/15));
    const cols=Math.min(4,ids.length),row=Math.floor(j/4),width=Math.min(cols,ids.length-row*4);
    const dest=new T.Vector3(x*.86+(j%4-(width-1)/2)*.49,.063,z*.75-row*.51);
    if(p.side!==i||!p.root.visible||p.end.distanceTo(dest)>.001){
     const a=angle(seated.indexOf(id));
     if(p.side!=null&&p.root.visible)p.start.copy(p.root.position);
     else if(seated.includes(id))p.start.set(5.4*Math.sin(a),.24,-3.2*Math.cos(a));
     else p.start.set(0,.25,3);
     p.end.copy(dest);p.time=calm?1:reveal?-.114*id:0;p.side=i;
     p.root.position.copy(p.start)
    }
    p.root.visible=true;p.pieces.forEach((m,n)=>m.visible=n<h);
    p.cap.position.y=h*.086;p.inset.position.y=h*.086+.009;p.mark.position.y=h*.086+.022;
   })
  })
 }
 function layout(){
  const b=space.getBoundingClientRect(),unit=Math.min(b.width/17.7,b.height/9.7);
  if(!unit)return;
  camera.left=-(b.left+b.width/2)/unit;camera.right=camera.left+innerWidth/unit;
  camera.top=(b.top+b.height/2)/unit+1.35;camera.bottom=camera.top-innerHeight/unit;camera.updateProjectionMatrix();
  buttons.forEach((btn,i)=>{
   btn.style.left=b.width/2+spots[i].x*unit+'px';
   btn.style.top=b.height/2+(spots[i].z*.6+.49+1.35)*unit+'px';
   btn.style.width=Math.min(unit*(e.teams[i].length>1?4:1.97),b.width*.3)+'px'
  })
 }
 const stage={tableBack:previous,scene,camera,update(dt){
  elapsed+=dt;
  let target=hover>=0?hover:selectedSide;
  for(const p of piles){
   if(!p.root.visible)continue;
   p.time+=dt;
   const u=T.MathUtils.clamp(p.time/.44,0,1);
   p.root.position.lerpVectors(p.start,p.end,1-(1-u)**3);
   p.root.position.y+=Math.sin(Math.PI*u)*.37;
   p.root.rotation.y=u*1.15;
   if(p.time>0&&p.time<.65&&selectedSide===-1)target=p.side
  }
  for(const a of actors){
   a.update(dt);
   const parts=a.parts,spot=spots[target],own=a.root.userData.side;
   const delta=spot?Math.atan2(spot.x-a.root.position.x,spot.z-a.root.position.z)-a.root.rotation.y:0;
   const k=1-Math.exp(-7*dt);
   a.look+=(T.MathUtils.clamp(delta,-.64,.64)-a.look)*k;
   const pile=stacks.get(a.id),sending=pile?.root.visible&&!calm?Math.max(0,1-Math.abs(pile.time-.18)*3.8):0;
   const happy=own>=0&&!calm&&selectedSide===-1&&own===target;
   a.cheer+=((happy?1:0)-a.cheer)*k;
   parts.legL.rotation.x=parts.legR.rotation.x=-1.03;
   parts.armL.rotation.x=-1.42-.61*a.cheer;
   parts.armR.rotation.x=-1.45-.51*sending-.8*a.cheer;
   parts.armR.rotation.z=.19+.29*sending;
   parts.head.rotation.y+=a.look;parts.head.rotation.x-=.19-.12*sending;
   parts.head.rotation.z=.1*a.cheer;
   a.body.position.y+=.13*a.cheer+.035*sending;
   if(own===target&&!calm)parts.head.rotation.x+=.05*Math.sin(elapsed*7)
  }
 }};
 const obs=new ResizeObserver(layout);obs.observe(space);
 const parent=root.parentElement;
 const watcher=new MutationObserver(()=>{
  if(space.isConnected)return;
  watcher.disconnect();obs.disconnect();window.removeEventListener('resize',layout);
  if(getStage()===stage)setStage(previous);
  key.shadow.dispose();resources.forEach(r=>r.dispose())
 });
 watcher.observe(parent,{childList:true,subtree:true});
 setStage(stage);layout();window.addEventListener('resize',layout);
 return show
}