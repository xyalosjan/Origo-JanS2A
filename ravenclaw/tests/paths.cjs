const fs=require('fs'),assert=require('node:assert/strict'),Image=class{},window={addEventListener(){}};
const elements=new Map(),document={querySelector(s){if(!elements.has(s))elements.set(s,{classList:{toggle(){}},insertBefore(){},getContext(){},close(){},showModal(){}});return elements.get(s)},createElement:()=>({})};
const localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=inspect=sound=()=>{};
document.body={classList:{add(){},remove(){}}};
const oldQuery=document.querySelector;
document.querySelector=s=>{const el=oldQuery(s);el.classList.toggle=()=>{};return el};
init();visit();assert.equal(lane,0);
const reachable=new Set([0]);
for(const id of reachable)for(const next of lanes[id][2])reachable.add(next);
assert.equal(reachable.size,2);
const extraIds=annexes.flatMap(([,ids])=>ids);
assert.equal(new Set([...lanes.flatMap(l=>l[1].map(p=>p[0])),...extraIds]).size,18);
stepTo(2);assert.equal(lane,2);returnStep();assert.equal(lane,0);
stepTo(1);returnStep();assert.equal(lane,0);
for(let n=0;n<1;n++){
 stepTo(n);
 const samples=[-90,0,120].map(y=>[roadX(y-blockLength),level(85,y-blockLength)]);
 stepTo(n+1);
 assert.deepEqual(samples,[-90,0,120].map(y=>[roadX(y),level(85,y)]));
}
stepTo(0);
wave=10;gold=6000;estate().stock=[5000,5000,5000];
for(let n of reachable){
 stepTo(n);
 assert.equal(lanes[n][1].length,4);
 for(let id of [...lanes[n][1].map(a=>a[0]),...(!n?extraIds:[])]){
  if(extraIds.includes(id)){enterPanel('more');assert(moreBuildings().includes('data-extra="'+id+'"'))}
  chooseSite(id);
  if(!roomOpen){if(district)develop();else{let ix=parcel;buyLot();selectLot(ix)}}
  if(id===7){assert.equal(inactive(),0);assert.equal(harvest()[1],9)}
  assert(roomOpen);assert.equal(currentLot(parcel).kind,id<6?id:id-6);
  stage.begin();chamber(stage.m,1,id<6?id+12:id-6,1);assert(stage.triangles>60);
  returnStep();assert.equal(lane,n);assert(!roomOpen)
 }
}
assert.equal(siteMap.filter(v=>v.b).length,18);
leave();init();assert(restore());mapSites();assert.equal(siteMap.filter(v=>v.b).length,18);
console.log('Two districts, optional courtyard, automatic staffing reachable, 18 sites, interiors, return paths and saves OK')
`);