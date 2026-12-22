import {BY} from './items.js';
const foes=(G,p)=>G.players.filter(q=>q!==p);
const leader=(G,p)=>foes(G,p).sort((a,b)=>b.goblets-a.goblets||b.keys-a.keys||b.hp-a.hp)[0];
function itemScore(G,p,id){
  const it=BY[id],h=it.bot||{},E=foes(G,p),B=G.board;
  switch(h.use){
    case'enemy_in_line':return['f','b'].some(d=>B.firstInLine(p.node,d,it.range,E))?8:0;
    case'enemy_in_range':return E.some(q=>B.dist(p.node,q.node)<=(h.range||3))?9:0;
    case'low_hp':return p.hp<=h.below?10:(p.hp<=75?3:0);
    case'enemy_near':return E.some(q=>q.node!==p.node&&B.dist(p.node,q.node)<=h.range)?5:1;
    case'enemy_has_loot':return E.some(q=>q.keys>0)?7:(E.some(q=>q.items.length)?3:0);
    case'portal_gain':return Math.max(...E.map(q=>B.dist(p.node,G.goblet)-B.dist(q.node,G.goblet)))>=4?8:0;
    case'leader_or_weak':return 6;
    case'rocket':return p.keys>=3&&B.dist(p.node,G.goblet)>=6?7:3;
    case'defend':return p.hp<60?6:2;
    case'gamble':return 4;
    case'summon':return 5;
    case'leader':return leader(G,p).goblets>=1?9:4;
    case'enemy_has_items':return E.some(q=>q.items.length>1)?5:2;
    case'challenge':return E.some(q=>q.goblets>0)?7:2;
    default:return 1;
  }
}
function targetScore(G,p,q,it){
  const B=G.board;
  switch(it.id){
    case'kjevle':case'bjelle':return 100-q.hp+q.goblets*20;
    case'laneklo':return q.keys*10+q.items.length;
    case'virvel':return B.dist(p.node,G.goblet)-B.dist(q.node,G.goblet);
    case'nordlys':return q.goblets*30+q.keys*5+q.hp/10;
    case'rakfisk':return q.items.length*5+q.hp/20;
    case'tommel':return q.goblets*10;
    default:return q.goblets*10+q.keys;
  }
}
export function botAsk(G,p,kind,options,meta={}){
  const B=G.board,sk=G.skill??.6,R=G.rng,vals=options.map(o=>o.value);
  switch(kind){
    case'turn':{
      if(R()>sk*1.1+.25)return vals.includes('roll')?'roll':vals[0];
      let best=null,bs=3.5;
      for(const o of options){
        if(typeof o.value!=='string'||!o.value.startsWith('item:'))continue;
        const s=itemScore(G,p,p.items[+o.value.slice(5)])+R()*2;
        if(s>bs){bs=s;best=o.value}
      }
      return best||(vals.includes('roll')?'roll':vals[0]);
    }
    case'path':{
      const goal=p.keys>=3?G.goblet:(B.nearestOfType(p.node,'key')??G.goblet);
      if(R()>sk+.25)return vals[Math.floor(R()*vals.length)];
      return vals.slice().sort((a,b)=>B.dist(a,goal)-B.dist(b,goal))[0];
    }
    case'target':{
      const it=meta.item;
      return vals.slice().sort((a,b)=>targetScore(G,p,G.players[b],it)-targetScore(G,p,G.players[a],it))[0];
    }
    case'dir':return['f','b'].find(d=>B.firstInLine(p.node,d,meta.item.range,foes(G,p)))||'f';
    case'egg':{
      const E=foes(G,p).sort((a,b)=>B.dist(meta.pos,a.node)-B.dist(meta.pos,b.node));
      const t=E[0];
      if(!t||B.dist(meta.pos,t.node)<=meta.item.radius)return'x';
      const to=B.stepToward(meta.pos,t.node);
      return B.next(meta.pos).includes(to)?'f':'b';
    }
    case'shop':return p.keys>=4&&vals.includes('buy:0')?'buy:0':'skip';
    default:return vals[0];
  }
}
