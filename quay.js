// World units are metres. Static architecture is batched by primitive and surface.
export function harbor(T,scene){
 const {sin,cos,PI}=Math, TAU=2*PI, seats=[],walls=[],batches=new Map(),o=new T.Object3D();
 let seed=38401;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const cube=new T.BoxGeometry(), drum=new T.CylinderGeometry(1,1,1,12), taper=new T.CylinderGeometry(.77,1,1,10),
       cone=new T.ConeGeometry(1,1,8), ball=new T.IcosahedronGeometry(1,0),gem=new T.OctahedronGeometry(),plane=new T.PlaneGeometry();
 const wood=0x814835, oak=0xb67346, dark=0x4a2c2a, gold=0xe8ac55, iron=0x233445, teal=0x19696b, tile=0x25485b,
       ivory=0xffe7b4, sand=0xe4b67b, rose=0xa83440, glass=-0xffcb70, lamp=-0xffefb7, ice=-0x72f7e7, ruby=-0xff536a;
 const tex=new Uint8Array(64*64*4);
 for(let i=0;i<4096;i++){
  const u=(i%64-31.5)/32,v=(Math.floor(i/64)-31.5)/32;
  tex.set([255,255,255,Math.round(255*Math.max(0,1-Math.sqrt(u*u+v*v))**2)],i*4);
 }
 const fade=new T.DataTexture(tex,64,64);fade.needsUpdate=true;fade.magFilter=T.LinearFilter;
 const matte=new T.MeshStandardMaterial({flatShading:true,roughness:.83}),
       glow=new T.MeshBasicMaterial(),shade=new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false,opacity:.66}),
       gloss=new T.MeshStandardMaterial({flatShading:true,roughness:.24,metalness:.14});
 function put(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=c<0?glow:matte){
  const k=geo.id+'/'+m.id;
  if(!batches.has(k))batches.set(k,{geo,m,list:[]});
  o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,d);o.updateMatrix();
  batches.get(k).list.push([o.matrix.clone(),Math.abs(c)])
 }
 const B=(...a)=>put(cube,...a), C=(c,x,y,z,r,h)=>put(drum,c,x,y,z,r,h,r),
       shadow=(x,z,w,d,y=.052)=>put(plane,0x150c21,x,y,z,w,d,1,-PI/2,0,0,shade);
 function wall(x,z,w,d){walls.push([x,z,w*.5+.25,d*.5+.25])}
 function rod(c,x,y,z,X,Y,Z,r=.04){
  const dx=X-x,dy=Y-y,dz=Z-z;
  B(c,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,r,Math.hypot(dx,dy,dz),-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz))
 }
 function lantern(x,y,z,s=1){
  C(iron,x,y-.235*s,z,.23*s,.075*s);C(glass,x,y,z,.157*s,.42*s);C(iron,x,y+.23*s,z,.21*s,.075*s);
  put(cone,gold,x,y+.36*s,z,.26*s,.23*s,.26*s);
  for(let a=0;a<4;a++)B(iron,x+.155*s*sin(a*PI/2),y,z+.155*s*cos(a*PI/2),.022*s,.44*s,.022*s)
 }
 function post(x,z){
  wall(x,z,.25,.25);shadow(x,z,2,2);C(wood,x,1.55,z,.112,3.1);C(iron,x,.25,z,.205,.5);C(gold,x,.52,z,.17,.08);
  C(iron,x,3,z,.18,.3);lantern(x,3.46,z,1.3)
 }
 function barrel(x,z,s=1){
  C(wood,x,.44*s,z,.38*s,.88*s);C(oak,x,.89*s,z,.36*s,.034*s);
  for(let y of [.09,.69,.84])C(iron,x,y*s,z,.393*s,.06*s);shadow(x,z,s*2,s*2);wall(x,z,.66*s,.66*s)
 }
 function pine(x,z,h,base=0){
  C(dark,x,base+h*.23,z,h*.05,h*.46);for(let i=0;i<3;i++)put(cone,[0x1b4c4d,0x206565,0x3b8071][i],x,base+h*(.43+.18*i),z,h*(.25-.05*i),h*.47,h*(.25-.05*i))
 }
 // Quay with interlocking sandstone tiles, granite edging and timber boardwalk.
 B(0x746762,0,-.58,0,64.35,1,32.28);
 for(let j=0;j<32;j++)for(let i=0;i<32;i++){
  let x=-31+2*i,z=j-15.5;
  const path=Math.abs(x)<4||z< -5||Math.abs(z-5)<2;
  const tones=path?[0xceb397,0xd9bfa1,0xe0c29c,0xd4b293]:[0xbba184,0xb79b83,0xc7ac91,0xba9b7d];
  B(tones[Math.floor(rnd()*4)],x,-.066,z,1.987,.132,.99)
 }
 for(const sign of [-1,1]){
  B(oak,4*sign,.004,0,.14,.008,32);B(ivory,3.84*sign,.004,0,.055,.008,32);
  for(let i=0;i<14;i++){let x=sign*(4.18+2*i);B(0xb49680,x,-.3,16.03,1.98,.85,.39);
   if(i%2===0){C(wood,x,.18,16,.146,1.62);C(iron,x,.93,16,.156,.12);wall(x,16,.18,.18)}
   if(i<12&&i%2===0)for(let k=0;k<4;k++)rod(dark,x+k*sign,.78-.22*sin(k*PI/4),16,x+(k+1)*sign,.78-.22*sin((k+1)*PI/4),16,.058)
  }
  for(let j=0;j<16;j++)if(sign<0||j<7||j>13)B(tile,32*sign,.19,j*2-15,.41,.52,1.96);
  for(let j=-1;j<=3;j++){if(j!==1)post(sign*4,j*4.53)}
  for(let j=0;j<8;j++){let z=-13+j*4,shift=sign>0&&z>=-1&&z<=11?11:0;pine(sign*32.85+shift,z,3+rnd()*4,-.4);put(ball,tile,sign*32.5+shift,-.45,z,2,1.15,2.6)}
 }
 B(0x675c5a,0,.28,-16,64,.56,.56);B(sand,0,.59,-16,64,.11,.66);
 for(let n=0;n<35;n++){let x=n*2-34;put(ball,tile,x,-1,-19,4,2,4);pine(x,-18-rnd()*4,3+rnd()*6)}
 function festival(x1,x2,z,h){
  const y=t=>h-.81*sin(t*PI);
  for(let j=0;j<16;j++){let t=j/16,u=(j+1)/16,x=x1+(x2-x1)*t;
   rod(iron,x,y(t),z,x1+(x2-x1)*u,y(u),z,.026);
   if(j%2)put(ball,lamp,x,y(t)-.084,z,.085,.115,.085)
  }
 }
 for(let j of [-1,3])festival(-4,4,j*4.53,3.1);
 for(let sign of [-1,1])festival(4*sign,15*sign,0,3.9);
 // Tables and chairs are also the interaction anchors.
 function stool(x,z,yaw){
  seats.push({x,z,yaw});C(dark,x,.06,z,.32,.1);C(gold,x,.29,z,.091,.45);C(wood,x,.51,z,.37,.14);C(rose,x,.603,z,.35,.074);
  shadow(x,z,1.6,1.6,.106)
 }
 function table(x,z,casino){
  wall(x,z,1.98,1.98);shadow(x,z,4.5,4.1,.106);
  C(dark,x,.16,z,.57,.23);C(wood,x,.57,z,.27,.72);C(gold,x,.73,z,.32,.1);C(dark,x,.936,z,1.17,.172);
  C(gold,x,1.022,z,1.1,.038);C(casino?teal:oak,x,1.052,z,1.047,.035);
  for(let i=0;i<4;i++){
   let a=PI/4+i*PI/2,s=sin(a),c=cos(a);
   stool(x+s*1.62,z+c*1.62,a);
   if(casino){
    for(let j=0;j<2;j++){let X=x+s*.68+c*j*.165,Z=z+c*.68-s*j*.165;
     B(ivory,X,1.08,Z,.149,.012,.23,0,a);B(j?rose:iron,X,1.091,Z,.06,.008,.06,0,a+PI/4)}
    for(let j=0;j<=i+1;j++)C(j%2?ivory:rose,x+s*.82-c*.25,1.09+.034*j,z+c*.82+s*.25,.071,.033)
   }else{C(iron,x+s*.73,1.18,z+c*.73,.092,.216);C(ivory,x+s*.73,1.294,z+c*.73,.088,.02)}
  }
  if(!casino)lantern(x,1.28,z,.78)
 }
 function cabin(sign){
  const X=21*sign,F=15*sign,back=27*sign,casino=sign>0,roof=casino?tile:0x723c3b,neon=casino?ruby:ice;
  const wallColor=casino?0x384753:0xb87946;
  B(dark,X,.038,5,12,.076,10);
  for(let i=0;i<24;i++)B(i%3===1?0x9c603e:wood,X-5.75+i*.5,.08,5,.493,.04,10,0,0,0,gloss);
  B(rose,X,.103,5,11,.005,2.42);for(let j of [-1,1])B(gold,X,.107,5+j*1.09,11,.005,.051);
  for(let z of [0,10]){B(wallColor,X,2.1,z,12,.27+4,.31);wall(X,z,12,.31)}
  if(casino){
   for(let z of [1.7,8.3]){
    B(wallColor,back,2.1,z,.35,4.2,3.4);wall(back,z,.35,3.4)
    B(gold,back,1.7,z<5?3.36:6.64,.42,3.4,.09)
   }
   B(wood,back,3.8,5,.39,.85,3.2)
   B(gold,back,3.37,5,.42,.07,3.28)
  }else{B(wallColor,back,2.1,5,.35,4.2,10);wall(back,5,.35,10);}
  for(let z of [1.7,8.3]){
   wall(F,z,.35,3.4);B(wallColor,F,2.06,z,.35,4.12,3.4);
   for(let side of [-1,1]){
    B(dark,F+side*.19,2,z,.09,1.87,2.3);B(glass,F+side*.245,2,z,.035,1.64,2.04);
    for(let j of [-1,1])B(dark,F+side*.28,2,z+j*.36,.06,1.66,.072);
    B(dark,F+side*.28,2,z,.06,.085,2.1);B(oak,F+side*.3,1.06,z,.25,.1,2.44)
   }
  }
  B(dark,F,3.78,5,.35,1.05,3.35);
  for(let x of [F,back])for(let z of [0,3.4,6.6,10]){B(dark,x,2.15,z,.43,4.3,.37);B(gold,x,.37,z,.48,.12,.42)}
  for(let z of [0,10]){
   for(let x of [-4,-2,0,2,4])B(dark,X+x,2.1,z,.22,4.2,.53);
   for(let y of [.27,1.1,3.84])B(wood,X,y,z,12,.19,.49)
  }
  for(let side of [-1,1]){
   B(roof,X,5.36,5+side*2.74,13.42,.22,6.2,side*.45);
   for(let j=0;j<10;j++)B(j%2?tile:roof,X,6.82-j*.266,5+side*(.21+j*.55),13.55,.15,.668,side*.45);
   for(let x of [X-6.73,X+6.73])B(oak,x,5.36,5+side*2.74,.22,.29,6.24,side*.45)
  }
  for(let y=0;y<15;y++)for(let x of [F,back])B(wood,x,4.19+y*.17,5,.31,.18,10-y*.66);
  for(let x of [-5,-2,2,5]){
   B(dark,X+x,3.95,5,.27,.27,10);B(iron,X+x,3.55,5,.032,.75,.032);lantern(X+x,2.97,5);
  }
  B(gold,X,6.97,5,13.73,.19,.24);B(dark,X+sign*3.5,6.12,7.4,1,3.2,1);B(iron,X+sign*3.5,7.62,7.4,1.21,.23,1.21);
  // Illuminated faceted emblems, mug and playing cards, without lettering.
  B(dark,F-sign*.36,4.52,5,.27,1.97,3.16);B(neon,F-sign*.51,4.52,5,.06,1.81,3);
  B(iron,F-sign*.56,4.52,5,.06,1.68,2.88);
  if(casino){for(let j=-1;j<=1;j++){B(ivory,F-sign*(.67-Math.abs(j)*.04),4.5,5+j*.68,.04,1.12,.73,-j*.19);B(j?rose:iron,F-sign*.72,4.5,5+j*.68,.04,.33,.33,PI/4)}}
  else {B(gold,F+.69,4.41,5,.083,1,.94);B(lamp,F+.69,4.96,5,.083,.22,1.08);for(let j of [-1,1])B(gold,F+.69,4.42+j*.26,5.64,.08,.1,.4);B(gold,F+.69,4.42,5.82,.08,.61,.1)}
  for(let z of [3.4,6.6]){lantern(F-sign*.49,2.55,z);B(iron,F-sign*.31,2.27,z,.48,.09,.31)}
  if(casino){
   for(const [x,z] of [[18.7,2.15],[18.7,7.85],[24.1,2.15]]){wall(x,z,3.95,2.26);shadow(x,z,5.5,3.6,.11)}
   wall(24.1,8.46,2.48,1.81);shadow(24.1,8.46,3,2.5,.11);
   for(const x of [18.7,24.1])for(const z of [2.15,7.85]){B(iron,x,3.63,z,.038,1.05,.038);lantern(x,3.04,z,.93)}
  }
  else {
   for(let z of [2.6,7.4])table(-20,z,false);
   B(dark,-25,.65,5,1,1.22,7.55);B(oak,-25,1.29,5,1.26,.14,7.7);wall(-25,5,1.24,7.7);
   for(let y of [1.75,2.47]){
    B(dark,-26.55,y,5,.62,.095,7.9);
    for(let j=0;j<17;j++){let z=1.35+j*.446,c=[teal,0x40624c,rose][j%3];C(c,-26.53,y+.225,z,.11,.34);C(c,-26.53,y+.445,z,.055,.14);C(sand,-26.53,y+.23,z,.114,.13)}
   }
   for(let j=0;j<4;j++)stool(-23.83,2.6+j*1.6,PI/2)
  }
  for(let z of [1.25,8.75])barrel(F-sign*.8,z,1.18)
 }
 cabin(-1);cabin(1);
 // Market, striped awnings, crates and hanging catch.
 function stall(z,c,fish){
  const x=-10.65;wall(x,z,1.85,3.83);shadow(x,z,5,6);
  B(wood,x,.54,z,1.81,1.08,3.74);B(oak,x,1.1,z,2,.13,3.85);
  for(let j of [-1,1])for(let k of [-1,1])B(dark,x+j*.78,1.85,z+k*1.8,.13,3.70,.13);
  for(let j=0;j<9;j++){
   const tone=j%2?ivory:c,Z=z+(j-4)*.47;
   B(tone,x,3.97,Z,2.77,.11,.47,0,0,-.18);B(tone,x+1.34,3.53,Z,.1,.38,.47);
   put(cone,tone,x+1.34,3.29,Z,.051,.15,.23,0,0,PI)
  }
  for(let j=-1;j<=1;j++){
   const Z=z+j*1.13;
   B(dark,x+.16,1.21,Z,1.36,.1,1.05);
   for(let k of [-1,1]){B(sand,x+.16,1.29,Z+k*.49,1.36,.16,.08);B(oak,x+.16+k*.64,1.29,Z,.08,.16,.94)}
   for(let i=-1;i<=1;i++){
    if(fish){
     put(ball,[0x51b5ad,0xea9885,0x74a1b8][j+1],x+.18,1.36,Z+.27*i,.4,.121,.127);
     put(cone,teal,x-.22,1.36,Z+.27*i,.15,.23,.11,0,0,-PI/2);
     C(iron,x+.415,1.451,Z+.27*i,.023,.014)
    }else for(let k=-1;k<=1;k++)put(ball,[0xef8b32,0xbcd769,0xdc5743][j+1],x+.19+k*.36,1.4,Z+.315*i,.17,.16,.152)
   }
  }
  lantern(x+.93,2.1,z+1.8,.7)
 }
 stall(7.95,teal,true);stall(12.42,rose,false);barrel(-9.6,14.82);
 wall(-10.6,2.45,.31,3.06);
 for(let z of [1.05,3.85])B(wood,-10.6,1.36,z,.19,2.72,.18);
 B(dark,-10.6,1.65,2.45,.21,1.72,3.2);B(oak,-10.46,1.65,2.45,.1,1.43,2.93);
 for(let i=0;i<4;i++){let y=1.47+rnd()*.36,z=1.41+i*.685;B(ivory,-10.36,y,z,.026,.74,.5,(rnd()-.5)*.3);C(rose,-10.32,y+.27,z,.04,.07)}
 // Campfire ring and benches.
 wall(10,9,1.63,1.63);shadow(10,9,6,6);C(dark,10,.046,9,.85,.09);
 for(let i=0;i<14;i++)put(ball,i%2?tile:iron,10+.85*sin(i*TAU/14),.13,9+.85*cos(i*TAU/14),.26,.23,.22);
 for(let i=0;i<4;i++){
  const a=i*PI/2,s=sin(a),c=cos(a),x=10+2*s,z=9+2*c;
  seats.push({x,z,yaw:a});wall(x,z,.5+1.88*Math.abs(c),.5+1.88*Math.abs(s));shadow(x,z,3.5,3.5);
  for(let j of [-1,1]){
   B(oak,x+.155*s*j,.54,z+.155*c*j,2.42,.15,.29,0,a);B(wood,x+.9*c*j,.23,z-.9*s*j,.26,.46,.58,0,a)
  }
  rod(wood,10+.68*s,.2,9+.68*c,10-.17*s,.85,9-.17*c,.21)
 }
 const fire=new T.PointLight(0xff8534,5,6,2);fire.position.set(10,1,9);scene.add(fire);
 const flames=Array.from({length:8},(_,j)=>{
  let m=new T.Mesh(gem,new T.MeshBasicMaterial({color:j%2?0xff7626:0xffdf75}));m.position.set(10+.36*sin(j*PI/4),.61,9+.36*cos(j*PI/4));scene.add(m);return m
 });
 // Wooden jetty, rope, tackle and fishing gear.
 for(let i=0;i<31;i++){
  const z=16.16+i*.323;
  B([oak,0xa56442,0xc98954][i%3],0,-.077,z,6,.154,.313);
  for(let x of [-2.48,2.48])C(iron,x,.003,z,.024,.008)
 }
 for(let side of [-1,1]){
  const x=side*2.81;
  B(dark,x,-.23,21,.29,.31,10.12);
  for(let j=0;j<=3;j++){
   const z=16.2+j*3.18;wall(x,z,.23,.23);C(wood,x,.023,z,.165,1.94);C(sand,x,.99,z,.17,.04);
   for(let i=0;i<3;i++)C(gold,x,.65+i*.046,z,.18,.04);
   if(j===0||j===3)lantern(x,1.26,z,.94);
   else for(let k=0;k<6;k++)rod(oak,x,.68-.21*sin(k*PI/6),z+k*.53,x,.68-.21*sin((k+1)*PI/6),z+(k+1)*.53,.035)
  }
  barrel(x*.8,17.3,1.05);
  for(let j=0;j<2;j++){
   let X=x*.82,z=23.1+j*.74;rod(wood,X,.09,z,X+side*1.55,2.23,z+.68,.054);
   rod(iron,X+side*1.55,2.23,z+.68,X+side*2.33,-.47,z+1.46,.009);
   put(ball,ruby,X+side*2.28,-.43,z+1.43,.079,.14,.079)
  }
 }
 for(let i=0;i<9;i++){
  rod(sand,-2.81,.09,19.38+.34*i,-2.81,.63,19.78+.34*i,.019);
  rod(sand,-2.81,.09,19.78+.34*i,-2.81,.63,19.38+.34*i,.019)
 }
 C(iron,2,.21,21,.281,.42);C(gold,2,.418,21,.287,.035);C(teal,2,.44,21,.247,.016);
 for(let j=0;j<10;j++)rod(iron,2+.265*cos(j*PI/10),.4+.25*sin(j*PI/10),21,2+.265*cos((j+1)*PI/10),.4+.25*sin((j+1)*PI/10),21,.023);
 // Far lighthouse and sail silhouettes.
 put(ball,tile,27,-.97,43,6,2.19,5);put(ball,0x4e896c,27,.4,43,5,.97,4);
 for(let j=0;j<4;j++)C(j%2?rose:ivory,27,2+j*1.87,43,1.61-j*.13,1.9);
 C(iron,27,8.66,43,1.81,.34);C(lamp,27,9.61,43,.95,1.68);put(cone,rose,27,11.28,43,1.71,1.79,1.71);
 for(let j=0;j<6;j++)B(iron,27+sin(j*PI/3),9.61,43+cos(j*PI/3),.13,1.72,.13);
 for(let [x,z,s] of [[-11,36,1],[6,49,.7],[-28,26,.8]]){
  put(taper,wood,x,-.03,z,3.3*s,1.35*s,1.21*s,0,0,PI);
  B(dark,x,3.68*s,z,.093,7.65*s,.094);
  for(let k of [-1,1]){
   const sail=new T.BufferGeometry();
   sail.setAttribute('position',new T.Float32BufferAttribute([x+k*.09,1*s,z,x+k*2.54*s,1.35*s,z,x+k*.09,(k===1?7:5.9)*s,z],3));sail.computeVertexNormals();
   scene.add(new T.Mesh(sail,new T.MeshStandardMaterial({side:T.DoubleSide,color:k===1?ivory:rose})))
  }
 }
 for(const {geo,m,list} of batches.values()){
  let mesh=new T.InstancedMesh(geo,m,list.length);
  list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))});
  mesh.castShadow=m===matte||m===gloss;mesh.receiveShadow=mesh.castShadow;scene.add(mesh)
 }
 const sea=new T.Mesh(new T.PlaneGeometry(230,230),new T.MeshStandardMaterial({color:0x24858a,roughness:.27,metalness:.16}));
 sea.rotation.x=-PI/2;sea.position.y=-.48;sea.receiveShadow=true;scene.add(sea);
 const reflections=new T.InstancedMesh(plane,glow,650);
 let ripples=Array.from({length:650},(_,i)=>{
  const x=(rnd()-.5)*72,z=16+rnd()*44;
  reflections.setColorAt(i,new T.Color(Math.abs(x-10)<3+rnd()*2?0xffd48f:i%3?0x49acaa:0x81ded1));
  return {x,z,w:.13+rnd()*1.31}
 });
 reflections.frustumCulled=false;scene.add(reflections);
 let last=-1;
 function animate(t){
  fire.intensity=5+sin(t*14)+sin(t*8);flames.forEach((m,i)=>{m.scale.set(.205,.46+sin(t*9+i)*.18,.17);m.rotation.z=sin(t*4+i)*.23});
  if(t-last<.04)return;last=t;
  ripples.forEach(({x,z,w},i)=>{o.position.set(x+.22*cos(t+i),-.467,z+.072*sin(t+i));o.scale.set(w*(.61+.43*sin(t*1.64+i)),.06,1);o.rotation.set(-PI/2,0,0);o.updateMatrix();reflections.setMatrixAt(i,o.matrix)});
  reflections.instanceMatrix.needsUpdate=true
 }
 return {animate,seats,solid:(x,z)=>walls.some(([X,Z,w,d])=>Math.abs(x-X)<w&&Math.abs(z-Z)<d)}
}

