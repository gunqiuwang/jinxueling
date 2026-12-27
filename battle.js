/* 烬雪令 · authoritative fixed-tick battle, no DOM, audio, wall clock or network. */
((root,build)=>{
 const api=build();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.JinxBattle=api;
})(globalThis,()=>{
'use strict';
const HZ=60,ROUND=3600,BREAK=300,GUARD=240,FOE_HP=1250,W=1000;
const min=88,max=912,clip=(n,a,b)=>Math.max(a,Math.min(b,n));
const freeze=Object.freeze;
const HER=freeze({
 xielin:freeze({id:'xielin',name:'谢凛',role:'雪刃',hp:135,speed:5,art:'01_角色设定图/01_谢凛_雪刃_常态定妆_v1.png',defaultX:299,
  moves:freeze({
   attack:freeze({name:'掠雪',wind:8,total:25,dmg:18,guard:11,range:112,cool:25,step:22}),
   skill:freeze({name:'连雪',wind:12,total:32,dmg:30,guard:24,range:128,cool:149,step:128}),
   finish:freeze({name:'雪刃断魂',wind:16,total:42,dmg:85,guard:0,range:178,cool:1,step:148}),
   assist:freeze({name:'侧锋',wind:12,total:29,dmg:10,guard:7,range:102,cool:1,step:11})
  })
 }),
 peiyanqing:freeze({id:'peiyanqing',name:'裴砚清',role:'朱笔',hp:148,speed:4,art:'01_角色设定图/03_裴砚清_朱笔_常态定妆_v1.png',defaultX:219,
  moves:freeze({
   attack:freeze({name:'落朱',wind:10,total:29,dmg:15,guard:13,range:238,cool:29,step:6}),
   skill:freeze({name:'断令',wind:13,total:33,dmg:21,guard:29,interrupt:37,range:337,cool:207,step:8}),
   finish:freeze({name:'朱笔定罪',wind:17,total:43,dmg:67,guard:0,range:340,cool:1,step:8}),
   assist:freeze({name:'封路',wind:14,total:31,dmg:9,guard:7,range:169,cool:1,step:4})
  })
 })
});
const FORMATION=freeze({field:freeze(['xielin','peiyanqing',null,null]),support:freeze([null,null]),plannedSupport:freeze(['lizheng','huozhenbei'])});
const patternRows=[
 freeze({name:'横封朱门',span:56,range:253,damage:38,hold:64,step:3}),
 freeze({name:'踏雪追斩',span:46,range:304,damage:32,hold:61,step:4}),
 freeze({name:'压阵',span:62,range:232,damage:43,hold:77,step:3})
];
const direction=(a,b)=>b>=a?1:-1;
function create(seed=23017){
 seed=(Number(seed)>>>0)||23017;
 let tick=0,serial=0,active=0,axis=0,swapAt=0,outcome='active',breaks=0,finishUse=false;
 const inputs=[],events=[];
 const actors=FORMATION.field.filter(Boolean).map((id,index)=>({
  ref:HER[id],x:HER[id].defaultX,hp:HER[id].hp,face:1,cast:null,stagger:0,evade:0,dodgeCd:0,dodgeDir:1,
  skillCd:0,basicCd:0,assistAt:70+index*28,lastHit:-900,combo:0
 }));
 const enemy={x:745,face:-1,hp:FOE_HP,guard:GUARD,phase:'march',until:24,start:0,brokenUntil:0,next:seed%3,pattern:patternRows[seed%3],bleeds:[]};
 const emit=(type,e={})=>events.push(freeze({seq:++serial,tick,type,...e}));
 const living=()=>actors.filter(a=>a.hp>0);
 const d=(a)=>Math.abs(a.x-enemy.x);
 const fighter=(id)=>actors.find(a=>a.ref.id===id);
 const busy=(a)=>!!a.cast||a.stagger>tick||a.evade>tick;
 function phase(v,t){enemy.phase=v;enemy.start=tick;enemy.until=t;}
 function conclude(value){
  if(outcome!=='active')return;
  outcome=value;axis=0;emit('end',{outcome:value,x:enemy.x});
 }
 function command(type,value){
  if(outcome!=='active'||!['move','swap','attack','skill','finish','dash','retreat'].includes(type))return false;
  if(type==='move')value=clip(Math.trunc(Number(value)||0),-1,1);
  if(type==='swap'&&value!==undefined&&!Object.hasOwn(HER,value))return false;
  inputs.push({type,value});return true;
 }
 function startCast(a,kind,quiet=false){
  const spec=a.ref.moves[kind];
  if(!a.hp||busy(a))return false;
  if(kind==='attack'&&a.basicCd>tick||kind==='skill'&&a.skillCd>tick)return false;
  if(kind==='finish'){
   if(enemy.phase!=='broken'||finishUse||tick+spec.wind>=enemy.brokenUntil||
      d(a)>spec.range+spec.step+7){
     if(!quiet)emit('denied',{id:a.ref.id,kind,reason:enemy.phase!=='broken'?'尚未破白':finishUse?'本次窗口已用终结':d(a)>spec.range+spec.step+7?'距离太远':'破白将结束'});
     return false;
   }
   finishUse=true;
  }
  if(kind==='attack')a.basicCd=tick+spec.cool;
  if(kind==='skill')a.skillCd=tick+spec.cool;
  a.face=direction(a.x,enemy.x);
  const step=Math.min(spec.step,Math.max(0,d(a)-64));
  a.cast={kind,at:tick,hit:tick+spec.wind,end:tick+spec.total,from:a.x,to:clip(a.x+step*a.face,min,max),done:false};
  emit(kind==='finish'?'cutin':'cast',{id:a.ref.id,kind,x:a.x,face:a.face});
  return true;
 }
 function input(){
  const q=inputs.splice(0);
  for(const {type,value} of q){
   if(outcome!=='active')break;
   const a=actors[active];
   if(type==='move')axis=value;
   else if(type==='retreat')conclude('escaped');
   else if(type==='swap'&&tick>=swapAt){
    const j=value?actors.indexOf(fighter(value)):actors.findIndex((b,i)=>i!==active&&b.hp>0);
    if(j>=0&&j!==active&&actors[j].hp>0){active=j;swapAt=tick+22;emit('swap',{id:actors[j].ref.id,x:actors[j].x});}
   }else if(type==='dash'&&tick>=a.dodgeCd&&tick>=a.stagger&&a.cast?.kind!=='finish'){
    a.dodgeCd=tick+73;a.evade=tick+14;a.dodgeDir=axis||direction(a.x,enemy.x);
    a.cast=null;emit('dash',{id:a.ref.id,x:a.x,face:a.dodgeDir});
   }else if(type==='skill'||type==='attack'||type==='finish')startCast(a,type);
  }
 }
 function enemyStart(){
  if(enemy.phase==='broken'&&tick>=enemy.brokenUntil){
   enemy.guard=GUARD;enemy.bleeds=enemy.bleeds.filter(a=>a.left>0);
   phase('march',tick+23);emit('recoverGuard',{x:enemy.x});return;
  }
  const a=actors[active];
  if(enemy.phase==='march'){
   enemy.face=direction(enemy.x,a.x);
   if(d(a)>162)enemy.x=clip(enemy.x+enemy.face*enemy.pattern.step,min,max);
   if(tick>=enemy.until){
    enemy.pattern=patternRows[enemy.next%patternRows.length];enemy.next++;
    phase('windup',tick+enemy.pattern.span);
    emit('telegraph',{name:enemy.pattern.name,span:enemy.pattern.span,face:enemy.face,x:enemy.x,range:enemy.pattern.range});
   }
  } else if(enemy.phase==='recover'&&tick>=enemy.until){
   phase('march',tick+28);
  }
 }
 function movement(){
  actors.forEach((a,i)=>{
   if(!a.hp)return;
   if(a.cast&&tick>=a.cast.end)a.cast=null;
   if(a.evade>tick){a.x=clip(a.x+a.dodgeDir*12,min,max);a.face=a.dodgeDir;return;}
   if(a.stagger>tick)return;
   if(a.cast){
    if(tick<a.cast.hit)a.x=a.cast.from+Math.trunc((a.cast.to-a.cast.from)*(tick-a.cast.at)/Math.max(1,a.cast.hit-a.cast.at));
    else if(tick===a.cast.hit)a.x=a.cast.to;
    return;
   }
   if(i===active){
    if(axis){a.face=axis;a.x=clip(a.x+axis*a.ref.speed,min,max);}
    else a.face=direction(a.x,enemy.x);
   }else{
    const pilot=actors[active],dir=direction(pilot.x,enemy.x);
    let toward=clip(pilot.x-dir*71,min,max);
    if(enemy.phase==='broken')toward=clip(enemy.x-dir*(a.ref.id==='xielin'?97:169),min,max);
    if(Math.abs(toward-a.x)>9)a.x=clip(a.x+direction(a.x,toward)*3,min,max);
    if(tick>=a.assistAt&&d(a)<=a.ref.moves.assist.range){
     // Either actor acts while benched, but special timing belongs to the player.
     if(startCast(a,'assist',true))a.assistAt=tick+117+i*13;
    }
   }
  });
 }
 function damage(base){return enemy.phase==='broken'?base*2:Math.max(1,Math.floor(base*42/100));}
 function breakGuard(){
  breaks++;finishUse=false;
  enemy.brokenUntil=tick+BREAK;phase('broken',enemy.brokenUntil);
  emit('break',{x:enemy.x,until:enemy.brokenUntil,count:breaks});
 }
 function impact(a){
  const c=a.cast;if(!c||c.hit!==tick||c.done||!a.hp||outcome!=='active')return;
  c.done=true;
  const m=a.ref.moves[c.kind];
  if(d(a)>m.range){a.combo=0;emit('miss',{id:a.ref.id,kind:c.kind,x:a.x,face:a.face});return;}
  let extra=0,white=m.guard,dmg=m.dmg, interrupted=false;
  const before=enemy.phase;
  if(a.ref.id==='xielin'&&(c.kind==='attack'||c.kind==='skill')){
    if(c.kind==='attack'){
     a.combo=tick-a.lastHit<=67?a.combo%3+1:1;extra=a.combo===3?9:0;white+=a.combo===3?4:0;
    }
    a.lastHit=tick;
    if(!a.combo)a.combo=1;
    if(a.combo===3||c.kind==='skill'){
     if(enemy.bleeds.length===3)enemy.bleeds.shift();
     enemy.bleeds.push({next:tick+42,left:3});
    }
  }
  if(m.interrupt&&before==='windup'&&tick<=enemy.until){
   white+=m.interrupt;interrupted=true;
  }
  const hit=damage(dmg+extra);
  enemy.hp=Math.max(0,enemy.hp-hit);
  if(before!=='broken') enemy.guard=Math.max(0,enemy.guard-white);
  emit('hit',{id:a.ref.id,kind:c.kind,x:enemy.x,from:a.x,face:a.face,damage:hit,guard:before==='broken'?0:white,combo:a.combo,
   broken:before==='broken'});
  if(enemy.hp<=0){conclude('won');return;}
  if(interrupted){emit('interrupt',{id:a.ref.id,x:enemy.x,guard:white});phase('recover',tick+65);}
  if(enemy.guard===0&&before!=='broken')breakGuard();
 }
 function statusDamage(){
  if(outcome!=='active')return;
  for(const mark of enemy.bleeds){
   if(mark.left&&tick>=mark.next){
    mark.left--;mark.next=tick+42;
    const hit=damage(6);
    enemy.hp=Math.max(0,enemy.hp-hit);
    emit('rime',{x:enemy.x,damage:hit});
    if(enemy.hp===0){conclude('won');break;}
   }
  }
  enemy.bleeds=enemy.bleeds.filter(a=>a.left>0);
 }
 function enemyStrike(){
  if(outcome!=='active'||enemy.phase!=='windup'||tick<enemy.until)return;
  const {pattern,face,x}=enemy;phase('recover',tick+pattern.hold);
  emit('enemySwing',{x,face,range:pattern.range});
  actors.forEach((a,i)=>{
   if(!a.hp)return;
   const delta=(a.x-x)*face;
   if(delta<-31||delta>pattern.range)return;
   if(a.evade>tick){emit('evade',{id:a.ref.id,x:a.x});return;}
   const hurt=i===active?pattern.damage:Math.floor(pattern.damage*3/4);
   a.hp=Math.max(0,a.hp-hurt);a.stagger=tick+27;a.cast=null;
   emit('hurt',{id:a.ref.id,x:a.x,damage:hurt,lost:a.hp===0});
  });
  if(!living().length)conclude('defeated');
  else if(actors[active].hp===0){active=actors.findIndex(a=>a.hp>0);emit('swap',{id:actors[active].ref.id,x:actors[active].x,fall:true});}
 }
 function step(count=1){
  count=Math.max(0,Math.min(ROUND,Math.trunc(Number(count)||0)));
  for(let i=0;i<count&&outcome==='active';i++){
   enemyStart();input();
   if(outcome==='active'){movement();actors.forEach(impact);statusDamage();enemyStrike();}
   tick++;
   if(tick>=ROUND&&outcome==='active')conclude('timeout');
  }
  return outcome;
 }
 function view(){
  const foe={x:enemy.x,face:enemy.face,hp:enemy.hp,maxHp:FOE_HP,guard:enemy.guard,maxGuard:GUARD,
   phase:enemy.phase,phaseTick:enemy.start,until:enemy.until,move:enemy.pattern.name,range:enemy.pattern.range,breakUntil:enemy.brokenUntil,
   bleed:enemy.bleeds.length};
  return {seed,tick,outcome,left:Math.max(0,ROUND-tick),turn:actors[active].ref.id,axis,breaks,finishUsed:finishUse,
   skillUsable:actors[active].skillCd<=tick&&!busy(actors[active]),swapReady:tick>=swapAt&&living().length>1,serial,
   mayFinish:enemy.phase==='broken'&&!finishUse&&outcome==='active'&&tick+actors[active].ref.moves.finish.wind<enemy.brokenUntil,
   foe,party:actors.map(a=>({id:a.ref.id,x:a.x,face:a.face,hp:a.hp,maxHp:a.ref.hp,combo:a.combo,
    cast:a.cast?{kind:a.cast.kind,at:a.cast.at,hit:a.cast.hit,end:a.cast.end}:null,
    dodging:a.evade>tick,hurt:a.stagger>tick,cool:Math.max(0,a.skillCd-tick),evadeCool:Math.max(0,a.dodgeCd-tick),down:a.hp===0}))};
 }
 function result(){
  return outcome==='active'?null:freeze({id:'red-gate-edict',seed,won:outcome==='won',outcome,
    evidence:outcome==='won'?freeze({id:'forged-memorial',label:'弑君伪折 · 三城押印'}):null,
    remainingTicks:Math.max(0,ROUND-tick),ticks:tick,breaks,party:freeze(actors.map(a=>a.ref.id))});
 }
 function readEvents(after=0){return events.filter(e=>e.seq>after);}
 return freeze({command,step,view,readEvents,result});
}
const recording=(engine)=>({state:engine.view(),result:engine.result(),events:engine.readEvents()});
return freeze({HZ,ROUND,BREAK,GUARD,W,HER,FORMATION,create,recording});
});
