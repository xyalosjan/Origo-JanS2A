import {Board} from './board.js';
import {BY,randomItem,usableItems,useItem} from './items.js';
import {botAsk} from './bots.js';
import {roll} from './dice.js';

export const COLORS=['#ff4f6d','#4fb3ff','#6ee06e','#ffb02e','#c58bff','#ffe24a','#2dd4bf','#ff7ac6'];
export const GOBLET_COST=3;

export class Game{
  constructor({board,players,rounds=10,io,minigames=null,rng=Math.random,skill=.6}){
    this.io=io;this.mg=minigames;this.rng=rng;this.skill=skill;this.rounds=rounds;
    this.board=new Board(board);this.maxItems=6;
    this.players=players.map((d,i)=>({
      id:i,name:d.name,kind:d.kind||'bot',char:d.char,color:COLORS[i],hp:100,maxHp:100,keys:0,goblets:0,
      node:0,items:[],cactus:false,waste:0,noRoll:false,skip:false,dead:false,
      stats:{dmg:0,taken:0,mini:0,kills:0}
    }));
    this.round=0;this.traps=[];this.monsters=[];this.lasers=[];this.over=false;this.finalRound=false;
    this.goblet=this.pickGoblet();
  }
  pickGoblet(except){const s=this.board.spots.filter(x=>x!==except);return s[Math.floor(this.rng()*s.length)]}
  fx(type,data={}){return Promise.resolve(this.io.fx?this.io.fx(type,data):null)}
  async ask(p,kind,title,options,meta={}){
    if(options.length===1&&kind!=='turn')return options[0].value;
    if(p.kind==='bot'){await this.fx('think',{p});return botAsk(this,p,kind,options,meta)}
    return this.io.ask(p,kind,title,options,meta);
  }
  snapshot(){
    return{round:this.round,rounds:this.rounds,final:this.finalRound,goblet:this.goblet,boardId:this.board.id,
      traps:this.traps,monsters:this.monsters,
      players:this.players.map(p=>({id:p.id,name:p.name,kind:p.kind,color:p.color,hp:p.hp,maxHp:p.maxHp,keys:p.keys,goblets:p.goblets,node:p.node,items:p.items,cactus:p.cactus,waste:p.waste}))};
  }
  async giveItem(p,id=randomItem(this.rng)){
    if(p.items.length>=this.maxItems){await this.fx('full',{p});return false}
    p.items.push(id);await this.fx('gain',{p,item:BY[id]});return true;
  }
  async damage(p,n,src,why){
    if(p.cactus){p.cactus=false;await this.fx('block',{p,why});return 0}
    const real=Math.min(n,p.hp);p.hp-=real;p.stats.taken+=real;if(src&&src!==p)src.stats.dmg+=real;
    await this.fx('damage',{p,n:real,why,src});
    if(p.hp<=0)await this.die(p,src);
    return real;
  }
  async die(p,src){
    if(src&&src!==p)src.stats.kills++;
    if(p.keys>0)p.keys--;
    p.hp=60;p.node=0;p.dead=true;
    await this.fx('die',{p,src});
  }
  async walk(p,steps,{rocket=null}={}){
    for(let i=0;i<steps&&!this.over;i++){
      const nx=this.board.next(p.node);
      const to=nx.length>1?await this.ask(p,'path','Velg vei',nx.map(id=>({value:id,label:this.board.label(id)})),{steps:steps-i}):nx[0];
      await this.fx('step',{p,from:p.node,to});
      p.node=to;
      if(rocket){for(const q of this.players)if(q!==p&&q.node===to)await this.damage(q,rocket.damage,p,rocket.name)}
      else await this.passEffects(p);
      if(p.dead)return;
    }
  }
  async passEffects(p){
    for(const t of this.traps.filter(t=>t.node===p.node&&t.owner!==p.id)){await this.fx('trapHit',{p});await this.damage(p,t.damage,this.players[t.owner],'Musefella');if(p.dead)return}
    for(const m of this.monsters.filter(m=>m.node===p.node&&m.owner!==p.id)){await this.damage(p,m.damage,this.players[m.owner],'Trollet');if(p.dead)return}
    if(p.node===this.goblet&&p.keys>=GOBLET_COST){
      p.keys-=GOBLET_COST;p.goblets++;this.goblet=this.pickGoblet(this.goblet);
      await this.fx('goblet',{p});
    }
  }
  async land(p){
    if(p.dead)return;
    const t=this.board.type(p.node);
    await this.fx('land',{p,t});
    if(t==='key'){p.keys++;await this.fx('key',{p,n:1})}
    else if(t==='item')await this.giveItem(p);
    else if(t==='chest')await this.chest(p);
    else if(t==='shop')await this.shop(p);
    else if(t==='hazard')await this.damage(p,10+Math.floor(this.rng()*13),null,'Fare-rute');
    else if(t==='heal'){const n=Math.min(25,p.maxHp-p.hp);p.hp+=n;await this.fx('heal',{p,n})}
    else if(t==='mini')await this.duel(p);
  }
  async chest(p){
    const r=Math.floor(this.rng()*5);
    await this.fx('chest',{p,r});
    if(r===0){p.keys+=2;await this.fx('key',{p,n:2})}
    else if(r===1)await this.giveItem(p);
    else if(r===2)await this.damage(p,15,null,'Fellekiste');
    else if(r===3){p.hp=Math.min(p.maxHp,p.hp+30);await this.fx('heal',{p,n:30})}
    else{p.keys++;await this.giveItem(p)}
  }
  async shop(p){
    if(p.keys<1||p.items.length>=this.maxItems){await this.fx('shopClosed',{p});return}
    const offers=[randomItem(this.rng),randomItem(this.rng)];
    const opts=offers.map((id,i)=>({value:'buy:'+i,label:`${BY[id].icon} ${BY[id].name} (1🔑)`})).concat([{value:'skip',label:'Gå videre'}]);
    const v=await this.ask(p,'shop','🛒 Butikk',opts,{offers});
    if(v!=='skip'){p.keys--;await this.giveItem(p,offers[+v.slice(4)])}
  }
  async duel(p){
    const others=this.players.filter(q=>q!==p);
    if(!this.mg||!others.length)return;
    const o=others[Math.floor(this.rng()*others.length)];
    await this.fx('duel',{p,o});
    const res=await this.mg.run([p,o],{mode:'duel'});
    const w=res[0].player;w.keys++;w.stats.mini++;
    await this.fx('key',{p:w,n:1});
  }
  async turn(p){
    p.dead=false;
    if(p.skip){p.skip=false;await this.fx('skip',{p});return}
    if(p.waste>0){p.waste--;await this.damage(p,8,null,'Rakfisk');if(p.dead)return}
    let usedItem=false,rolled=false;
    await this.fx('turn',{p});
    while(!rolled&&!this.over){
      const opts=[];
      if(!p.noRoll)opts.push({value:'roll',label:'🎲 Kast terning'});
      if(!usedItem)for(const o of usableItems(this,p))opts.push({value:'item:'+o.idx,label:`${o.item.icon} ${o.item.name}`,desc:o.item.desc});
      if(!opts.length)break;
      const v=await this.ask(p,'turn',`${p.name} sin tur`,opts);
      if(v==='roll'){
        rolled=true;const n=roll(this.rng);
        await this.fx('dice',{p,n});
        await this.walk(p,n);
        await this.land(p);
      }else{
        usedItem=true;
        const res=await useItem(this,p,+String(v).slice(5));
        if(res.land)await this.land(p);
        if(p.noRoll)break;
      }
    }
    p.noRoll=false;
  }
  nearestEnemy(from,owner){
    let best=null,bd=1e9;
    for(const q of this.players)if(q.id!==owner){const d=this.board.dist(from,q.node);if(d<bd){bd=d;best=q}}
    return best;
  }
  async endRound(){
    for(const L of this.lasers.splice(0)){
      const t=this.players[L.target];
      await this.fx('laserFire',{t});
      await this.damage(t,9999,this.players[L.owner],'Nordlyskanonen');
    }
    for(const m of this.monsters){
      const t=this.nearestEnemy(m.node,m.owner);
      for(let k=0;t&&k<3&&m.node!==t.node;k++)m.node=this.board.stepToward(m.node,t.node);
      await this.fx('monster',{m});
      for(const q of this.players)if(q.id!==m.owner&&q.node===m.node)await this.damage(q,m.damage,this.players[m.owner],'Trollet');
      m.left--;
    }
    this.monsters=this.monsters.filter(m=>m.left>0);
    for(const t of this.traps)t.left--;
    this.traps=this.traps.filter(t=>t.left>0);
    if(this.mg){
      const res=await this.mg.run(this.players,{mode:'round'});
      res[0].player.keys+=2;res[0].player.stats.mini++;
      if(res[1])res[1].player.keys+=1;
      await this.fx('roundResult',{res});
    }
  }
  async run(){
    await this.fx('matchStart',{});
    for(this.round=1;this.round<=this.rounds&&!this.over;this.round++){
      this.finalRound=this.round===this.rounds;
      await this.fx('round',{round:this.round,final:this.finalRound});
      for(const p of this.players){if(this.over)break;await this.turn(p)}
      if(!this.over)await this.endRound();
    }
    return this.results();
  }
  results(){
    return this.players.slice().sort((a,b)=>b.goblets-a.goblets||b.keys-a.keys||b.hp-a.hp)
      .map((p,i)=>({rank:i+1,player:p,goblets:p.goblets,keys:p.keys,hp:p.hp,damage:p.stats.dmg,mini:p.stats.mini,kills:p.stats.kills}));
  }
}
