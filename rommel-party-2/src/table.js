import {poolSize} from './ledger.js';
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
 g.textAlign='center';g.fillStyle='#ffe5a2';g.save();
 for(let j=0;j<96;j++){
   g.save();g.scale(1.6,1);g.rotate(j*Math.PI/48);
   g.fillStyle=j%4?'#ffefa65c':'#ffdf91bd';
   g.translate(0,448);g.rotate(Math.PI*.25);
   const edge=j%4?2:5;g.fillRect(-edge,-edge,2*edge,2*edge);g.restore()
 }
 g.restore();
 g.lineWidth=2;g.strokeStyle='#f9e6aa45';
 for(const sign of [-1,1]){
   g.save();g.scale(sign,1);
   for(let j=0;j<5;j++){
     g.beginPath();g.moveTo(438,0);g.bezierCurveTo(515,-124+j*44,627,-74+j*37,682,0);g.bezierCurveTo(627,74-j*37,515,124-j*44,438,0);g.stroke()
   }
   g.restore();
 }
 g.font='bold 23px Georgia';g.fillText('',0,58);
 g.font='66px Georgia';g.fillText('',0,-48);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export function mountTable(root,e){
 const space=root.querySelector('.floor'),previous=getStage()?.tableBack||getStage();
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,innerWidth/innerHeight,.12,100);
 camera.position.set(0,8,17);camera.lookAt(0,0,0);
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
 const top=oval(5.69,.04,.03,0xffffff);top.geometry.rotateY(Math.PI/2);felt.anisotropy=4;top.material.map=felt;top.material.bumpMap=felt;top.material.bumpScale=.018;top.material.roughness=.96;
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
 const plaques=[],hitMeshes=[],chips=[];
 const payout=e.win!=null;
 // Wooden betting plaques and ceramic denomination chips are actual pickable meshes.
 function sign(parent,w,h,x,y,z,tilt=0){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.round(512*h/w);
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;resources.add(map);
  const plaque=new T.Group();plaque.position.set(x,y,z);plaque.rotation.x=tilt;parent.add(plaque);
  mesh(plaque,new T.BoxGeometry(w+.055,h+.055,.078),gold,0,0,0,.64).castShadow=true;
  const face=mesh(plaque,new T.PlaneGeometry(w,h),0xffffff,0,0,.041);
  face.material.map=map;face.material.emissiveMap=map;face.material.emissive.setScalar(.38);
  let previous='';
  plaque.print=(title,sub,lit)=>{
    const k=title+'|'+sub+'|'+lit;if(previous===k)return;previous=k;
    const H=canvas.height;
    const enamel=ctx.createLinearGradient(0,0,0,H);
    enamel.addColorStop(0,lit?'#fff0b0':'#423349');enamel.addColorStop(1,lit?'#efaa43':'#110d1c');
    ctx.fillStyle=enamel;ctx.fillRect(0,0,512,H);
    ctx.strokeStyle=lit?'#8c581d':'#b49363';ctx.lineWidth=3;ctx.strokeRect(7,7,498,H-14);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=lit?'#351221':'#fff4cf';
    ctx.font='900 '+Math.floor(H*(sub?.41:.61))+'px Arial';ctx.fillText(title,256,H*(sub?.31:.5),480);
    if(sub){ctx.fillStyle=lit?'#77132a':'#ffc75a';ctx.font='bold '+Math.floor(H*.35)+'px Arial';ctx.fillText(sub,256,H*.755,485)}
    map.needsUpdate=true;
  };
  return plaque;
 }
 const tray=disk(scene,1.12,.12,0x4e1d27,0,.12,.49,.35);
 disk(scene,1.14,.04,gold,0,.19,.49,.65);
 disk(scene,1.07,.05,0x381522,0,.23,.49);
 const potLabel=sign(scene,2.14,.69,0,.54,1.37,-.44);
 const vault=[];
 for(let j=0;j<7;j++){
  const q=tau*j/7,x=Math.sin(q)*.68,z=.49+Math.cos(q)*.68;
  const tower=new T.Group();scene.add(tower);tower.position.set(x,.26,z);
  for(let i=0;i<9;i++){
   const coin=disk(tower,.266,.082,i%3===2?0xb53a36:gold,0,i*.09+.042,0,.52);
   coin.castShadow=true;
  }
  vault.push(tower);
 }
 // A reflected pool on the felt follows the selected plaque.
 const halo=mesh(scene,new T.RingGeometry(.76,.795,64),0xffcf73,0,.067,0,.24);
 halo.rotation.x=-Math.PI/2;halo.material.emissive.set(0xffb344);
 const spot=new T.PointLight(0xffce75,6,4);scene.add(spot);
 const stakeButtons=[...root.querySelectorAll('[data-chips]')].slice(1);
 stakeButtons.forEach((button,i)=>{
   const node=new T.Group(),x=(i-(stakeButtons.length-1)/2)*1.36;
   scene.add(node);node.position.set(x,.15,2.63-x*x*.043);
   const col=[0x107965,0x245cb5,0x7341aa,0xc21738][i];
   for(let k=0;k<=i;k++)disk(node,.52,.085,col,0,k*.09,0).castShadow=true;
   const coin=disk(node,.53,.12,col,0,.09*i+.06,0);coin.castShadow=true;
   for(let n=0;n<10;n++)mesh(node,new T.BoxGeometry(.115,.13,.13),0xffedca,.48*Math.sin(n*tau/10),.09*i+.06,.48*Math.cos(n*tau/10)).rotation.y=n*tau/10;
   const top=sign(node,.78,.41,0,.09*i+.27,0,-.91);
   node.userData.bet=button;chips.push({node,button,top});hitMeshes.push(node);
 });
 const ray=new T.Raycaster(),cursor=new T.Vector2();
 function sideAt(ev){
  cursor.set(ev.clientX/innerWidth*2-1,1-ev.clientY/innerHeight*2);
  ray.setFromCamera(cursor,camera);
  const hit=ray.intersectObjects(hitMeshes.concat(actors.map(a=>a.root)),true)[0];
  if(!hit)return -1;
  let o=hit.object;
  while(o&&o.userData.side==null&&!o.userData.bet)o=o.parent;
  if(o?.userData.bet)return o.userData.bet;
  return o?.userData.side??-1
 }
 if(!buttons[0]?.disabled){
  space.onpointermove=ev=>{
   const btn=ev.target.closest('[data-side]');
   const pick=btn?Number(btn.dataset.side):sideAt(ev);
   hover=typeof pick==='number'?pick:-1;
   for(const c of chips)c.over=c.button===pick;
   space.style.cursor=pick!==-1?'pointer':'';
   buttons.forEach((b,i)=>b.classList.toggle('watch',hover===i))
  };
  space.onpointerleave=()=>{hover=-1;for(const c of chips)c.over=false;buttons.forEach(b=>b.classList.remove('watch'))};
  space.onclick=ev=>{if(ev.target===space){const pick=sideAt(ev);(typeof pick==='number'?buttons[pick]:pick)?.click()}}
 }
 const angle=i=>arc*(i/(seated.length-1)-.5);
 const spots=e.teams.map((team,i)=>{
  const a=e.teams.length===2?(i?1:-1)*.94:angle(seated.indexOf(team[0])+(team.length-1)*.5);
  const x=4.72*Math.sin(a),z=-2.8*Math.cos(a);
  const ring=mesh(scene,new T.TorusGeometry(.38,.023,8,48),0xffce60,x*.86,.085,z*.75);
  ring.rotation.x=-Math.PI/2;pads.push(ring);
  const plate=sign(scene,e.teams.length>5?1.69:2.24,.68,x*1.04,.5,z*1.1,-.55);
  plate.userData.side=i;plaques.push(plate);hitMeshes.push(plate);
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
  const pot=payout?e.pool:poolSize(e,Object.values(bets));
  potLabel.print(payout&&e.carryOver?'VIDERE':'JACKPOT','◉ '+pot,true);
  vault.forEach((v,i)=>v.children.forEach((m,j)=>m.visible=7*j+i<Math.max(2,Math.ceil(pot/6))));
  spots.forEach((p,i)=>{
   p.name=e.teams[i].length===1?e.players[e.teams[i][0]].name:e.soloCut?'Resten':'Lag '+(i+1);
   p.amount=Object.values(bets).reduce((n,b)=>n+(b.side===i?b.amount:0),0);
  });
  for(const p of piles)if(!bets[p.id]?.amount)p.root.visible=false;
  spots.forEach(({x,z},i)=>{
   const ids=e.players.filter(p=>bets[p.id]?.side===i&&bets[p.id].amount);
   pads[i].material.color.set(i===selected||ids.length?0xffdf76:0x548d81);
   ids.forEach((player,j)=>{
    const id=player.id,p=stack(id),amount=bets[id].amount,h=Math.min(8,Math.ceil(amount/15));
    const cols=Math.min(4,ids.length),row=Math.floor(j/4),width=Math.min(cols,ids.length-row*4);
    const dest=new T.Vector3(x*.86+(j%4-(width-1)/2)*.49,.063,z*.75-row*.51);
    if(p.amount!==amount||p.side!==i||!p.root.visible||p.end.distanceTo(dest)>.001){
     const a=angle(seated.indexOf(id));
     if(p.side!=null&&p.root.visible)p.start.copy(p.root.position);
     else if(seated.includes(id))p.start.set(5.4*Math.sin(a),.24,-3.2*Math.cos(a));
     else p.start.set(0,.25,3);
     p.amount=amount;p.end.copy(dest);p.time=calm?1:reveal?-.114*id:0;p.side=i;
     p.root.position.copy(p.start)
    }
    p.root.visible=true;p.pieces.forEach((m,n)=>m.visible=n<h);
    p.cap.position.y=h*.086;p.inset.position.y=h*.086+.009;p.mark.position.y=h*.086+.022;
   })
  })
 }

 let viewport,pan=0,focus=0;
 function layout(){
  const b=space.getBoundingClientRect();if(!b.height||!b.width)return;
  viewport=b;
  buttons.forEach((btn,i)=>{
   btn.style.cssText='position:absolute;opacity:0;pointer-events:none;width:1px;height:1px;padding:0';
   btn.onfocus=()=>hover=i;btn.onblur=()=>hover=-1;
  });
 }
 function lens(dt){
  if(!viewport)return;
  const b=viewport,at=payout?e.win:hover>=0?hover:selectedSide;
  const choice=spots[at],f=1-Math.exp(-dt*4);
  const closer=calm?0:payout?.83:selectedSide<0?.46:.19;
  focus+=(closer-focus)*f;
  pan+=((!calm&&choice?choice.x*.24:0)-pan)*f;
  const distance=17.8;
  camera.position.set(pan*1.65,9.4-focus*2.5,15.5-focus*1.8);
  camera.lookAt(pan*.32,.75,-.34);
  const span=Math.max(19.2*innerHeight/b.width,9.3*innerHeight/b.height);
  camera.fov=2*Math.atan(span/(distance*2))*180/Math.PI;
  camera.setViewOffset(innerWidth,innerHeight,innerWidth/2-b.left-b.width/2,innerHeight/2-b.top-b.height/2,innerWidth,innerHeight);
  camera.updateMatrixWorld();
  halo.visible=!!choice;
  if(choice){
    halo.position.set(choice.x,.069,choice.z);
    halo.scale.set(1.53,1,1);halo.material.emissiveIntensity=calm?.65:.76+.28*Math.sin(elapsed*4);
  }
  spot.position.set(choice?choice.x*.86:0,2,choice?choice.z*.75:0);
  for(const [i,o] of plaques.entries()){
   const hot=i===at;
   o.print(spots[i].name,'◉ '+spots[i].amount,hot);
   o.position.y+=((hot?1.06:.78)-o.position.y)*f;
  }
  for(const c of chips){
   const on=c.button.getAttribute('aria-pressed')==='true';
   c.node.position.y+=((on?.49:c.over?.32:.15)-c.node.position.y)*f;
   c.top.print(c.button.dataset.chips,'',on);
  }
  if(payout&&!e.carryOver){
   const paid=e.ledger.filter(p=>p.hit);
   vault.forEach((v,j)=>{
    const who=paid[j%paid.length];if(!who)return;
    const a=angle(seated.indexOf(who.id)),k=calm?1:T.MathUtils.smoothstep(elapsed-j*.09,.4,1.65);
    v.position.set(Math.sin(tau*j/7)*.68*(1-k)+k*Math.sin(a)*5.3,.26+Math.sin(k*Math.PI)*1.9,.49*(1-k)+Math.cos(tau*j/7)*.68*(1-k)-3.12*Math.cos(a)*k);
   });
  }
 }
 const stage={tableBack:previous,scene,camera,update(dt){
  elapsed+=dt;lens(dt);
  let target=payout?e.win:hover>=0?hover:selectedSide;
  for(const p of piles){
   if(!p.root.visible)continue;
   p.time+=dt;
   const u=T.MathUtils.clamp(p.time/.44,0,1);
   p.root.position.lerpVectors(p.start,p.end,1-(1-u)**3);
   const flight=Math.sin(Math.PI*Math.min(1,u/.8));
   const bounce=u>.8?Math.sin((u-.8)*Math.PI*5)*.055:0;
   p.root.position.y+=flight*.46+bounce;
   p.root.rotation.z=flight*.15*(p.id%2?1:-1);
   p.root.rotation.x=bounce*1.5;
   p.root.rotation.y=u*1.15;
   if(!payout&&p.time>0&&p.time<.65&&selectedSide===-1)target=p.side
  }
  for(const a of actors){
   a.update(dt);
   const parts=a.parts,spot=spots[target],own=a.root.userData.side;
   const delta=spot?Math.atan2(spot.x-a.root.position.x,spot.z-a.root.position.z)-a.root.rotation.y:0;
   const k=1-Math.exp(-7*dt);
   a.look+=(T.MathUtils.clamp(delta,-.64,.64)-a.look)*k;
   const pile=stacks.get(a.id),sending=pile?.root.visible&&!calm?Math.max(0,1-Math.abs(pile.time-.18)*3.8):0;
   const happy=payout?own===e.win&&!calm:own>=0&&!calm&&selectedSide===-1&&own===target;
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
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});key.shadow.dispose();resources.forEach(r=>r.dispose())
 });
 watcher.observe(parent,{childList:true,subtree:true});
 setStage(stage);layout();window.addEventListener('resize',layout);
 return show
}