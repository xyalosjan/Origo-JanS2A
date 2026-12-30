const fs=require('node:fs'),assert=require('node:assert/strict'),Image=class{},window={addEventListener(){}};
const document={querySelector:()=>({getContext(){},insertBefore(){}}),createElement:()=>({getContext(){return null}})};
eval(fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('init();window')[0]+`
let cases=0;
for(let frame=0;frame<12;frame++){
 yaw=frame*tau/12;pitch=.23+frame*.075;
 for(let i=0;i<19;i++){
 for(let lv=1;lv<=(i<8?3:1);lv++){
 let f={x:0,y:0,h:0,shield:2,raged:frame>6};stage.begin();stage.place(f,frame*.17);
 if(i<8)towerModel(stage.m,i,lv,frame*.1,frame/12);
 else if([1,3,6,7,9].includes(i-8))beastModel(stage.m,i-8,frame,frame/10,f);
 else warriorModel(stage.m,i-8,frame,frame/10,f);
 assert(stage.triangles>80&&stage.triangles<5000);
 cases++
 }
 }
}
console.log(cases,'model views passed');
`)