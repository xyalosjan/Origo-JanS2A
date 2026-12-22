export const TILES={
  start:{c:'#6b8f3a',i:'🏁',n:'Start'},plain:{c:'#9a8a6a',i:'',n:'Vanlig rute'},key:{c:'#e0b22a',i:'🔑',n:'Nøkkel'},
  item:{c:'#c7782e',i:'🎁',n:'Item'},chest:{c:'#9b6a3a',i:'📦',n:'Kiste'},shop:{c:'#3f8f8a',i:'🛒',n:'Butikk'},
  hazard:{c:'#a83a3a',i:'☠️',n:'Fare'},mini:{c:'#7a4fb0',i:'🎮',n:'Minispill-duell'},heal:{c:'#4aa860',i:'💚',n:'Helbred'}
};
export class Board{
  constructor(d){
    this.id=d.id;this.name=d.name;this.spots=d.gobletSpots;this.nodes=d.nodes;
    this.byId=new Map(d.nodes.map(n=>[n.id,n]));
    this.prevMap=new Map(d.nodes.map(n=>[n.id,[]]));
    for(const n of d.nodes)for(const m of n.next)this.prevMap.get(m).push(n.id);
    this.adj=new Map(d.nodes.map(n=>[n.id,new Set([...n.next,...this.prevMap.get(n.id)])]));
    this.D=new Map(d.nodes.map(n=>[n.id,this.bfs(n.id)]));
  }
  bfs(s){const d=new Map([[s,0]]),q=[s];while(q.length){const a=q.shift();for(const b of this.adj.get(a))if(!d.has(b)){d.set(b,d.get(a)+1);q.push(b)}}return d}
  next(i){return this.byId.get(i).next}
  prev(i){return this.prevMap.get(i)}
  type(i){return this.byId.get(i).t}
  node(i){return this.byId.get(i)}
  dist(a,b){return this.D.get(a).get(b)}
  stepToward(a,b){let best=a,bd=this.dist(a,b);for(const n of this.adj.get(a)){const d=this.dist(n,b);if(d<bd){bd=d;best=n}}return best}
  line(i,dir,n){const out=[];let c=i;for(let k=0;k<n;k++){const l=dir==='f'?this.next(c):this.prev(c);if(!l.length)break;c=l[0];out.push(c)}return out}
  firstInLine(i,dir,n,players){for(const id of this.line(i,dir,n)){const h=players.find(p=>p.node===id);if(h)return h}return null}
  nearestOfType(from,t){let best=null,bd=1e9;for(const n of this.nodes)if(n.t===t){const d=this.dist(from,n.id);if(d<bd){bd=d;best=n.id}}return best}
  label(i){const t=this.type(i);return `${TILES[t].i} ${TILES[t].n} #${i}`}
}
