export function prepare(m,cells,locks,free){
  if(!free)return
  if(m.mode==='ice'){
    for(const j of locks)cells[j]=8
    for(let j=0;j<15&&locks.length<2;j++)if(cells[j]===8&&!locks.includes(j))locks.push(j)
  }
  if(m.mode==='sky'){
    const j=cells.indexOf(8)
    if(j>=0)for(let i=j-j%3;i<j-j%3+3;i++)if(cells[i]!==7)cells[i]=8
  }
}

export function factor(m,cells,free,cascade){
  let k=1+Math.floor(free/2)
  if(m.mode==='tide')k+=Math.min(cascade,3)
  if(m.mode==='dragon'&&cells.includes(8))k++
  if(m.mode==='blast'){
    for(const c of cells)if(c===8)k+=2
    if(free)k+=cascade
  }
  return Math.min(m.maxMult,k)
}
