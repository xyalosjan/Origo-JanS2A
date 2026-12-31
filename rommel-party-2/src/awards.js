import {THREE as T,makeStage,prim,Toon,textSprite,setStage,getStage,disposeStage} from './gfx.js';

// Independent presentation scene, never changes a match or its network clock.
export function awards(top){
 const previous=getStage(),stage=makeStage({sky:false,shadow:7}),{scene,camera}=stage;
 scene.background=new T.Color('#130c25');
 scene.fog=new T.FogExp2('#281034',.024);
 const gold='#ffba58',aqua='#58efdf';
 function add(geo,color,x,y,z,shine=0,metal=.35){
   const m=prim(geo,color,{rough:.31,emissive:shine,shadow:false});
   m.material.metalness=metal;m.position.set(x,y,z);scene.add(m);return m
 }
 const disc=(x,y,z,r,h,c,e)=>add(new T.CylinderGeometry(r,r+.025,h,48),c,x,y,z,e);
 disc(0,-.25,0,16,.46,'#20132b',0);
 for(let i=0;i<4;i++){
   add(new T.TorusGeometry(3.5+i*.36,.038,8,88),i%2?gold:'#c44a7a',0,1,-3.6,.9);
   add(new T.TorusGeometry(3.9+i*.55,.024,8,88),i%2?gold:aqua,0,.01,0,.7).rotation.x=Math.PI/2;
 }
 for(let i=-12;i<=12;i++){
   const x=i*.76,h=6+.8*Math.cos(i*1.8);
   add(new T.BoxGeometry(.68,h,.44),'#442242',x,h/2,-5.7);
   add(new T.BoxGeometry(.045,h,.12),i%2?gold:'#e35a91',x+.32,h/2,-5.4,.7);
 }
 const actors=top.slice(0,3).map((p,i)=>{
   const x=top.length===2?(i?-1.25:1.25):[0,-2.14,2.14][i],y=[1.24,.78,.54][i],z=i?0:.34,c=[gold,'#c4eaff','#e7895b'][i];
   disc(x,y/2,z,1.04,y,'#40213c',0);
   disc(x,y-.04,z,1.08,.085,c,.58);
   disc(x,.085,z,1.09,.1,c,.3);
   const label=textSprite(String(i+1),c,.49);label.position.set(x,y*.53,z+1.09);scene.add(label);
   const toon=new Toon(p.id,1,p.char);toon.root.position.set(x,y,z);
   toon.root.rotation.y=-x*.14;toon.mode=i?'idle':'victory';scene.add(toon.root);
   return toon
 });
 const light=new T.PointLight('#ffdaae',34,11);light.position.set(1,5,3);scene.add(light);
 const rim=new T.PointLight('#a482ff',44,12);rim.position.set(-2,4,-2);scene.add(rim);
 const confetti=new T.InstancedMesh(new T.BoxGeometry(.065,.13,.012),new T.MeshBasicMaterial(),145);
 const obj=new T.Object3D();
 for(let i=0;i<confetti.count;i++)confetti.setColorAt(i,new T.Color([gold,aqua,'#ff6699','#fff1ae'][i%4]));
 scene.add(confetti);
 let t=0;
 stage.update=dt=>{
   t+=dt;actors.forEach(a=>a.update(dt));
   const wide=camera.aspect>1.15;
   const dist=Math.max(wide?7.25:13.3,wide?15.4/camera.aspect:8.3/camera.aspect)+1.7*Math.exp(-t*2);
   const targetX=wide?dist*camera.aspect*.198:0,targetY=wide?1.9:1.9-dist*.205;
   camera.position.set(targetX+.35*Math.sin(t*.45),targetY+dist*.23,dist);
   camera.lookAt(targetX,targetY,0);
   for(let i=0;i<confetti.count;i++){
     obj.position.set(5.6*Math.sin(i*47)+.3*Math.sin(t+i),6.4-(i*.77+t*(1.05+(i%9)*.11))%7,2.8*Math.sin(i*19)-.9);
     obj.rotation.set(i+t*3,t*2+i,i+t);obj.updateMatrix();confetti.setMatrixAt(i,obj.matrix)
   }
   confetti.instanceMatrix.needsUpdate=true;
 };
 setStage(stage);stage.update(.01);
 return ()=>{
   setStage(previous);
   confetti.geometry.dispose();confetti.material.dispose();disposeStage(stage)
 }
}
