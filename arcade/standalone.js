import * as T from '../rommel-party-2/vendor/three.module.js'
import {gallery,machines,stationX} from './room.js'

const key='solhavn.practice.v1'
let wallet={coins:0,xp:0,last:''}
try {
 const saved=JSON.parse(localStorage.getItem(key)||'null')
 if(saved&&[saved.coins,saved.xp].every(v=>Number.isSafeInteger(v)&&v>=0)) wallet=saved
} catch {}
function save(){
 try {localStorage.setItem(key,JSON.stringify(wallet))} catch {}
 document.getElementById('purse') .textContent=wallet.coins+' mynter · '+wallet.xp+' XP · 150 gratis hver dag · WASD / E / 1–5'
}
function daily(){
 const today=new Date().toISOString().slice(0,10)
 if(wallet.last!==today){wallet.coins+=150;wallet.last=today}
 save()
}
daily()
window.addEventListener('focus',daily)
const bank={
 balance:()=>wallet.coins,level:()=>1+Math.floor(wallet.xp/100),
 pay(n       ){if(!Number.isSafeInteger(n)||n<=0||wallet.coins<n)return false;wallet.coins-=n;save();return true},
 earn(n       ,xp       ){wallet.coins+=n;wallet.xp+=xp;save()}
}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(75,1,.03,100)
const renderer=new T.WebGLRenderer({antialias:true})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15
document.body.prepend(renderer.domElement)
function fit(){
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
fit();addEventListener('resize',fit)
const room=gallery(scene,cam,bank,new URL('./public/',document.baseURI).href,true)
const keys=new Set        (),ray=new T.Raycaster()
let x=stationX(2),z=8.55,last=performance.now()
function select(i       ){keys.clear();room.enter(i)}
machines.forEach((m,i)=>{
 const b=document.createElement('button');b.textContent=(i+1)+' · '+m.name;b.style.setProperty('--rim',m.colors[0])
 b.onclick=()=>select(i);document.querySelector('nav') .append(b)
})
renderer.domElement.addEventListener('click',e=>{
 if(room.active)return
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 const hit=ray.intersectObjects(room.idle)[0]
 if(hit)select(room.idle.indexOf(hit.object          ))
})
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(room.active){if(e.code==='KeyQ')room.leave();return}
 if(/^[1-5]$/.test(e.key))select(+e.key-1)
 else if(e.code==='KeyE')select(room.nearest(x,z))
 else keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>keys.clear())
renderer.setAnimationLoop(time=>{
 const dt=Math.max(0,Math.min(.1,(time-last)/1000));last=time
 if(!room.active){
  const held=(a       ,b       )=>Number(keys.has(a)||keys.has(b))
  x=T.MathUtils.clamp(x+dt*4*(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')),27.6,41.4)
  z=T.MathUtils.clamp(z+dt*4*(held('KeyS','ArrowDown')-held('KeyW','ArrowUp')),3.3,9.5)
 }
 cam.position.set(x,1.72,z);cam.rotation.set(-.065,0,0);cam.fov=75
 room.frame(time/1000,dt);renderer.render(scene,cam)
})
