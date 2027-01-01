import {reveal,ballot,standings,choosePool,cup} from './cup.js';
import {tablePose} from './table.js';
import {valid} from './ledger.js';
// Online play: "Opprett spill" / "Finn spill". The host runs the rules; guests mirror events
// on the board and replay the host's inputs in the minigames.
import {createNet,roomCode,cleanName} from './net.js';
import * as ui from './ui.js';
import {sfx} from './audio.js';
import {state,persist,recordMatch} from './save.js';
import {BY} from './items.js';
import {CHARS,CHAR,myLook} from './chars.js';
import {COLORS,onFrame,loadChars} from './gfx.js';
import {read} from './input.js';
import {GAMES,ROTATION} from './minigames/games.js';

export function createOnline(app){
  const net=createNet(),esc=ui.esc;
  let members=[],me='host',inGame=false,count=8,rounds=8,pending=new Map(),askNo=0,mgNo=0,game=null,netIn={};
  // Readiness packets can arrive before character loading finishes.
  const waits=new Map();
  let gate=null,revision=0;
  function resetVotes(){revision++;members.forEach(m=>m.ready=false)}
  function cancelReady(){
    gate=null;for(const q of waits.values())q.resolve?.(false);waits.clear();
  }
  function notify(s){
    const q=waits.get(s.n)||{};
    q.snapshot=s;waits.set(s.n,q);
    if(!q.paint)return;
    q.paint(s.rows,me,()=>isHost()?mark(s.n,me):net.send({k:'mgReady',n:s.n}));
    if(s.go){waits.delete(s.n);q.resolve(true)}
  }
  function readyFor(n){
    const token=session;
    return paint=>new Promise(resolve=>{
      if(token!==session)return resolve(false);
      const q=waits.get(n)||{};
      Object.assign(q,{paint,resolve});waits.set(n,q);
      if(q.snapshot)notify(q.snapshot);
    })
  }
  function publishReady(){
    if(!gate)return;
    const rows=members.map(({id,name})=>({id,name,ready:gate.yes.has(id)}));
    const s={k:'readyState',n:gate.n,rows,go:rows.every(p=>p.ready)};
    if(s.go)gate=null;
    net.send(s);notify(s);
  }
  function mark(n,id){
    if(gate?.n!==n||!gate||gate.yes.has(id)||!members.some(m=>m.id===id))return;
    gate.yes.add(id);publishReady();
  }
  // guest side
  let seen={},queue=Promise.resolve(),frames=new Map(),ends=new Map(),endWait=new Map();
  const isHost=()=>net.role==='host';
  const myName=()=>cleanName(state.settings.name||'Spiller');

  // A host owns the ledger. Guests submit one bounded choice per round.
  let session=0,active=null,crew=null,ballotId=0;
  let viewing=0;
  // Only the host associates a connection with a seat. Do not forward preview bets.
  function relayLook(from,d){
    if(!active||active.id!==d.id||!Number.isFinite(d.yaw)||!Number.isFinite(d.pitch))return;
    const p=crew.find(v=>v.net===from);if(!p)return;
    const pose={yaw:Math.max(-1.43,Math.min(1.43,d.yaw)),pitch:Math.max(-.21,Math.min(.73,d.pitch))};
    if(from!=='host')tablePose(p.id,pose);
    net.send({k:'look',id:d.id,seat:p.id,...pose},{transient:true,except:from});
  }
  const roundRoom={
    pose(pose){if(active)relayLook('host',{...pose,id:active.id})},
    lock(seat,bet){
      if(!active)return;
      tablePose(seat,bet);
      net.send({k:'placed',id:active.id,seat,amount:bet.amount,side:bet.side})
    },
    start(e,list,bets){
      crew=list;
      const waiting=new Set(list.filter(p=>p.net&&p.net!=='host').map(p=>p.net));
      let done;
      const promise=new Promise(ok=>done=ok);
      const id=++ballotId;
      const finish=()=>{clearTimeout(timer);waiting.clear();done()};
      const timer=setTimeout(finish,30000);
      active={e,bets,waiting,id,finish,promise};
      if(!waiting.size)finish();
      net.send({k:'tips',id,e})
    },
    async collect(){const round=active;await round.promise;await new Promise(ok=>setTimeout(ok,1050));if(active===round)active=null;if(!isHost()||active)throw Error('Nettrommet er lukket.')},
    reveal(e,bets){net.send({k:'reveal',e,bets})},
    show(data){net.send({k:'cash',data})}
  };
  function receive(d,from){
    const q=active;if(!q||d.id!==q.id||!q.waiting.has(from))return;
    const p=crew.find(p=>p.net===from);
    if(!p||!valid(q.e,p,d.bet))return;
    q.bets[p.id]={side:d.bet.side,amount:d.bet.amount};
    roundRoom.lock(p.id,q.bets[p.id]);
    q.waiting.delete(from);if(!q.waiting.size)q.finish()
  }
  function openCup(){
    if(!begin())return;
    choosePool(GAMES,pool=>{
      const cfg={players:roster(),rounds};
      cup(cfg,pool,(group,id)=>app.runMinigame(group,id,hostMinigame(group,id,true),true),()=>{crew=null;if(isHost())lobby()},roundRoom)
    },lobby,count)
  }
  function leave(){session++;cancelReady();active?.finish();active=null;crew=null;if(!net.role&&!inGame){net.browse(false);return}net.browse(false);net.reset();members=[];inGame=false;game=null;pending.clear()}
  function fail(msg){session++;cancelReady();active?.finish();net.browse(false);net.reset();ui.closeAsk();ui.error('Nettspill',esc(msg))}

  /* ---- start screen and room list ---- */
  function open(){
    leave();
    const s=ui.screen(`<h2>Spill på nett</h2><div class="form"><label><span>Navnet ditt</span><input id="nm" maxlength="12" value="${esc(state.settings.name||'')}" placeholder="Spiller"></label></div>
      <div class="menu"><button class="btn big" id="mk">Opprett spill</button><button class="btn big" id="find">Finn spill</button><button class="btn" id="back">Tilbake</button></div>`);
    const name=()=>{state.settings.name=s.querySelector('#nm').value.trim();persist();sfx('click')};
    s.querySelector('#mk').onclick=()=>{name();create()};
    s.querySelector('#find').onclick=()=>{name();find()};
    s.querySelector('#back').onclick=()=>app.toMenu();
  }
  function find(){
    const s=ui.screen(`<h2>Finn spill</h2><div id="rooms" class="res"><p class="sub">Søker …</p></div>
      <div class="row"><input id="code" maxlength="5" placeholder="Romkode" size="8"><button class="btn" id="go">Bli med</button></div>
      <button class="btn" id="back">Tilbake</button>`);
    s.querySelector('#back').onclick=()=>{net.browse(false);open()};
    s.querySelector('#go').onclick=()=>{const c=s.querySelector('#code').value.trim();if(c)join(c)};
    net.browse(true,list=>{
      const box=s.querySelector('#rooms');if(!box?.isConnected)return;
      box.innerHTML=list.length?list.map(r=>`<div class="rr"><span><b>${esc(r.name)}</b> · ${r.n}/${r.max}</span><button class="btn" data-r="${r.id}" ${r.full?'disabled':''}>${r.full?'I gang':'Bli med'}</button></div>`).join(''):'<p class="sub">Ingen åpne spill ennå. Listen oppdateres av seg selv.</p>';
      box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>join(b.dataset.r));
    });
  }

  /* ---- room ---- */
  const freeChar=(want,skip)=>{const used=new Set(members.filter(m=>m!==skip).map(m=>m.char));return CHAR[want]&&!used.has(want)?want:CHARS.find(c=>!used.has(c.id)).id};
  function create(){
    ui.screen('<h2>Oppretter spill …</h2>');
    net.on=(k,a,b)=>{
      if(k==='open')lobby();
      else if(k==='join'){count=Math.max(count,members.length+1);members.push({id:a,name:b,char:freeChar()});sfx('reveal');sync()}
      else if(k==='leave')gone(a);
      else if(k==='msg')hostMsg(a,b);
      else if(k==='error')fail(a);
    };
    members=[{id:'host',name:myName(),char:myLook()||(CHAR[state.settings.chars?.[0]]&&!CHAR[state.settings.chars[0]].style?state.settings.chars[0]:'club0')}];me='host';
    net.host(myName(),{max:8});
  }
  function join(room){
    net.browse(false);ui.screen('<h2>Kobler til …</h2>');
    net.on=(k,a)=>{
      if(k==='open'){me=a;if(myLook())net.send({k:'char',char:myLook()})}
      else if(k==='msg')guestMsg(a);
      else if(k==='closed')fail('Verten forlot spillet.');
      else if(k==='error')fail(a);
    };
    net.join(room,myName());
  }
  function sync(){if(inGame){net.announce({n:members.length,full:true});return}
    net.send({k:'lobby',revision,members,count,rounds,code:roomCode(net.id)});
    net.announce({n:members.length,full:inGame});
    if(!inGame&&!ui.$('screen').hidden)draw(members,count,rounds,roomCode(net.id));
  }
  function lobby(){if(!isHost())return;resetVotes();inGame=false;net.locked=false;count=Math.max(count,members.length,2);app.showMenuScene();sync();draw(members,count,rounds,roomCode(net.id))}
  function draw(list,n,r,code,rev=revision){
    const host=isHost(),slots=list.map((m,i)=>({...m,color:COLORS[i]})),mine=slots.findIndex(m=>m.id===me);
    const s=ui.screen(`<h2>Rom ${esc(code)} · ${slots.length}/8</h2><p class="sub">${slots.filter(m=>m.ready).length}/${slots.length} klare · Alle må trykke Klar før verten kan starte.</p>
      <div class="res">${slots.map(m=>`<div class="rr"><span><span style="color:${m.color}">●</span> ${esc(m.name)}${m.id===me?' (deg)':''}</span><small>${CHAR[m.char]?.name} · ${m.ready?'<b class="confirmed">✓ Klar</b>':'Venter'}</small></div>`).join('')}</div>
      <div class="row"><button class="btn big" id="ready">${slots[mine]?.ready?'Angre klar':'Klar'}</button><button class="btn" id="fig">Velg figur</button>${host?`<label>Spillere <select id="n">${[2,3,4,5,6,7,8].filter(v=>v>=list.length).map(v=>`<option ${v===n?'selected':''}>${v}</option>`).join('')}</select></label>
      <label>Runder <select id="r">${[3,6,8,10,12].map(v=>`<option ${v===r?'selected':''}>${v}</option>`).join('')}</select></label>`:''}</div>
      <p class="sub">Ledige plasser fylles med roboter.</p>
      <div class="row"><button class="btn" id="back">Forlat</button>${host?'<button class="btn" id="mini">Start minispill</button><button class="btn big" id="go">Klassisk</button><button class="btn big" id="cupGo">Kuppkveld</button>':''}</div>`,'wide');
    s.querySelector('#back').onclick=()=>app.toMenu();
    s.querySelector('#ready').onclick=e=>{
      e.currentTarget.disabled=true;
      const ready=!slots[mine]?.ready;
      if(host){members[0].ready=ready;sync()}
      else net.send({k:'lobbyReady',ready,rev});
    };
    s.querySelector('#fig').onclick=()=>ui.pickChar(slots,slots.length,mine,()=>{
      const c=slots[mine].char;
      if(host){members[0].ready=false;members[0].char=freeChar(c,members[0]);sync()}else{net.send({k:'char',char:c});draw(list,n,r,code,rev)}
    });
    if(!host)return;
    s.querySelector('#n').onchange=e=>{count=+e.target.value;resetVotes();sync()};
    s.querySelector('#r').onchange=e=>{rounds=+e.target.value;resetVotes();sync()};
    for(const b of s.querySelectorAll('#go,#mini,#cupGo'))b.disabled=!list.every(m=>m.ready);
    s.querySelector('#cupGo').onclick=openCup;
    s.querySelector('#go').onclick=()=>{if(!begin())return;app.startBoard({players:roster(),rounds})};
    s.querySelector('#mini').onclick=async()=>{if(!begin())return;const pl=roster().map((p,i)=>({...p,id:i}));await app.runMinigame(pl);if(isHost())lobby()};
  }
  function begin(){if(!isHost()||inGame||!members.length||!members.every(m=>m.ready))return false;inGame=true;net.locked=true;net.announce({full:true});return true}
  function roster(){
    const list=members.map(m=>({name:m.name,kind:'human',char:m.char,net:m.id}));
    const used=new Set(list.map(p=>p.char));
    while(list.length<Math.max(2,count)){const c=CHARS.find(x=>!used.has(x.id));used.add(c.id);list.push({name:ui.NAMES[list.length]+' (robot)',kind:'bot',char:c.id,net:null})}
    return list.map((p,i)=>({...p,color:COLORS[i]}));
  }

  /* ---- host ---- */
  function hostMsg(d,from){
    const m=members.find(x=>x.id===from);if(!m)return;
    if(d.k==='mgReady')return mark(d.n,from);
    if(d.k==='lobbyReady'&&!inGame){if(d.rev===revision)m.ready=d.ready===true;sync();return}
    if(d.k==='look')return relayLook(from,d);
    if(d.k==='bet')return receive(d,from);
    if(d.k==='char'&&!inGame){m.ready=false;m.char=freeChar(String(d.char),m);sync()}
    else if(d.k==='ans'){const p=pending.get(d.n);if(p&&p.from===from){pending.delete(d.n);p.res(p.options[d.i]??p.options[0])}}
    else if(d.k==='in'){const r=netIn[from]||(netIn[from]={});r.x=Math.max(-1,Math.min(1,+d.x||0));r.z=Math.max(-1,Math.min(1,+d.z||0));r.jump=!!d.j;r.act=!!d.a;r.aim=Array.isArray(d.aim)&&d.aim.every(Number.isFinite)?d.aim.slice(0,2):null;if(d.j)r.jl=true;if(d.a)r.al=true}
  }
  function gone(id){
    members=members.filter(m=>m.id!==id);publishReady();
    if(active?.waiting.delete(id)&&!active.waiting.size)active.finish();
    const old=crew?.find(p=>p.net===id);if(old){old.net=null;old.kind='bot'}
    const actor=game?.actors.find(a=>a.p.net===id);if(actor){actor.p.net=null;actor.p.kind='bot'}delete netIn[id];
    // their seat is taken over by a robot
    const p=app.getG()?.players.find(x=>x.net===id);if(p){p.kind='bot';p.net=null}
    for(const [n,q] of pending)if(q.from===id){pending.delete(n);q.res(q.options[0])}
    sync();
  }
  function ask(p,title,options){
    const n=++askNo;
    return new Promise(res=>{
      pending.set(n,{from:p.net,options,res:o=>res(o.value)});
      net.send({k:'ask',n,pid:p.id,title,options:options.map(o=>({label:o.label,desc:o.desc}))},{to:p.net});
      ui.log(`Venter på ${p.name} …`);
    });
  }
  // players and items travel as ids
  const pack=v=>Array.isArray(v)?v.map(pack):v&&typeof v==='object'?(v.stats&&'node' in v?{$p:v.id}:BY[v.id]===v?{$i:v.id}:Object.getPrototypeOf(v)===Object.prototype?Object.fromEntries(Object.entries(v).filter(([k])=>k!=='actor').map(([k,x])=>[k,pack(x)])):null):v;
  const unpack=(v,G)=>Array.isArray(v)?v.map(x=>unpack(x,G)):v&&typeof v==='object'?('$p' in v?G.players[v.$p]:'$i' in v?BY[v.$i]:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,unpack(x,G)]))):v;
  const snap=G=>({round:G.round,rounds:G.rounds,finalRound:G.finalRound,currentId:G.currentId,goblet:pack(G.goblet),traps:pack(G.traps),monsters:pack(G.monsters),
    players:G.players.map(p=>({hp:p.hp,keys:p.keys,goblets:p.goblets,node:p.node,items:p.items,cactus:p.cactus,waste:p.waste,kind:p.kind,stats:p.stats}))});
  const hostBoard=(G,cfg)=>{if(isHost())net.send({k:'board',cfg})};
  function hostFx(type,d){
    if(!isHost()||type==='think')return;const G=app.getG();
    // 'turn' sets currentId inside the handler, so send it ahead
    const s=snap(G);if(type==='turn')s.currentId=d.p.id;
    net.send({k:'fx',type,d:pack(d),s});
  }
  const hostOver=res=>{if(isHost())net.send({k:'over',res:pack(res)})};
  function hostMinigame(players,id,cupGame=false){
    const pool=ROTATION.map(g=>g.id),msg={k:'mg',cupGame,n:++mgNo,id:id||pool[Math.floor(Math.random()*pool.length)],seed:(Math.random()*1e9)|0,skill:state.settings.botSkill,
      players:players.map(p=>({id:p.id,name:p.name,color:p.color,char:p.char,kind:p.kind,net:p.net,backing:p.backing}))};
    netIn={};gate={n:msg.n,yes:new Set()};net.send(msg);publishReady();
    let batch=[],total=0;
    const flush=()=>{if(batch.length){net.send({k:'f',n:msg.n,f:batch});batch=[]}};
    return{ready:readyFor(msg.n),id:msg.id,seed:msg.seed,skill:msg.skill,
      attach(g){game=g;g.netIn=netIn;g.record=[];g.onStep=dt=>{
        const f={d:dt,i:g.actors.map((a,i)=>g.record[i]||[0,0,0,0,a.yaw])};
        if(++total%30===0)f.c=g.actors.map(a=>[a.pos.x,a.pos.y,a.pos.z,a.score,+a.alive]);
        batch.push(f);if(batch.length>=2)flush();
      }},
      finish(out){flush();net.send({k:'mgEnd',n:msg.n,rank:out.map(o=>({id:o.actor.p.id,score:o.score}))})},
      detach(){game=null}
    };
  }

  /* ---- guest ---- */
  const later=f=>queue=queue.then(f).catch(e=>console.error(e));
  function guestMsg(d){
    if(d.k==='readyState')return notify(d);
    if(d.k==='f'){let q=frames.get(d.n);if(!q)frames.set(d.n,q=[]);q.push(...d.f);return}
    if(d.k==='mgEnd'){ends.set(d.n,d.rank);endWait.get(d.n)?.();return}
    if(d.k==='deny')return fail(d.why);
    if(d.k==='lobby')return later(()=>{inGame=false;app.showMenuScene();draw(d.members,d.count,d.rounds,d.code,d.revision)});
    if(d.k==='look'||d.k==='placed'){
      if(viewing===d.id)tablePose(d.seat,d.k==='look'?{yaw:d.yaw,pitch:d.pitch}:{amount:d.amount,side:d.side});
      return;
    }
    if(d.k==='tips')return later(async()=>{
      inGame=true;
      const mine=d.e.players.find(p=>p.net===me),token=session;
      if(!mine)return;
      viewing=d.id;
      const bet=await ballot(d.e,mine.id,22,pose=>{
        if(session===token&&viewing===d.id)net.send({k:'look',id:d.id,...pose},{transient:true})
      });
      if(token!==session)return;
      net.send({k:'bet',id:d.id,bet});
      // Keep showing the table and reporting eye direction until reveal.
    });
    if(d.k==='reveal')return later(()=>{viewing=0;reveal(d.e,d.bets)});
    if(d.k==='cash')return later(()=>{if(d.data.n===d.data.total)recordMatch(d.data.ledger[0].name);return standings(d.data)});
    if(d.k==='board')return later(async()=>{inGame=true;seen={};await loadChars(d.cfg.players.map(p=>p.char));app.mirror(d.cfg)});
    if(d.k==='fx')return later(async()=>{
      const G=app.getG();if(!G)return;
      const {players,...rest}=d.s;
      // keep object identity while unchanged: the board view keys its meshes on it
      for(const [k,v] of Object.entries(rest)){const j=JSON.stringify(v);if(seen[k]!==j){seen[k]=j;G[k]=unpack(v,G)}}players.forEach((p,i)=>Object.assign(G.players[i],p));
      await app.FX[d.type]?.(unpack(d.d,G));ui.hud(G);
    });
    if(d.k==='ask')return later(async()=>{
      const G=app.getG(),p=G.players[d.pid];
      const i=await ui.choose(p,d.title,d.options.map((o,i)=>({...o,value:i})));
      net.send({k:'ans',n:d.n,i});
    });
    if(d.k==='over')return later(()=>{const res=unpack(d.res,app.getG());app.finish(res);ui.results(res,{onAgain:()=>ui.screen('<h2>Venter på verten …</h2>'),onMenu:app.toMenu})});
    if(d.k==='mg')return later(async()=>{
      inGame=true;ui.hideScreen();
      let q=frames.get(d.n);if(!q)frames.set(d.n,q=[]);
      let off=null,last='';
      await app.runMinigame(d.players,d.id,{guest:true,ready:readyFor(d.n),id:d.id,seed:d.seed,skill:d.skill,
        attach(g){g.replay=q;game=g;const i={};
          off=onFrame(()=>{if(g.stage0!=='play')return;read(0,i,d.id);const m={k:'in',x:i.x,z:i.z,j:+i.jump,a:+i.act,aim:i.aim},key=JSON.stringify(m);if(key!==last){last=key;net.send(m)}})},
        result(list){return new Promise(res=>{const done=()=>res(ends.get(d.n).map(r=>{const actor=game.actors.find(a=>a.p.id===r.id);return{actor,player:actor.p.ref,score:r.score}}));ends.has(d.n)?done():endWait.set(d.n,done)})},
        detach(){off?.();game=null;frames.delete(d.n);ends.delete(d.n);endWait.delete(d.n)}
      },d.cupGame);
      if(net.role==='guest'&&!app.getG())ui.screen('<h2>Venter på verten …</h2>');
    });
  }
  return{open,lobby,leave,isHost,myId:()=>me,ask,hostBoard,hostFx,hostOver,hostMinigame};
}
