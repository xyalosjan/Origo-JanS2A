(function(){
if(typeof things==='undefined')return;
for(let i=things.length-1;i>=0;i--){
 try{if(String(things[i].t()).indexOf('Buck')>=0)things.splice(i,1);}catch(e){}
}
})();
