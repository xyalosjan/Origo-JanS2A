import {colors} from './chars.js';
import * as T from 'three';
// Swept cross sections: height, horizontal radius, depth, forward offset, lateral offset.
const cache=new Map(),paints=new Map(),ink='#211728',cream='#fff1cd',brass='#efa843';
function form(rows,n=28,steps=3){
 const key=JSON.stringify([rows,n,steps]);if(cache.has(key))return cache.get(key);
 const pos=[],uv=[],faces=[];
 const curve=(j,i,u)=>{
  const v=l=>rows[Math.max(0,Math.min(rows.length-1,l))][j]||0;
  const a=v(i-1),b=v(i),c=v(i+1),d=v(i+2);
  return b+.5*u*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*b-3*c+d-a)))
 };
 const count=(rows.length-1)*steps;
 for(let l=0;l<=count;l++){
  const t=l/steps,i=Math.floor(t),r=[0,1,2,3,4].map(j=>curve(j,i,t-i));
  for(let j=0;j<=n;j++){
   const a=(j/n-.5)*Math.PI*2,k=pos.length/3;
   pos.push(r[4]+Math.max(.001,r[1])*Math.sin(a),r[0],r[3]+Math.max(.001,r[2])*Math.cos(a));uv.push(j/n,l/count);
   if(l&&j)faces.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);geo.computeVertexNormals();
 cache.set(key,geo);return geo
}
const pear=form([[-.37,0,0],[-.32,.32,.34],[-.19,.54,.48],[-.01,.625,.524],[.16,.59,.52],[.345,.55,.47],[.49,.45,.36],[.58,.285,.235],[.62,0,0]],44,4);
const ball=new T.SphereGeometry(1,16,12);
function paint(c){
 if(!paints.has(c)){
  const metallic=c===brass;
  paints.set(c,new T.MeshStandardMaterial({color:c,metalness:metallic?.61:0,roughness:metallic?.26:c===ink?.34:.79,envMapIntensity:.45}))
 }
 return paints.get(c)
}
const furs=['#9398ad','#e5722c','#a55e38','#f4ae56','#25243a','#fff2db','#b797df','#53b893'];
function facePaint(k){
 const key='face'+k;if(paints.has(key))return paints.get(key);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,512);
 gradient.addColorStop(0,furs[k]);gradient.addColorStop(.6,furs[k]);gradient.addColorStop(1,'#352439');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
 function mark(color,d){ctx.fillStyle=color;ctx.fill(new Path2D(d))}
 for(const s of [-1,1]){
  ctx.save();ctx.translate(512,0);ctx.scale(s,1);
  mark(cream,'M-1 279 Q37 249 93 283 Q158 315 239 239 Q181 415 89 423 L-1 443 Z');
  if(k===0||k===5)mark('#272337',k===0?'M-1 246 C35 187 71 202 106 216 Q163 243 243 215 Q205 275 164 282 L190 293 Q105 334 60 300 L-1 271 Z':'M12 248 C24 150 130 192 128 260 C123 344 8 314 12 248');
  if(k===1||k===4||k===6)mark(cream,'M-1 277 Q15 299 19 241 C29 152 112 184 136 256 Q156 317 79 344 L-1 358 Z');
  if(k===3||k===7){
   mark('#85432e','M-1 20 L24 34 Q16 150 -1 191 Z M53 70 L91 54 Q88 130 46 169 Z M178 214 L300 243 L150 259 Z M170 274 L280 314 L143 301 Z')
  }
  ctx.restore()
 }
 for(let i=0;i<36000;i++){ctx.fillStyle=i%2?'#180e2110':'#fffff019';ctx.fillRect(Math.random()*1024,Math.random()*512,1,2)}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshStandardMaterial({map,roughness:.93,envMapIntensity:.3});paints.set(key,mat);return mat
}
function part(parent,color,x,y,z,w=1,h=1,d=1,geo=ball){
 const m=new T.Mesh(geo,color.isMaterial?color:paint(color));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;parent.add(m);return m
}
function joint(o,x,y,z){const p=new T.Group();p.position.set(x,y,z);o.add(p);return p}
function line(o,c,points,r){
 const key=JSON.stringify([points,r]);if(!cache.has(key))cache.set(key,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),14,r,6,false));
 return part(o,c,0,0,0,1,1,1,cache.get(key))
}
export function clubRig(body,k,accent,vip,look){
 if(look)accent=colors[look.tie];
 const fur=furs[k],head=joint(body,0,1.455,0),parts={head,eyes:[],ears:[]};
 const suit=['#322845','#19454a','#52223a','#325686','#254351','#772737','#4d2767','#19414e'][k];
 if(vip)accent=['#fac538','#ff4074','#65edff','#57409d','#feb532','#48d7ba','#905bfd','#e88157'][k];
 const jacket=look?colors[look.suit]:vip?accent:suit;
 part(head,facePaint(k),0,0,0,1,1,1,pear);
 part(body,jacket,0,0,0,1,1,1,form([[.34,0,0],[.4,.366,.308],[.56,.475,.393],[.76,.459,.37],[1.01,.403,.297],[1.109,.325,.251],[1.19,.18,.18],[1.2,0,0]]));
 part(body,cream,0,1.032,.276,.204,.244,.09);
 for(const s of [-1,1]){
  const side=s<0?'L':'R',arm=parts['arm'+side]=joint(body,s*.358,1.043,0),leg=parts['leg'+side]=joint(body,s*.212,.482,0);
  part(leg,ink,0,0,0,1,1,1,form([[-.352,0,0],[-.297,.147,.155],[-.118,.176,.188],[.024,.156,.13],[.12,0,0]],18));
  part(leg,'#291d2a',0,0,0,1,1,1,form([[-.47,0,0,.09],[-.46,.16,.223,.09],[-.395,.202,.278,.085],[-.318,.19,.25,.093],[-.24,.16,.169],[-.21,.115,.13],[-.2,0,0]],22));
  part(leg,'#a9673c',0,-.433,.085,.198,.043,.276);
  part(arm,jacket,0,0,0,1,1,1,form([[-.438,0,0],[-.4,.124,.123,.08,s*.152],[-.28,.138,.145,.02,s*.141],[-.135,.149,.155,0,s*.107],[.032,.139,.143,0,s*.062],[.093,0,0]],18));
  part(arm,cream,s*.157,-.396,.08,.145,.075,.141);
  part(arm,brass,s*.163,-.365,.063,.145,.03,.14);
  // One continuous mitten with a separate opposing thumb.
  const paw=joint(arm,s*.165,-.492,.118);
  part(paw,fur,0,0,0,1,1,1,form([[-.172,0,0,.051],[-.136,.114,.113,.039],[-.059,.152,.153,.021],[.052,.141,.144],[.105,.111,.115],[.127,0,0]],18));
  part(paw,fur,-s*.105,-.005,.115,.085,.111,.071).rotation.z=s*.5;
  line(body,vip?ink:accent,[[s*.27,1.116,.22],[s*.195,.963,.314],[s*.035,.79,.373]],.042);
  part(body,accent,s*.098,1.035,.379,.116,.087,.048).rotation.z=s*.3;
  if(k!==4){
   const tall=k===6,sharp=k===1||k===3||k===7;
   const ear=joint(head,s*.394,.401,-.041);ear.rotation.z=-s*.39;parts.ears.push(ear);
   const profile=sharp?[[-.11,0,0],[0,.202,.133],[.18,.136,.109],[.345,.046,.048],[.371,0,0]]:[[-.135,0,0],[.028,.175,.123],[.189,.19,.109],[.285,.121,.076],[.316,0,0]];
   const shape=form(profile,20);
   part(ear,k===5?ink:fur,0,0,0,1,tall?1.99:1,1,shape);
   part(ear,'#c3696d',0,.024,.052,.661,tall?1.62:.73,.797,shape)
  }
  const eye=joint(head,s*.216,.116,.473);eye.rotation.y=s*.31;parts.eyes.push(eye);
  part(eye,cream,0,0,0,.124,.15,.065);
  part(eye,ink,-s*.009,.006,.044,.103,.133,.05);
  part(eye,k===6?'#6e4c9b':'#88512a',0,-.019,.077,.077,.091,.027);
  part(eye,'#110e21',0,.004,.089,.063,.093,.025);
  part(eye,'#fffcea',-.029,.052,.109,.028,.03,.009);
  part(eye,'#fffcea',.031,-.047,.111,.011,.012,.008);
  line(head,ink,[[s*.107,.302,.477],[s*.19,.344,.448],[s*.298,.33,.392]],.022);
  if(k!==4){
   part(head,cream,s*.078,-.069,.489,.145,.093,.122);
   for(let i=0;i<3;i++)part(head,'#a97358',s*(.122+i*.021),-.058+(i%2)*.034,.601-i*.009,.009,.009,.009)
  }
 }
 line(head,ink,[[-.102,-.14,.527],[0,-.178,.523],[.104,-.128,.527]],.014);
 part(head,k===4?brass:ink,0,-.006,.591,k===4?.193:.108,.068,.071);
 part(body,brass,0,1.035,.42,.046,.054,.032);
 for(const y of [.68,.552])part(body,brass,0,y,.396,.034,.034,.023);
 if(look?look.hat===1:k===0||k===2){
  const hat=joint(head,0,.53,0);hat.rotation.z=k?.2:-.1;
  part(hat,ink,0,0,0,1,1,1,form([[0,0,0],[.015,.47,.39],[.055,.459,.379],[.08,.313,.263],[.288,.319,.293],[.349,.324,.289],[.37,0,0]],32));
  part(hat,accent,0,.139,0,1,1,1,form([[-.058,.318,.28],[0,.322,.289],[.053,.319,.28]],28))
 }else if(look?look.hat===2:k===1||k===5){
  for(let i=-2;i<=2;i++)part(head,brass,i*.113,.637,.085,.079,.191,.066,form([[-.6,.95,.95],[0,.9,.9],[.89,.18,.18],[1,0,0]],10));
  part(head,brass,0,.574,0,.337,.088,.31)
 }else if(look?look.hat===3:k===4||k===7){
  part(head,accent,0,.459,0,.497,.244,.434);part(head,accent,0,.431,.373,.443,.04,.322)
 }
 if(look?.hat===4){
  for(const s of [-1,1]){
   part(head,ink,s*.54,.08,.04,.149,.25,.245);
   part(head,accent,s*.63,.08,.04,.099,.21,.195);
   part(head,brass,s*.718,.08,.04,.02,.1,.1);
  }
  line(head,ink,[[-.57,.07,0],[-.51,.46,0],[0,.66,0],[.51,.46,0],[.57,.07,0]],.058);
 }
 if(vip||look?.glasses){
  for(const s of [-1,1]){
   part(head,brass,s*.214,.124,.598,.2,.143,.04);
   part(head,'#261d47',s*.214,.124,.622,.18,.12,.039);
   part(head,'#91e5ff',s*.214-.038,.159,.659,.073,.015,.01).rotation.z=.55
  }
  part(head,brass,0,.135,.596,.078,.023,.025)
 }
 // Tail silhouettes, head posture and moving ears distinguish the cast at distance.
 const tail=joint(body,0,.53,-.29);
 if(k===6||k===5||k===2)part(tail,k===6?cream:fur,0,0,-.13,.185,.17,.19);
 else if(k===4){
   for(let i=-1;i<=1;i++)part(tail,ink,i*.12,0,-.115,.11,.075,.29).rotation.y=-i*.32;
 }else{
   const thick=k<2;
   for(let i=0;i<6;i++){
     const r=thick?.115+.066*Math.sin(i*.65):.065;
     part(tail,k===1&&i>=4?cream:k!==1&&i%2?ink:fur,0,i*i*.019,-.13-i*.116,r,r,r*1.49).rotation.x=.16*i;
   }
 }
 for(const s of [-1,1]){
   const lapel=part(body,ink,s*.224,.91,.32,.07,.194,.03);lapel.rotation.z=-s*.59;
   const chain=line(body,brass,[[s*.293,.89,.303],[s*.341,.831,.279],[s*.346,.782,.268]],.009);
   part(parts[s<0?'armL':'armR'],brass,s*.287,-.402,.11,.035,.035,.034);
 }
 const brooch=part(body,brass,.29,.886,.333,.046,.052,.034);
 part(body,accent,.29,.895,.358,.028,.034,.021);
 const smile=joint(head,0,-.153,.537);
 part(smile,'#42172e',0,-.017,0,.082,.048,.015);
 part(smile,'#ff9090',0,-.04,.012,.05,.024,.01);
 parts.animate=(actor,dt)=>{
   const t=actor.t,win=actor.mode==='victory',moving=actor.run;
   tail.rotation.y=Math.sin(t*(win?12:4))*(.42+moving*.48);
   tail.rotation.x=Math.sin(t*3)*.13+(actor.air?.55:.06);
   smile.visible=win||actor.air||actor.hitT>0;
   head.rotation.z+=win?Math.sin(t*6)*.13:actor.air?-.08:.036*Math.sin(2*t+k);
   for(let j=0;j<parts.ears.length;j++)parts.ears[j].rotation.x+=actor.hitT>0?.7:actor.air?.45:Math.max(0,Math.sin(t*2.3+j*.2))**18*.18;
 };
 // Collapse ornaments sharing a joint into one instanced draw per finish.
 const joints=[];body.traverse(n=>{if(n.isGroup)joints.push(n)});
 for(const pivot of joints){
   for(const metal of [false,true]){
     const spheres=pivot.children.filter(m=>m.geometry===ball&&(m.material.metalness>0)===metal);
     if(spheres.length<2)continue;
     const batch=new T.InstancedMesh(ball,metal?paint(brass):paint('#ffffff'),spheres.length);
     spheres.forEach((m,i)=>{
       m.updateMatrix();batch.setMatrixAt(i,m.matrix);if(!metal)batch.setColorAt(i,m.material.color);
       pivot.remove(m)
     });
     batch.castShadow=true;pivot.add(batch)
   }
 }
 return parts
}