const Image=class{},window={addEventListener(){}},assert=require('assert'),fs=require('fs'),document={querySelector:()=>({getContext(){},insertBefore(){}}),createElement:()=>({})};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=()=>{};
let wins=0;
for(let i=0;i<500;i++){
 init()
 for(let j=1;j<=15;j++){
 wave=j;phase='expand';plan();let p=pick(ports);expand(p);expand(p);assert.equal(world.size,61*(j+1));assert(ports.length);
 for(let e of ports){
 let a=e.end,n=0;while(a!==keep){assert(a.next&&d2(a,a.next)<78);a=a.next;assert(n++<250)}
 }
 if(i<10){
 let road=[...world.values()].filter(a=>a.road);
 for(let k=0;k<3;k++){
 let i=j%3===0?2:0;chosen=i;
 let best=[...world.values()].filter(clear).map(a=>[a,road.filter(b=>d2(a,b)<range(a,i)).length]).sort((a,b)=>b[1]-a[1])[0];build(best[0])
 }
 start();for(let k=0;k<7500&&phase==="fight";k++)tick(.05);assert(phase!=='fight');if(!lives)break;
 }
 }
 if(i<10)console.log(i,wave,lives)
}
console.log('OK')
`)