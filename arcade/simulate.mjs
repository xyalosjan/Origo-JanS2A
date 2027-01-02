import {machines,ticket,tickets} from './engine.ts'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const write=process.argv.includes('--write')
const stats=[]
for(const [i,m] of machines.entries()){
 let hit=0,t=0,t2=0,b=0,max=0,c=0,p=0,avg=0,long=0
 for(let id=0;id<tickets;id++){
  const round=ticket(i,5,id)
  const x=round.payout/5
  hit+=Number(x>0);p+=Number(x>1);t+=x;t2+=x*x;b+=Number(round.freeSpins>0);max=Math.max(x,max);c+=round.frames.length;long=Math.max(long,round.frames.length)
  if(id%521===0){
    assert.equal(round.payout,ticket(i,100,id).payout/20)
    assert.equal(round.payout,round.frames.reduce((sum,f)=>sum+f.wins.reduce((n,w)=>n+w.value,0),0))
    assert(round.freeSpins<=10)
    for(const f of round.frames){
     assert.equal(f.cells.length,15)
     assert(f.cells.every(n=>n>=0&&n<=8))
     assert.equal(new Set(f.removed).size,f.removed.length)
    }
  }
 }
 const pct=n=>+(n*100/tickets).toFixed(4)
 const result={rtp:pct(t),bonusRate:pct(b),hitRate:pct(hit),profitRate:pct(p),maxWin:max,sd:+Math.sqrt(t2/tickets-(t/tickets)**2).toFixed(3),meanHit:+(t/hit).toFixed(3),interval:+(tickets/b).toFixed(2)}
 console.log(m.name,JSON.stringify(result),'longest',long)
 if(write)Object.assign(m,result)
 else {assert(result.rtp>=94&&result.rtp<=97);for(let [k,v] of Object.entries(result))assert.equal(m[k],v)}
}
if(write)fs.writeFileSync(new URL('./machines.json',import.meta.url),JSON.stringify(machines,null,2)+'\n')
