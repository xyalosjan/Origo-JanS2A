// Optional peer-to-peer microphone. No capture until explicit opt-in.
export function nearby(players,pos,notify,changed){
 let peer,stream,active='',pending=false;
 const calls=new Map();
 const distance=u=>Math.hypot(pos.x-u.x,pos.z-u.z);
 function close(id){const entry=calls.get(id);if(!entry)return;calls.delete(id);entry.audio.pause();entry.audio.srcObject=null;entry.call.close()}
 function stop(){active='';for(const id of calls.keys())close(id);peer?.destroy();peer=null;stream?.getTracks().forEach(t=>t.stop());stream=null;changed()}
 function attach(id,call){
  const audio=new Audio();audio.autoplay=true;audio.volume=0;
  calls.set(id,{call,audio});
  call.on('stream',s=>{audio.srcObject=s;audio.play().catch(()=>notify('Trykk en tast for å høre tale.'))});
  const end=()=>{if(calls.get(id)?.call===call)close(id)};
  call.on('close',end);call.on('error',end)
 }
 function sync(){
  if(!active)return;
  const list=[...players].filter(([id,u])=>u.voice&&distance(u)<9&&Date.now()-u.seen<8500).sort((a,b)=>distance(a[1])-distance(b[1])).slice(0,6);
  for(let [id,entry] of calls)if(!list.some(([key,u])=>key===id&&u.voice===entry.call.peer))close(id);
  for(let [id,u] of list){
   if(!calls.has(id)&&active<u.voice){const call=peer.call(u.voice,stream);if(call)attach(id,call)}
   if(calls.has(id))calls.get(id).audio.volume=Math.max(0,Math.min(1,(9-distance(u))/6))
  }
 }
 async function start(){
  if(pending||stream)return;
  pending=true;
  try{
   if(!window.Peer)throw Error();
   stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
   if(document.hidden){stop();return}
   let p=peer=new Peer('havna-'+crypto.randomUUID());
   p.on('open',id=>{if(peer===p){active=id;changed();notify('Mikrofon på · V for å slå av')}});
   p.on('call',call=>{
    let pair=[...players].find(([id,u])=>u.voice===call.peer&&distance(u)<9&&Date.now()-u.seen<8500);
    if(!active||!pair||calls.has(pair[0])||calls.size>=6){call.close();return}
    attach(pair[0],call);call.answer(stream)
   });
   p.on('error',e=>{if(peer===p&&e.type!=='peer-unavailable'){stop();notify('Tale frakoblet.')}})
   p.on('disconnected',()=>{if(peer===p)stop()});
   setTimeout(()=>{if(peer===p&&!active)stop()},12000);
  }catch{stop();notify('Kunne ikke starte mikrofonen.')}finally{pending=false}
 }
 setInterval(sync,250);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)stop()});
 window.addEventListener('pagehide',stop);
 window.addEventListener('keydown',()=>{for(const {audio} of calls.values())if(audio.srcObject&&audio.paused)audio.play().catch(()=>{})});
 return {start,stop,id:()=>active,on:()=>!!stream}
}