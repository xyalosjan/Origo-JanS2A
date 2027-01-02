// 7 is a scatter, 8 substitutes for one paying family only.
export function symbol(rng,m,opening){
  const x=rng()
  if(x<m.wild)return 8
  if(opening && x<m.wild+m.scatterChance)return 7
  return Math.floor(rng()*7)
}

export function matches(cells,m,unit,multiplier){
  const counts=[0,0,0,0,0,0,0,0,0]
  for(const c of cells)counts[c]++
  const score=(index,n)=>n<5?0:unit*Math.round(m.pay[index]*5)*multiplier*(n===5?1:n===6?2:n===7?3:5)
  let best=0,chosen=-1
  if(counts[8])for(let i=0;i<7;i++){
    const s=score(i,counts[i]+counts[8])
    if(counts[i]&&s>best){best=s;chosen=i}
  }
  const wins=[],removed=[]
  let payout=0
  for(let i=0;i<7;i++){
    const value=score(i,counts[i]+(i===chosen?counts[8]:0))
    if(!value)continue
    const ids=[]
    for(let j=0;j<15;j++)if(cells[j]===i||cells[j]===8&&i===chosen){
      ids.push(j);removed.push(j)
    }
    wins.push({symbol:i,ids,value})
    payout+=value
  }
  return {wins,removed,payout,scatter:counts[7]}
}

export function cascadeGrid(cells,removed,m,rng){
  const next=cells.slice()
  for(let end=2;end<15;end+=3){
    let dst=end
    for(let j=end;j>end-3;j--)if(!removed.includes(j))next[dst--]=cells[j]
    while(dst>end-3)next[dst--]=symbol(rng,m,false)
  }
  return next
}
