import {gallery} from './arcade/room.js?v=6'
import {bank} from './economy.js?v=3'
import * as GL from './rommel-party-2/vendor/three.module.js';
import {harbor} from './quay.js?v=6'
import {tables} from './tables.js?v=5'
export async function createWorld(canvas,games,pos){let T=GL,gpu;if(navigator.gpu&&location.search.includes('gpu=1'))try{if(await navigator.gpu.requestAdapter()){T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.webgpu.js');gpu=new T.WebGPURenderer({canvas,antialias:true});await gpu.init()}}catch{T=GL;gpu=null}
 const r=gpu||new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.04,190);
 const PI=Math.PI,tau=PI*2,rand=Math.random,sin=Math.sin,cos=Math.cos;
 let quality='auto',scale=1;
 function resize(){r.setPixelRatio(Math.min(devicePixelRatio,quality==='high'?1.7:quality==='low'?.72:scale));r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=75;cam.updateProjectionMatrix()}
 resize();addEventListener('resize',resize);
 const group=(p,x,y,z)=>{const a=new T.Group();p.add(a);a.position.set(x,y,z);return a};
 const mats=new Map(),box=new T.BoxGeometry(),diamond=new T.OctahedronGeometry(),flat=new T.PlaneGeometry();
 function mat(c,lit=true){let k=c+':'+lit;if(!mats.has(k))mats.set(k,lit?new T.MeshStandardMaterial({color:c,roughness:.77,flatShading:true}):new T.MeshBasicMaterial({color:c}));return mats.get(k)}
 function mesh(p,geo,c,x,y,z,w=1,h=1,d=1){let o=new T.Mesh(geo,c.isMaterial?c:mat(c));p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
 const block=(p,c,...a)=>mesh(p,box,c,...a),cyl=(p,c,x,y,z,top,base,h,n=12)=>mesh(p,new T.CylinderGeometry(top,base,h,n),c,x,y,z);
 const gold='#d89e5b',stone='#434467',deep='#222842',light=mat('#ffda87',false);
 function paint(w,h,draw){
  let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'));
  const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide})
 }
 const sky=paint(16,1024,c=>{let g=c.createLinearGradient(0,0,0,1024);['#174467','#4d99ae','#ffc587','#ffda99','#fab270','#be8682','#678fa1'].forEach((v,i)=>g.addColorStop([0,.25,.455,.49,.52,.59,1][i],v));c.fillStyle=g;c.fillRect(0,0,16,1024)});
 sky.side=T.BackSide;sky.transparent=false;sky.fog=false;mesh(scene,new T.SphereGeometry(160,48,48),sky,0,0,0);
 scene.fog=new T.FogExp2('#efbd93',.012);
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.06;
 scene.add(new T.HemisphereLight(0xffefcf,0x7eb3c7,1.48));
 const sun=new T.DirectionalLight(0xffcc89,2.35);sun.position.set(-29,24,49);scene.add(sun);
 Object.assign(sun.shadow.camera,{left:-40,right:40,top:32,bottom:-32,near:.1,far:120});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.036;sun.shadow.bias=-.0002;sun.castShadow=true;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
 function qualityMode(mode){quality=mode;r.shadowMap.enabled=mode!=='low';r.shadowMap.needsUpdate=true;resize()}
 const halo=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.28,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
 function glow(p,c,x,y,z,size){let o=new T.Sprite(new T.SpriteMaterial({map:halo.map,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o}
 mesh(scene,new T.SphereGeometry(4.8,48,24),new T.MeshBasicMaterial({color:'#fff4d5',fog:false}),-33,14,89);glow(scene,'#ffcf89',-33,14,89,41);
 function radial(i,n,radius){let a=tau*i/n,g=group(scene,radius*sin(a),0,-radius*cos(a));g.rotation.y=-a;return g}
 for(let i=0;i<38;i++){
  let a=radial(i,38,58+rand()*29),h=5+rand()*18;
  if(i>16&&i<23)h*=.24;
  cyl(a,i%2?'#416c77':'#556c74',0,h/2-2,0,.3,8+rand()*13,h,6);
  if(i%3===0)mesh(a,new T.IcosahedronGeometry(1,0),mat('#ffe2bb',false),0,17+rand()*14,0,6+rand()*10,1.2,4)
 }
 const port=harbor(T,scene);
 let samples=0,total=0;
 const spins=[],boards=[];
 for(let i=0;i<8;i++){
  const g=games[i],p=group(scene,g.x,0,-13),neon=mat(g.color,false);p.scale.setScalar(.94);
  for(let side of [-1,1]){
   for(let j=0;j<3;j++)cyl(p,j===1?gold:deep,side*2.04,.12+j*.19,0,.51-j*.05,.54-j*.05,.2,8);
   cyl(p,stone,side*2.04,1.65,0,.32,.4,2.32,8);
   for(let y of [.66,2.52,2.75])cyl(p,gold,side*2.04,y,0,.43,.43,.12,8);
   block(p,neon,side*1.76,1.35,.31,.066,2.7,.08);
   for(let j=0;j<3;j++){let x=side*(2.35+rand()*.16);mesh(p,diamond,neon,x,.28,.28+j*.18,.15,.35+rand()*.56,.18).rotation.z=-side*.29}
  }
  for(let [radius,tube,col,z] of [[2.04,.34,stone,0],[2.32,.06,gold,.12],[1.77,.085,neon,.27],[2.03,.044,gold,.345]])mesh(p,new T.TorusGeometry(radius,tube,8,48,PI),col,0,2.7,z);
  for(let j=1;j<12;j++){let a=j*PI/12;mesh(p,diamond,j===6?neon:gold,2.06*cos(a),2.7+2.06*sin(a),.38,.1,j===6?.36:.16,.1).rotation.z=a-PI/2}
  const art=paint(512,640,c=>{
   c.beginPath();c.arc(256,256,256,PI,tau);c.lineTo(512,640);c.lineTo(0,640);c.clip();
   function draw(img){c.fillStyle=g.color;c.fillRect(0,0,512,640);if(img){let k=Math.max(512/img.width,640/img.height);c.drawImage(img,256-img.width*k/2,320-img.height*k/2,img.width*k,img.height*k)}
    let v=c.createRadialGradient(256,323,30,256,323,345);v.addColorStop(0,'#08162925');v.addColorStop(.73,'#0a0c2e80');v.addColorStop(1,g.color);c.fillStyle=v;c.fillRect(0,0,512,640);
    c.textAlign='center';c.shadowColor='#09091a';c.shadowBlur=13;c.fillStyle='#fff9e9';c.font='bold 46px Georgia';c.fillText(g.name,256,315,465);c.font='bold 19px sans-serif';c.fillText(g.genre.toUpperCase(),256,357);c.fillStyle=g.color;c.font='40px serif';c.fillText('✦',256,244)}
   draw();let img=new Image();img.onload=()=>{if(img.width&&img.height){draw(img);art.map.needsUpdate=true}};img.src=g.img
  });
  mesh(p,flat,art,0,2.23,.03,3.56,4.46);
  for(let j=0;j<3;j++){let o=mesh(p,new T.TorusGeometry(1.6,.021,5,56),neon,0,.045,.46);o.rotation.x=PI/2;o.scale.set(1-j*.17,.59-j*.09,1)}
  glow(p,g.color,0,.16,.4,3.6);
  let board=group(p,3.81,1.64,.85);board.rotation.y=-.39;
  block(board,deep,0,0,0,2.56,2.35,.19);block(board,gold,0,0,.1,2.48,2.27,.05);block(board,deep,0,-1.34,-.1,.4,.62,.25);
  const face=paint(540,490,()=>{});mesh(board,flat,face,0,0,.138,2.43,2.22);boards.push(face);
  let emblem=mesh(p,diamond,neon,0,5.56,0,.26,.56,.26);spins.push(emblem);glow(p,g.color,0,5.6,0,1.6)
 }
 scene.traverse(o=>{if(!o.isInstancedMesh&&o.position.y>=0&&o.isMesh&&o.material?.isMeshStandardMaterial&&o.position.y<14){o.castShadow=true;o.receiveShadow=true}if(o.material?.isMeshBasicMaterial)o.material.toneMapped=false});
  function board(i,rows,label,personal){
  let m=boards[i],c=m.map.image.getContext('2d');c.fillStyle='#10192c';c.fillRect(0,0,540,490);c.textAlign='left';c.fillStyle=games[i].color;c.font='bold 25px system-ui';c.fillText('✦  '+label.toUpperCase(),29,54,485);
  c.font='bold 40px Georgia';c.fillStyle='#ffe6ae';c.fillText(games[i].metric,28,115,490);
  if(!rows.length){c.font='29px system-ui';c.fillText('Ingen rekorder ennå',30,211)}
  rows.slice(0,5).forEach(([n,v],j)=>{c.font='bold 30px system-ui';c.fillStyle=j?'#ebefff':'#ffd585';c.textAlign='left';c.fillText((j+1)+'   '+n,30,177+51*j,325);c.textAlign='right';c.fillText(v.toLocaleString('nb'),510,177+51*j,149)});
  c.textAlign='left';c.fillStyle=games[i].color;c.font='bold 26px system-ui';c.fillText(personal,28,463,490);m.map.needsUpdate=true
 }
 let points=[];for(let i=0;i<1400;i++)points.push(rand()*92-46,rand()*38,rand()*92-46);
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({color:0xffe1af,size:.053}));scene.add(dust);
 const actors=new Map(),orb=new T.SphereGeometry(1,12,10);
 function remove(id){let a=actors.get(id);scene.remove(a.body);a.tag.material.map.dispose();a.tag.material.dispose();a.body.traverse(o=>{if(o.geometry?.type==='CylinderGeometry')o.geometry.dispose()});actors.delete(id)}
 function actor(u){
  let body=group(scene,u.x,u.y,u.z),coat=mat(u.color),feet=[];
  cyl(body,coat,0,.78,0,.27,.43,.89,10);cyl(body,gold,0,.4,0,.435,.445,.065,10);
  mesh(body,orb,coat,0,1.45,.02,.4,.43,.4);mesh(body,orb,deep,0,1.42,-.18,.32,.32,.3);
  for(let s of [-1,1]){mesh(body,orb,light,s*.12,1.44,-.46,.033,.075,.03);feet.push(mesh(body,orb,deep,.16*s,.19,-.04,.12,.22,.18));mesh(body,orb,coat,s*.385,.9,0,.14,.32,.15).rotation.z=s*.23}
  cyl(body,gold,0,1.15,0,.34,.32,.09);mesh(body,diamond,light,0,1.05,-.34,.075,.126,.075);
  let label=paint(512,96,c=>{c.fillStyle='#0d152ada';c.fillRect(0,0,512,96);c.fillStyle='#fff';c.font='bold 53px system-ui';c.textAlign='center';c.fillText(u.name,256,66,472)});
  let tag=new T.Sprite(new T.SpriteMaterial({map:label.map,depthWrite:false}));tag.scale.set(1.85,.35,1);tag.position.y=2.18;body.add(tag);label.dispose();return {body,tag,feet,key:u.name+u.color}
 }
 const arcade=gallery(scene,cam,bank,new URL('./arcade/public/',import.meta.url).href)
 const physical=tables(T,scene,cam,canvas,pos);return {arcade,physical,board,port,gpu:!!gpu,qualityMode,render(dt,time,players){
  if(quality==='auto'&&!document.hidden&&dt>0){samples++;total+=dt;if(total>3){let old=scale;if(samples/total<42)scale=Math.max(.65,scale-.15);if(samples/total>58)scale=Math.min(1.25,scale+.08);if(scale!==old)resize();samples=total=0}}
  port.animate(time);
  cam.position.set(pos.x,1.70+pos.y,pos.z);cam.rotation.set(pos.pitch,pos.yaw,0,'YXZ');
  for(let [id,a] of actors)if(!players.has(id)||a.key!==players.get(id).name+players.get(id).color)remove(id);
  for(let [id,u] of players){
   if(!actors.has(id))actors.set(id,actor(u));let {body,feet}=actors.get(id),k=1-Math.exp(-13*dt),d=u.yaw-body.rotation.y;
   let walk=Math.hypot(body.position.x-u.x,body.position.z-u.z)>.045;
   body.position.lerp(u,k);body.rotation.y+=Math.atan2(sin(d),cos(d))*k;body.visible=!arcade.active&&!physical.active&&Math.hypot(pos.x-u.x,pos.z-u.z)>.55;feet[0].position.z=walk?.17*sin(time*13):0;feet[1].position.z=-feet[0].position.z;body.scale.y=u.y<0?.8:1;body.position.y=Math.max(0,body.position.y);if(u.y<0)for(let foot of feet)foot.position.z=-.34;
  }
  spins.forEach((o,i)=>{o.rotation.y=time;o.position.y=5.53+.1*sin(time*2+i)});dust.rotation.y=time*.01;physical.frame(time,dt);arcade.frame(time,dt);r.render(scene,cam)
 }}
}
