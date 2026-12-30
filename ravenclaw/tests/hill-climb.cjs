/* Run node ravenclaw/tests/hill-climb.cjs [seed-count] [first-seed] [simulation-step].
   Pure combat simulation, no user save or network. Only the ability to plan
   tower purchases differs between policies; equal auto-relic choices, no spells. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const count=+(process.argv[2]||6),first=+(process.argv[3]||1),dt=+(process.argv[4]||.05);
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('init();window')[0];
const Image=class{},window={addEventListener(){}},document={createElement:()=>({}),querySelector:()=>({insertBefore(){},getContext(){}})};
function study(){
 if(!process.env.LOOSE)process.env.LOOSE='1';
 ui=dialog=fit=resize=inspect=checkpoint=giftScreen=()=>{};
 const initial=[14,12,39,63,23,17,16,37],baseHp=health;

 const choices=[[0,1,2,4,3,5,6,7],[0],[0,0,2,0,1,0,0]];
 const maps=new Map();
 function run(id,policy,variant){
  let x=id*1234567>>>0;Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
  seed=x;init();
  kinds.forEach((k,i)=>k[3]=initial[i]+(variant.adjust?.[i]||0));
  health=i=>baseHp(i)*(1+(variant.tail||0)*Math.max(0,wave-6)/9)*(i===3?(variant.boss||1):1);
  let hp=[],purchases=0,turn=0,upgrades=0,losses=[],money=0;
  for(let j=1;j<=15;j++){
   // Independent random stream per turn, same terrain and biome choices on each policy.
   seed=x=(id*1793+j*100003)>>>0;wave=j;plan();
   let port=ports[(j+id)%ports.length],zone=(j+id)%3;expand(port,draft(port,zone));
   let cacheKey=id+'-'+j;
   if(!maps.has(cacheKey)){
    let use=new Map();
    for(let e of ports){let v=e.end;while(v){use.set(v,(use.get(v)||0)+1/ports.length);v=v.next}}
    let available=[...world.values()].filter(clear).map(a=>{
      let roads=[];for(let [b,weight] of use){let dist=d2(a,b)-a.h*2.7;if(dist<=285)roads.push([dist,weight])}
      return {id:key(a.q,a.r),roads}
    }).filter(o=>o.roads.length);
    maps.set(cacheKey,available)
   }
   let spots=maps.get(cacheKey);
   for(let z=0;z<5;z++){
    let order=choices[policy],i=order[turn%order.length];
    let max=0,site=null;
    for(let a of spots){
     let cell=world.get(a.id);
     if(!clear(cell))continue;
     let score=0;
     for(let [d,value] of a.roads)if(d<=kinds[i][2]+(hasRelic(1)?18:0))score+=policy===2?1:value;
     if(policy===0&&score>0)score*=1+Math.min(2,links(cell,i).length)*.09;
     if(policy===2&&process.env.LOOSE==='1')score*=.58+.84*Math.abs(Math.sin(cell.seed*42+j));if(score>max){max=score;site=cell}
    }
    let better,best=0;
    if(!policy&&built.length>=4){
      for(let a of built){
       let t=a.tower;if(t.lv===3||price(a)>gold)continue;
       let value=(t.log?.damage||0)/price(a);
       if(value>best){best=value;better=a}
      }
    }
    if(better&&(purchases%3===1||gold<kinds[i][1])){
     focus=better;build(better);upgrades++;purchases++;continue
    }
    if(!site||gold<kinds[i][1])break;
    chosen=i;build(site);assert(site.tower);turn++;purchases++;
   }
   start();let previous=lives;
   for(let frame=0;phase==='fight'&&frame<15000;frame++)tick(dt);
   assert(phase!=='fight');hp.push(lives);losses.push(previous-lives);if(lives===0)break;
   if(gifts.length){
    let boon=[0,1,2,3,4,5].find(n=>gifts.includes(n));boons.push(boon);if(boon===2)gold+=95;if(boon===3)lives=Math.min(20,lives+5);gifts=[]
   }
  }
  return {hp,losses,upgrades,turn,wave,lives}
 }
 function summary(runs){
   let avg=f=>+(runs.reduce((sum,a)=>sum+f(a),0)/runs.length).toFixed(2);
   return {wins:runs.filter(a=>a.lives>0).length,hp:[5,10,12,14,15].map(w=>avg(a=>a.hp[w-1]||0)),firstLeak:avg(a=>a.losses.findIndex(b=>b>0)===-1?16:a.losses.findIndex(b=>b>0)+1),avgWave:avg(a=>a.wave),upgrades:avg(a=>a.upgrades),series:runs.map(a=>a.lives||-a.wave)}
 }
 console.log({count,first,dt});
 // Each round mutates one parameter, rejecting a score that fails to improve.
 function measure(v){
 const [mixed,arrow,casual]=choices.map((_,p)=>summary(Array.from({length:count},(_,n)=>run(first+n,p,v))));
 const score=-(2*Math.abs(18-mixed.hp[4])+Math.abs(12-arrow.hp[4])+Math.abs(9-casual.hp[4])+3*Math.max(0,count*.66-casual.wins)+Math.max(0,19-casual.hp[1]));
 console.log(JSON.stringify({v,score,end:[mixed.hp[4],arrow.hp[4],casual.hp[4]],wins:[mixed.wins,arrow.wins,casual.wins]}));
 return score
 }
 if(process.env.HOLDOUT){
 for(const v of [{name:'before'},{name:'standard',adjust:[-1,2,4,0,0,3,2,2]},{name:'veteran',tail:.25,adjust:[-1,2,4,0,0,3,2,2],boss:1.16}])measure(v);
 return
 }
 let best={},score=measure(best);
 for(const mutation of [{tail:.25},{adjust:[-1,2,4,0,0,3,2,2]},{tail:.38},{boss:1.16},{tail:.18},{adjust:[-2,2,4,0,0,3,2,2]}]){
 const next={...best,...mutation};const trial=measure(next);
 if(trial>score){best=next;score=trial}
 }
 console.log('Winner',best,score)
}
eval(src+'\n('+study.toString()+')()')