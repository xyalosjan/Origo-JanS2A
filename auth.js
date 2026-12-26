(function(){
var URL='https://hxhuyolaviqrfpherhtg.supabase.co',KEY='sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja';
var sb=window.supabase.createClient(URL,KEY);
var S2A={user:null,username:null,ready:false,cbs:[]};
window.S2A=S2A;
S2A.sb=sb;
var au=null,needName=false;
function $(id){return document.getElementById(id);}
function valid(u){return /^[a-z0-9_]{3,20}$/i.test(u);}
function msg(e){
var m=(e&&e.message)||'Noe gikk galt';
if(/rate limit/i.test(m))return 'For mange forsøk, vent litt';
if(/invalid login/i.test(m))return 'Feil e-post eller passord';
if(/not confirmed/i.test(m))return 'Bekreft e-posten din først. Sjekk innboksen';
if(/already (been )?registered|already exists/i.test(m))return 'E-posten er allerede i bruk';
if(/invalid.*email|email.*invalid/i.test(m))return 'Ugyldig e-postadresse';
if(/password/i.test(m)&&/(least|short|weak)/i.test(m))return 'Passordet må ha minst 6 tegn';
if(/anonymous/i.test(m))return 'Gjest-innlogging er ikke slått på i Supabase';
if(/provider/i.test(m))return 'Google er ikke satt opp i Supabase';
return m;
}
function fire(){S2A.ready=true;render();S2A.cbs.forEach(function(f){try{f();}catch(e){console.error(e);}});}
S2A.onChange=function(f){S2A.cbs.push(f);if(S2A.ready)f();};
S2A.isGuest=function(){return !!(au&&au.is_anonymous);};
async function ensureRow(){
var r=await sb.from('saves').upsert({user_id:au.id,username:S2A.username},{onConflict:'user_id',ignoreDuplicates:true});
if(r.error&&r.error.code==='23505')throw new Error('Brukernavnet er tatt');
if(r.error)throw new Error('Kunne ikke opprette profil: '+r.error.message);
}
async function resolve(){
S2A.user=null;S2A.username=null;needName=false;
if(!au)return;
var r=await sb.from('saves').select('username').eq('user_id',au.id).maybeSingle();
var name=r.data&&r.data.username;
if(!name){
var m=au.user_metadata&&au.user_metadata.username;
if(m&&valid(m)){S2A.username=m;await ensureRow();name=m;}
}
if(name){S2A.username=name;S2A.user=au;}else{needName=true;}
}
S2A.claim=async function(name){
if(!valid(name))throw new Error('Navn: 3-20 tegn, kun bokstaver, tall og _');
name=name.toLowerCase();
var f=await sb.rpc('username_free',{n:name});
if(f.error)throw new Error(msg(f.error));
if(f.data===false)throw new Error('Brukernavnet er tatt');
if(!au){
var r=await sb.auth.signInAnonymously({options:{data:{username:name}}});
if(r.error)throw new Error(msg(r.error));
au=r.data.user;
}else{
var u=await sb.auth.updateUser({data:{username:name}});
if(u.error)throw new Error(msg(u.error));
au=u.data.user;
}
S2A.username=name;
await ensureRow();
await resolve();
fire();
};
S2A.login=S2A.claim;
S2A.register=S2A.claim;
S2A.signup=async function(email,name,pw){
if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Ugyldig e-postadresse');
if(!valid(name))throw new Error('Navn: 3-20 tegn, kun bokstaver, tall og _');
if(!pw||pw.length<6)throw new Error('Passordet må ha minst 6 tegn');
name=name.toLowerCase();
var f=await sb.rpc('username_free',{n:name});
if(f.error)throw new Error(msg(f.error));
if(f.data===false)throw new Error('Brukernavnet er tatt');
var back=location.origin+location.pathname;
if(au&&au.is_anonymous){
var u=await sb.auth.updateUser({email:email,password:pw,data:{username:name}},{emailRedirectTo:back});
if(u.error)throw new Error(msg(u.error));
return 'confirm';
}
var r=await sb.auth.signUp({email:email,password:pw,options:{data:{username:name},emailRedirectTo:back}});
if(r.error)throw new Error(msg(r.error));
if(r.data.user&&r.data.user.identities&&r.data.user.identities.length===0)throw new Error('E-posten er allerede i bruk');
if(r.data.session){au=r.data.session.user;S2A.username=name;await ensureRow();await resolve();fire();return 'ok';}
return 'confirm';
};
S2A.signin=async function(email,pw){
if(!email||!pw)throw new Error('Skriv inn e-post og passord');
var r=await sb.auth.signInWithPassword({email:email,password:pw});
if(r.error)throw new Error(msg(r.error));
au=r.data.user;
await resolve();
fire();
};
S2A.google=async function(){
var r=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
if(r.error)throw new Error(msg(r.error));
};
S2A.linkGoogle=async function(){
var r=await sb.auth.linkIdentity({provider:'google',options:{redirectTo:location.origin+location.pathname}});
if(r.error)throw new Error(msg(r.error));
};
S2A.logout=async function(){
if(au&&au.is_anonymous&&!confirm('Du er gjest. Logger du ut mister du tilgang til navnet og lagringen din, med mindre du har koblet til Google. Logge ut?'))return;
await sb.auth.signOut();
au=null;
await resolve();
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
if(!S2A.user||!S2A.username)return;
var row={user_id:S2A.user.id,username:S2A.username,updated_at:new Date().toISOString()};
row[game]=data;
var r=await sb.from('saves').upsert(row,{onConflict:'user_id'});
if(r.error)console.error('Lagring feilet',r.error);
};
var btn=document.createElement('button');btn.id='s2aBtn';
btn.style.cssText='position:fixed;top:8px;right:8px;z-index:9999;padding:6px 12px;background:#182a3b;color:#fff;border:1px solid #39536d;border-radius:6px;font:13px system-ui;cursor:pointer';
var box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.7)';
var IS="padding:10px;border-radius:8px;border:1px solid #39536d;background:#182a3b;color:#fff;font:16px system-ui";
box.innerHTML="<div style='background:#10232f;color:#fff;padding:18px;border-radius:10px;width:min(90vw,320px);font:14px system-ui;display:flex;flex-direction:column;gap:8px'><b id='s2aT'>Logg inn</b><p id='s2aI' style='margin:0;color:#9da3d6;font-size:12px'></p><div id='s2aNm' style='display:flex;flex-direction:column;gap:8px'><input id='s2aE' type='email' placeholder='E-post' autocomplete='email' style='"+IS+"'><input id='s2aU' placeholder='Brukernavn' autocomplete='username' maxlength='20' style='"+IS+"'><input id='s2aP' type='password' placeholder='Passord (minst 6 tegn)' autocomplete='current-password' style='"+IS+"'><button id='s2aGo' style='padding:8px'>Logg inn</button><button id='s2aSw' style='padding:6px;background:none;border:none;color:#8ea3ff;cursor:pointer'></button></div><button id='s2aG' style='padding:8px'>Fortsett med Google</button><div id='s2aAc' style='display:none;flex-direction:column;gap:8px'><button id='s2aL' style='padding:8px'>Koble til Google</button><button id='s2aOut' style='padding:8px'>Logg ut</button></div><button id='s2aClose' style='padding:6px'>Lukk</button><p id='s2aErr' style='color:#ffb6ad;margin:0;min-height:1.2em'></p></div>";
var wb=document.createElement('div');
wb.style.cssText='position:fixed;inset:0;z-index:10001;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.75)';
wb.innerHTML="<div style='background:#10232f;color:#fff;padding:22px;border-radius:12px;width:min(92vw,340px);font:14px system-ui;display:flex;flex-direction:column;gap:10px;text-align:center'><b style='font-size:18px'>Velkommen til JanS2A</b><p style='margin:0;color:#9da3d6;font-size:13px'>Logg inn med Google, eller lag en S2A-bruker, for å lagre fremgangen din.</p><button id='s2aWG' style='padding:10px'>Logg inn med Google</button><button id='s2aWN' style='padding:10px'>Opprett S2A-bruker / logg inn</button><button id='s2aWX' style='padding:8px;background:none;color:#8ea3ff;border:none;cursor:pointer'>Spill uten å lagre</button><p id='s2aWE' style='color:#ffb6ad;margin:0;min-height:1.2em;font-size:12px'></p></div>";
function seenGuest(){try{return localStorage.getItem('s2aGuest')==='1';}catch(e){return false;}}
function render(){btn.textContent=S2A.user?S2A.username+(S2A.isGuest()?' (gjest)':'')+' ▾':needName?'Velg navn':'Logg inn';}
var cur='login';
function view(v){
cur=v;
var acc=v==='acc',pick=v==='pick',sign=v==='signup';
$('s2aT').textContent=acc?(S2A.username||'Konto'):sign?'Opprett S2A-bruker':pick?'Velg brukernavn':'Logg inn';
$('s2aI').textContent=acc?(S2A.isGuest()?'Gjest: lagres bare i denne nettleseren. Opprett en S2A-bruker eller koble til Google for å beholde den.':'Logget inn'+(au&&au.email?' som '+au.email:'')+'.'):sign?'Lag en bruker med e-post og passord. Brukernavnet vises på leaderboard.':pick?'Velg et brukernavn som vises på leaderboard.':'Logg inn med e-post og passord, eller bruk Google.';
$('s2aNm').style.display=acc?'none':'flex';
$('s2aE').style.display=acc||pick?'none':'block';
$('s2aU').style.display=sign||pick?'block':'none';
$('s2aP').style.display=acc||pick?'none':'block';
$('s2aP').autocomplete=sign?'new-password':'current-password';
$('s2aGo').textContent=sign?'Opprett bruker':pick?'Fortsett':'Logg inn';
$('s2aSw').style.display=acc||pick?'none':'block';
$('s2aSw').textContent=sign?'Har du allerede bruker? Logg inn':'Ny her? Opprett S2A-bruker';
$('s2aG').style.display=acc||pick?'none':'block';
$('s2aAc').style.display=acc?'flex':'none';
$('s2aL').style.display=S2A.isGuest()?'block':'none';
$('s2aErr').textContent='';
box.style.display='flex';
}
S2A.open=view;
function fail(e){var x=$('s2aErr');x.style.color='#ffb6ad';x.textContent=(e&&e.message)||'Noe gikk galt';}
function done(){if(needName)view('pick');else box.style.display='none';}
function go(){
var x=$('s2aErr');x.textContent='';x.style.color='#ffb6ad';
var p;
if(cur==='signup')p=S2A.signup($('s2aE').value.trim(),$('s2aU').value.trim(),$('s2aP').value).then(function(r){if(r==='confirm'){x.style.color='#9fe3b0';x.textContent='Sjekk e-posten din og bekreft kontoen. Deretter kan du logge inn.';}else done();});
else if(cur==='pick')p=S2A.claim($('s2aU').value.trim()).then(function(){box.style.display='none';});
else p=S2A.signin($('s2aE').value.trim(),$('s2aP').value).then(done);
p.catch(fail);
}
btn.onclick=function(){view(S2A.user?'acc':needName?'pick':'login');};
async function boot(){
try{
var r=await sb.auth.getSession();
au=r.data&&r.data.session?r.data.session.user:null;
await resolve();
}catch(e){console.error(e);}
fire();
if(needName)view('pick');
else if(!S2A.user&&window.top===window.self&&!seenGuest())wb.style.display='flex';
}
function init(){
document.body.appendChild(btn);document.body.appendChild(box);document.body.appendChild(wb);render();
$('s2aGo').onclick=go;
$('s2aSw').onclick=function(){view(cur==='signup'?'login':'signup');};
$('s2aG').onclick=function(){S2A.google().catch(fail);};
$('s2aL').onclick=function(){S2A.linkGoogle().catch(fail);};
$('s2aOut').onclick=function(){S2A.logout().then(function(){box.style.display='none';}).catch(fail);};
$('s2aClose').onclick=function(){box.style.display='none';};
['s2aE','s2aU','s2aP'].forEach(function(id){$(id).addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter')go();},true);});
$('s2aWG').onclick=function(){S2A.google().catch(function(e){$('s2aWE').textContent=(e&&e.message)||'Noe gikk galt';});};
$('s2aWN').onclick=function(){wb.style.display='none';view('signup');};
$('s2aWX').onclick=function(){try{localStorage.setItem('s2aGuest','1');}catch(e){}wb.style.display='none';};
boot();
}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
