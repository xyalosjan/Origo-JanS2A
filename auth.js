(function(){
var URL='https://hxhuyolaviqrfpherhtg.supabase.co',KEY='sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja';
var sb=window.supabase.createClient(URL,KEY);
var S2A={user:null,username:null,ready:false,cbs:[]};
window.S2A=S2A;
function valid(u){return /^[a-z0-9_]{3,20}$/i.test(u);}
function fire(){S2A.ready=true;render();S2A.cbs.forEach(function(f){try{f();}catch(e){console.error(e);}});}
S2A.onChange=function(f){S2A.cbs.push(f);if(S2A.ready)f();};
S2A.login=async function(u){
if(!valid(u))throw new Error('Navn: 3-20 tegn, kun bokstaver, tall og _');
u=u.toLowerCase();
var r=await sb.from('saves').upsert({username:u},{onConflict:'username',ignoreDuplicates:true});
if(r.error)throw new Error('Kunne ikke logge inn: '+r.error.message);
S2A.username=u;S2A.user={id:u};
try{localStorage.setItem('s2aName',u);}catch(e){}
fire();
};
S2A.register=S2A.login;
S2A.logout=async function(){
S2A.user=null;S2A.username=null;
try{localStorage.removeItem('s2aName');}catch(e){}
fire();
};
S2A.load=async function(game){
if(!S2A.user)return null;
var r=await sb.from('saves').select(game).eq('username',S2A.username).maybeSingle();
if(r.error||!r.data)return null;
var d=r.data[game];
return d&&Object.keys(d).length?d:null;
};
S2A.save=async function(game,data){
if(!S2A.user)return;
var row={username:S2A.username,updated_at:new Date().toISOString()};
row[game]=data;
var r=await sb.from('saves').upsert(row,{onConflict:'username'});
if(r.error)console.error('Lagring feilet',r.error);
};
var btn=document.createElement('button');btn.id='s2aBtn';
btn.style.cssText='position:fixed;top:8px;right:8px;z-index:9999;padding:6px 12px;background:#182a3b;color:#fff;border:1px solid #39536d;border-radius:6px;font:13px system-ui;cursor:pointer';
var box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.7)';
box.innerHTML="<div style='background:#10232f;color:#fff;padding:18px;border-radius:10px;width:min(90vw,320px);font:14px system-ui;display:flex;flex-direction:column;gap:8px'><b>Profil</b><input id='s2aU' placeholder='Navn' autocomplete='username' style='padding:8px;border-radius:6px;border:1px solid #39536d;background:#182a3b;color:#fff'><button id='s2aLogin' style='padding:8px'>Logg inn</button><button id='s2aClose' style='padding:6px'>Lukk</button><p id='s2aErr' style='color:#ffb6ad;margin:0;min-height:1.2em'></p></div>";
function render(){btn.textContent=S2A.user?S2A.username+' (logg ut)':'Logg inn';}
function go(){
var u=document.getElementById('s2aU').value.trim();
document.getElementById('s2aErr').textContent='';
S2A.login(u).then(function(){box.style.display='none';}).catch(function(e){document.getElementById('s2aErr').textContent=e.message||'Noe gikk galt';});
}
btn.onclick=function(){if(S2A.user){S2A.logout();}else{box.style.display='flex';}};
function init(){
document.body.appendChild(btn);document.body.appendChild(box);render();
document.getElementById('s2aLogin').onclick=go;
document.getElementById('s2aU').addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter')go();},true);
document.getElementById('s2aClose').onclick=function(){box.style.display='none';};
var n=null;try{n=localStorage.getItem('s2aName');}catch(e){}
if(n&&valid(n)){S2A.username=n;S2A.user={id:n};}
fire();
}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
