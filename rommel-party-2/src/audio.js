// Synthesised sound: one recognisable motif per item, plus a music loop that speeds up toward the end.
import {state} from './save.js';
let ctx=null,musicTimer=null,step=0;
const SFX={
  click:[[660,.05,'square']],step:[[330,.04,'triangle']],dice:[[300,.05,'square'],[420,.05,'square',.06],[540,.05,'square',.12]],
  hit:[[160,.14,'sawtooth'],[90,.18,'sawtooth',.05]],boom:[[110,.3,'sawtooth'],[60,.4,'square',.05]],whoosh:[[500,.12,'triangle'],[300,.12,'triangle',.08]],
  heal:[[523,.1,'sine'],[659,.1,'sine',.1],[784,.16,'sine',.2]],zap:[[900,.08,'square'],[600,.08,'square',.08]],
  warp:[[200,.1,'sine'],[800,.2,'sine',.1]],crash:[[80,.4,'sawtooth']],rocket:[[150,.4,'sawtooth'],[300,.3,'sawtooth',.2]],shield:[[440,.1,'triangle'],[880,.1,'triangle',.1]],
  reveal:[[392,.1,'triangle'],[523,.1,'triangle',.12],[659,.2,'triangle',.24]],summon:[[100,.5,'sawtooth'],[70,.5,'square',.2]],laser:[[1200,.5,'sawtooth'],[200,.4,'square',.4]],
  win:[[523,.15,'square'],[659,.15,'square',.15],[784,.15,'square',.3],[1047,.35,'square',.45]],key:[[880,.08,'triangle'],[1175,.12,'triangle',.08]],
  goblet:[[523,.12,'square'],[784,.12,'square',.12],[1047,.3,'square',.24],[1568,.4,'sine',.4]],die:[[300,.2,'sawtooth'],[200,.2,'sawtooth',.2],[100,.4,'sawtooth',.4]],
  countdown:[[440,.12,'square']],go:[[880,.25,'square']],
  // items
  sprut:[[700,.07,'sine'],[500,.07,'sine',.06],[900,.1,'sine',.12]],kjevle:[[220,.08,'square'],[140,.16,'square',.09]],matpakke:[[600,.06,'triangle'],[750,.06,'triangle',.08],[900,.12,'triangle',.16]],
  musefelle:[[1400,.03,'square'],[200,.1,'square',.05]],laneklo:[[400,.1,'sawtooth'],[500,.1,'sawtooth',.12],[650,.14,'sawtooth',.24]],gammelost:[[90,.3,'sawtooth'],[130,.2,'sine',.2]],
  virvel:[[300,.2,'sine'],[600,.2,'sine',.14],[1200,.2,'sine',.28]],bjelle:[[1047,.5,'sine'],[1319,.5,'sine',.05],[1568,.7,'sine',.1]],akebrett:[[180,.3,'sawtooth'],[360,.3,'sawtooth',.18],[720,.25,'sawtooth',.34]],
  elgdrakt:[[160,.25,'triangle'],[120,.35,'triangle',.22]],luke:[[784,.08,'triangle'],[988,.08,'triangle',.1],[1175,.08,'triangle',.2],[1568,.2,'triangle',.3]],floyte:[[587,.15,'sine'],[740,.15,'sine',.16],[494,.3,'sine',.32]],
  nordlys:[[1500,.6,'sine'],[750,.6,'sawtooth',.1]],rakfisk:[[130,.2,'sine'],[100,.25,'sine',.18],[170,.2,'sine',.36]],tommel:[[880,.06,'square'],[660,.06,'square',.07],[990,.1,'square',.14]]
};
const ac=()=>ctx||(ctx=new (window.AudioContext||window.webkitAudioContext)());
function tone(f,d,type='square',at=0,vol=1){
  const c=ac(),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.16*vol*state.settings.volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02);
}
let previewing=false;
export function silentPreview(fn){previewing=true;try{return fn()}finally{previewing=false}}
export function sfx(name){
  if(previewing)return;
  if(!state.settings.sfx)return;
  const s=SFX[name];if(!s)return;
  try{for(const [f,d,t,at] of s)tone(f,d,t,at||0)}catch{}
}
const TUNES={
  menu:{ms:340,root:220,notes:[0,4,7,4,5,9,7,4]},board:{ms:300,root:196,notes:[0,3,5,7,10,12,10,7]},
  final:{ms:220,root:233,notes:[0,3,7,10,12,10,7,3]},mini:{ms:190,root:262,notes:[0,7,4,7,2,9,5,9]}
};
export function music(mode){
  clearInterval(musicTimer);musicTimer=null;
  const t=TUNES[mode];if(!t||!state.settings.music)return;
  step=0;
  musicTimer=setInterval(()=>{try{
    const n=step++;tone(t.root*2**(t.notes[n%8]/12),t.ms/1000*.9,'triangle',0,.35);
    if(n%2===0)tone(t.root/2*(n%16<8?1:2**(5/12)),t.ms/1000*1.6,'sine',0,.6);
  }catch{}},t.ms);
}
