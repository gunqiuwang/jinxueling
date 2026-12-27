/* 烬雪令 · offline screen/clock/controls integration. */
(()=>{
'use strict';
const B=window.JinxBattle, A=window.JinxArena, $=id=>document.getElementById(id);
const screenNames=['intro','battle','result','chamber-screen'];
const label=id=>B.HER[id]?.name||'都尉';
const mql=matchMedia('(prefers-reduced-motion: reduce)');
const app=$('app'), canvas=$('arena'), stage=$('battle-stage'), actions=$('command-bar'), cut=$('cutin');
let renderer=null, engine=null, scene='intro', receipt=null, cleanup=null, paused=false, reducedByPlayer=false;
let raf=0,previous=0,acc=0,visibleTicks=-1,cursor=0,cutWatch=0,signalUntil=0,blockedUntil=0;
const FINISH_REEL_MS=450;
let sound=false,ac=null,bus=null,noise=null,lastWho='xielin', playerAxis=0;
const movingKeys=new Map(),movingPointers=new Map();
const fx=[],inputTrace=[],performanceFrames=[];
const ms=1000/B.HZ;
const now=()=>performance.now();
const dev=new URLSearchParams(location.search).get('qa')==='1';
const reduced=()=>reducedByPlayer||mql.matches;
const switchable=['title','start','chamber','retry','resume','retreat'];
const keys={KeyJ:'attack',KeyK:'skill',KeyL:'finish',KeyQ:'swap',Space:'dash'};
const moveKeys={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
function heightSafeFocus(x){if(x&&!x.hidden)x.focus({preventScroll:true});}
function syncMotion(){
 app.dataset.reduced=String(reduced());
 $('motion').textContent=reducedByPlayer?'动效：减少':'动效：跟随系统';
 $('motion').setAttribute('aria-pressed',String(reducedByPlayer));
 if(reduced())hideReel();
}
function putScreen(next){
 scene=next;app.dataset.scene=next;
 for(const k of screenNames)$(k).hidden=k!==next;
}
function dispatch(type,value){
 if(!engine||scene!=='battle'||paused)return false;
 if(dev)inputTrace.push({tick:engine.view().tick,type,value});
 return engine.command(type,value);
}
function updateMotion(){
 const dir=[...movingKeys.values(),...movingPointers.values()].at(-1)||0;
 if(dir===playerAxis)return;
 playerAxis=dir;dispatch('move',dir);
}
function clearMotion(){
 for(const id of movingPointers.keys()){
  for(const b of actions.querySelectorAll('.move-key')){
   try{if(b.hasPointerCapture?.(id))b.releasePointerCapture(id);}catch{}
  }
 }
 movingKeys.clear();movingPointers.clear();
 for(const b of actions.querySelectorAll('.move-key'))delete b.dataset.active;
 if(playerAxis!==0){playerAxis=0;if(engine)engine.command('move',0);}
}
function toggleSound(){
 if(sound){sound=false;if(ac?.state==='running')ac.suspend().catch(()=>{});}
 else{
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio){$('volume').textContent='无可用声音';return;}
   if(!ac){
    ac=new Audio();
    bus=ac.createGain();bus.gain.value=.22;bus.connect(ac.destination);
    noise=ac.createBuffer(1,Math.round(ac.sampleRate*.18),ac.sampleRate);
    let r=9911;const p=noise.getChannelData(0);for(let i=0;i<p.length;i++){
     r=(1664525*r+1013904223)>>>0;p[i]=(r/0x100000000-.5)*2*(1-i/p.length);
    }
   }
   sound=true;ac.resume().catch(()=>{sound=false;syncSound();});sfx('swap');
  }catch{sound=false;}
 }
 syncSound();
}
function syncSound(){
 $('volume').textContent=sound?'声音：开':'声音：关';
 $('volume').setAttribute('aria-pressed',String(sound));
}
function sfx(kind){
 if(!sound||!ac||ac.state!=='running')return;
 const t=ac.currentTime+.012;
 function tone(f,gain,len,to=f,type='sine',delay=0){
  const o=ac.createOscillator(),g=ac.createGain(),u=t+delay;
  o.type=type;o.frequency.setValueAtTime(f,u);o.frequency.exponentialRampToValueAtTime(Math.max(24,to),u+len*.91);
  g.gain.setValueAtTime(.0001,u);g.gain.linearRampToValueAtTime(gain,u+.009);
  g.gain.exponentialRampToValueAtTime(.0001,u+len);o.connect(g);g.connect(bus);
  o.onended=()=>{o.disconnect();g.disconnect();};o.start(u);o.stop(u+len+.01);
 }
 function spark(hz,amt,len=.1){
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  n.buffer=noise;f.type='bandpass';f.frequency.value=hz;f.Q.value=.8;
  g.gain.setValueAtTime(amt,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  n.connect(f);f.connect(g);g.connect(bus);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect();};
  n.start(t);n.stop(t+len);
 }
 if(kind==='break'){spark(1700,.42,.16);tone(204,.24,.28,69,'triangle');tone(514,.10,.31,219,'sine',.02);}
 else if(kind==='hit'){spark(1180,.33,.09);tone(154,.18,.095,65,'triangle');}
 else if(kind==='interrupt'){tone(550,.14,.12,230,'triangle');tone(262,.15,.16,197);}
 else if(kind==='hurt'){tone(97,.21,.18,51,'triangle');spark(570,.18,.15);}
 else if(kind==='telegraph'){tone(182,.095,.22,114);tone(116,.17,.24,57,'triangle');}
 else if(kind==='swap'){tone(470,.095,.1,321);}
 else if(kind==='dash')spark(690,.19,.115);
 else if(kind==='finish'){tone(94,.24,.22,40,'triangle');tone(298,.16,.27,480,'triangle',.014);spark(1820,.29,.15);}
 else if(kind==='won'){tone(238,.13,.24,356);tone(356,.1,.31,474,'sine',.17);}
 else if(kind==='lost')tone(159,.14,.36,65,'triangle');
}
function hideReel(){
 clearTimeout(cutWatch);cutWatch=0;cut.hidden=true;cut.classList.remove('enter');
}
function reel(id,kind,hitTick){
 if(reduced())return;
 const q=B.HER[id];if(!q)return;
 hideReel();
 cut.dataset.kind=kind;cut.dataset.character=id;
 if(hitTick!==undefined)cut.dataset.hitTick=String(hitTick);else delete cut.dataset.hitTick;
 $('cut-mark').textContent=kind==='finish'?'玄衣暗阁 · 破白终结':'破白 · 五息';
 $('cut-name').textContent=kind==='finish'?q.moves.finish.name:q.name;
 $('cut-line').textContent=kind==='finish'?q.name+'　·　'+q.role:'白刃已开，夺折。';
 cut.hidden=false;void cut.offsetWidth;cut.classList.add('enter');
 // animationend is the normal end; the watchdog covers a lost/canceled animation.
 cutWatch=setTimeout(hideReel,(kind==='finish'?FINISH_REEL_MS:320)+100);
}
cut.style.setProperty('--finish-duration',FINISH_REEL_MS+'ms');
cut.addEventListener('animationend',e=>{
 if(e.target!==cut)return;
 if(e.animationName===(cut.dataset.kind==='finish'?'jx-finish-landing':'jx-break-cutin'))hideReel();
});
function banner(text,len=960){
 $('arena-signal').textContent=text;signalUntil=now()+len;
}
function fxEvents(s,stamp){
 for(const e of engine.readEvents(cursor)){
  cursor=e.seq;
  if(['hit','break','enemySwing','interrupt','hurt','rime'].includes(e.type))
   fx.push({...e,when:stamp});
  if(e.type==='hit'){
   lastWho=e.id;
   if(e.kind==='finish'&&e.broken){sfx('finish');reel(e.id,'finish',e.tick);}
   else if(e.kind!=='assist')sfx('hit');
   if(e.combo===3&&e.kind==='attack'&&e.id==='xielin')banner('雪刃 · 三式相衔');
  }else if(e.type==='telegraph'){
   sfx('telegraph');$('tactics-feed').textContent='都尉起势。红线是他的刀路，裴砚清可在中距断令。';
  }else if(e.type==='interrupt'){
   sfx('interrupt');banner('朱笔落下 · 蓄力已断');
   $('tactics-feed').textContent='断令入白条。近处施以雪刃，把剩下的戒备打掉。';
  }else if(e.type==='break'){
   sfx('break');banner('破白 · 双倍易伤',1200);
   $('tactics-feed').textContent='只有五息。切谢凛靠近，按 L 收势；勿把刀留在红线外。';
   const r=$('cinema-rim');r.classList.remove('flash');void r.offsetWidth;r.classList.add('flash');
   reel(lastWho,'break');
  }else if(e.type==='recoverGuard'){
   $('cinema-rim').classList.remove('flash');
   $('tactics-feed').textContent='都尉收势，白条已回。等下一次起手再破。';
  }else if(e.type==='swap'){
   sfx('swap');
   if(e.fall)banner('改由'+label(e.id)+'接阵');
  }else if(e.type==='dash')sfx('dash');
  else if(e.type==='evade')banner('刀锋落空',660);
  else if(e.type==='miss'&&e.kind!=='assist'){
   banner(e.kind==='skill'?'没够到。靠近半步。':'刀锋落在空处',710);
  }else if(e.type==='hurt'&&e.id===s.turn){
   sfx('hurt');banner('受击 · 退开红线',700);
  }else if(e.type==='denied')banner(e.reason,710);
 }
 while(fx.length&&stamp-fx[0].when>=430)fx.shift();
 if(signalUntil&&stamp>signalUntil){$('arena-signal').textContent='';signalUntil=0;}
}
function meter(el,value,total){
 el.style.setProperty('--level',(100*Math.max(0,value)/total).toFixed(3)+'%');
 if(el.hasAttribute('role'))el.setAttribute('aria-valuenow',String(value));
}
function paintHUD(s){
 const {foe}=s,a=s.party.find(p=>p.id===s.turn),h=B.HER[a.id],end=Math.min(foe.breakUntil,s.tick+s.left);
 const breakLeft=Math.max(0,end-s.tick);
 $('clock').textContent=String(Math.ceil(s.left/B.HZ)).padStart(2,'0');
 $('foe-hud').dataset.phase=foe.phase;
 $('foe-tag').textContent=foe.phase==='broken'?'破白 ×2':foe.phase==='windup'?'蓄力':'戒备';
 const pe=s.party.find(p=>p.id==='peiyanqing'), m=B.HER.peiyanqing.moves.skill;
 const rangeReady=pe&&!pe.down&&!pe.cool&&Math.abs(pe.x-foe.x)<=m.range+m.step;
 $('foe-cue').textContent=foe.phase==='broken'?(breakLeft/B.HZ).toFixed(1)+' 秒收势窗口':
  foe.phase==='windup'?foe.move+' · '+(rangeReady?(a.id==='peiyanqing'?'K 断令':'切裴砚清可断令'):pe?.cool?'断令冷却，先闪':'离开红线'):foe.phase==='recover'?'都尉收势 · 近身削白':'别让密折过门';
 meter($('foe-health'),foe.hp,foe.maxHp);
 meter($('guard'),foe.phase==='broken'?breakLeft:foe.guard,foe.phase==='broken'?B.BREAK:foe.maxGuard);
 if(foe.phase==='broken')$('guard').setAttribute('aria-valuemax',String(B.BREAK));else $('guard').setAttribute('aria-valuemax',String(foe.maxGuard));
 $('guard').setAttribute('aria-label',foe.phase==='broken'?'五秒破白剩余':'戒备白条');
 for(const q of s.party){
  const b=q.id==='xielin'?$('slot-x'):$('slot-p');
  b.setAttribute('aria-pressed',String(q.id===s.turn));b.dataset.down=String(q.down);b.disabled=q.down;
  meter(b.querySelector('.meter'),q.hp,q.maxHp);
  b.querySelector('.party-state').textContent=q.down?'阵退':q.id===s.turn?'操控中 · '+q.hp+'/'+q.maxHp:'跟进 · '+q.hp+'/'+q.maxHp;
 }
 $('attack-name').textContent=h.moves.attack.name;
 $('skill-name').textContent=h.moves.skill.name;
 $('skill-time').textContent=a.cool?(a.cool/B.HZ).toFixed(1)+'s · 冷却':'K · '+(qRole(a.id)==='break'?'读势抢断':'连击破韧');
 $('finish-name').textContent=h.moves.finish.name;
 $('finish-time').textContent=s.mayFinish?'L · 收势':s.finishUsed?'本窗已用':'L · 须先破白';
 actions.querySelector('[data-action=finish]').setAttribute('aria-disabled',String(!s.mayFinish));
 actions.querySelector('[data-action=skill]').dataset.ready=String(!a.cool);
 stage.dataset.foePhase=foe.phase;
 stage.dataset.active=a.id;
}
const qRole=id=>id==='peiyanqing'?'break':'burst';
function draw(t){
 if(!renderer||!engine)return;
 const s=engine.view();fxEvents(s,t);renderer.draw(s,fx,t,reduced());
 if(s.tick-visibleTicks>=4||visibleTicks<0||s.outcome!=='active'){
  visibleTicks=s.tick;paintHUD(s);
 }
}
function loop(t){
 raf=0;
 if(scene!=='battle'||paused||!engine)return;
 if(!previous)previous=t;
 const delta=Math.max(0,t-previous);previous=t;
 if(delta>520){pause('刚才画面停了片刻。准备好再继续。');return;}
 if(dev&&delta>0)performanceFrames.push(delta);
 acc+=delta;
 let n=0;
 while(acc>=ms-1e-7&&n<18&&engine.view().outcome==='active'){engine.step();acc-=ms;n++;}
 draw(t);
 const r=engine.result();
 // A lethal finish can keep its last shot on screen; the authoritative result is already fixed.
 if(r&&!(r.won&&!cut.hidden&&cut.dataset.kind==='finish')){endBattle(r);return;}
 raf=requestAnimationFrame(loop);
}
function begin(){
 if(!renderer){
  renderer=A.create(canvas);
  for(const img of cut.querySelectorAll('img'))img.decode?.().catch(()=>{});
 }
 engine=B.create(23017);receipt=null;cursor=0;paused=false;previous=0;acc=0;visibleTicks=-1;signalUntil=0;
 fx.splice(0);inputTrace.splice(0);performanceFrames.splice(0);
 $('camp-aid')?.remove();
 clearMotion();$('pause-panel').hidden=true;hideReel();$('cinema-rim').classList.remove('flash');
 $('arena-signal').textContent='';
 $('tactics-feed').textContent='裴砚清先拆招。谢凛收势时，再把折子夺回来。';
 putScreen('battle');draw(now());heightSafeFocus(stage);
 cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}
function pause(copy='这六十息暂不走。回来再续。'){
 if(scene!=='battle'||paused)return;
 const r=engine?.result();if(r){endBattle(r);return;}
 clearMotion();paused=true;cancelAnimationFrame(raf);raf=0;previous=0;
 $('pause-copy').textContent=copy;$('pause-panel').hidden=false;
 heightSafeFocus($('pause-panel').querySelector('[data-action=resume]'));
}
function resume(){
 if(scene!=='battle'||!paused)return;
 $("pause-panel").hidden=true;paused=false;previous=0;
 heightSafeFocus(stage);raf=requestAnimationFrame(loop);
}
function endBattle(r){
 clearMotion();receipt=r;paused=false;cancelAnimationFrame(raf);raf=0;
 $('pause-panel').hidden=true;hideReel();
 const result={
  won:['密折到手','谢凛收刀，裴砚清按住那道押印。朱门没关住你的去路。'],
  timeout:['密折过门','门后有人先一步取走了折子。这次没有证据，想翻案就得另找路。'],
  defeated:['败在朱门','影卫封住退路，把你的人撤了出来。密折未能截下。'],
  escaped:['撤出朱门','你让暗阁先把人带回去。没人替你写下并未得到的证据。']
 }[r.outcome];
 $('result-title').textContent=result[0];$('result-line').textContent=result[1];
 $('result-evidence').textContent=r.evidence?.label||'没有取得伪折';
 $('result-metrics').textContent='交锋 '+(r.ticks/B.HZ).toFixed(1)+' 秒　·　破白 '+r.breaks+' 次';
 blockedUntil=now()+250;putScreen('result');sfx(r.won?'won':'lost');heightSafeFocus($('result-title'));
}
function enterChamber(){
 if(!receipt||scene!=='result')return;
 const host=$('chamber');
 if(!window.JinxChamber?.mount){
  const p=document.createElement('p');p.textContent='暖阁暂未就绪。朱门的战果仍在。';
  const back=document.createElement('button');back.type='button';back.dataset.action='chamber-back';back.textContent='回到复命';
  host.replaceChildren(p,back);
 }else{
  const mounted=window.JinxChamber.mount(host,{battleResult:receipt,onExit:exitChamber});
  cleanup=typeof mounted==='function'?mounted:()=>mounted?.destroy?.();
 }
 putScreen('chamber-screen');
 heightSafeFocus(host.querySelector('button'));
}
function exitChamber(){
 if(scene!=='chamber-screen')return;
 const stop=cleanup;cleanup=null;stop?.();$('chamber').replaceChildren();
 blockedUntil=now()+250;putScreen('result');heightSafeFocus($('result').querySelector('[data-action=chamber]'));
}
function runAction(action,keyboard=false){
 if(switchable.includes(action)&&!keyboard&&now()<blockedUntil)return;
 if(action==='start'&&scene==='intro'||action==='retry'&&scene==='result'){begin();return;}
 if(action==='title'&&scene==='result'){putScreen('intro');heightSafeFocus($('start'));return;}
 if(action==='chamber'){enterChamber();return;}
 if(action==='chamber-back'){exitChamber();return;}
 if(action==='pause'){pause();return;}
 if(action==='resume'){resume();return;}
 if(action==='retreat'&&paused){engine.command('retreat');engine.step();endBattle(engine.result());return;}
 if(action==='xielin'||action==='peiyanqing')dispatch('swap',action);
 else if(['attack','skill','finish','dash','swap'].includes(action))dispatch(action);
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');if(!b)return;
 if(b.dataset.action==='left'||b.dataset.action==='right')return;
 runAction(b.dataset.action,e.detail===0);
});
$('volume').addEventListener('click',toggleSound);$('motion').addEventListener('click',()=>{
 reducedByPlayer=!reducedByPlayer;syncMotion();if(scene==='battle'&&paused)draw(now());
});
for(const b of actions.querySelectorAll('.move-key')){
 const dir=b.dataset.action==='left'?-1:1;
 b.addEventListener('pointerdown',e=>{
  if(scene!=='battle'||paused||e.button!==0)return;
  try{b.setPointerCapture(e.pointerId);}catch{}
  movingPointers.set(e.pointerId,dir);b.dataset.active='true';updateMotion();e.preventDefault();
 });
}
function releaseMove(e){
 if(!movingPointers.delete(e.pointerId))return;
 for(const b of actions.querySelectorAll('.move-key'))delete b.dataset.active;
 updateMotion();
}
document.addEventListener('pointerup',releaseMove,true);document.addEventListener('pointercancel',releaseMove,true);
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)releaseMove(e);},true);
document.addEventListener('lostpointercapture',e=>{if(!e.buttons)releaseMove(e);},true);
document.addEventListener('keydown',e=>{
 if(scene!=='battle'||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code==='Escape'){e.preventDefault();if(!e.repeat)paused?resume():pause();return;}
 if(paused)return;
 const control=e.target.closest?.('button[data-action]');
 const chosen=control?.dataset.action;
 const dir=moveKeys[e.code]||((e.code==='Space'||e.code==='Enter')?(chosen==='left'?-1:chosen==='right'?1:0):0);
 if(dir){
  e.preventDefault();
  if(!e.repeat){movingKeys.set(e.code,dir);updateMotion();}
  return;
 }
 if(keys[e.code]&&!(e.code==='Space'&&control)){
  e.preventDefault();if(!e.repeat)dispatch(keys[e.code]);
 }
});
document.addEventListener('keyup',e=>{if(movingKeys.delete(e.code)){e.preventDefault();updateMotion();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scene==='battle')pause('朱门前暂时停住。切回后按继续再开战。');});
window.addEventListener('blur',()=>{if(scene==='battle')pause('离开视窗后已停战。回来再续。');});
window.addEventListener('resize',()=>{if(scene==='battle'&&paused)draw(now());});
mql.addEventListener?.('change',syncMotion);syncMotion();syncSound();
if(dev){
 const inspect=()=>({scene,paused,reduced:reduced(),sound,state:engine?.view()??null,receipt:receipt?{...receipt}:null,
   events:engine?.readEvents()??[],inputs:inputTrace.map(x=>({...x})),frameSample:performanceFrames.slice(-500)});
 Object.defineProperty(window,'JinxGameInspect',{value:inspect,configurable:false});
}
})();
