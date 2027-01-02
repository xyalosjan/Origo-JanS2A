import {PerspectiveCamera, Vector3, Quaternion} from 'three'
export const stationX=(i:number)=>28.95+i*2.76
export const screenZ=1.66
export function closeup(cam:PerspectiveCamera,element:HTMLElement){
 const destination=new Vector3(),level=new Quaternion()
 let u=0,zoom=0,shake=0,elapsed=0,index=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 function frame(dt:number,playing:boolean){
  if(!playing&&!u)return
  u=reduce?Number(playing):Math.min(1,Math.max(0,u+(playing?1:-1)*dt/.64))
  elapsed+=dt
  const eased=u*u*u*(10+u*(-15+6*u))
  zoom=Math.max(0,zoom-dt*1.35);shake=Math.max(0,shake-dt*4)
  const bump=reduce?0:Math.sin(zoom*Math.PI)*.036
  const portrait=cam.aspect<1.2
  const fov=portrait?58:45
  const fit=Math.min(.925,.96*cam.aspect/1.6)
  const distance=.625/Math.tan(fov*Math.PI/360)/fit
  destination.set(stationX(index),1.72,screenZ+distance)
  cam.position.lerp(destination,eased)
  cam.quaternion.slerp(level,eased)
  cam.fov+=(fov-cam.fov)*eased
  const wobble=reduce?0:Math.sin(elapsed*95)*shake*.003
  cam.position.x+=wobble;cam.position.z-=bump
  cam.updateProjectionMatrix()
  const h=innerHeight*fit*distance/(distance-bump)
  const w=h*1.6
  const tall=innerHeight>innerWidth
  element.style.width=w+'px';element.style.height=(tall?Math.min(innerHeight*.93,w*1.52):h)+'px'
  element.style.transform='translate(calc(-50% + '+(-wobble*w*.5)+'px),-50%)'
  element.style.opacity=String(Math.max(0,Math.min(1,(eased-.94)/.06)))
  element.style.pointerEvents=playing&&u>.91?'auto':'none'
 }
 return {frame,at(i:number){index=i;zoom=shake=0},win(){zoom=shake=1},get progress(){return u}}
}
