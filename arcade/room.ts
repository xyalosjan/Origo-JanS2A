import * as T from 'three'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {closeup,stationX} from './camera.ts'
import {machines} from './engine.ts'
import {mount} from './ui.ts'
import {sound} from './sound.ts'
import './ui.css'
import './room.css'
export {machines,stationX}
export type Purse={level?():number,balance():number,pay(n:number):boolean,earn(n:number,xp:number):void}
function art(w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void){
 const a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d')!)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
function plane(root:T.Object3D,x:number,y:number,z:number,w:number,h:number,m:T.Material){
 let a=new T.Mesh(new T.PlaneGeometry(w,h),m);a.position.set(x,y,z);root.add(a);return a
}
export function gallery(scene:T.Scene,cam:T.PerspectiveCamera,bank:Purse,assets:string,local=false){
 const sceneRoot=new T.Group();scene.add(sceneRoot)
 const layer=document.createElement('section');layer.id='sol-display';layer.hidden=true;document.body.append(layer)
 const camera=closeup(cam,layer),fxSound=sound()
 let index=-1,lastIndex=-1,cleanup:(()=>void)|undefined,kick=0,flash=0,loading=true
 const bodies:any[]=[],idle:T.Mesh[]=[],seats:T.Object3D[]=[],levers:T.Object3D[]=[]
 const die=new T.BoxGeometry()
 const surfaces=new Map<string,T.Material>()
 function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,lit=false){
  let key=color+lit
  if(!surfaces.has(key))surfaces.set(key,lit?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.38,metalness:.18}))
  const a=new T.Mesh(die,surfaces.get(key));a.position.set(x,y,z);a.scale.set(w,h,d);sceneRoot.add(a);return a
 }
 const ink='#11212d',wood='#663934',gold='#c89250'
 box(34.5,0,5,15,.2,10,ink);box(34.5,4.22,5,15,.24,10,ink)
 box(42,2.1,5,.28,4.2,10,wood)
 for(const z of [.05,9.95]){
  box(34.5,2.1,z,15,4.25,.2,'#144249')
  for(let i=0;i<=10;i++)box(27.1+i*1.48,2.12,z<2?.19:9.81,.083,4,.14,wood)
  for(let y of [.3,3.34,3.92])box(34.5,y,z<2?.205:9.795,15,.045,.05,gold,true)
 }
 if(local)box(27,2.1,5,.2,4.25,10,ink)
 box(34.5,.106,5,15,.01,3.8,'#61233a')
 for(const z of [3.2,3.32,6.68,6.8])box(34.5,.117,z,15,.01,.032,gold,true)
 for(let i=0;i<11;i++){let a=box(27.5+1.4*i,.117,5,.52,.01,.52,gold,true);a.rotation.y=.785;box(a.position.x,.124,5,.28,.01,.28,'#441b2c').rotation.y=.785}
 const front=new T.DirectionalLight(0xffe1b9,2.0);front.position.set(35,4,6);front.target.position.set(35,1,1)
 if(local)sceneRoot.add(front,front.target,new T.HemisphereLight(0xffeedb,0x8ba2bc,1.53))
 const glow=new T.PointLight(0xffc586,29,12,1.6);glow.position.set(34.5,3.5,4);sceneRoot.add(glow)
 for(let i=0;i<5;i++){
  const cx=stationX(i),color=machines[i].colors[0]
  const base=new T.Group();sceneRoot.add(base);base.position.set(cx,.1,1.15);bodies.push(base)
  box(cx,3.61,.24,1.9,.039,.04,color,true)
  box(cx,3.88,3.1,.055,.54,.055,gold);box(cx,3.58,3.1,1.08,.07,.25,'#ffdb92',true)
  box(cx,3.65,3.1,1.24,.09,.33,wood)
  box(cx,.11,1.62,2.52,.019,2.64,'#0d1524')
  const plate=art(1024,152,c=>{
   c.fillStyle='#06171e';c.fillRect(0,0,1024,152)
   c.textAlign='center';c.fillStyle=color;c.font='bold 101px Georgia';c.fillText(machines[i].name.toUpperCase(),512,111,968)
  })
  plane(base,0,2.52,.598,1.65,.24,plate)
  const attract=art(864,540,c=>{
   let g=c.createRadialGradient(432,218,20,432,248,485);g.addColorStop(0,color);g.addColorStop(1,'#07152a');c.fillStyle=g;c.fillRect(0,0,864,540)
   for(let j=0;j<30;j++){let a=j*Math.PI/15;c.fillStyle='#ffeba524';c.beginPath();c.moveTo(432,252);c.arc(432,252,680,a,a+.078);c.fill()}
   c.fillStyle='#061424bd';c.fillRect(0,187,864,164);c.textAlign='center';c.fillStyle='#fff3ce'
   c.font='bold 78px Georgia';c.fillText(machines[i].name.toUpperCase(),432,270,790)
   c.font='bold 27px system-ui';c.fillText('SOLHAVN   ◆   '+String(i+1).padStart(2,'0'),432,322)
   c.font='88px Georgia';c.fillText(['⚓','☀','✧','☠','❄'][i],432,149)
   c.font='bold 32px system-ui';c.fillText('E    ·    SETT DEG',432,441)
   c.font='22px system-ui';c.fillText('Free Play – no real money',432,494)
  })
  idle.push(plane(base,0,1.62,.513,2,1.25,attract))
 }
 if(!local){
  const sign=art(768,128,c=>{
   c.fillStyle=ink;c.fillRect(0,0,768,128);c.textAlign='center';c.fillStyle='#ffe29a'
   c.font='bold 74px Georgia';c.fillText('◆   SPILLSAL   ◆',384,90)
  })
  plane(sceneRoot,26.76,3.72,5,2.88,.48,sign).rotation.y=-Math.PI/2
 }
 const decoder=new DRACOLoader().setDecoderPath(assets+'draco/').setWorkerLimit(1)
 const ready=new GLTFLoader().setDRACOLoader(decoder).loadAsync(assets+'sol.glb').then(({scene:master})=>{
  for(let i=0;i<5;i++){
   const model=master.clone(true);bodies[i].add(model)
   model.traverse((item:any)=>{
    if(!item.isMesh)return
    if(['Accent','Luminous enamel','Leather'].includes(item.material.name)){
     const m=item.material=item.material.clone()
     m.color.set(machines[i].colors[0]).multiplyScalar(m.name==='Leather'?.25:.7)
     if(m.name==='Luminous enamel')m.emissive.set(machines[i].colors[0])
    }
   })
   seats.push(model.getObjectByName('Stool')!);levers.push(model.getObjectByName('Lever')!)
  }
  loading=false
 }).catch(e=>{console.warn('Forenklet kabinett',e);for(let i=0;i<5;i++){box(stationX(i),1.52,1.13,2.29,2.85,1,ink);box(stationX(i),2.98,1.13,2.32,.09,1.1,gold)}loading=false}).finally(()=>decoder.dispose())
 function leave(){
  if(index<0)return
  const end=cleanup;cleanup=undefined;index=-1;end?.();layer.replaceChildren();layer.hidden=true;document.body.classList.remove('playing','in-arcade')
  idle[lastIndex].visible=true;fxSound('seat')
 }
 function effect(event:string){
  if(event==='exit'){leave();return}
  if(event==='spin')kick=1
  if(event==='big')camera.win()
  if(['win','bonus','big'].includes(event))flash=1
  fxSound(event)
 }
 function enter(i:number){
  if(index!==-1||!machines[i])return
  document.exitPointerLock?.();index=lastIndex=i;camera.at(i);fxSound('seat')
  document.body.classList.add('playing','in-arcade');layer.hidden=false;layer.style.opacity='0';layer.style.pointerEvents='none'
  const level=bank.level?.()||1;layer.style.setProperty('--edge',level>=5?'#ffcf5b':level>=3?'#d5e7fa':'#b58444')
  layer.inert=true;cleanup=mount(layer,i,bank,effect)
 }
 let previous:boolean[]=[]
 function controller(){
  const pad=navigator.getGamepads?.().find(Boolean)
  if(!pad)return
  const pressed=pad.buttons.map(b=>b.pressed)
  function tap(i:number){return pressed[i]&&!previous[i]}
  if(index>=0){
   if(tap(1))leave()
   else{
    const ids={0:'spin',2:'info',3:'auto',4:'minus',5:'plus',8:'sound'}
    for(let [k,v] of Object.entries(ids))if(tap(+k))layer.querySelector<HTMLButtonElement>('[data-act="'+v+'"]')?.click()
    const focusables=[...layer.querySelectorAll<HTMLElement>('button:not(:disabled),select,input')].filter(b=>b.offsetWidth)
    if((tap(12)||tap(13)||tap(14)||tap(15))&&focusables.length){
     const a=focusables.indexOf(document.activeElement as HTMLElement),d=tap(12)||tap(14)?-1:1
     focusables[(a+d+focusables.length)%focusables.length].focus()
    }
    if(tap(9)&&focusables.includes(document.activeElement as HTMLElement))(document.activeElement as HTMLElement).click()
   }
  }else if(local){
   if(tap(14)||tap(15)){lastIndex=((lastIndex<0?2:lastIndex)+(tap(14)?4:1))%5;document.querySelectorAll<HTMLElement>('nav button')[lastIndex]?.focus()}
   if(tap(0))enter(lastIndex<0?2:lastIndex)
  }
  previous=pressed
 }
 function frame(t:number,dt:number){
  if(local||index>=0)controller()
  camera.frame(dt,index>=0)
  if(index>=0&&layer.inert&&camera.progress>.91)layer.inert=false
  kick=Math.max(0,kick-2*dt);flash=Math.max(0,flash-dt*1.9)
  glow.intensity=29+flash*14
  if(!loading)for(let i=0;i<seats.length;i++){
   const active=i===index,chair=seats[i],lever=levers[i]
   if(chair)chair.position.z+=(1.41+(active?.32:0)-chair.position.z)*(1-Math.exp(-dt*10))
   if(lever)lever.rotation.x=active?Math.sin(kick*Math.PI)*.84:0
   idle[i].visible=!active||camera.progress<.87
  }
 }
 function nearest(x:number,z:number){
  let i=Math.round((x-stationX(0))/2.76)
  return i>=0&&i<5&&z<5.9&&z>2&&Math.abs(x-stationX(i))<1.38?i:-1
 }
 return {frame,enter,leave,nearest,get active(){return index>=0},ready,idle}
}
