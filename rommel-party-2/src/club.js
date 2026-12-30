import * as T from 'three';
// Shared low-poly costume pieces, pivoted at shoulders, hips and neck.
const sphere=new T.SphereGeometry(1,16,12),cone=new T.ConeGeometry(1,1,10),tube=new T.CylinderGeometry(1,1,1,16);
const paints=new Map();
function part(parent,c,x,y,z,w,h,d,geo=sphere){
 if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.58}));
 const m=new T.Mesh(geo,paints.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;parent.add(m);return m
}
function joint(parent,x,y,z){const m=new T.Group();m.position.set(x,y,z);parent.add(m);return m}
export function clubRig(body,k,accent,vip){
 if(vip)accent=["#fac538","#ff4074","#65edff","#57409d","#feb532","#48d7ba","#905bfd","#e88157"][k];
 const fur=['#818096','#ed7836','#ae714b','#fbdb9a','#2c3048','#faf4dd','#936bad','#66b9bb'][k];
 const ink='#20162c',cream='#fff1d6',gold='#ffbc3c';
 const head=joint(body,0,1.46,0),parts={head};
 part(body,ink,0,.81,0,.49,.55,.4);
 part(body,accent,0,.94,.04,.51,.39,.41);
 part(body,cream,0,1.08,.35,.21,.21,.09);
 part(body,gold,0,.88,.45,.048,.048,.025);
 part(head,fur,0,.1,0,.62,.54,.52);
 for(const s of [-1,1]){
  const side=s<0?'L':'R';
  const arm=parts['arm'+side]=joint(body,s*.46,1.1,0);
  const leg=parts['leg'+side]=joint(body,s*.235,.51,0);
  part(leg,ink,0,-.18,0,.153,.24,.15);
  part(leg,fur,0,-.38,.06,.195,.14,.226);
  part(arm,accent,0,-.16,0,.146,.25,.16);
  part(arm,cream,0,-.32,0,.155,.06,.16);
  part(arm,ink,0,-.43,.03,.174,.18,.18);
  part(body,ink,s*.11,1.12,.454,.12,.082,.05).rotation.z=s*.35;
  if(k!==4){
   const point=[1,3,6].includes(k),ear=part(head,k===5?ink:fur,s*.42,.48,0,.195,k===6?.48:point?.45:.21,.155,point?cone:sphere);
   ear.rotation.z=-s*.32;
   part(head,'#de837b',s*.433,.51,.086,.102,point?.24:.122,.085,point?cone:sphere).rotation.z=-s*.32
  }
  const mask=[0,5].includes(k)?ink:cream;
  part(head,mask,s*.247,.129,.415,.278,.214,.096).rotation.z=s*.26;
  part(head,cream,s*.215,.142,.49,.139,.161,.067);
  part(head,ink,s*.203,.139,.545,.082,.116,.042);
  part(head,'#ffffff',s*.203-.02,.19,.584,.026,.032,.013);
  part(head,ink,s*.225,.33,.442,.128,.031,.034).rotation.z=s*(k%2?.26:-.17)
 }
 part(head,k===4?gold:cream,0,-.066,.48,.217,.139,.14);
 if(k!==4)part(head,ink,0,-.013,.611,.09,.061,.047);
 if(k===0||k===2){
  part(head,ink,0,.594,0,.39,.06,.34,tube);
  part(head,k?accent:ink,0,.71,0,.26,.24,.25,tube);
  part(head,gold,0,.656,0,.273,.055,.265,tube)
 }else if(k===5||k===1){
  part(head,gold,0,.615,0,.32,.127,.31,tube);
  for(let i=-2;i<=2;i++)part(head,gold,i*.128,.758,.145,.08,.21,.08,cone)
 }else if(k===7||k===4){
  part(head,accent,0,.497,0,.494,.23,.433);
  part(head,accent,0,.497,.344,.41,.044,.3)
 }
 if(vip){
  for(const s of [-1,1]){
   part(head,gold,s*.216,.145,.62,.208,.145,.048);
   part(head,'#261d47',s*.216,.145,.644,.182,.119,.038);
   part(head,'#91e5ff',s*.216-.038,.18,.68,.075,.018,.01).rotation.z=.55
  }
  part(head,gold,0,.155,.624,.078,.023,.025);
  part(body,gold,0,.705,0,.51,.052,.41,tube)
 }
 return parts
}