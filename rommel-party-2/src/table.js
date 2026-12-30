import {THREE as T,Toon,setStage,getStage,loadChars} from './gfx.js';

function cloth(){
 const c=document.createElement('canvas');c.width=1536;c.height=960;
 const g=c.getContext('2d'),grad=g.createRadialGradient(768,480,20,768,480,780);
 grad.addColorStop(0,'#148878');grad.addColorStop(.75,'#07584e');grad.addColorStop(1,'#022c30');
 g.fillStyle=grad;g.fillRect(0,0,1536,960);
 for(let i=0;i<35000;i++){
  g.fillStyle=i%2?'#00172022':'#efffd614';g.fillRect(Math.random()*1536,Math.random()*960,2,2)
 }
 g.translate(768,480);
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
 camera.position.set(0,16,12);camera.lookAt(0,0,0);
 scene.background=new T.Color(0x130d22);
 scene.add(new T.HemisphereLight(0xffefd9,0xb898ff,1.65));
 const key=new T.DirectionalLight(0xffdfb0,2.15);key.position.set(-4,9,4);scene.add(key);
 const rim=new T.PointLight(0xfb4167,55,14);rim.position.set(4,3,-4);scene.add(rim);
 const resources=new Set(),actors=[],pads=[],piles=[],felt=cloth();resources.add(felt);
 function mesh(parent,geo,color,x,y,z,metalness=0){
  const mat=new T.MeshStandardMaterial({color,metalness,roughness:.46});
  resources.add(mat);resources.add(geo);
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
 }
 function disk(obj,r,h,col,x,y,z,metal=0){
  return mesh(obj,new T.CylinderGeometry(r,r,h,r>3?128:32),col,x,y,z,metal)
 }
 function oval(r,h,y,col,m=0){
  const o=disk(scene,r,h,col,0,y,0,m);o.scale.z=.62;return o
 }
 const gold=0xeeb656;
 oval(6.49,.58,-.55,0x3f1524);oval(6.51,.06,-.39,gold,.56);
 oval(6.56,.26,-.21,0x722637);oval(6.57,.045,-.095,gold,.55);
 oval(6.42,.13,-.055,0x491622);oval(6.04,.1,-.021,gold,.45);
 const top=oval(5.96,.04,.03,0xffffff);top.material.map=felt;
 // Cylinder cap UVs are circular, with negative Z at the top.
 for(let i=0;i<44;i++){
  const a=i*Math.PI/22;
  disk(scene,.043,.018,gold,6.25*Math.cos(a),.019,3.875*Math.sin(a),.4)
 }
 const buttons=[...space.querySelectorAll('[data-side]')];
 const spots=e.teams.map((team,i)=>{
  const a=i*2*Math.PI/e.teams.length+(e.teams.length===4?Math.PI/4:0);
  const x=4.43*Math.cos(a),z=2.63*Math.sin(a);
  const pad=disk(scene,.84,.028,0x0a3638,x,.075,z);
  pad.scale.x=team.length>1?1.68:1.12;
  const ring=mesh(scene,new T.TorusGeometry(.84,.032,8,48),0xffce60,x,.105,z);
  ring.rotation.x=-Math.PI/2;ring.scale.x=pad.scale.x;pads.push(ring);
  return {x,z}
 });
 function populate(){
  if(!space.isConnected)return;
  e.teams.forEach((team,i)=>team.forEach((id,j)=>{
   const avatar=new Toon(id,team.length>2?.44:.62,e.players[id].char);
   const {x,z}=spots[i];avatar.root.position.set(x+(j-(team.length-1)/2)*.68,.105,z);
   avatar.root.rotation.y=-x*.11;scene.add(avatar.root);actors.push(avatar)
  }))
 }
 loadChars(e.teams.flat().map(id=>e.players[id].char)).catch(()=>{}).then(populate);
 function pile(side,id,amount,index,count){
  const {x,z}=spots[side],obj=new T.Group();scene.add(obj);obj.scale.y=.01;
  obj.position.set(x*.69+(index-(count-1)/2)*.42,.08,z*.68);
  const h=Math.min(8,Math.ceil(amount/15));
  for(let n=0;n<h;n++){
   disk(obj,.218,.075,e.players[id].color,0,n*.083,0);
   disk(obj,.22,.016,0xfff1cb,0,n*.083+.021,0)
  }
  disk(obj,.165,.012,0xffd27b,0,h*.083-.04,0,.42);
  piles.push(obj)
 }
 function show(bets,selected){
  for(const o of piles){
   scene.remove(o);for(const m of o.children)for(const r of [m.geometry,m.material]){resources.delete(r);r.dispose()}
  }
  piles.length=0;
  spots.forEach((_,i)=>{
   const ids=e.players.filter(p=>bets[p.id]?.side===i&&bets[p.id].amount);
   pads[i].material.color.set(i===selected||ids.length?0xffdf76:0x548d81);
   ids.forEach((p,j)=>pile(i,p.id,bets[p.id].amount,j,ids.length))
  })
 }
 function layout(){
  const b=space.getBoundingClientRect(),unit=Math.min(b.width/13.55,b.height/7.25);
  if(!unit)return;
  camera.left=-(b.left+b.width/2)/unit;camera.right=camera.left+innerWidth/unit;
  camera.top=(b.top+b.height/2)/unit;camera.bottom=camera.top-innerHeight/unit;camera.updateProjectionMatrix();
  buttons.forEach((btn,i)=>{
   btn.style.left=b.width/2+spots[i].x*unit+'px';
   btn.style.top=b.height/2+(spots[i].z*.8+.47)*unit+'px';
   btn.style.width=Math.min(unit*(e.teams[i].length>1?4:2.55),b.width*.3)+'px'
  })
 }
 const stage={tableBack:previous,scene,camera,update(dt){
  actors.forEach(a=>a.update(dt));
  piles.forEach(o=>{o.position.y=Math.min(.15,o.position.y+dt*.8);o.scale.y=Math.min(1,(o.scale.y||0)+dt*5)})
 }};
 const obs=new ResizeObserver(layout);obs.observe(space);
 const parent=root.parentElement;
 const watcher=new MutationObserver(()=>{
  if(space.isConnected)return;
  watcher.disconnect();obs.disconnect();window.removeEventListener('resize',layout);
  if(getStage()===stage)setStage(previous);
  resources.forEach(r=>r.dispose())
 });
 watcher.observe(parent,{childList:true,subtree:true});
 setStage(stage);layout();window.addEventListener('resize',layout);
 return show
}