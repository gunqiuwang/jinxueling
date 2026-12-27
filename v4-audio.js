/* 纯离线、事件驱动声景。声音是演出，不改变战斗状态或随机数。 */
(()=>{'use strict';
const ctxType=()=>window.AudioContext||window.webkitAudioContext;
const themes={blade:{period:.055},gun:{period:.16},ink:{period:.12},block:{period:.085},hit:{period:.045},break:{period:.25},debris:{period:.12},step:{period:.085}};
function create({enabled=()=>true}={}){
 let ctx=null,master=null,sfx=null,music=null,comp=null,noise=null,timer=null,next=0,beat=0,active=false,paused=false,ducked=false;
 const stats={events:0,played:0,dropped:0,notes:0,peakVoices:0,types:Object.fromEntries(Object.keys(themes).map(k=>[k,0])),errors:0};
 const sources=new Set(),recent=new Map(),lastCue=new Map();
 const wanted=()=>typeof enabled==='function'?!!enabled():!!enabled;
 function gainTo(node,target,t=.035){if(!ctx||!node)return;let n=ctx.currentTime;node.gain.cancelScheduledValues(n);node.gain.setTargetAtTime(target,n,t)}
 function levels(){const on=active&&!paused&&wanted();gainTo(master,on?.78:0);gainTo(music,on?(ducked?.085:.42):0,.10);gainTo(sfx,on?(ducked?.11:1.25):0,.035)}
 function setup(){if(ctx)return true;const C=ctxType();if(!C)return false;try{ctx=new C();master=ctx.createGain();sfx=ctx.createGain();music=ctx.createGain();comp=ctx.createDynamicsCompressor();comp.threshold.value=-9;comp.knee.value=15;comp.ratio.value=9;comp.attack.value=.002;comp.release.value=.12;master.gain.value=0;music.gain.value=0;sfx.gain.value=0;sfx.connect(comp);music.connect(comp);const peak=ctx.createWaveShaper(),curve=new Float32Array(4097);for(let i=0;i<curve.length;i++){let x=(i/(curve.length-1))*2-1;curve[i]=.85*Math.tanh(x/.85)}peak.curve=curve;peak.oversample='2x';comp.connect(peak);peak.connect(master);master.connect(ctx.destination);let l=Math.ceil(ctx.sampleRate*.35);noise=ctx.createBuffer(1,l,ctx.sampleRate);let d=noise.getChannelData(0),seed=417;for(let i=0;i<l;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1}return true}catch{stats.errors++;return false}}
 async function unlock(){if(!wanted()||!setup())return false;try{if(ctx.state!=='running')await ctx.resume();levels();return ctx.state==='running'}catch{stats.errors++;return false}}
 function note(freq,dur,amp,kind,when,bus,slide=0,filter=0){
  if(!ctx||sources.size>=32)return false;
  let o=ctx.createOscillator(),g=ctx.createGain(),f=null,t=Math.max(ctx.currentTime,when);o.type=kind;o.frequency.setValueAtTime(Math.max(25,freq),t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(25,slide),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(.008,dur*.15));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  if(filter){f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=filter;o.connect(f);f.connect(g)}else o.connect(g);
  g.connect(bus);sources.add(o);stats.peakVoices=Math.max(stats.peakVoices,sources.size);
  o.onended=()=>{sources.delete(o);try{o.disconnect();g.disconnect();f?.disconnect()}catch{}};
  o.start(t);o.stop(t+dur+.012);return true
 }
 function burst(dur,amp,low,high,when,bus){
  if(!ctx||sources.size>=32)return false;let b=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),t=Math.max(ctx.currentTime,when);b.buffer=noise;b.playbackRate.value=1;
  f.type='bandpass';f.frequency.setValueAtTime(low,t);f.frequency.exponentialRampToValueAtTime(Math.max(60,high),t+dur);f.Q.value=.8;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  b.connect(f);f.connect(g);g.connect(bus);sources.add(b);stats.peakVoices=Math.max(stats.peakVoices,sources.size);
  b.onended=()=>{sources.delete(b);try{b.disconnect();f.disconnect();g.disconnect()}catch{}};
  b.start(t);b.stop(t+dur+.006);return true
 }
 function cue(k){if(!themes[k]||!active||paused||ducked||!wanted()||ctx?.state!=='running')return false;let t=ctx.currentTime,prev=lastCue.get(k)||-999;
  if(t-prev<themes[k].period||sources.size>26){stats.dropped++;return false}lastCue.set(k,t);
  const no=(f,d,a,b='sine',offset=0,g=0)=>note(f,d,a,b,t+offset,sfx,g),ns=(d,a,f,h,o=0)=>burst(d,a,f,h,t+o,sfx);
  if(k==='blade'){ns(.17,.36,560,3800);no(940,.10,.10,'triangle',.012,420)}
  else if(k==='gun'){ns(.16,.48,1400,210);no(132,.17,.35,'sine',0,42)}
  else if(k==='ink'){no(588,.24,.17,'triangle',0,470);no(881,.17,.11,'sine',.018,698);ns(.09,.12,2300,900)}
  else if(k==='block'){no(1050,.23,.18,'sine',0,780);no(1710,.18,.12,'triangle',.007,910);ns(.08,.17,4200,900)}
  else if(k==='hit'){no(142,.12,.24,'sine',0,48);ns(.085,.21,1100,250)}
  else if(k==='break'){no(154,.33,.36,'triangle',0,37);ns(.24,.3,3400,370);no(1245,.28,.10,'sine',.055,580)}
  else if(k==='debris'){ns(.22,.3,1200,350);ns(.12,.16,2400,150,.065);no(94,.17,.13,'triangle',.02,60)}
  else if(k==='step'){ns(.065,.13,390,130);no(72,.065,.06,'sine',0,45)}
  stats.played++;stats.types[k]++;return true
 }
 function event(e){if(!e)return;stats.events++;const id=e.id||'',kind=String(e.projectile||e.kind||'').toLowerCase(),type=e.type;let k;
  if(type==='launch'){if(id==='lizheng'||/gun|shot|fire/.test(kind))k='gun';else if(id==='peiyanqing'||/ink|seal|silk/.test(kind)||id==='wuming')k='ink';else k='blade'}
  else if(type==='hit'||type==='impact'||type==='coverhit')k='hit';else if(type==='block'||type==='shield')k='block';else if(type==='break')k='break';else if(type==='debris')k='debris';else if(type==='footstep')k='step';else return false;
  let key=e.actionId==null?null:[String(e.actionId),type,e.targetId||'',e.impactTick??''].join(':');
  if(key&&recent.has(key)){stats.dropped++;return false}if(key){recent.set(key,true);if(recent.size>256)recent.delete(recent.keys().next().value)}return cue(k)
 }
 // Original pentatonic motif; not licensed recordings. A bounded lookahead maintains loop even when RAF slows.
 const melody=[0,7,12,9,7,4,2,0,2,4,7,9,12,7,4,2],bass=[0,0,-5,-5,0,0,-5,-5,2,2,-5,-5,0,0,-7,-7];
 function tick(){if(!ctx||!active||paused||!wanted()||ctx.state!=='running')return;let now=ctx.currentTime;if(next<now-.25)next=now+.025;
  while(next<now+.15){let j=beat%16,f=220*Math.pow(2,melody[j]/12),lo=82.4*Math.pow(2,bass[j]/12);
   if(j%2===0||j%4===3){note(f,.35,.16,'triangle',next,music,0,1500);note(f*2,.14,.045,'sine',next,music);stats.notes++}
   if(j%4===0){note(lo,.56,.18,'sine',next,music,lo*.985);note(82,.13,.12,'sine',next,music,36);stats.notes++}
   if(j%8===6)burst(.11,.08,160,80,next,music);
   next+=.3125;beat++
  }
 }
 function start(){active=true;paused=false;ducked=false;beat=0;recent.clear();lastCue.clear();if(wanted()&&setup()){next=ctx.currentTime+.035;levels();if(timer===null)timer=setInterval(tick,45);tick()}}
 function pause(v=true){paused=!!v;if(!paused&&ctx)next=ctx.currentTime+.035;levels()}
 function duck(v=true){ducked=!!v;levels()}
 function stop(){active=false;paused=false;ducked=false;clearInterval(timer);timer=null;levels();for(const n of sources){try{n.stop()}catch{}}sources.clear();recent.clear();lastCue.clear()}
 function destroy(){stop();if(ctx){ctx.close().catch(()=>{});ctx=null}}
 return Object.freeze({unlock,start,event,pause,duck,stop,destroy,inspect:()=>({...stats,types:{...stats.types},context:ctx?.state||'none',active,paused,ducked,voices:sources.size,musicGain:music?.gain.value||0,masterGain:master?.gain.value||0})});
}window.JinxV4Audio=Object.freeze({create});})();