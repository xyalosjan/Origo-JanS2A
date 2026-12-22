// Procedural low-poly scenery and themes. Every prop is one merged, vertex-coloured geometry,
// so hundreds of rocks and ruins cost only a handful of draw calls.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const r=(()=>{let s=91;return()=>(s=(s*16807)%2147483647)/2147483647})();
export const flat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.92,envMapIntensity:.18});

function part(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,jitter=0){
  let g=geo.index?geo.toNonIndexed():geo;
  if(jitter){const P=g.attributes.position,seen=new Map();for(let i=0;i<P.count;i++){const k=`${P.getX(i).toFixed(2)},${P.getY(i).toFixed(2)},${P.getZ(i).toFixed(2)}`;let o=seen.get(k);if(!o){o=[(r()-.5)*jitter,(r()-.5)*jitter,(r()-.5)*jitter];seen.set(k,o)}P.setXYZ(i,P.getX(i)+o[0],P.getY(i)+o[1],P.getZ(i)+o[2])}}
  g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
  g.deleteAttribute('uv');g.computeVertexNormals();
  const c=new THREE.Color(color),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);
  g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;
}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,s=7)=>new THREE.CylinderGeometry(a,b,h,s),ico=(s,d=0)=>new THREE.IcosahedronGeometry(s,d),cone=(a,h,s=6)=>new THREE.ConeGeometry(a,h,s);

const MAKE={
  rock:p=>[part(ico(1,0),p.rock,0,.5,0,0,0,0,.55),part(ico(.55,0),p.rock2,.9,.25,.3,0,1,0,.3)],
  pebble:p=>[part(ico(.2,0),p.rock2,0,.08,0,0,0,0,.12),part(ico(.11,0),p.rock,.35,.05,.2,0,0,0,.06)],
  mesa:p=>{const out=[];let y=0,w=3.2;for(let i=0;i<4;i++){const h=1.3+r();out.push(part(cyl(w*.86,w,h,8),i%2?p.rock:p.rock2,(r()-.5)*.6,y+h/2,(r()-.5)*.6,0,r()*3,0,.45));y+=h*.92;w*=.82}return out},
  deadTree:p=>{const c=p.wood,out=[part(cyl(.14,.32,2.6,6),c,0,1.3,0,0,0,.08,.08)];for(let i=0;i<6;i++){const a=i*1.9,y=1.2+i*.28,l=1.3-i*.1;out.push(part(cyl(.03,.1,l,5),c,Math.cos(a)*l*.36,y+l*.3,Math.sin(a)*l*.36,0,-a,-.9))}return out},
  cactus:p=>[part(cyl(.26,.3,2,8),p.plant,0,1,0),part(ico(.26),p.plant,0,2,0),part(cyl(.15,.15,.6,7),p.plant,.45,.9,0,0,0,1.57),part(cyl(.15,.15,.8,7),p.plant,.72,1.3,0),part(cyl(.13,.13,.5,7),p.plant,-.4,1.25,0,0,0,1.57),part(cyl(.13,.13,.55,7),p.plant,-.62,1.5,0)],
  grass:p=>{const out=[];for(let i=0;i<7;i++)out.push(part(cone(.05,.45+r()*.35,3),p.dry,(r()-.5)*.5,.22,(r()-.5)*.5,(r()-.5)*.8,0,(r()-.5)*.8));return out},
  bones:()=>{const c='#efe3c4',out=[part(ico(.28,0),c,0,.2,0,0,0,0,.1),part(cyl(.05,.05,.9,5),c,.6,.07,0,0,0,1.57)];for(let i=0;i<4;i++)out.push(part(new THREE.TorusGeometry(.3,.035,4,8,Math.PI),c,.35+i*.17,.02,0,0,1.57,0));return out},
  spikes:p=>{const out=[part(box(2.4,.14,.14),p.wood,0,.45,0)];for(let i=0;i<6;i++){const x=-1.05+i*.42,t=(i%2?.55:-.55);out.push(part(cyl(.07,.09,1.25,5),p.wood,x,.5,0,t),part(cone(.09,.3,5),p.woodDark,x,.5+Math.cos(t)*.75,Math.sin(t)*.75,t))}return out},
  fence:p=>{const out=[part(box(2.6,.14,.08),p.wood,0,.55,0,0,0,.05),part(box(2.6,.14,.08),p.wood,0,.95,0,0,0,-.06)];for(let i=0;i<4;i++)out.push(part(cyl(.08,.1,1.3+r()*.3,5),p.woodDark,-1.2+i*.8,.65,0,0,0,(r()-.5)*.25));return out},
  wheel:p=>{const out=[part(new THREE.TorusGeometry(.85,.14,6,14),p.woodDark,0,.55,0,-1.2)];for(let i=0;i<4;i++)out.push(part(box(1.7,.09,.09),p.wood,0,.55,0,0,0,i*.785).rotateX(.37));return out},
  pipe:p=>[part(cyl(.5,.5,7,10),p.metal,0,.55,0,0,0,1.57),part(cyl(.62,.62,.35,10),p.rust,-2,.55,0,0,0,1.57),part(cyl(.62,.62,.35,10),p.rust,2.2,.55,0,0,0,1.57),part(cyl(.62,.62,.35,10),p.rust,3.5,.55,0,0,0,1.57)],
  planks:p=>{const out=[];for(let i=0;i<9;i++)out.push(part(box(.42,.14,2+r()*.4),i%3?p.wood:p.woodDark,-1.9+i*.48,.12+r()*.05,(r()-.5)*.2,0,(r()-.5)*.12));return out},
  ruin:p=>{const out=[],floors=4;
    for(let f=0;f<floors;f++){const y=f*1.7,top=f===floors-1;
      out.push(part(box(5.2,.3,3.6),p.wallDark,0,y+.15,0,0,0,top?.12:0));
      for(let i=0;i<4;i++){const x=-2.35+i*1.57;if(!top||r()<.6){out.push(part(box(.45,1.45,.45),p.wall,x,y+1,1.6,0,0,0,.06),part(box(.45,1.45,.45),p.wall,x,y+1,-1.6,0,0,0,.06))}}
      if(!top)out.push(part(box(5,1.45,.25),p.wall,0,y+1,-1.75),part(box(.25,1.45,3.2),p.wall,-2.5,y+1,0),part(box(1.1,.9,.1),'#2b1c17',-.8,y+1,-1.6),part(box(1.1,.9,.1),'#2b1c17',.9,y+1,-1.6));
    }
    for(let i=0;i<9;i++)out.push(part(box(.4+r()*.8,.3+r()*.4,.4+r()*.7),i%2?p.wall:p.wallDark,(r()-.5)*7,.2,2+r()*1.6,r(),r()*3,r(),.1));
    return out},
  crate:p=>{const out=[part(box(1.1,1.1,1.1),p.wood,0,.55,0)];for(const y of [.06,1.04])out.push(part(box(1.2,.14,1.2),p.woodDark,0,y,0));return out},
  pine:p=>[part(cyl(.14,.2,.8,5),p.wood,0,.4,0),part(cone(1,1.5,7),p.plant,0,1.3,0),part(cone(.75,1.3,7),p.plant,0,2,0),part(cone(.5,1,7),p.dry,0,2.7,0)],
  wall:p=>{const out=[];for(let i=0;i<5;i++)out.push(part(box(.5,4.6+r()*.3,.22),i%2?p.wood:p.woodDark,-1.04+i*.52,2.3,0));out.push(part(box(2.7,.25,.34),p.woodDark,0,1.2,0),part(box(2.7,.25,.34),p.woodDark,0,3.6,0));return out},
  post:p=>[part(box(.55,6.4,.55),p.woodDark,0,3.2,0),part(box(1.3,.3,.7),p.wood,0,6,0)],
  spire:p=>[part(cone(1.1,5,6),p.rock,0,2.4,0,0,0,(r()-.5)*.2,.4),part(cone(.6,2.6,5),p.rock2,1,1.2,.3,0,0,-.2,.25)]
};
export const PALETTES={
  barn:{rock:'#6d4a30',rock2:'#8a6440',wood:'#9a6c3e',woodDark:'#4e2f1f',plant:'#6a6a30',dry:'#c9a04a',metal:'#6d6458',rust:'#8a4a2e',wall:'#a5805a',wallDark:'#5d422e'},
  space:{rock:'#8a8478',rock2:'#b0a894',wood:'#8a6a4a',woodDark:'#4e3a2a',plant:'#5a9a4a',dry:'#a8c86a',metal:'#8a90a0',rust:'#6a6a8a',wall:'#b0a894',wallDark:'#6a6458'},
  canyon:{rock:'#b9713f',rock2:'#d89455',wood:'#8a5732',woodDark:'#4e2f1f',plant:'#6f8a3c',dry:'#c9a04a',metal:'#8d8478',rust:'#a4532e',wall:'#c7a074',wallDark:'#7d5a43'},
  ice:{rock:'#3f5f90',rock2:'#6f8fb8',wood:'#7b6a66',woodDark:'#4a3f44',plant:'#244a4e',dry:'#8fa9c4',metal:'#8aa0b8',rust:'#5f7896',wall:'#6f8cae',wallDark:'#44597a'},
  lava:{rock:'#4a2b25',rock2:'#6b3a2c',wood:'#6d3d28',woodDark:'#2d1a14',plant:'#5a3a20',dry:'#b05a20',metal:'#5d4a42',rust:'#8a3a20',wall:'#7a4a38',wallDark:'#3d241d'},
  cave:{rock:'#2f4a35',rock2:'#47694a',wood:'#6b5230',woodDark:'#33261a',plant:'#4f9a42',dry:'#86b84a',metal:'#56665a',rust:'#6a5a2c',wall:'#5a7a58',wallDark:'#28402e'}
};
const cache=new Map();
function geometry(kind,theme){const k=kind+theme;if(!cache.has(k))cache.set(k,mergeGeometries(MAKE[kind](PALETTES[theme])));return cache.get(k)}
/** Instanced props. list: [[x,y,z,scale,rotation]] */
export function props(scene,theme,kind,list,shadow=true){
  if(!list.length)return;
  const im=new THREE.InstancedMesh(geometry(kind,theme),flat,list.length),d=new THREE.Object3D();
  list.forEach(([x,y,z,s=1,a=r()*6.28],i)=>{d.position.set(x,y,z);d.rotation.set(0,a,0);d.scale.setScalar(s);d.updateMatrix();im.setMatrixAt(i,d.matrix)});
  im.castShadow=shadow;im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);return im;
}

/* ---------- moods ---------- */
const MOOD={
  barn:{sky:['#120a06','#2a1a0e','#4a2e16'],fog:'#2a1a0e',hemi:['#ffdcae','#3a2414',.75],sun:['#ffc777',1.7],floor:'#2a1c12'},
  space:{sky:['#02040c','#08142a','#123a4a'],fog:'#0a1a2e',hemi:['#cfe0ff','#2a2a44',.8],sun:['#fff0d0',2.1],floor:'#071020'},
  canyon:{sky:['#7a4a6e','#e9875a','#ffd79a'],fog:'#e3a06a',hemi:['#ffd9b0','#7a4630',.55],sun:['#ffbe73',2.5],floor:'#b9713f'},
  ice:{sky:['#0f2450','#2f62a8','#9cc8f0'],fog:'#3d6ca8',hemi:['#bcd8ff','#22385e',.45],sun:['#d5e8ff',1.05],floor:'#1b4f86'},
  lava:{sky:['#1a0805','#6b1d0c','#ff8a2a'],fog:'#7a2a10',hemi:['#ffb27a','#57200c',.7],sun:['#ffb066',1.7],floor:'#ff6a12'},
  cave:{sky:['#040a06','#0e2214','#2c5a34'],fog:'#12301c',hemi:['#b8ffc0','#0e2414',.62],sun:['#dfffc8',1.35],floor:'#0a1a10'}
};
export function mood(st,name,fog=[45,130]){
  const m=MOOD[name],c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
  m.sky.forEach((col,i)=>g.addColorStop(i/2,col));x.fillStyle=g;x.fillRect(0,0,4,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;st.scene.background?.dispose?.();st.scene.background=t;
  st.scene.fog=new THREE.Fog(m.fog,...fog);
  st.scene.traverse(o=>{if(o.isHemisphereLight){o.color.set(m.hemi[0]);o.groundColor.set(m.hemi[1]);o.intensity=m.hemi[2]}});
  st.sun.color.set(m.sun[0]);st.sun.intensity=m.sun[1];
  return m;
}
/** Ring of props at radius a..b */
export function ring(scene,theme,kind,n,a,b,y,min,max,shadow=false){
  const l=[];for(let i=0;i<n;i++){const g=i/n*6.283+r()*.4,d=a+r()*(b-a);l.push([Math.cos(g)*d,y,Math.sin(g)*d,min+r()*(max-min)])}
  return props(scene,theme,kind,l,shadow);
}

/* ---------- board tiles: carved octagon stones ---------- */
const GLYPH={
  start:x=>{x.fillRect(88,66,10,130);x.beginPath();x.moveTo(98,68);x.lineTo(176,92);x.lineTo(98,122);x.fill()},
  key:x=>{x.beginPath();x.arc(96,128,32,0,7);x.arc(96,128,13,0,7,true);x.fill('evenodd');x.fillRect(122,119,74,18);x.fillRect(164,135,12,26);x.fillRect(186,135,10,20)},
  item:x=>{x.fillRect(74,112,108,78);x.fillRect(66,88,124,28);x.strokeRect(100,62,26,26);x.strokeRect(130,62,26,26)},
  chest:x=>{x.fillRect(64,122,128,62);x.beginPath();x.arc(128,116,64,Math.PI,0);x.fill()},
  shop:x=>{x.beginPath();x.moveTo(62,82);x.lineTo(86,82);x.lineTo(104,150);x.lineTo(174,150);x.lineTo(194,98);x.lineTo(92,98);x.stroke();for(const c of [112,166]){x.beginPath();x.arc(c,178,13,0,7);x.fill()}},
  hazard:x=>{x.beginPath();x.arc(128,112,54,0,7);x.fill();x.fillRect(102,140,52,42);x.globalCompositeOperation='destination-out';for(const c of [106,150]){x.beginPath();x.arc(c,112,15,0,7);x.fill()}x.fillRect(116,160,6,24);x.fillRect(134,160,6,24);x.globalCompositeOperation='source-over'},
  mini:x=>{for(let i=0;i<10;i++){const a=i/10*6.283-1.57,d=i%2?30:72;x.lineTo(128+Math.cos(a)*d,132+Math.sin(a)*d)}x.fill()},
  heal:x=>{x.fillRect(108,66,40,124);x.fillRect(66,108,124,40)},
  plain:x=>{x.beginPath();x.arc(128,128,34,0,7);x.stroke()}
};
export function tileTexture(type,color){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle='#d8c29a';x.fillRect(0,0,256,256);
  for(let i=0;i<700;i++){x.fillStyle=r()<.5?'#c4ab80':'#e8d6b0';x.fillRect(r()*256,r()*256,2+r()*5,2+r()*5)}
  x.strokeStyle=color;x.lineWidth=22;x.beginPath();x.arc(128,128,101,0,7);x.stroke();
  const draw=(fill,o)=>{const g=document.createElement('canvas');g.width=g.height=256;const y=g.getContext('2d');y.fillStyle=y.strokeStyle=fill;y.lineWidth=14;y.lineJoin='round';GLYPH[type](y);x.drawImage(g,0,o)};
  draw('#f7ead0',5);draw(type==='plain'?'#8a7350':'#3a2618',0);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
