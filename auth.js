(function(){
var URL='https://hxhuyolaviqrfpherhtg.supabase.co',KEY='sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja';
var sb=window.supabase.createClient(URL,KEY);
var S2A={user:null,username:null,ready:false,cbs:[]};
window.S2A=S2A;
function em(u){return u.toLowerCase()+'@s2a-origo.com';}
function valid(u){return /^[a-z0-9_]{3,20}$/i.test(u);}
S2A.onChange=function(f){S2A.cbs.push(f);if(S2A.ready)f();};
S2A.register=async function(u,p){
if(!valid(u))throw new Error('Brukernavn: 3-20 tegn, kun bokstaver, tall og _');
if(!p||p.length<6)throw new Error('Passord må ha minst 6 tegn');
var r=await sb.auth.signUp({email:em(u),password:p,options:{data:{username:u.toLowerCase()}}});
if(r.error)throw r.error;
if(!r.data.session)throw new Error('E-postbekreftelse er slått på i Supabase. Skru den av.');
var q=await sb.from('profiles').upsert({id:r.data.user.id,username:u.toLowerCase()});
if(q.error)throw q.error;
};
S2A.login=async function(u,p){
var r=await sb.auth.signInWithPassword({email:em(u),password:p});
if(r.error)throw new Error('Feil brukernavn eller passord');
};
S2A.logout=async function(){await sb.auth.signOut();};
S2A.load=async function(game){
if(!S2A.user)return null;
var r=await sb.from('profiles').select(game).eq('id',S2A.user.id).maybeSingle();
if(r.error||!r.data)return null;
var d=r.data[game];
return d&&Object.keys(d).length?d:null;
};
S2A.save=async function(game,data){
if(!S2A.user)return;
var row={id:S2A.user.id,username:S2A.username,updated_at:new Date().toISOString()};
row[game]=data;
var r=await sb.from('profiles').upsert(row);
if(r.error)console.error('Lagring feilet',r.error);
};
var btn=document.createElement('button');
btn.style.cssText='position:fixed;top:8px;right:8px;z-index:9999;padding:6px 12px;background:#182a3b;color:#fff;border:1px solid #39536d;border-radius:6px;font:13px system-ui;cursor:pointer';
var box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.7)';
box.innerHTML="<div style='background:#10232f;color:#fff;padding:18px;border-radius:10px;width:min(90vw,320px);font:14px system-ui;display:flex;flex-direction:column;gap:8px'><b>Profil</b><input id='s2aU' placeholder='Brukernavn' autocomplete='username' style='padding:8px;border-radius:6px;border:1px solid #39536d;background:#182a3b;color:#fff'><input id='s2aP' type='password' placeholder='Passord (min. 6 tegn)' autocomplete='current-password' style='padding:8px;border-radius:6px;border:1px solid #39536d;background:#182a3b;color:#fff'><div style='display:flex;gap:8px'><button id='s2aLogin' style='flex:1;padding:8px'>Logg inn</button><button id='s2aReg' style='flex:1;padding:8px'>Registrer</button></div><button id='s2aClose' style='padding:6px'>Lukk</button><p id='s2aErr' style='color:#ffb6ad;margin:0;min-height:1.2em'></p></div>";
function render(){btn.textContent=S2A.user?S2A.username+' (logg ut)':'Logg inn';}
function go(fn){
var u=document.getElementById('s2aU').value.trim(),p=document.getElementById('s2aP').value;
document.getElementById('s2aErr').textContent='';
fn(u,p).then(function(){box.style.display='none';}).catch(function(e){document.getElementById('s2aErr').textContent=e.message||'Noe gikk galt';});
}
btn.onclick=function(){if(S2A.user){S2A.logout();}else{box.style.display='flex';}};
function init(){
document.body.appendChild(btn);document.body.appendChild(box);render();
document.getElementById('s2aLogin').onclick=function(){go(S2A.login);};
document.getElementById('s2aReg').onclick=function(){go(S2A.register);};
document.getElementById('s2aClose').onclick=function(){box.style.display='none';};
sb.auth.onAuthStateChange(function(_e,s){
setTimeout(function(){
S2A.user=s?s.user:null;
S2A.username=S2A.user?((S2A.user.user_metadata&&S2A.user.user_metadata.username)||S2A.user.email.split('@')[0]):null;
S2A.ready=true;render();
S2A.cbs.forEach(function(f){try{f();}catch(e){console.error(e);}});
},0);
});
}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
