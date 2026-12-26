/* JanS2A felles feillogg. Skriver uventede feil til Supabase-tabellen error_logs. */
(function(){
var URL='https://hxhuyolaviqrfpherhtg.supabase.co',KEY='sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja';
var seen={};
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
function report(kind,message,stack,source,line,col){
var key=kind+'|'+message+'|'+source+'|'+line;
if(seen[key])return;
seen[key]=1;
var user=null;
try{user=(window.S2A&&window.S2A.username)||null;}catch(e){}
send({
kind:kind,
page:location.pathname.split('/').pop()||'index.html',
message:String(message||'').slice(0,500),
stack:String(stack||'').slice(0,4000),
source:String(source||'').slice(0,300),
line:line||null,
col:col||null,
ua:String(navigator.userAgent||'').slice(0,400),
username:user
});
}
window.addEventListener('error',function(e){
if(e.target&&e.target!==window&&e.target.tagName){
var t=e.target.tagName.toLowerCase();
if(t==='script'||t==='img'||t==='link'){
report('ressurs',t+' kunne ikke lastes',(e.target.src||e.target.href||''),'',null,null);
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
report('gpu','GPU-kontekst mistet',location.href,'',null,null);
},true);
window.S2AErrorLog={report:report};
})();
