import {cards} from './deck.js?v=4'
import {reels} from './reels.js?v=4'
import {roulette} from './roulette.js?v=4'
import {pier} from './pier.js?v=5'
import {bank} from './economy.js?v=3'

export const places=[
 ['poker','Femkort',18.7,2.15,0],
 ['blackjack','Blackjack',18.7,7.85,Math.PI],
 ['roulette','Rulett',24.1,2.15,0],
 ['slots','Havglød',24.1,8.46,Math.PI]
]
export function tables(T,scene,cam,canvas,pos){
 const ray=new T.Raycaster(),pointer=new T.Vector2(),stations=new Map()
 const destination=new T.Vector3(),aim=new T.Vector3(),temp=new T.PerspectiveCamera()
 let current=null,hover=null,clock=0,ratio=0,fov=75,entered=0
 const focus=(x,y,z,a,b,c,f)=>{destination.set(x,y,z);aim.set(a,b,c);fov=f}
 const brass='#d79a49',mahogany='#562920',felt='#095047',ivory='#fff0bf',navy='#11223a'
 const attach=(p,o,x,y,z)=>{p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...a)=>attach(p,new T.Group(),...a)
 function make(p,g,color,x,y,z){
  const m=color?.isMaterial?color:new T.MeshStandardMaterial({color,roughness:color===brass?.26:.64,metalness:color===brass?.45:.04})
  return attach(p,new T.Mesh(g,m),x,y,z)
 }
 function box(p,c,x,y,z,w,h,d){return make(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
 function cylinder(p,c,x,y,z,r,h){return make(p,new T.CylinderGeometry(r,r,h,32),c,x,y,z)}
 function print(p,text,x,y,z,w,h,bg=navy,fg=ivory){
  const cv=document.createElement('canvas');cv.height=112;cv.width=Math.max(96,Math.min(1536,Math.round(w/h*112)))
  const c=cv.getContext('2d'),map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const face=make(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}),x,y,z)
  let prev
  face.userData.write=s=>{
   if(prev===s)return;prev=s;c.clearRect(0,0,cv.width,112)
   if(bg){c.fillStyle=bg;c.fillRect(0,0,cv.width,112)}
   c.textAlign='center';c.textBaseline='middle';c.font='bold 73px Georgia';c.fillStyle=fg;c.fillText(s,cv.width*.5,56,cv.width*.93);map.needsUpdate=true
  }
  face.userData.write(text);return face
 }
 function station(mode){
  const root=group(scene,0,0,0),targets=new Map(),hit=(o,fn)=>targets.set(o,fn)
  const api={root,T,bank,box,cylinder,print,focus,cam,hit,notify:s=>{if(current?.api===api)current.note?.userData.write(s)}}
  return {api,mode,targets,root}
 }
 const chipColors=['#b53632','#1968a2','#087955','#633789']
 function prepare([mode,title,x,z,yaw]){
  const st=station(mode),{root,api}=st,{hit}=api,slot=mode==='slots'
  stations.set(mode,st);root.position.set(x,slot?.1:1.02,z);root.rotation.y=yaw
  if(!slot){
   for(let side of [-1,1]){
    for(let end of [-1,1]){
     cylinder(root,mahogany,side*1.51,-.50,end*.75,.133,.87)
     for(let y of [-.23,-.82])cylinder(root,brass,side*1.51,y,end*.75,.149,.06)
    }
    box(root,mahogany,side*1.91,-.018,0,.12,.16,2.18)
    box(root,brass,side*1.84,.004,0,.021,.02,2.07)
   }
   box(root,mahogany,0,-.123,0,3.85,.2,2.24)
   box(root,brass,0,-.052,0,3.87,.04,2.26)
   box(root,mode==='blackjack'?'#113946':felt,0,-.023,0,3.74,.046,2.1)
   box(root,mahogany,0,-.01,1.072,3.94,.155,.12)
   box(root,brass,0,.003,.606,3.56,.006,.014)
   box(root,navy,0,-.245,1.08,2.38,.36,.13)
   print(root,title.toUpperCase(),0,-.237,1.15,2.25,.29,navy,ivory)
  }else{
   box(root,mahogany,0,.722,.68,2.28,.10,.49)
   box(root,brass,0,.756,.92,2.32,.055,.046)
  }
  const rear=group(root,0,slot?2.30:.185,slot?.65:-1.02);rear.rotation.x=slot?0:-.57
  box(rear,brass,0,0,0,slot?2.34:3.67,.285,.075)
  const sign=print(rear,title,0,0,.041,slot?2.28:3.6,.247,navy,ivory)
  const status=sign.userData.write
  let wager=2,paid=0,chipIndex=0,flash=0,prize=0
  const z0=slot?.738:.821,y0=slot?.775:.013
  function label(msg,xx,width,bg,fg){
   const a=print(root,msg,xx,y0+(slot?.072:.025),z0,width,slot?.151:.199,bg,fg)
   a.rotation.x=slot?-.97:-Math.PI/2;return a
  }
  const money=label('',slot?.725:.959,slot?.688:1.07,navy,'#f2c56f')
  const exit=label('GÅ FRA',slot?-.868:-1.36,slot?.444:.693,'#552623',ivory)
  hit(exit,leave)
  const stacks=[2,4,10,20].map((n,i)=>{
   const xx=(i-1.5)*(slot?.23:.331)-(slot?.116:.229)
   const g=group(root,xx,y0,z0),radius=slot?.103:.138
   const ring=cylinder(g,brass,0,.01,0,radius+.014,.014)
   for(let j=0;j<3;j++){
    cylinder(g,j===1?ivory:chipColors[i],0,.03+j*.017,0,radius,.019)
   }
   const mark=print(g,n,0,.076,0,radius*1.5,radius*1.24,chipColors[i],ivory);mark.rotation.x=-Math.PI/2
   g.traverse(o=>{if(o.isMesh)hit(o,()=>{if(!paid){wager=n;chipIndex=i;flash=clock}})})
   return {g,ring}
  })
  const toss=group(root,0,0,0);toss.visible=false
  const coin=cylinder(toss,brass,0,0,0,.095,.037)
  cylinder(toss,ivory,0,.021,0,.069,.007)
  let motion=-50
  Object.assign(api,{status,stake:()=>wager,pay:()=>{
   if(paid)return 0
   if(!bank.pay(wager)){status('Ikke nok mynter · Velg en lavere innsats');return 0}
   motion=clock;prize=0;paid=wager;coin.material.color.set(chipColors[chipIndex]);return paid
  },settle:(n,label)=>{
   if(!paid)return
   bank.earn(n,n>paid?3:1);paid=0;status(label+'   ·   Utbetalt '+n)
   if(n){motion=clock;prize=n;coin.material.color.set(brass)}
  }})
  status(slot?'HAVGLØD   ·   Velg mynt og trekk spaken':'Velg sjetong   ·   Trykk DEL UT')
  st.game=slot?reels(api):mode==='roulette'?roulette(api):cards(api,mode==='poker')
  st.update=(t,dt)=>{
   st.game.update(t,dt)
   if(current!==st){money.userData.write('◈   HAVLYKTA');return}
   money.userData.write('◈ '+bank.balance()+'   /   '+wager)
   stacks.forEach(({g,ring},i)=>{
    ring.visible=i===chipIndex
    const y=y0+(ring.visible?.037+Math.max(0,.052-(t-flash)*.2):0)
    g.position.y+=(y-g.position.y)*(1-Math.exp(-dt*21))
   })
   const u=Math.min(1,(t-motion)/.52),v=prize?1-u:u
   toss.visible=u<1
   if(toss.visible){
    toss.position.set(stacks[chipIndex].g.position.x*(1-v),y0+.125+.33*Math.sin(u*Math.PI)+v*(slot?.28:0),z0-v*(slot?.22:.58))
    toss.rotation.z=Math.PI*2*u
   }
  }
  st.pose=()=>{
   let d=slot?1:-1
   focus(x,slot?1.68:3.09,z-d*(slot?2.63:1.60),x,slot?1.57:1.03,z-d*(slot?.53:.02),Math.max(slot?54:61,2*Math.atan((slot?.80:1.12)/cam.aspect)*180/Math.PI))
  }
 }
 places.forEach(prepare)
 // Project pointer rays against the actual game pieces, ignoring hidden hands.
 const visible=o=>{while(o){if(!o.visible)return false;o=o.parent}return true}
 function pick(e){
  if(!current||clock-entered<.28)return null
  const b=canvas.getBoundingClientRect()
  pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)
  ray.setFromCamera(pointer,cam)
  return ray.intersectObjects([...current.targets.keys()].filter(visible),false)[0]?.object
 }
 function highlight(obj){
  if(obj===hover)return
  if(hover?.material.emissive)hover.material.emissive.copy(hover.userData.baseGlow)
  hover=obj;canvas.style.cursor=current?(obj?'pointer':'default'):''
  if(obj?.material.emissive){obj.userData.baseGlow=obj.material.emissive.clone();obj.material.emissive.add(new T.Color(0x59442e))}
 }
 canvas.addEventListener('pointermove',e=>{if(current)highlight(pick(e))})
 canvas.addEventListener('pointerdown',e=>{
  if(!current||e.button!==0)return
  e.stopImmediatePropagation();const obj=pick(e);if(obj)current.targets.get(obj)()
 },true)
 function enter(mode){
  if(current)return
  document.exitPointerLock?.()
  if(stations.has(mode)){
   current=stations.get(mode);current.pose()
  }else{
   current=station(mode);const mk=mode==='market',rx=mk?0:-.16,ry=mk?.69:.81,rz=mk?-.58:-.69,rw=mk?2.66:.83;box(current.root,mahogany,rx,ry,rz,rw+.04,mk?.22:.115,.026);current.note=print(current.root,'',rx,ry,rz+.014,rw,mk?.20:.107,navy,ivory);let end=print(current.root,'GÅ FRA',mk?1.13:-.69,mk?.92:.81,rz+.017,mk?.44:.20,mk?.16:.11,'#972c32',ivory);current.api.hit(end,leave);for(const sign of [-1,1])box(current.root,mahogany,rx+sign*rw*.44,ry*.5-(mk?0:.3),rz-.014,.037,ry+(mk?0:.6),.048);current.game=pier(current.api,mode)
   current.update=current.game.update
  }
  document.body.classList.add('playing');canvas.style.cursor='default';entered=clock
 }
 function leave(){
  if(!current)return
  const st=current;current=null;highlight(null);canvas.style.cursor='';document.body.classList.remove('playing')
  if(!stations.has(st.mode)){
   st.game.dispose?.();scene.remove(st.root)
   st.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})
  }
 }
 function frame(t,dt){
  clock=t
  for(let station of stations.values())station.update(t,dt)
  if(current&&!stations.has(current.mode))current.update(t,dt)
  if(current?.pose)current.pose()
  ratio=Math.min(1,Math.max(0,ratio+dt*(current?2.3:-2.8)))
  const blend=ratio*ratio*(3-2*ratio)
  if(ratio){temp.position.copy(destination);temp.lookAt(aim);cam.position.lerp(destination,blend);cam.quaternion.slerp(temp.quaternion,blend)}
  const next=75+(fov-75)*blend
  if(cam.fov!==next){cam.fov=next;cam.updateProjectionMatrix()}
 }
 return {frame,enter,leave,get active(){return current?.mode},press(){current?.game.press?.()}}
}
