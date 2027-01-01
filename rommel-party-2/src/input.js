import {state} from './save.js';
export const mouseNames=['Venstreklikk','Midtknapp','Høyreklikk','Sideknapp 1','Sideknapp 2'];
export function mouseButtons(){
 const {mouseAct:a,mouseJump:j}=state.settings;
 return Number.isInteger(a)&&Number.isInteger(j)&&mouseNames[a]&&mouseNames[j]&&a!==j?[a,j]:[0,2];
}
// Keyboard (4 seats), gamepads and touch for the live minigames.
export const SEATS=[
  {name:'WASD · F / venstreklikk handling · Mellomrom / høyreklikk hopp',up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',act:'KeyF'},
  {name:'Piltaster · Enter hopp · Høyre Shift handling',up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',jump:'Enter',act:'ShiftRight'},
  {name:'IJKL · U hopp · O handling',up:'KeyI',down:'KeyK',left:'KeyJ',right:'KeyL',jump:'KeyU',act:'KeyO'},
  {name:'Num 8456 · Num 0 hopp · Num 9 handling',up:'Numpad8',down:'Numpad5',left:'Numpad4',right:'Numpad6',jump:'Numpad0',act:'Numpad9'}
];
const held=new Set(),taps=new Set();
const used=new Set(SEATS.flatMap(s=>[s.up,s.down,s.left,s.right,s.jump,s.act]));
let capture=false;
addEventListener('keydown',e=>{held.add(e.code);if(capture&&used.has(e.code)){e.preventDefault();if(!e.repeat)taps.add(e.code)}});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',()=>{held.clear();release()});
// mouse (seat 0): left click = action, right click = jump; a quick click still counts for one frame
const mouse={act:false,jump:false,al:false,jl:false};
const release=()=>{taps.clear();mouse.act=mouse.jump=mouse.al=mouse.jl=false};
addEventListener('mousedown',e=>{
  if(!capture||e.target.closest?.('button,input,select,#touch'))return;
  if(e.button===mouseButtons()[0])mouse.act=mouse.al=true;else if(e.button===mouseButtons()[1])mouse.jump=mouse.jl=true;else return;
  e.preventDefault();
});
const blockAux=e=>{if(capture&&mouseButtons().includes(e.button))e.preventDefault()};
addEventListener('auxclick',blockAux);
addEventListener('mouseup',e=>{blockAux(e);if(e.button===mouseButtons()[0])mouse.act=false;if(e.button===mouseButtons()[1])mouse.jump=false});
addEventListener('contextmenu',e=>{if(capture)e.preventDefault()});
// shooter: third-person mouse aim for seat 0 (pointer lock, like a PC shooter)
let aim=false,lockFailed=false,skip=0;
export const look={yaw:0,pitch:0};
const canvas=()=>document.getElementById('gl');
export const locked=()=>document.pointerLockElement===canvas();
export function setAim(v,yaw){
  aim=v;
  if(v)setLook(yaw??0);else if(locked())document.exitPointerLock();
}
export const setLook=(yaw,pitch=-.12)=>{look.yaw=yaw;look.pitch=pitch};
const turn=(dx,dy)=>{look.yaw=Math.atan2(Math.sin(look.yaw-dx),Math.cos(look.yaw-dx));look.pitch=Math.max(-.6,Math.min(.45,look.pitch-dy))};
document.addEventListener('pointerlockchange',()=>{skip=2;if(locked())lockFailed=false});
document.addEventListener('pointerlockerror',()=>{lockFailed=true});
addEventListener('mousedown',e=>{
  if(e.target.closest?.('button,input,select,#touch')||!aim||!capture||locked())return;
  try{canvas().requestPointerLock()?.catch?.(()=>{lockFailed=true})}catch(e){lockFailed=true}
});
addEventListener('mousemove',e=>{
  if(!capture||!aim||!(locked()||lockFailed))return;
  const dx=e.movementX||0,dy=e.movementY||0;
  if(skip>0){skip--;return}
  if(Math.abs(dx)>380||Math.abs(dy)>380)return;   // browsers sometimes report one huge bogus jump
  turn(dx*.0024,dy*.0022);
});
// games that sprint: left Shift counts as the action button for seat 0
let shiftRuns=false;
export const setShiftRuns=v=>{shiftRuns=v};
used.add('ShiftLeft');
export const setCapture=v=>{capture=v;held.clear();release();touch.x=touch.z=0;touch.jump=touch.act=false};
export const touch={x:0,z:0,jump:false,act:false};
const pads=()=>[...(navigator.getGamepads?.()||[])].filter(Boolean);
export const seatCount=()=>Math.min(8,4+pads().length);
let mixed=false,assigned=[],soloKeys=true;
export function configureSeats(people){
 soloKeys=people<=1;mixed=people>4;
 assigned=pads().map(p=>p.index)
}
export function seatLabel(seat,mode){
 if(mode==='kiln'){
  if(seat===0)return 'A / D · W, Space eller museknapp for hopp';
  return ['','← / → · ↑ eller Enter','J / L · I eller U','Num 4 / 6 · 8 eller 0'][seat]||'Kontroller '+(seat-3)+' · A hopp'
 }
 if(mode==='forge'){
  if(seat===0){const [a,j]=mouseButtons();return 'Hopp: W / Space / '+mouseNames[j]+' · Dukk: S / '+(soloKeys?'Shift':'venstre Shift')+' / '+mouseNames[a]}
  return ['','↑ / Enter hopp · ↓ / høyre Shift dukk','I / U hopp · K / O dukk','Num 8 / 0 hopp · Num 5 / 9 dukk'][seat]||'Kontroller '+(seat-3)+' · A hopp · X dukk'
 }
 if(seat===0){const [a,j]=mouseButtons();return 'WASD · F / '+mouseNames[a]+' handling · Mellomrom / '+mouseNames[j]+' hopp'}
 return SEATS[seat]?.name||'Kontroller '+(seat-3)+' · A hopp · X handling'
}
export function read(seat,out,mode){
  const s=SEATS[seat];let x=0,z=0,jump=false,act=false;
  if(s){x=(held.has(s.right)?1:0)-(held.has(s.left)?1:0);z=(held.has(s.down)?1:0)-(held.has(s.up)?1:0);jump=held.has(s.jump)||taps.has(s.jump);act=held.has(s.act)||taps.has(s.act);taps.delete(s.jump);taps.delete(s.act)}
  const g=mixed?(seat<4?null:pads().find(p=>p.index===assigned[seat-4])):pads()[seat];
  if(seat===0&&shiftRuns)act=act||held.has('ShiftLeft');
  if(g){const ax=g.axes[0]||0,az=g.axes[1]||0;if(Math.hypot(ax,az)>.25){x=ax;z=az}jump=jump||g.buttons[0]?.pressed;act=act||g.buttons[2]?.pressed||g.buttons[1]?.pressed}
  if(seat===0){if(touch.x||touch.z){x=touch.x;z=touch.z}jump=jump||touch.jump||taps.has("jump");act=act||touch.act||taps.has("act");taps.delete("act");taps.delete("jump")}
  if(seat===0){act=act||mouse.act||mouse.al;jump=jump||mouse.jump||mouse.jl;mouse.al=mouse.jl=false}
  out.aim=null;
  if(seat===0&&aim){
    if(g){const rx=g.axes[2]||0,ry=g.axes[3]||0;if(Math.hypot(rx,ry)>.2)turn(rx*.045,ry*.03)}
    out.aim=[Math.round(look.yaw*1000)/1000,Math.round(look.pitch*1000)/1000];
  }
  if(mode==='kiln'){
    if(s){jump=jump||held.has(s.up)||taps.has(s.up);taps.delete(s.up)}
    jump=jump||act;act=false;z=0;
  }
  if(mode==='forge'){
    if(s){
      jump=jump||held.has(s.up)||taps.has(s.up);
      act=act||held.has(s.down)||taps.has(s.down);
      taps.delete(s.up);taps.delete(s.down);
    }
    if(seat===0){
      act=act||held.has('ShiftLeft')||taps.has('ShiftLeft')||(soloKeys&&(held.has('ShiftRight')||taps.has('ShiftRight')));
      taps.delete('ShiftLeft');if(soloKeys)taps.delete('ShiftRight');
    }
    x=z=0;
  }
  out.x=x;out.z=z;out.jump=jump;out.act=act;return out;
}
export function initTouch(root){
  const stick=root.querySelector('#stick'),knob=stick.firstElementChild;let id=null;
  const move=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),z=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}touch.x=x;touch.z=z;knob.style.transform=`translate(${x*36}px,${z*36}px)`};
  const end=()=>{id=null;touch.x=touch.z=0;knob.style.transform=''};
  stick.onpointerdown=e=>{id=e.pointerId;stick.setPointerCapture(id);move(e)};
  stick.onpointermove=e=>{if(e.pointerId===id)move(e)};
  stick.onpointerup=stick.onpointercancel=end;
  for(const [sel,key] of [['#tjump','jump'],['#tact','act']]){
    const b=root.querySelector(sel);
    b.onpointerdown=e=>{e.preventDefault();if(capture)taps.add(key);touch[key]=true};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>touch[key]=false;
  }
}
