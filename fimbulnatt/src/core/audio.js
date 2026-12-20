let ac=null,master=null,vol=0.6,last={};
export function initAudio(v){vol=v;if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=vol;master.connect(ac.destination);}catch(e){}}
export function setVol(v){vol=v;if(master)master.gain.value=v;}
function tone(f,d,type='square',g=0.15,slide=0){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);gn.gain.setValueAtTime(g,t);gn.gain.exponentialRampToValueAtTime(0.001,t+d);o.connect(gn);gn.connect(master);o.start(t);o.stop(t+d);}
function noise(d,g=0.2,f=800){if(!ac)return;const t=ac.currentTime,n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource();s.buffer=b;const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;const gn=ac.createGain();gn.gain.value=g;s.connect(fl);fl.connect(gn);gn.connect(master);s.start(t);}
export function sfx(n){
  if(!ac)return;const now=performance.now();if(last[n]&&now-last[n]<(n==='hit'?45:n==='gem'?40:n==='tick'?35:90))return;last[n]=now;
  switch(n){
    case'hit':tone(180+Math.random()*60,0.06,'square',0.07,-80);break;
    case'swing':noise(0.12,0.12,1800);break;
    case'shoot':tone(520,0.08,'triangle',0.07,-200);break;
    case'zap':noise(0.18,0.14,5000);tone(900,0.15,'sawtooth',0.06,-600);break;
    case'kill':noise(0.08,0.08,600);break;
    case'gem':tone(880+Math.random()*200,0.07,'sine',0.08);break;
    case'gold':tone(1200,0.08,'triangle',0.08);tone(1600,0.1,'triangle',0.06);break;
    case'level':[440,554,660,880].forEach((f,i)=>setTimeout(()=>tone(f,0.18,'triangle',0.12),i*80));break;
    case'hurt':noise(0.2,0.25,400);tone(110,0.2,'sawtooth',0.12,-50);break;
    case'dash':noise(0.15,0.15,3000);break;
    case'jump':tone(300,0.12,'sine',0.08,300);break;
    case'tele':tone(160,0.25,'sawtooth',0.04,60);break;
    case'boom':noise(0.4,0.3,300);tone(70,0.35,'sine',0.2,-30);break;
    case'chest':[500,700,900,1200].forEach((f,i)=>setTimeout(()=>tone(f,0.15,'triangle',0.1),i*70));break;
    case'varde':tone(110,1.2,'sawtooth',0.1,220);noise(0.8,0.2,500);break;
    case'win':[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,0.3,'triangle',0.14),i*130));break;
    case'lose':[300,250,200,140].forEach((f,i)=>setTimeout(()=>tone(f,0.4,'sawtooth',0.1),i*200));break;
    case'tick':tone(1400+Math.random()*120,0.03,'square',0.035,-300);break;
    case'ui':tone(660,0.05,'square',0.05);break;
    case'bossroar':noise(0.9,0.3,250);tone(60,0.9,'sawtooth',0.2,-20);break;
  }
}
