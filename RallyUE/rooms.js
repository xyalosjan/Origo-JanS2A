(()=>{
const $=id=>document.getElementById(id), q=new URLSearchParams(location.search),role=q.get('net'),host=role==='1',id=q.get('room'),valid=x=>/^rallyue-[a-f0-9]{24}$/.test(x);
let room,peer,conn,ended=false,last=0,playing=false,tracked=false;
const sdk=p=>new Promise((ok,no)=>{const s=document.createElement('script');s.crossOrigin='anonymous';s.src='https://cdn.jsdelivr.net/npm/'+p;s.onload=ok;s.onerror=no;document.head.append(s)});
let setup;
function lobby(status,render){
 return setup??=sdk('@supabase/supabase-js@2.49.4/dist/umd/supabase.js').then(()=>{
 const db=supabase.createClient(...["https://hxhuyolaviqrfpherhtg.supabase.co","sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja"],{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 room=db.channel('rally-ue-rooms-v1',{config:{presence:{key:host?id:crypto.randomUUID()}}});
 room.on('presence',{event:'sync'},()=>render?.(room.presenceState())).subscribe(async state=>{
 if(ended||conn?.open)return;
 if(state!=='SUBSCRIBED'){status('Mistet kontakt med romlisten. Kobler til igjen …');return}
 if(host){
 const ok=await room.track({id,name:sessionStorage.rallyRoom||'Rally'});
 if(conn?.open||ended){room.untrack();return}
 tracked=ok==='ok';status(tracked?'Rommet er åpent · Venter på motstander …':'Kunne ikke vise rommet. Prøv igjen.')
 }else render({})
 })
 }).catch(()=>status('Kunne ikke laste romlisten. Last siden på nytt.'))
}
addEventListener('pagehide',()=>{ended=true;room?.unsubscribe();peer?.destroy()});
if(!$('pauseBtn')){
 const rubber=$('rubber');
 rubber.value=localStorage.rallyRubber==='red'?'red':'black';
 rubber.onchange=()=>localStorage.rallyRubber=rubber.value;
 const start=(net,room)=>{const p=new URLSearchParams({net,room,rubber:rubber.value,solo:1,format:0,level:2,channel:crypto.getRandomValues(new Uint32Array(1))[0]%1e9+1,rallyPixels:$('pixels').value});location.assign('index.html?'+p)};
 $('createRoom').onclick=()=>{sessionStorage.rallyRoom=$('roomTitle').value.trim()||'Rally';start(1,'rallyue-'+crypto.randomUUID().replaceAll('-','').slice(0,24))};
 const status=t=>$('roomStatus').textContent=t;
 function render(map){
 const list=$('roomList');list.replaceChildren();
 for(const [key,rows] of Object.entries(map)){
 if(!valid(key)||rows[0]?.id!==key)continue;
 const b=document.createElement('button');b.textContent=String(rows[0].name||'Rally').slice(0,24)+' · 1/2  —  Bli med';b.onclick=()=>start(2,key);list.append(b)
 }
 status(list.childElementCount?'Ledige rom · Oppdateres automatisk':'Ingen ledige rom akkurat nå. Listen oppdateres automatisk.')
 }
 $('findRoom').onclick=()=>room?render(room.presenceState()):lobby(status,render);
 document.querySelector('[data-to="multi"]').addEventListener('click',()=>$('findRoom').click());
 return
}
if(!['1','2'].includes(role)||!valid(id))return;
$('pixels').disabled=true;
const box=document.createElement('div');box.style.cssText='position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:2147483646;background:#071725ee;color:white;padding:16px;border-radius:10px;font:16px system-ui;text-align:center';
box.innerHTML='<span></span> · <a style="color:#54ffe2" href="meny.html">Til menyen</a>';document.body.append(box);
function status(t){box.hidden=false;box.firstChild.textContent=t}
status('Laster nettspill …');
function stop(t){if(ended)return;ended=true;room?.unsubscribe();peer?.destroy();document.exitPointerLock?.();status(t)}
const bus=new BroadcastChannel('rally-control-'+Number(q.get('channel')));
const limits=[[-102,102],[-92,92],[-93,93],[0,1],[-1,1],[-1,1],[-1,1],[-1,1],[0,9],[0,4],[0,1],[0,1e6],[-22,16],[-12,22],[0,100]];
function attach(c){
 if(conn||ended){c.on('open',()=>{c.send('full');setTimeout(()=>c.close(),400)});return}
 conn=c;last=Date.now();
 c.on('open',()=>{if(host)room?.untrack();status('Koblet til · Venter på første slagdata …')});
 c.on('data',a=>{
 if(a==='full')return stop('Rommet er fullt');
 if(a==='ping'){last=Date.now();return}
 if(!Array.isArray(a)||a.length!==26||!a.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e7))return;
 if(host)limits.forEach(([lo,hi],i)=>a[i]=Math.min(hi,Math.max(lo,a[i])));
 else if(![0,1].includes(a[16])||![-1,0,1].includes(a[17])||![-1,0,1,2].includes(a[21]))return;
 last=Date.now();playing=true;box.hidden=true;bus.postMessage({remote:a})
 });
 c.on('close',()=>stop('Motstanderen har forlatt rommet'));c.on('error',()=>stop('Forbindelsen ble brutt'))
}
setInterval(()=>{if(ended||!conn)return;if(Date.now()-last>18000)return stop('Ingen kontakt med motstanderen');if(conn.open)conn.send('ping')},2000);
let boot=false;
bus.onmessage=async e=>{
 if(!e.data?.frame||ended)return;
 if(conn?.open&&conn.bufferSize<3)conn.send(e.data.frame);
 if(boot)return;boot=true;status('Kobler til …');
 try{
 await sdk('peerjs@1.5.4/dist/peerjs.min.js');
 peer=host?new Peer(id):new Peer();
 peer.on('error',err=>{if(!playing)stop(err.type==='peer-unavailable'?'Rommet er stengt':'Kunne ikke koble til rommet')});
 peer.on('disconnected',()=>{if(!ended&&!playing)peer.reconnect()});
 peer.on('connection',c=>host&&c.metadata?.rally===1?attach(c):c.close());
 peer.on('open',()=>{if(host)lobby(status);else if(!conn)attach(peer.connect(id,{serialization:'json',reliable:true,metadata:{rally:1}}))})
 }catch{stop('Kunne ikke starte nettspill')}
};
})();