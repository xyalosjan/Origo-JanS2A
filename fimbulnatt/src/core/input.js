export const In={keys:{},pressed:{},mx:0,my:0,mdown:false,stick:{x:0,y:0},touch:false,clicked:false};
const map={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyQ:'q',KeyE:'e',KeyR:'r',KeyF:'f',KeyU:'u',Escape:'pause',Tab:'sheet',KeyI:'sheet',Digit1:'c1',Digit2:'c2',Digit3:'c3',Digit4:'c4',KeyX:'reroll',KeyC:'skip',KeyB:'ban'};
export function initInput(){
  addEventListener('keydown',e=>{const k=map[e.code];if(!k)return;if(e.code==='Tab'||e.code==='Space')e.preventDefault();if(!In.keys[k])In.pressed[k]=true;In.keys[k]=true;});
  addEventListener('keyup',e=>{const k=map[e.code];if(k)In.keys[k]=false;});
  addEventListener('blur',()=>{for(const k in In.keys)In.keys[k]=false;});
  const ov=document.getElementById('ov');
  addEventListener('mousemove',e=>{In.mx=e.clientX;In.my=e.clientY;});
  addEventListener('mousedown',e=>{if(e.target.closest&&e.target.closest('#ui button,#ui .card,#ui .btn'))return;In.mdown=true;});
  addEventListener('mouseup',()=>{In.mdown=false;});
  // touch: venstre halvdel = stikke, høyre = knapper
  let sid=null,sx=0,sy=0;
  addEventListener('touchstart',e=>{In.touch=true;for(const t of e.changedTouches){if(t.target.closest&&t.target.closest('#ui .btn,#ui .card,#ui button,.tbtn'))continue;if(t.clientX<innerWidth*0.5&&sid===null){sid=t.identifier;sx=t.clientX;sy=t.clientY;}}},{passive:true});
  addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===sid){let dx=(t.clientX-sx)/50,dy=(t.clientY-sy)/50;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}In.stick.x=dx;In.stick.y=dy;}},{passive:true});
  const end=e=>{for(const t of e.changedTouches)if(t.identifier===sid){sid=null;In.stick.x=In.stick.y=0;}};
  addEventListener('touchend',end);addEventListener('touchcancel',end);
}
export function consume(k){const v=In.pressed[k];In.pressed[k]=false;return !!v;}
export function clearPressed(){for(const k in In.pressed)In.pressed[k]=false;}
