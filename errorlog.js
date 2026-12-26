/* JanS2A felles feillogg. Skriver feil til Supabase (error_logs) og viser dem pa skjermen. */
(function(){
var URL='https://hxhuyolaviqrfpherhtg.supabase.co',KEY='sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja';
var seen={},bar=null,tekst=null,antall=0;
function send(row){
try{
fetch(URL+'/rest/v1/error_logs',{
method:'POST',
headers:{'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+KEY,'Prefer':'return=minimal'},
body:JSON.stringify(row),
keepalive:true
}).catch(function(){});
}catch(e){}
}
function vis(melding){
if(!document.body)return;
if(!bar){
bar=document.createElement('div');
bar.setAttribute('role','alert');
bar.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#3a1218;color:#ffd9d2;font:13px/1.45 system-ui,sans-serif;padding:10px 44px 10px 14px;border-top:2px solid #f26463;box-shadow:0 -4px 18px #0008';
tekst=document.createElement('div');
tekst.style.cssText='max-width:1100px;margin:0 auto;white-space:pre-wrap;word-break:break-word';
var lukk=document.createElement('button');
lukk.textContent='\u00d7';
lukk.setAttribute('aria-label','Lukk feilmelding');
lukk.style.cssText='position:absolute;top:6px;right:10px;background:none;border:0;color:#ffd9d2;font-size:20px;line-height:1;cursor:pointer';
lukk.onclick=function(){bar.style.display='none';};
bar.appendChild(tekst);bar.appendChild(lukk);
document.body.appendChild(bar);
}
bar.style.display='block';
antall++;
tekst.textContent=melding+(antall>1?'\n(+'+(antall-1)+' flere feil denne okta – se feil.html)':'');
}
function report(kind,message,stack,source,line,col){
var key=kind+'|'+message+'|'+source+'|'+line;
if(seen[key])return;
seen[key]=1;
var user=null;
try{user=(window.S2A&&window.S2A.username)||null;}catch(e){}
var row={
kind:kind,
page:location.pathname.split('/').pop()||'index.html',
message:String(message||'').slice(0,500),
stack:String(stack||'').slice(0,4000),
source:String(source||'').slice(0,300),
line:line||null,
col:col||null,
ua:String(navigator.userAgent||'').slice(0,400),
username:user
};
send(row);
if(kind!=='ressurs')vis(message||'Ukjent feil');
}
window.addEventListener('error',function(e){
if(e.target&&e.target!==window&&e.target.tagName){
var t=e.target.tagName.toLowerCase();
if(t==='script'||t==='img'||t==='link'){
report('ressurs',t+' kunne ikke lastes: '+(e.target.src||e.target.href||''),'',e.target.src||e.target.href||'',null,null);
return;
}
}
report('feil',e.message,e.error&&e.error.stack,e.filename,e.lineno,e.colno);
},true);
window.addEventListener('unhandledrejection',function(e){
var r=e.reason||{};
report('lovet',r.message||String(r),r.stack,'',null,null);
});
document.addEventListener('webglcontextlost',function(e){
report('gpu','GPU-konteksten ble mistet. Last siden pa nytt, eller velg Lav / 720p.',location.href,'',null,null);
},true);
window.S2AErrorLog={report:report};
})();
