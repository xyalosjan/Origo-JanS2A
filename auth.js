(function(){
var URL='https://hxhuyolaviqrfpherhtg.supabase.co',KEY='sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja';
var sb=window.supabase.createClient(URL,KEY);
var S2A={user:null,username:null,ready:false,cbs:[]};
window.S2A=S2A;
S2A.sb=sb;
function valid(u){return /^[a-z0-9_]{3,20}$/i.test(u);}
function msg(e){
var m=(e&&e.message)||'Noe gikk galt';
if(/invalid login/i.test(m))return 'Feil e-post eller passord';
if(/already registered/i.test(m))return 'E-posten er allerede i bruk';
if(/password/i.test(m))return 'Passord må være minst 8 tegn';
if(/rate limit/i.test(m))return 'For mange forsøk, vent litt';
return m;
}
function setUser(session){
var u=session&&session.user||null;
S2A.user=u;
S2A.username=u?((u.user_metadata&&u.user_metadata.username)||null):null;
}
function fire(){S2A.ready=true;render();S2A.cbs.forEach(function(f){try{f();}catch(e){console.error(e);}});}
S2A.onChange=function(f){S2A.cbs.push(f);if(S2A.ready)f();};
async function ensureRow(){
if(!S2A.user||!S2A.username)return;
var r=await sb.from('saves').upsert({user_id:S2A.user.id,username:S2A.username},{onConflict:'user_id',ignoreDuplicates:true});
if(r.error&&r.error.code==='23505')throw new Error('Brukernavnet er tatt');
if(r.error)throw new Error('Kunne ikke opprette profil: '+r.error.message);
}
S2A.register=async function(email,pw,name){
if(!valid(name))throw new Error('Navn: 3-20 tegn, kun bokstaver, tall og _');
if(!email||!pw||pw.length<8)throw new Error('Skriv e-post og et passord på minst 8 tegn');
name=name.toLowerCase();
var free=await sb.rpc('username_free',{n:name});
if(free.error)throw new Error(msg(free.error));
if(free.data===false)throw new Error('Brukernavnet er tatt');
var r=await sb.auth.signUp({email:email,password:pw,options:{data:{username:name}}});
if(r.error)throw new Error(msg(r.error));
if(!r.data.session)throw new Error('Konto laget. Bekreft e-posten din og logg inn.');
setUser(r.data.session);
await ensureRow();
fire();
};
S2A.login=async function(email,pw){
if(!email||!pw)throw new Error('Skriv e-post og passord');
var r=await sb.auth.signInWithPassword({email:email,password:pw});
if(r.error)throw new Error(msg(r.error));
setUser(r.data.session);
await ensureRow();
fire();
};
S2A.logout=async function(){
await sb.auth.signOut();
setUser(null);
fire();
};
S2A.load=async function(game){
if(!S2A.user)return null;
var r=await sb.from('saves').select(game).eq('user_id',S2A.user.id).maybeSingle();
if(r.error||!r.data)return null;
var d=r.data[game];
return d&&Object.keys(d).length?d:null;
};
S2A.save=async function(game,data){
if(!S2A.user)return;
var row={user_id:S2A.user.id,username:S2A.username,updated_at:new Date().toISOString()};
row[game]=data;
var r=await sb.from('saves').upsert(row,{onConflict:'user_id'});
if(r.error)console.error('Lagring feilet',r.error);
};
var btn=document.createElement('button');btn.id='s2aBtn';
btn.style.cssText='position:fixed;top:8px;right:8px;z-index:9999;padding:6px 12px;background:#182a3b;color:#fff;border:1px solid #39536d;border-radius:6px;font:13px system-ui;cursor:pointer';
var box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.7)';
var IS="padding:8px;border-radius:6px;border:1px solid #39536d;background:#182a3b;color:#fff";
box.innerHTML="<div style='background:#10232f;color:#fff;padding:18px;border-radius:10px;width:min(90vw,320px);font:14px system-ui;display:flex;flex-direction:column;gap:8px'><b id='s2aT'>Logg inn</b><input id='s2aE' type='email' placeholder='E-post' autocomplete='email' style='"+IS+"'><input id='s2aN' placeholder='Brukernavn (vises på leaderboard)' autocomplete='username' style='display:none;"+IS+"'><input id='s2aP' type='password' placeholder='Passord (min 8 tegn)' autocomplete='current-password' style='"+IS+"'><button id='s2aLogin' style='padding:8px'>Logg inn</button><button id='s2aMode' style='padding:6px;background:none;color:#8ea3ff;border:none;cursor:pointer'>Ny bruker? Registrer deg</button><button id='s2aClose' style='padding:6px'>Lukk</button><p id='s2aErr' style='color:#ffb6ad;margin:0;min-height:1.2em'></p></div>";
var reg=false;
function render(){btn.textContent=S2A.user?(S2A.username||'Bruker')+' (logg ut)':'Logg inn';}
function mode(r){
reg=r;
document.getElementById('s2aT').textContent=r?'Registrer':'Logg inn';
document.getElementById('s2aN').style.display=r?'block':'none';
document.getElementById('s2aLogin').textContent=r?'Registrer':'Logg inn';
document.getElementById('s2aMode').textContent=r?'Har du bruker? Logg inn':'Ny bruker? Registrer deg';
document.getElementById('s2aP').autocomplete=r?'new-password':'current-password';
document.getElementById('s2aErr').textContent='';
}
function go(){
var e=document.getElementById('s2aE').value.trim();
var p=document.getElementById('s2aP').value;
var n=document.getElementById('s2aN').value.trim();
var err=document.getElementById('s2aErr');
err.textContent='';
var job=reg?S2A.register(e,p,n):S2A.login(e,p);
job.then(function(){box.style.display='none';document.getElementById('s2aP').value='';}).catch(function(x){err.textContent=x.message||'Noe gikk galt';});
}
btn.onclick=function(){if(S2A.user){S2A.logout();}else{box.style.display='flex';}};
function init(){
document.body.appendChild(btn);document.body.appendChild(box);render();
document.getElementById('s2aLogin').onclick=go;
document.getElementById('s2aMode').onclick=function(){mode(!reg);};
document.getElementById('s2aClose').onclick=function(){box.style.display='none';};
['s2aE','s2aN','s2aP'].forEach(function(id){
document.getElementById(id).addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter')go();},true);
});
sb.auth.getSession().then(function(r){
setUser(r.data&&r.data.session);
fire();
}).catch(function(){fire();});
}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
