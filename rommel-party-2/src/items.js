export let ITEMS=[],BY={};
export function setItems(list){ITEMS=list;BY=Object.fromEntries(list.map(i=>[i.id,i]))}
export function randomItem(rng=Math.random){
  const total=ITEMS.reduce((a,i)=>a+i.weight,0);let x=rng()*total;
  for(const i of ITEMS){x-=i.weight;if(x<=0)return i.id}
  return ITEMS[0].id;
}
const foes=(G,p)=>G.players.filter(q=>q!==p);
export function canUse(G,p,it){
  const E=foes(G,p);
  if(['player','direction','steer'].includes(it.target)&&!E.length)return false;
  switch(it.id){
    case'matpakke':return p.hp<p.maxHp;
    case'kjevle':return E.some(q=>G.board.dist(p.node,q.node)<=it.range);
    case'laneklo':return E.some(q=>q.keys>0||q.items.length>0);
    case'rakfisk':return E.some(q=>q.waste===0);
    case'elgdrakt':return !p.cactus;
    default:return true;
  }
}
export function usableItems(G,p){
  if(p.cactus||p.waste>0)return[];
  return p.items.map((id,idx)=>({id,idx,item:BY[id]})).filter(o=>canUse(G,p,o.item));
}
async function chooseFoe(G,p,it,list){
  const opts=list.map(q=>({value:q.id,label:`${q.name} (${q.hp} liv, ${q.keys}🔑, ${q.goblets}🏆)`}));
  const id=await G.ask(p,'target',`${it.icon} ${it.name}: velg mål`,opts,{item:it});
  return G.players[id];
}
const EFFECTS={
  async sprut(G,p,it){
    const dir=await G.ask(p,'dir',`${it.icon} Velg retning`,[{value:'f',label:'Fremover ➡️'},{value:'b',label:'Bakover ⬅️'}],{item:it});
    const hit=G.board.firstInLine(p.node,dir,it.range,foes(G,p));
    await G.fx('projectile',{p,dir,hit,item:it});
    if(hit)await G.damage(hit,it.damage,p,it.name);else await G.fx('miss',{p});
  },
  async kjevle(G,p,it){
    const t=await chooseFoe(G,p,it,foes(G,p).filter(q=>G.board.dist(p.node,q.node)<=it.range));
    await G.fx('projectile',{p,hit:t,item:it});await G.damage(t,it.damage,p,it.name);
  },
  async matpakke(G,p,it){const n=Math.min(it.heal,p.maxHp-p.hp);p.hp+=n;await G.fx('heal',{p,n})},
  async musefelle(G,p,it){G.traps.push({node:p.node,owner:p.id,left:it.rounds,damage:it.damage});await G.fx('trap',{p,node:p.node})},
  async laneklo(G,p,it){
    const t=await chooseFoe(G,p,it,foes(G,p).filter(q=>q.keys>0||q.items.length>0));
    await G.fx('beam',{p,t});
    if(t.keys>0){t.keys--;p.keys++;await G.fx('steal',{p,t,what:'🔑 nøkkel'})}
    else if(t.items.length&&p.items.length<G.maxItems){const id=t.items.splice(Math.floor(G.rng()*t.items.length),1)[0];p.items.push(id);await G.fx('steal',{p,t,what:BY[id].icon+' '+BY[id].name})}
  },
  async gammelost(G,p,it){
    let e=p.node;
    for(let s=it.steps;s>0;s--){
      const v=await G.ask(p,'egg',`🧀 Styr gammelosten (${s} steg igjen)`,[{value:'f',label:'Frem ➡️'},{value:'b',label:'Tilbake ⬅️'},{value:'x',label:'💥 Detoner'}],{pos:e,item:it});
      if(v==='x')break;
      const ns=v==='f'?G.board.next(e):G.board.prev(e);
      if(ns.length)e=ns[0];
      await G.fx('egg',{p,node:e});
    }
    await G.fx('explode',{node:e,item:it});
    for(const q of G.players)if(G.board.dist(q.node,e)<=it.radius)await G.damage(q,it.damage,p,it.name);
  },
  async virvel(G,p,it){
    const t=await chooseFoe(G,p,it,foes(G,p));
    p.noRoll=true;
    await G.fx('portal',{p,t});
    if(t.cactus){t.cactus=false;await G.fx('block',{p:t,why:it.name});return}
    [p.node,t.node]=[t.node,p.node];await G.fx('warp',{p});await G.fx('warp',{p:t});
  },
  async bjelle(G,p,it){
    const t=await chooseFoe(G,p,it,foes(G,p));
    await G.fx('drop',{p,t});await G.damage(t,it.damage,p,it.name);
  },
  async akebrett(G,p,it){
    await G.fx('rocket',{p});
    await G.walk(p,it.distance,{rocket:it});
    p.noRoll=true;
    return{land:true};
  },
  async elgdrakt(G,p){p.cactus=true;await G.fx('shield',{p})},
  async luke(G,p,it){
    const outs=[
      ['+3 nøkler 🔑',async()=>{p.keys+=3}],
      ['+40 liv 💚',async()=>{p.hp=Math.min(p.maxHp,p.hp+40)}],
      ['Et nytt item 🎁',async()=>{await G.giveItem(p)}],
      ['Eksplosjon! -30 liv 💥',async()=>{await G.damage(p,30,null,'Julekalenderen')}],
      ['Mister 2 nøkler 😭',async()=>{p.keys=Math.max(0,p.keys-2)}],
      ['Sendt tilbake til start 🏁',async()=>{p.node=G.board.node(0).id}],
      ['+1 nøkkel og +20 liv ✨',async()=>{p.keys++;p.hp=Math.min(p.maxHp,p.hp+20)}]
    ];
    const o=outs[Math.floor(G.rng()*outs.length)];
    await G.fx('reveal',{p,text:o[0]});await o[1]();
  },
  async floyte(G,p,it){G.monsters.push({node:p.node,owner:p.id,left:it.rounds,damage:it.damage});await G.fx('summon',{p,node:p.node})},
  async nordlys(G,p,it){
    const t=await chooseFoe(G,p,it,foes(G,p));
    G.lasers.push({owner:p.id,target:t.id});await G.fx('laserWarn',{p,t});
  },
  async rakfisk(G,p,it){
    const t=await chooseFoe(G,p,it,foes(G,p).filter(q=>q.waste===0));
    t.waste=it.turns;await G.fx('goo',{p,t});
  },
  async tommel(G,p,it){
    const t=await chooseFoe(G,p,it,foes(G,p));
    await G.fx('arcade',{p,t});
    if(!G.mg)return;
    const res=await G.mg.run([p,t],{mode:'arcade'});
    const w=res[0].player,l=w===p?t:p;
    w.stats.mini++;
    if(l.goblets>0){l.goblets--;w.goblets++;await G.fx('goblet',{p:w,stolen:true})}else{w.keys+=2;await G.fx('key',{p:w,n:2})}
  }
};
export async function useItem(G,p,idx){
  const id=p.items.splice(idx,1)[0],it=BY[id];
  await G.fx('item',{p,item:it});
  return (await EFFECTS[id](G,p,it))||{};
}
