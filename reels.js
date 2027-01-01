// Havglød. The centre three reels may substitute lighthouses.
// The first ordinary symbol defines the line. Awards include the stake.
const awards=[[1,2,5],[1,3,6],[1,3,7],[2,4,8],[2,4,10],[2,5,12],[3,6,15]]
const lines=[[0,0,0,0,0],[1,1,1,1,1],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2]]
const inks=['#1685ac','#14856a','#8b57a6','#d8722c','#315198','#bb2a59','#9e1534','#ffd562','#ffcf66','#ffb248']
const shapes=[
 'M12 44Q31 21 50 44T88 44M12 65Q31 42 50 65T88 65',
 'M14 53Q38 18 72 48L87 35V71L72 58Q38 88 14 53ZM34 52H35',
 'M50 36A11 11 0 1 0 49.99 36M50 36V86M30 46H70M16 56Q50 111 84 56M16 67V56H27M73 56H84V67',
 'M12 65H88L71 83H29ZM48 14V54H17ZM59 27V54H82Z',
 'M24 25H76L91 44L50 86L9 44ZM9 44H91M50 25L32 44L50 86L68 44Z',
 'M18 35L36 52L50 22L64 52L82 35L74 71H26ZM30 82H70',
 'M50 12L61 38L90 40L68 59L75 87L50 72L25 87L32 59L10 40L39 38Z',
 'M50 14A31 31 0 1 1 49.99 14ZM66 26L55 51L32 63L45 39Z',
 'M34 61L39 33H61L66 61ZM34 32L50 17L66 32ZM30 43L13 49M70 43L87 49',
 'M34 61L39 33H61L66 61ZM34 32L50 17L66 32ZM30 43L13 49M70 43L87 49'
]
function draw(held,bonus){
 const cells=Array.from({length:15},(_,i)=>{
  if(held[i])return held[i]
  const n=Math.random()
  if(n<.037)return 7
  if(i>=3&&i<12&&n<.079)return Math.random()<.2?9:8
  return Math.floor(Math.random()*7)
 })
 const wins=[]
 for(const line of lines){
  const first=cells[line[0]]
  if(first===7)continue
  let mul=1,k=1
  for(;k<5;k++){
   const symbol=cells[3*k+line[k]]
   if(symbol>=8)mul*=symbol-6
   else if(symbol!==first)break
  }
  if(k>=3)wins.push({ids:line.slice(0,k).map((row,j)=>3*j+row),value:mul*awards[first][k-3]})
 }
 const trigger=!bonus&&cells.filter(v=>v===7).length>=3
 const locks=bonus?cells.map(v=>v>=8?v:0):[]
 return {cells,trigger,locks,wins,total:wins.reduce((sum,w)=>sum+w.value,0)}
}

export function reels({T,root,box,cylinder,print,hit,pay,settle,status}){
 const gold=0xe0aa54,ink=0x122834,rim=0x90472c,red=0xac3242,teal=0x096060
 const B=(...args)=>box(root,...args)
 const PI=Math.PI,step=PI/6,centres=[-.78,-.42,-.06,.3,.66]
 const panel=(parent,map,x,y,z,w,h)=>{
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
  face.position.set(x,y,z);parent.add(face);return face
 }
 function texture(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 function paint(c,v,x,y,w,h){
  c.save();c.translate(x,y);c.scale(w/100,h/100)
  c.fillStyle=v===7?'#284875':v>7?'#7f1630':'#fff1cd';c.fillRect(0,0,100,100)
  c.strokeStyle=v>6?'#ffdb74':'#d5a75e';c.lineWidth=2;c.strokeRect(2,2,96,96)
  c.strokeStyle=inks[v];c.lineJoin='round';c.lineCap='round';c.lineWidth=v>6?5:7
  c.stroke(new Path2D(shapes[v]))
  if(v>6){
   c.fillStyle='#fff4ac';c.textAlign='center';c.font='900 22px sans-serif'
   c.fillText(v===7?'BONUS':(v-6)+'×',50,91)
  }
  c.restore()
 }
 // Art deco casing, plinth, copper rails and an inset backlit paytable.
 B(ink,-.06,1.06,-.11,2.06,2.12,.7)
 B(teal,-.06,.54,.23,1.96,.97,.32)
 B(rim,-.06,.09,.005,2.14,.18,.92)
 B(gold,-.06,.19,.005,2.1,.038,.86)
 B(gold,-.06,2.14,.01,2.16,.065,.96)
 for(const s of [-1,1]){
  B(rim,-.06+s*1.015,1.17,.31,.095,1.89,.36)
  B(gold,-.06+s*1.015,1.17,.5,.033,1.89,.025)
  B(red,-.06+s*.957,1.49,.422,.075,.71,.19)
  const arrow=new T.Mesh(new T.ConeGeometry(.05,.085,4),new T.MeshBasicMaterial({color:0xffeb9b}))
  root.add(arrow);arrow.position.set(-.06+s*.947,1.49,.543);arrow.rotation.z=s*PI/2
 }
 B(ink,-.06,1.49,.01,1.96,.79,.12)
 for(const y of [1.13,1.85])B(gold,-.06,y,.44,1.94,.043,.16)
 for(let i=0;i<6;i++)B(gold,-.96+.36*i,1.49,.423,.019,.702,.112)
 B(ink,-.06,1.99,.384,1.95,.245,.226)
 const legend=texture(1536,192),ctx=legend.image.getContext('2d')
 ctx.fillStyle='#132637';ctx.fillRect(0,0,1536,192);ctx.fillStyle='#ffe1a0';ctx.font='bold 34px Georgia'
 ctx.fillText('HAVGLØD    •    5 LINJER    •    TRE, FIRE ELLER FEM FRA VENSTRE',31,42)
 for(let i=0;i<7;i++){
  let x=23+i*212;paint(ctx,i,x,74,80,80);ctx.font='bold 30px sans-serif';ctx.fillText(awards[i].join('/'),x+89,126)
 }
 panel(root,legend,-.06,1.99,.5,1.9,.234)
 B(teal,-.06,.985,.352,1.94,.25,.23)
 print(root,'3 kompass  =  6 frispinn',-.254,1.043,.473,1.42,.105,'#14343a','#ffdd89')
 print(root,'Fyr erstatter og låses i bonus',-.254,.934,.473,1.42,.094,'#14343a','#fff1cc')
 // Each drum carries a single continuous texture around its horizontal axle.
 const drums=[],locks=[],rings=[],bulbs=[]
 const drumY=1.49
 for(let k=0;k<5;k++){
  const x=centres[k],map=texture(256,256*12),c=map.image.getContext('2d')
  for(let j=0;j<12;j++)paint(c,(j+k*3)%8,0,(11-j)*256,256,256)
  const verts=[],uv=[],idx=[]
  for(let j=0;j<=96;j++){
   const angle=j*PI/48-step/2
   for(const s of [-1,1]){
    verts.push(s*.169,.449*Math.sin(angle),.449*Math.cos(angle));uv.push((s+1)/2,j/96)
   }
   if(j<96){const n=2*j;idx.push(n,n+1,n+2,n+1,n+3,n+2)}
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  const drum=new T.Mesh(geo,new T.MeshBasicMaterial({map,toneMapped:false}))
  root.add(drum);drum.position.set(x,drumY,.035);drums.push({mesh:drum,map,c,start:0})
  for(let row=0;row<3;row++){
   const y=drumY+(1-row)*.219
   const plate=texture(160,160)
   const lock=panel(root,plate,x,y,.499,.332,.21);lock.visible=false
   locks.push(lock)
   const light=new T.Mesh(new T.BoxGeometry(.31,.014,.013),new T.MeshBasicMaterial({color:0xffcd58}))
   root.add(light);light.position.set(x,y-.094,.512);light.visible=false;rings.push(light)
  }
 }
 const globe=new T.SphereGeometry(.019,9,7)
 for(let j=0;j<17;j++){
  const bulb=new T.Mesh(globe,new T.MeshBasicMaterial({color:0xffcd60}))
  bulb.position.set(-.94+j*.11,2.14,.502);root.add(bulb);bulbs.push(bulb)
 }
 // An actual hinged arm and a brass coin throat share the same one-shot action.
 const arm=new T.Group();arm.position.set(1.085,1.17,.308);root.add(arm)
 const hinge=cylinder(root,gold,1.033,1.17,.308,.109,.177);hinge.rotation.z=PI/2
 const shaft=cylinder(arm,gold,0,.234,0,.026,.47)
 const knob=new T.Mesh(new T.SphereGeometry(.099,22,14),new T.MeshStandardMaterial({color:red,roughness:.23}))
 arm.add(knob);knob.position.y=.493
 const bezel=B(gold,.695,.991,.488,.302,.193,.068)
 const slot=B(ink,.695,.99,.525,.2,.036,.015)
 const token=cylinder(root,gold,.695,.99,.6,.075,.016);token.visible=false
 let round=null,dead=false,clock=0,held=[],result=null,after=0
 function begin(){
  result=draw(held,round.free)
  round.elapsed=0;round.landed=false
  for(let i=0;i<15;i++){
   rings[i].visible=false
   const plate=locks[i];plate.visible=!!held[i]
   if(held[i]){
    const t=plate.material.map;paint(t.image.getContext('2d'),held[i],0,0,160,160);t.needsUpdate=true
   }
  }
  drums.forEach(({mesh,map,c},k)=>{
   const start=Math.round(mesh.rotation.x/step)%12
   drums[k].start=start*step
   for(let row=0;row<3;row++){
    let j=(start+7-row)%12
    paint(c,result.cells[k*3+row],0,(11-j)*256,256,256)
   }
   map.needsUpdate=true
  })
  status(round.free?'Frispinn '+round.free+'/6   ·   '+round.paid+' mynter':'Havglød   ·   '+round.bet+' mynter')
 }
 function press(){
  if(dead||round)return
  const bet=pay()
  if(!bet)return
  held=[];round={bet,free:0,paid:0};begin()
 }
 for(const target of [shaft,knob,hinge,bezel,slot])hit(target,press)
 function land(){
  round.landed=true;round.paid+=result.total*round.bet;held=result.locks
  for(const line of result.wins)for(const id of line.ids)rings[id].visible=true
  if(result.trigger)result.cells.forEach((symbol,i)=>{if(symbol===7)rings[i].visible=true})
  if(result.trigger)status('Tre kompass   ·   6 frispinn!')
  else if(round.free)status('Bonus '+round.free+'/6   ·   '+round.paid+' mynter')
 }
 function finish(){
  const {paid,free}=round;round=null;after=clock+2.1
  settle(paid,free?'Frispinn ferdig':paid?'Havglød':'Ingen treff')
 }
 function update(t,dt){
  if(dead)return
  clock=t
  bulbs.forEach((b,i)=>b.material.color.setHex(round&&round.free?0x7bffdd:(Math.floor(t*7)+i)%4?0xffd569:0xff8b56))
  if(!round){if(t>after)rings.forEach(r=>r.visible=false);return}
  const s=round.elapsed+=dt,lead=round.free?0:.32
  arm.rotation.x=round.free?0:Math.sin(PI*Math.min(1,s/.62))*1.26
  token.visible=!round.free&&s<lead
  token.position.z=.78-s*.97
  drums.forEach((d,k)=>{
   const u=Math.max(0,Math.min(1,(s-lead)/(1.03+k*.24)))
   const eased=u*u*(3-2*u)
   d.mesh.rotation.x=d.start+step*(18+k*12)*eased
  })
  if(s>=lead+2&&!round.landed){
   land()
   if(!result.trigger&&(!round.free||round.free===6)){finish();return}
  }
  if(round.landed&&s>=lead+(result.trigger?3.5:2.96)){round.free++;begin()}
 }
 function dispose(){
  dead=true
  if(!round)return
  if(!round.landed)land()
  if(result.trigger||round.free)while(round.free<6){
   round.free++;result=draw(held,true);held=result.locks;round.paid+=result.total*round.bet
  }
  finish()
 }
 return {update,dispose,press}
}
