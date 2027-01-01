import {cameras} from './camera.js?v=climb22';
import {wardrobe} from './wardrobe.js';
import {Lounge} from './minigames/night.js';
import {choosePool,cup,watchTable} from './cup.js';
import {state,persist,recordMatch} from './save.js';
import {sfx,music} from './audio.js';
import * as ui from './ui.js';
import {Game} from './game.js';
import {setItems} from './items.js';
import {BoardView} from './view3d.js';
import {initGfx,setStage,onFrame,wait,speed,mobile,loadChars,portraits,freeze,COLORS} from './gfx.js';
import {GAMES,ROTATION} from './minigames/games.js';
import {configureSeats,seatLabel,seatCount,setCapture,initTouch} from './input.js';
import {CHARS,myLook} from './chars.js';
import {createOnline} from './online.js';

const $=ui.$;
let online=null,BOARDS=[],view=null,menuView=null,G=null,mg=null,lastMg=null;
const say=t=>ui.log(t);
const banner=async(t,sec=.9)=>{ui.banner(t);await wait(sec);ui.banner('')};

/* ---- minigames ---- */
/** Seat = which keyboard set / gamepad a human uses. */
function seatsFor(players){
  const all=G?G.players:players,humans=all.filter(p=>p.kind==='human');
  return players.map(p=>{if(p.kind!=='human')return null;const i=humans.indexOf(p);return i<seatCount()?i:null});
}
async function runMinigame(players,id,net,cupGame=false){
  if(net)configureSeats(1);
  if(online?.isHost()&&!net)net=online.hostMinigame(players,id);
  await loadChars(players.map(p=>p.char));
  let Cls=id===Lounge.id?Lounge:GAMES.find(g=>g.id===id);
  if(!Cls){const pool=ROTATION.filter(g=>g!==lastMg);Cls=pool[Math.floor(Math.random()*pool.length)]}
  lastMg=Cls;
  if(net?.id&&net.id!==Lounge.id)Cls=GAMES.find(g=>g.id===net.id);
  const seats=net?players.map(p=>p.net===online.myId()?0:null):players.map((p,i)=>p.seat??seatsFor(players)[i]),auto=!!net||seats.every(s=>s==null);
  const list=players.map((p,i)=>({id:p.id,name:p.name,color:p.color,char:p.char,net:p.net,seat:seats[i],kind:seats[i]==null&&!(net&&p.net)?'bot':'human',ref:p}));
  const game=new Cls(net?net.seed:(Math.random()*1e9)|0,net?net.skill:state.settings.botSkill);mg=game;
  game.init(list);net?.attach(game);
  const director=cameras(game,$('mghud'));
  $('hud').hidden=true;ui.banner('');setStage(game);music('mini');
  game.stage0='intro';
  const clock=$('mgtime');
  const off=onFrame(()=>{
    const left=Math.max(0,Math.ceil(Cls.time+(game.extraTime?6:0)-game.t));
    clock.textContent=(game.extraTime?'EKSTRA · ':'')+left;
    clock.classList.toggle('urgent',left<=5||!!game.extraTime);
  });
  const multiShot=Cls.id==='shooter'&&seats.filter(s=>s!=null).length>1;
  const brief=multiShot?{title:Cls.title,goal:Cls.goal,controls:'Venstre og høyre snur figuren. Gå frem eller tilbake og bruk handling for å skyte.'}:{title:Cls.title,goal:Cls.goal,controls:(Cls.controls||'').replace(/hold venstre(klikk| museknapp)?/i,'hold handling')};
  if(await ui.mgIntro(brief,players,list.map(p=>p.seat!=null?seatLabel(p.seat,Cls.id):p.kind==='human'?'På nett':'Robot'),auto,net?.ready,list.filter(p=>p.seat!=null))===false){
    director?.clean();off();net?.detach();setStage(view||menuView);game.dispose();mg=null;return;
  }
  ui.hideScreen();
  $('mghud').hidden=false;$('mgtitle').textContent=Cls.title;$('mgtime').textContent=Cls.time;$('mgkeys').textContent=Cls.goal+' '+brief.controls;
  const market=cupGame===true?watchTable(game):null;
  const bar=onFrame(()=>{ui.mgBar(game.actors,game);market?.()});
  for(const n of [3,2,1]){ui.count(n);sfx('countdown');await wait(.6)}
  ui.count('KJØR!');sfx('go');
  $('tact').textContent=Cls.id==='forge'?'Dukk':Cls.id==='kiln'?'Hopp':'Handling';
  game.stage0='play';game.start();setCapture(true);$('touch').hidden=!(mobile&&list.some(p=>p.seat===0));
  await wait(.5);ui.count('');
  const tools=document.createElement('div');tools.className='clubTools';document.body.append(tools);
  function action(label,fn){const b=document.createElement('button');b.className='btn';b.textContent=label;b.onclick=fn;tools.append(b)}
  if(Cls===Lounge&&!net?.guest)action('Til bordet →',()=>{game.skip=true});
  director?.mount(tools);
  let paused=false,overlay,abort;
  function togglePause(){
    if(game.done||net)return;
    paused=!paused;freeze(paused);setCapture(!paused);
    if(!paused){overlay.remove();return}
    document.exitPointerLock?.();
    overlay=document.createElement('div');overlay.className='breakTime';
    overlay.innerHTML='<div><small>PAUSE</small><h2>'+ui.esc(Cls.title)+'</h2><p>'+ui.esc(Cls.goal)+'</p><p>'+ui.esc(Cls.controls)+'</p><button class="btn big">Fortsett</button></div>';
    overlay.querySelector('button').onclick=togglePause;
    if(cupGame==='arcade'){
      for(const [name,key] of [['Start på nytt','retry'],['Velg minispill','leave']]){
        const b=document.createElement('button');b.className='btn';b.textContent=name;
        b.onclick=()=>{abort=key;togglePause()};overlay.firstElementChild.append(b)
      }
    }
    document.body.append(overlay)
  }
  const pauseKey=e=>{if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP'))togglePause()};
  if(!net){action('Ⅱ Pause',togglePause);addEventListener('keydown',pauseKey)}
  let out;
  if(net?.guest){out=await net.result(list);await wait(1.5)}
  else{await new Promise(res=>{const stop=onFrame(()=>{if(abort||game.done&&game.finishT>(Cls===Lounge?.2:2.6)){stop();res()}})});out=abort||game.getResults();net?.finish(out)}
  removeEventListener("keydown",pauseKey);overlay?.remove();director?.clean();tools.remove();off();bar();$('liveBook')?.remove();ui.mgBar(null);setCapture(false);$('touch').hidden=true;net?.detach();
  if(!abort&&!net&&(cupGame==='series'||cupGame==='arcade')&&seats.includes(0)){
    const book=state.stats.arcade??={};
    const score=book[Cls.id]??={games:0,wins:0,streak:0,best:0};
    const won=out[0].player.id===players[seats.indexOf(0)].id;
    score.games++;score.wins+=Number(won);score.streak=won?score.streak+1:0;
    score.best=Math.max(score.best,score.streak);persist();
  }
  if(!cupGame)await ui.mgResults(Cls,out,auto,net?3500:2200);
  ui.hideScreen();$('mghud').hidden=true;
  setStage(view||menuView);game.dispose();mg=null;
  if(G){$('hud').hidden=false;music(G.finalRound?'final':'board')}
  return out;
}

/* ---- board events ---- */
const P=id=>G.players[id];
const FX={
  async think(){await wait(.35)},
  async matchStart(){view.overview=true;await banner('Kampen starter',1.4);view.overview=false},
  async round({round,final}){music(final?'final':'board');await banner(final?'Siste runde':`Runde ${round}`,final?1.5:.9)},
  async turn({p}){G.currentId=p.id;ui.hud(G);if(p.kind!=='bot')await banner(`${p.name} sin tur`,.7)},
  async skip({p}){say(`${p.name} hopper over turen.`);await wait(.4)},
  async dice({p,n}){sfx('dice');say(`${p.name} kastet ${n}.`);await view.dice(n)},
  async step({p,to}){sfx('step');await view.move(p,to)},
  async land({p}){view.ring(view.slot(p,p.node),p.color,1.4);await wait(.25)},
  async key({p,n}){sfx('key');view.float(p,`+${n} nøkkel`,'#ffd54a');await wait(.35)},
  async gain({p,item}){sfx('reveal');say(`${p.name} fikk ${item.name}.`);await view.showItem(p,item.id)},
  async full({p}){say(`${p.name} har full sekk.`)},
  async damage({p,n,why}){sfx('hit');view.float(p,`-${n}`,'#ff4f6d');say(`${p.name} tok ${n} skade (${why}).`);await view.impact(p,'#ff4f6d',Math.min(1,.25+n/60))},
  async block({p,why}){sfx('shield');view.float(p,'BLOKKERT','#6ee06e');say(`${p.name} blokkerte ${why}.`);await wait(.5)},
  async die({p}){sfx('die');say(`${p.name} gikk i bakken og starter på nytt.`);await banner(`${p.name} gikk i bakken`,1.1);view.snap(p)},
  async heal({p,n}){sfx('heal');view.float(p,`+${n} liv`,'#6ee06e');await wait(.35)},
  async goblet({p,stolen}){sfx('goblet');view.cine={at:view.toons[p.id].root.position.clone(),dist:7};view.confetti(view.head(p.id));await banner(`${p.name} ${stolen?'stjal':'tok'} en pokal`,1.5);view.cine=null},
  async item({p,item}){sfx(item.sfx||item.id);say(`${p.name} bruker ${item.name}.`);ui.banner(item.name);await view.showItem(p,item.id);ui.banner('')},
  async projectile({item,p,hit,dir}){
    let b;
    if(hit)b=view.head(hit.id);
    else{let n=p.node;for(let i=0;i<(item.range||3);i++)n=(dir==='b'?G.board.prev(n):G.board.next(n))[0]??n;b=view.pos.get(n).clone();b.y+=.4}
    await view.lob('i_'+item.id,view.head(p.id),b,{h:hit?2.5:3.5});
  },
  async miss(){say('Bom. Ingen ble truffet.');await wait(.4)},
  async trap({node}){view.ring(view.pos.get(node),'#ff4f6d',1.6);view.float(node,'FELLE!','#ff4f6d');await wait(.4)},
  async trapHit(){sfx('musefelle')},
  async beam(){sfx('zap');await wait(.2)},
  async steal({p,t,what}){say(`${p.name} stjal ${what} fra ${t.name}.`);await view.lob('p_key',view.head(t.id),view.head(p.id),{h:2})},
  async egg({node}){sfx('step');view.float(node,'OST!','#c9e86a');await wait(.2)},
  async explode({node}){sfx('boom');await view.explode(node)},
  async portal({p,t}){sfx('warp');say(`${p.name} åpner en virvel mot ${t.name}.`);view.ring(view.toons[p.id].root.position,'#4fb3ff',2.5);view.ring(view.toons[t.id].root.position,'#4fb3ff',2.5);await wait(.45)},
  async warp({p}){view.snap(p);view.ring(view.toons[p.id].root.position,'#4fb3ff',2);await wait(.35)},
  async drop({t}){sfx('crash');await view.strike(t)},
  async rocket({p}){sfx('rocket');view.float(p,'VROOM!','#ffb02e')},
  async shield({p}){sfx('shield');view.float(p,'ELGDRAKT','#c98a4a');await wait(.4)},
  async reveal({p,text}){sfx('reveal');await banner(text,1.5);say(`${p.name}: ${text}`)},
  async summon({p}){sfx('summon');say(`${p.name} tilkaller et troll.`);await banner('Et troll er løs',1)},
  async monster(){await wait(.3)},
  async laserWarn({p,t}){sfx('laser');say(`${p.name} sikter nordlyset mot ${t.name}.`);await banner(`Nordlyset lader mot ${t.name}`,1.6)},
  async laserFire({t}){sfx('laser');await view.laser(t)},
  async goo({t}){sfx('rakfisk');say(`${t.name} lukter rakfisk i 3 turer.`);view.float(t,'PUH!','#9be36a');await wait(.5)},
  async arcade({p,t}){sfx('tommel');say(`${p.name} utfordrer ${t.name}.`);await banner(`${p.name} mot ${t.name}`,1)},
  async duel({p,o}){say(`${p.name} og ${o.name} duellerer.`);await banner('Duell',.8)},
  async chest({p}){sfx('reveal');view.float(p,'KISTE!','#ffd54a');await wait(.5)},
  async roundResult({res}){const w=res[0].player;say(`${w.name} vant minispillet.`);view.confetti(view.head(w.id));await banner(`${w.name} får 2 nøkler`,1.1)},
  async shopClosed({p}){say(`${p.name}: butikken krever 1 nøkkel og ledig plass.`)}
};
const io={
  async fx(type,d){online?.hostFx(type,d);const f=FX[type];if(f)await f(d);if(G)ui.hud(G)},
  ask(p,kind,title,options){return p.net&&p.net!=='host'?online.ask(p,title,options):ui.choose(p,title,options)}
};

/* ---- menus ---- */
/** A live board behind the menu: the chosen figures stand on the tiles while the camera circles. */
async function showMenuScene(){
  if(!menuView){
    menuView=new Lounge(11);
    menuView.init(COLORS.map((color,id)=>({id,color,kind:'bot',name:' ',char:'club'+id})));
    menuView.actors.forEach(a=>{a.tag.visible=false;a.ring.visible=false});
    let t=0;menuView.update=dt=>{
      t+=dt;const c=menuView.camera;c.position.set(Math.sin(t*.18)*6,6.2,11.6);c.lookAt(0,1.3,0);
      menuView.actors.forEach((a,i)=>{a.toon.update(dt);a.toon.root.rotation.y=Math.sin(t+i)*.4-i*Math.PI/4});
    };
  }
  setStage(menuView);
}
async function toMenu(){
  online?.leave();G=null;view?.dispose();view=null;ui.hud(null);ui.banner('');ui.closeAsk();
  await showMenuScene();music('menu');
  ui.menu({wardrobe:()=>wardrobe(toMenu),party:setupCup,online:()=>online.open(),board:setupBoard,minigame:setupMinigame,
    settings:()=>ui.settings(state,persist,()=>music('menu'),toMenu),howto:()=>ui.howto(toMenu)});
}
const remember=cfg=>{configureSeats(cfg.players.filter(p=>p.kind==="human").length);state.settings.chars=cfg.players.map(p=>p.char);persist()};
function setupCup(){
  ui.setup({title:'Kuppkveld',min:2,max:8,count:8,humans:1,rounds:6,saved:state.settings.chars,onBack:toMenu,
    onStart:cfg=>{
      if(cfg.players.filter(p=>p.kind==='human').length>seatCount()){
        ui.screen('<h2>For mange lokale spillere</h2><p>Koble til flere kontrollere eller velg flere roboter.</p><button class="btn" id="retry">Tilbake</button>');
        $('retry').onclick=setupCup;return
      }
      remember(cfg);
      choosePool(GAMES,pool=>cup(cfg,pool,(group,id)=>runMinigame(group,id,null,true),toMenu),setupCup,cfg.players.length)
    }})
}
function setupBoard(){
  ui.setup({title:'Brettspill',min:2,max:8,count:4,humans:1,rounds:state.settings.rounds,saved:state.settings.chars,onStart:cfg=>{state.settings.rounds=cfg.rounds;remember(cfg);startBoard(cfg)},onBack:toMenu});
}
async function startBoard(cfg){
  ui.screen('<h2>Gjør klar brettet …</h2>');
  await loadChars(cfg.players.map(p=>p.char));
  view?.dispose();
  G=new Game({board:BOARDS[0],players:cfg.players,rounds:cfg.rounds,io,skill:state.settings.botSkill,minigames:{run:players=>runMinigame(players)}});
  G.players.forEach((p,i)=>p.net=cfg.players[i].net);
  online?.hostBoard(G,cfg);
  G.currentId=0;view=new BoardView(G);setStage(view);ui.hideScreen();ui.hud(G);music('board');
  const game=G;let res;
  try{res=await game.run()}catch(e){console.error(e);ui.error('Noe gikk galt under spillet',ui.esc(e.message));return}
  if(G!==game)return;
  music('menu');recordMatch(res[0].player.name);
  const w=res[0].player;view.toons[w.id].mode='victory';view.cine={at:view.toons[w.id].root.position.clone(),dist:6};view.confetti(view.head(w.id));
  online?.hostOver(res);
  await wait(2.5);
  ui.results(res,online?.isHost()?{onAgain:()=>online.lobby(),onMenu:toMenu}:{onAgain:()=>startBoard(cfg),onMenu:toMenu});
}
function setupMinigame(){
  ui.setup({title:'Minispill',min:2,max:8,count:4,humans:1,rounds_on:false,rounds:0,saved:state.settings.chars,onBack:toMenu,
    onStart:cfg=>{remember(cfg);ui.pickMinigame(GAMES,(id,five)=>five?fiveGames(cfg,id):playMg(cfg,id),setupMinigame)}});
}
async function fiveGames(cfg,id){
 const plan=ui.seriesPlan(GAMES,id);
 const players=cfg.players.map((p,i)=>({...p,id:i,color:COLORS[i]}));
 const table=players.map(p=>({...p,wins:0,points:0}));
 for(let round=0;round<=plan.length;round++){
   if(!await ui.seriesTable(plan,round,table))return ui.pickMinigame(GAMES,(n,five)=>five?fiveGames(cfg,n):playMg(cfg,n),setupMinigame);
   ui.hideScreen();
   if(round===plan.length)return fiveGames(cfg,GAMES[Math.floor(Math.random()*GAMES.length)].id);
   const result=await runMinigame(players,plan[round].id,null,'series');
   result.forEach(({player},i)=>{
     const p=table[player.id];
     p.place=i;p.gain=players.length-i+(i===0?2:0);
     p.points+=p.gain;if(!i)p.wins++;
   });
   music('menu');
 }
}
async function playMg(cfg,id){
  ui.hideScreen();
  const players=cfg.players.map((p,i)=>({...p,id:i,color:COLORS[i]}));
  const out=await runMinigame(players,id,null,'arcade');
  music('menu');
  const pick=out==='retry'?'again':out==='leave'?'other':await ui.arcadeEnd(GAMES.find(g=>g.id===id),out);
  if(pick==='again')return playMg(cfg,id);
  if(pick==='other')return ui.pickMinigame(GAMES,(n,five)=>five?fiveGames(cfg,n):playMg(cfg,n),toMenu);
  return toMenu();
}

async function boot(){
  try{
    const get=n=>fetch(`./data/${n}.json`).then(r=>{if(!r.ok)throw new Error(`${n}.json: HTTP ${r.status}`);return r.json()});
    const [items,boards]=await Promise.all([get('items'),get('boards')]);
    setItems(items.items);BOARDS=boards.boards;
    await initGfx($('gl'));
    ui.setFaces(await portraits(undefined,myLook()));
    window.S2A?.onChange(async()=>{const id=myLook();if(id)ui.setFaces(await portraits(undefined,id))});
    initTouch($('touch'));
    const overview=()=>{if(view)view.overview=!view.overview};
    $('cam').onclick=overview;addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&e.target.tagName!=='INPUT'&&!mg)overview()});
    online=createOnline({FX,toMenu,startBoard,runMinigame,showMenuScene,boards:()=>BOARDS,getG:()=>G,
      mirror(cfg){view?.dispose();G=new Game({board:BOARDS[0],players:cfg.players,rounds:cfg.rounds,io:{}});
        G.players.forEach((p,i)=>p.net=cfg.players[i].net);G.currentId=0;view=new BoardView(G);setStage(view);ui.hideScreen();ui.hud(G);music('board')},
      finish(res){music('menu');const w=res[0].player;view.toons[w.id].mode='victory';view.cine={at:view.toons[w.id].root.position.clone(),dist:6};view.confetti(view.head(w.id))}
    });
    // test hooks used by the automated soak test
    window.rp2={get online(){return online},freeze,startBoard,playMg,toMenu,runMinigame,CHARS,GAMES,speed,get game(){return G},get view(){return view},get mg(){return mg},fx:FX};
    window.__rp2Boot=true;
    await toMenu();
  }catch(e){
    console.error(e);window.__rp2Boot=true;
    ui.error('Kunne ikke laste spillet',ui.esc(e.message));
  }
}
boot();
