import config from './machines.json' with {type:'json'}
import {symbol,matches,cascadeGrid} from './symbols.ts'
import {prepare,factor} from './bonus.ts'

export const machines=config
export const bets=[5,10,20,50,100]
export const tickets=131072
// A ticket deterministically describes an entire round, including any bonus.
// Its only inputs are a uniform random number and a public machine ID.
function generator(seed){
  let state=seed|0
  return ()=>{
    let t=state=(state+0x6D2B79F5)|0
    t=Math.imul(t^t>>>15,t|1)
    t^=t+Math.imul(t^t>>>7,t|61)
    return ((t^t>>>14)>>>0)/4294967296
  }
}
export function ticket(index,bet,id){
  const m=machines[index]
  if(!m||!bets.includes(bet)||!Number.isInteger(id)||id<0||id>=tickets)throw new RangeError('Ugyldig spill, innsats eller trekning')
  const rng=generator(id+Math.imul(m.salt,0x20000)),frames=[],locks=[]
  let total=0,freeSpins=0
  for(let free=0;free<=freeSpins;free++){
    let cells=[]
    for(let i=0;i<15;i++)cells.push(symbol(rng,m,true))
    prepare(m,cells,locks,free)
    for(let cascade=0;cascade<12;cascade++){
      const multiplier=factor(m,cells,free,cascade)
      const {wins,removed,payout,scatter}=matches(cells,m,bet/5,multiplier)
      const newFree=!cascade&&scatter>=3?Math.min(10-freeSpins,free?2:m.spins):0
      freeSpins+=newFree
      total+=payout
      frames.push({cells,wins,removed,locks:locks.filter(i=>cells[i]===8),multiplier,free,newFree,remaining:freeSpins-free,cascade,payout,total,scatter})
      if(!removed.length||cascade===11)break
      cells=cascadeGrid(cells,removed,m,rng)
    }
  }
  return {frames,payout:total,bet,freeSpins}
}
export function spin(index,bet){
  return ticket(index,bet,crypto.getRandomValues(new Uint32Array(1))[0]&(tickets-1))
}
