import './rewards.js';

const purse = window.harborPurse;
const catchList = [
  ['Sild',       4, '#a4dfef', .40],
  ['Makrell',    7, '#65cdb3', .69],
  ['Torsk',     11, '#c5ad87', .87],
  ['Sj\u00f8\u00f8rret', 18, '#ffa38c', .97],
  ['Gullkveite', 35, '#ffdc74', 1]
];
const valid = n => Number.isSafeInteger(n) && n >= 0;
export const bank = {
  balance: () => purse.get().coins,
  xp: () => purse.get().xp,
  level: () => 1 + Math.floor(purse.get().xp / 100),
  inventory: () => purse.get().fish.reduce((a,b) => a+b, 0),
  tick: seconds => purse.tick(seconds),
  visit(i) {
    if (valid(i) && i < 8) purse.update(d => { d.lastPortal = i + 1; }, true);
  },
  pay(n) {
    return valid(n) && n > 0 && purse.update(d => {
      if (d.coins < n) return false;
      d.coins -= n;
    });
  },
  earn(coins, xp = 0) {
    return valid(coins) && valid(xp) && purse.update(d => {
      if (!valid(d.coins + coins) || !valid(d.xp + xp)) return false;
      d.coins += coins;
      d.xp += xp;
    });
  }
};

function el(parent, tag, text, css='') {
  const e = document.createElement(tag);
  e.textContent = text;
  e.style.cssText = css;
  parent.append(e);
  return e;
}
function icon(host, color, size=51) {
  const s = el(host,'span','', 'display:inline-flex;flex-shrink:0');
  s.innerHTML = '<svg viewBox="0 0 70 44" width="'+size+'" aria-hidden="true"><path fill="'+color+'" d="M3 7L20 17Q43 -4 66 21Q44 47 20 26L3 36Z"/><path fill="#122f45" opacity=".38" d="M20 17L36 4L41 10L57 14L39 14ZM28 21L41 20L38 27Z"/><circle cx="54" cy="19" r="3.4" fill="#112032"/><circle cx="55" cy="18" r="1.2" fill="white"/></svg>';
  return s;
}
function announce(host) {
  const p = el(host,'p','', 'min-height:2.7em;margin:15px 0 8px;color:#dcefed;line-height:1.42');
  p.setAttribute('aria-live','polite');
  return p;
}
export function market(root) {
  root.replaceChildren();
  const header = el(root,'p','');
  const list = el(root,'div','');
  const result = announce(root);
  const all = el(root,'button','', 'width:100%');
  all.className='gold';
  function sell(index) {
    let total=0, count=0;
    purse.update(d => {
      d.fish.forEach((n,i) => {
        if (index !== undefined && i !== index) return;
        count += n; total += n*catchList[i][1]; d.fish[i]=0;
      });
      if (!count) return false;
      d.coins += total;
    });
    render();
    result.textContent = count ? 'Solgt! '+count+' fisk ga '+total+' mynter.' : 'Ingen fisk igjen. Pr\u00f8v lykken ute p\u00e5 brygga.';
  }
  function render() {
    header.textContent = bank.balance()+' mynter  \u00b7  '+bank.inventory()+' fisk i kurven';
    list.replaceChildren();
    let sum=0;
    catchList.forEach(([name,price,color],i) => {
      const count = purse.get().fish[i], value = count*price;
      sum += value;
      const row=el(list,'div','','display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #ffffff1c');
      icon(row,color,41);
      const nameBox=el(row,'div',name+' \u00d7 '+count,'flex:1');
      el(nameBox,'div',price+' mynter per fisk','font-size:12px;color:#add1d4');
      const sellType=el(row,'button',count?'Selg \u00b7 '+value:'Tomt','min-width:76px;padding:9px;opacity:'+(count?1:.45));
      sellType.disabled = !count;
      sellType.onclick = () => sell(i);
    });
    all.textContent = sum ? 'Selg alt for '+sum+' mynter' : 'Kurven er tom';
    all.disabled = !sum;
    all.style.opacity = sum ? '1' : '.55';
  }
  all.onclick = () => sell();
  render();
  result.textContent = bank.inventory() ? 'Selg en art om gangen eller lever hele fangsten.' : 'Fisk fra brygga og kom tilbake med fangsten.';
}

export function fish(root) {
  root.replaceChildren();
  const shell=el(root,'div','');
  const info=el(shell,'small','');
  const pond=el(shell,'div','','position:relative;margin-top:12px;border-radius:14px;overflow:hidden;height:130px;background:linear-gradient(#efac78 0%,#ffdb99 32%,#479399 33%,#18586c 46%,#072139);box-shadow:inset 0 -10px 30px #001e3480');
  el(pond,'div','','position:absolute;left:69%;top:15px;width:36px;height:36px;border-radius:50%;background:#fff1b3;box-shadow:0 0 28px #ffe8b8;clip-path:inset(0 0 8px)');
  for(let i=0;i<18;i++)el(pond,'div','', 'position:absolute;height:2px;border-radius:50%;background:#ffefbf50;left:'+((i*47)%96)+'%;width:'+(10+i%6*6)+'px;top:'+(43+i*7%35)+'px');
  const bob=el(pond,'div','','position:absolute;left:49%;top:35px;width:12px;height:26px;border-radius:50%;background:linear-gradient(#ff8b66 50%,white 50%);box-shadow:0 4px 0 #00334888');
  const catchIcon=icon(pond,'#87d8ce',58);
  catchIcon.style.cssText+=';position:absolute;bottom:5px;left:12%';
  const track=el(shell,'div','','margin-top:12px;height:26px;background:#314360;position:relative;border-radius:8px;overflow:hidden');
  const target=el(track,'div','','position:absolute;height:100%;border-left:2px solid #ceffed;border-right:2px solid #ceffed;background:repeating-linear-gradient(120deg,#179b82 0 6px,#24b497 6px 12px)');
  const needle=el(track,'div','','position:absolute;height:100%;width:5px;background:#fff1b5;transform:translateX(-50%);box-shadow:0 0 6px #1c1122');
  const status=announce(shell);
  const action=el(shell,'button','Kast ut','width:100%;touch-action:manipulation');
  action.className='gold';
  el(shell,'p','Mellomrom eller klikk  \u00b7  Selg fisken p\u00e5 markedet','font-size:13px;margin:10px 0 0;color:#add1d4');
  const dialog=root.closest('dialog');
  let frame,phase='idle',start=0,round=0,kind=0,center=.5,width=.26,period=1700;
  const active=()=>shell.isConnected&&(!dialog||dialog.open);
  const reset=()=>{
    cancelAnimationFrame(frame);
    phase='idle'; target.style.visibility='hidden'; needle.style.left='0%';
    info.textContent=bank.inventory()+' fisk  \u00b7  Niv\u00e5 '+bank.level()+'  \u00b7  '+bank.xp()+' XP';
    action.textContent='Kast ut';
  };
  reset();
  status.textContent='Vent p\u00e5 napp. Stopp mark\u00f8ren i det gr\u00f8nne feltet to ganger for \u00e5 hale inn fisken.';
  function moving(now) { return (1-Math.cos(2*Math.PI*(now-start)/period))/2; }
  function reel(now) {
    phase='reel'; start=now;
    center=.3+Math.random()*.4;
    width=.31-kind*.024-round*.035+Math.min(5,bank.level()-1)*.01;
    period=2150-kind*110-round*130;
    target.style.visibility='visible';
    target.style.left=(center-width/2)*100+'%';target.style.width=width*100+'%';
    action.textContent=round?'Hal inn':'Fest kroken';
    status.textContent=(round?'Kroken sitter!':'Napp!')+' Treff det gr\u00f8nne feltet. '+round+' av 2 treff.';
  }
  function animate(now) {
    if(!active()||document.hidden){reset();return}
    bob.style.transform='translateY('+(Math.sin(now/122)*3+(phase==='reel'?11:0))+'px)';
    catchIcon.style.left=(38+Math.sin(now/460)*30)+'%';
    if(phase==='wait'&&now>=start)reel(now);
    if(phase==='reel'){
      needle.style.left=moving(now)*100+'%';
      if(now-start>period*2){reset();status.textContent='Fisken slapp unna. Kast ut p\u00e5 nytt.';return}
    }
    frame=requestAnimationFrame(animate);
  }
  function act() {
    if(!active())return;
    const now=performance.now();
    if(phase==='idle'){
      const roll=Math.random();kind=catchList.findIndex(row=>roll<row[3]);
      round=0;phase='wait';start=now+950+Math.random()*1650;
      status.textContent='Du har kastet ut. Vent til du f\u00e5r napp ...';action.textContent='Venter p\u00e5 napp';
      frame=requestAnimationFrame(animate);return;
    }
    if(phase==='wait'||Math.abs(moving(now)-center)>width/2||now-start>period*2){
      status.textContent=phase==='wait'?'For tidlig! Vent til du ser feltet.':'Bom! Pr\u00f8v igjen n\u00e5r mark\u00f8ren er i det gr\u00f8nne feltet.';
      reset();return;
    }
    if(++round<2){reel(now);return}
    const [species,value,color]=catchList[kind],xp=6+kind*3;
    purse.update(d=>{d.fish[kind]++;d.xp+=xp});
    reset();
    catchIcon.querySelector('path').setAttribute('fill',color);
    status.textContent=species+' i kurven! +'+xp+' XP. Verdt '+value+' mynter p\u00e5 markedet.';
  }
  action.onclick=act;
  action.onkeydown=e=>{
    if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)act()}
  };
  action.focus({preventScroll:true});
}
