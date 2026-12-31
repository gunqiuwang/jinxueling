(()=>{'use strict';
/* V5 Stage 2: 《锦衣诏狱》 standalone candidate slice.
   Mechanism: 封阵 -> 击破双暗卫/破枷解除封锁 -> 弱点爆发 (real clickable targets for Boss + Left/Right Guards). */
const root=document.querySelector('#s2-stage');
if(!root)return;
if(location.search.includes('embed=1'))root.classList.add('is-embed');
const ART='./工程验收/V5_第二关_锦衣诏狱概念门禁/';
const stills={
  standoff:ART+'Dot_V5_Stage2_01_锦衣诏狱_常态对峙_v2_无UI母图.png',
  lockdown:ART+'Dot_V5_Stage2_02_铁律封阵_无UI裸图.png',
  breakchain:ART+'Dot_V5_Stage2_03_破枷命中_无UI裸图.png',
  peiseal:ART+'Dot_V5_Stage2_04_朱判断锁_无UI裸图.png',
  lizhengshot:ART+'Dot_V5_Stage2_05_赤铳轰裂_无UI裸图.png',
};
const vids={
  loop:'./media/v5_stage2/s2_standoff_loop.mp4',
  lockdown:'./media/v5_stage2/s2_lockdown.mp4',
  breakchain:'./media/v5_stage2/s2_break_chain.mp4',
  peiseal:'./media/v5_stage2/s2_pei_seal.mp4',
  lizhengshot:'./media/v5_stage2/s2_lizheng_shot.mp4',
};
const cards=[
  {id:'xielin',name:'破枷',caption:'斩链破阵',actor:'谢凛',fee:2,art:'media/gacha/card_6star_xielin_bloodsnow.png',pos:'54% 20%',zoom:'1.34'},
  {id:'huozhenbei',name:'玄盾',caption:'全队承压',actor:'霍镇北',fee:3,art:'01_角色设定图/05_霍镇北_玄甲_常态定妆_v1.png',pos:'50% 15%',zoom:'1.32'},
  {id:'peiyanqing',name:'朱判',caption:'封锁打断',actor:'裴砚清',fee:3,art:'media/gacha/card_6star_peiyanqing_brokenchain.png',pos:'54% 24%',zoom:'1.38'},
  {id:'lizheng',name:'赤铳',caption:'破甲直击',actor:'厉峥',fee:4,art:'01_角色设定图/02_厉峥_赤枭_常态定妆_v1.png',pos:'50% 16%',zoom:'1.32'},
];
const $=(t,c,p=root,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.append(e);if(txt!==undefined)e.textContent=txt;return e};
const btn=(c,p,txt)=>{const e=$('button',c,p,txt);e.type='button';return e};
const mkImg=(c,p,src)=>{const e=$('img',c,p);e.alt='';e.draggable=false;e.src=src;return e};
const mkVid=(c,p,src,loop=false)=>{const e=$('video',c,p);e.src=src;e.muted=true;e.loop=loop;e.playsInline=true;e.preload='auto';e.setAttribute('playsinline','');e.setAttribute('aria-hidden','true');return e};

const state={
  cost:5,maxCost:8,time:90,locked:true,breakTimer:0,paused:false,sound:true,selected:-1,over:false,
  focus:'boss',
  enemies:[
    {id:'guardL',name:'左暗卫·封锁',hp:22000,max:22000,box:[.64,.52,.10,.30],tag:[.64,.36]},
    {id:'guardR',name:'右暗卫·封锁',hp:22000,max:22000,box:[.90,.51,.10,.31],tag:[.90,.35]},
    {id:'boss',name:'掌狱使·铁律',hp:90000,max:90000,box:[.77,.48,.18,.56],tag:[.77,.19]},
  ],
  squad:[
    {id:'xielin',name:'谢凛',hp:100,sh:0},
    {id:'huozhenbei',name:'霍镇北',hp:100,sh:0},
    {id:'peiyanqing',name:'裴砚清',hp:100,sh:0},
    {id:'lizheng',name:'厉峥',hp:100,sh:0},
  ],
};

// Stage layers
const world=$('div','v5-world');
mkImg('v5-still',world,stills.standoff);
const loopV=mkVid('v5-loop is-visible',world,vids.loop,true);
const lockStill=mkImg('v5-action-still',world,stills.lockdown);
const breakStill=mkImg('v5-action-still',world,stills.breakchain);
const peiStill=mkImg('v5-action-still',world,stills.peiseal);
const liStill=mkImg('v5-action-still',world,stills.lizhengshot);
const lockV=mkVid('v5-action-video',world,vids.lockdown,false);
const breakV=mkVid('v5-action-video',world,vids.breakchain,false);
const peiV=mkVid('v5-action-video',world,vids.peiseal,false);
const liV=mkVid('v5-action-video',world,vids.lizhengshot,false);
$('div','s2-world-tint',world);
const veil=$('div','v5-veil',world);
const cv=$('canvas','v5-fx',world);cv.id='v5-fx';

// Drag aim SVG
const aimSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');aimSvg.setAttribute('class','v5-aim-svg');aimSvg.style.display='none';
const aimPath=document.createElementNS('http://www.w3.org/2000/svg','path');aimPath.setAttribute('class','v5-aim-path');
const aimDot=document.createElementNS('http://www.w3.org/2000/svg','circle');aimDot.setAttribute('class','v5-aim-dot');aimDot.setAttribute('r','7');
aimSvg.append(aimPath,aimDot);

// Targets
const targetLayer=$('div','v5-targets',world);
const targetEls=state.enemies.map((en,i)=>{
  const b=btn('v5-target is-target',targetLayer,'');
  b.dataset.enemy=en.id;b.dataset.idx=i;
  Object.assign(b.style,{left:(en.box[0]-en.box[2]/2)*100+'%',top:(en.box[1]-en.box[3]/2)*100+'%',width:en.box[2]*100+'%',height:en.box[3]*100+'%'});
  b.setAttribute('aria-label',en.name);
  b.onclick=()=>onEnemyClick(i);
  return b;
});

// HUD
const hud=$('div','v5-hud');
const tl=$('div','v5-top-left',hud);
const back=$('a','v5-exit',tl,'‹ 暗阁');back.href='./START.html';
const s1Link=$('a','s2-stage-switch',tl,'‹ 雪夜叩阙');s1Link.href='./V5_雪夜叩阙.html';
const timerEl=$('span','v5-title',tl,'锦衣诏狱 · 01:30');

const bossbar=$('div','v5-bossbar',hud);
const bn=$('div','v5-bossname',bossbar,'掌狱使·铁律 ');$('small','',bn,'锦衣诏狱 · 镇狱壹阶');
const hpTrack=$('div','v5-hp-track',bossbar),hpFill=$('i','v5-hp-fill',hpTrack),bossPct=$('span','v5-boss-pct',hpTrack,'100%');
const lockBadge=$('div','s2-lock-badge',hud,'封锁中：优先斩破左右暗卫或谢凛破枷');

const controls=$('div','v5-controls',hud);
const pauseBtn=btn('v5-pause',controls,'暂停');
const soundBtn=btn('v5-sound',controls,'声音');

const enemyTags=state.enemies.slice(0,2).map((en)=>{
  const el=$('div','s2-enemy-tag is-lock',hud,en.name.split('·')[0]);
  el.style.left=en.tag[0]*100+'%';el.style.top=en.tag[1]*100+'%';
  const hp=$('span','s2-enemy-hp',el),f=$('i','',hp);
  return {el,f};
});

// Squad mini-portrait bars
const team=$('div','v5-team',hud);
const memEls=state.squad.map(u=>{
  const b=btn('v5-member',team,'');
  const m=cards.find(c=>c.id===u.id);
  const av=mkImg('v5-member-avatar',b,m.art);av.style.objectPosition=m.pos;
  $('span','v5-member-name',b,u.name);
  const bars=$('div','v5-member-bars',b),hp=$('div','v5-member-hp',bars),hf=$('i','',hp),sh=$('div','v5-member-shield',bars),sf=$('i','',sh);
  const st=$('span','v5-member-status',b,'100%');
  return {hf,sf,st};
});

// Hand
const hand=$('div','v5-hand',hud);
const seal=$('div','v5-cost',hand),costEl=$('strong','v5-cost-value',seal,'5');$('small','',seal,'密令');
const pips=$('div','v5-cost-pips',seal);for(let i=0;i<8;i++)$('i','',pips);
const deck=$('div','v5-cards',hand);
const cardEls=cards.map((c,i)=>{
  const el=btn('v5-card',deck,'');el.dataset.card=c.id;
  const a=mkImg('v5-card-art',el,c.art);a.style.objectPosition=c.pos;a.style.setProperty('--card-zoom',c.zoom);
  $('i','v5-fee',el,String(c.fee));$('strong','v5-card-name',el,c.name);$('small','v5-card-caption',el,c.caption);
  el.onclick=()=>{if(dragMoved)return;select(state.selected===i?-1:i)};
  el.onpointerdown=ev=>{if(ev.button!==0||!canCast(i))return;drag={i,p:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:false};dragMoved=false};
  return el;
});
const hint=$('div','v5-hint',hand,'点牌或拖至目标 · 破枷可解除铁律封锁');
const jumps=$('div','v5-jump-layer',hud);
const result=$('section','v5-result');result.hidden=true;
const rp=$('div','v5-result-panel',result),rTitle=$('h2','',rp),rDesc=$('p','',rp);
btn('v5-replay',rp,'再战诏狱').onclick=()=>location.reload();
btn('v5-return',rp,'回暗阁').onclick=()=>location.href='./START.html';
root.append(aimSvg);

let drag=null,dragMoved=false,clipTimer=null;
const audio=window.JinxV4Audio?.create?.({enabled:()=>state.sound});

function flashVeil(){veil.classList.add('is-flash');void veil.offsetWidth;requestAnimationFrame(()=>veil.classList.remove('is-flash'))}
function playClip(vid,still,ms=3400){
  clearTimeout(clipTimer);flashVeil();
  [lockV,breakV,peiV,liV].forEach(v=>{v.classList.remove('is-visible');v.pause();v.currentTime=0});
  [lockStill,breakStill,peiStill,liStill].forEach(s=>s.classList.remove('is-visible'));
  still.classList.add('is-visible');
  vid.classList.add('is-visible');vid.play().catch(()=>{});
  root.classList.add('is-clash');
  clipTimer=setTimeout(()=>{
    flashVeil();root.classList.remove('is-clash');vid.classList.remove('is-visible');still.classList.remove('is-visible');vid.pause();vid.currentTime=0;
    loopV.play().catch(()=>{});
  },ms);
}
function pop(text,x,y,cls=''){
  const e=$('div','v5-jump '+cls,jumps);e.style.left=x*100+'%';e.style.top=y*100+'%';
  e.innerHTML=`<strong>${text}</strong>`;
  setTimeout(()=>e.remove(),920);
}
function canCast(i){return !state.over&&!state.paused&&state.cost>=cards[i].fee}
function select(i){state.selected=i>=0&&canCast(i)?i:-1;render()}
function isLocked(){return state.enemies[0].hp>0&&state.enemies[1].hp>0&&state.breakTimer<=0}
function castCard(cardIdx,enemyIdx){
  if(!canCast(cardIdx)||state.enemies[enemyIdx].hp<=0)return false;
  const c=cards[cardIdx],en=state.enemies[enemyIdx];
  state.cost-=c.fee;state.selected=-1;
  audio?.unlock?.();audio?.start?.();
  let dmg=0;
  if(c.id==='huozhenbei'){
    state.squad.forEach(u=>u.sh=Math.min(100,u.sh+45));
    pop('全队玄甲',.30,.46,'shield');
    playClip(lockV,lockStill,3400);
  }else if(c.id==='xielin'){
    dmg=enemyIdx===2?16000:13000;
    if(enemyIdx===2){state.breakTimer=8;pop('破枷!','0.61','0.46','break');}
    playClip(breakV,breakStill,3400);
  }else if(c.id==='peiyanqing'){
    dmg=enemyIdx===2?12000:15000;
    playClip(peiV,peiStill,3400);
  }else if(c.id==='lizheng'){
    dmg=isLocked()&&enemyIdx===2?9000:22000;
    playClip(liV,liStill,3400);
  }
  if(dmg>0){
    const mult=(enemyIdx===2&&!isLocked())?1.45:(enemyIdx===2&&isLocked())?0.65:1;
    const real=Math.round(dmg*mult);
    en.hp=Math.max(0,en.hp-real);
    pop('-'+real.toLocaleString(),en.tag[0],en.tag[1]+.09,mult>1?'crit':'normal');
  }
  if(state.enemies[2].hp<=0){
    state.over=true;rTitle.textContent='破枷斩狱';rDesc.textContent='掌狱使·铁律伏诛，锦衣诏狱密档已开。';result.hidden=false;
  }
  render();return true;
}
function onEnemyClick(i){
  if(state.selected>=0)castCard(state.selected,i);
  else state.focus=state.enemies[i].id;
}
function hitEnemy(x,y){
  for(let i=0;i<targetEls.length;i++){
    if(state.enemies[i].hp<=0)continue;
    const r=targetEls[i].getBoundingClientRect();
    if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return i;
  }
  return -1;
}
document.addEventListener('pointermove',ev=>{
  if(!drag||ev.pointerId!==drag.p)return;
  if(!drag.moved&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>10){drag.moved=true;dragMoved=true;select(drag.i)}
  if(drag.moved){
    const r=root.getBoundingClientRect(),cr=cardEls[drag.i].getBoundingClientRect();
    const x0=cr.left+cr.width/2-r.left,y0=cr.top+12-r.top,x1=ev.clientX-r.left,y1=ev.clientY-r.top;
    const cx=(x0+x1)/2,cy=Math.min(y0,y1)-Math.max(46,Math.abs(x1-x0)*0.16);
    aimPath.setAttribute('d',`M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    aimPath.classList.toggle('is-locked',hitEnemy(ev.clientX,ev.clientY)>=0);
    aimDot.setAttribute('cx',x1.toFixed(1));aimDot.setAttribute('cy',y1.toFixed(1));
    aimSvg.style.display='block';
  }
},true);
document.addEventListener('pointerup',ev=>{
  if(!drag||ev.pointerId!==drag.p)return;
  const d=drag;drag=null;aimSvg.style.display='none';
  if(d.moved){const h=hitEnemy(ev.clientX,ev.clientY);if(h>=0)castCard(d.i,h);else select(-1);setTimeout(()=>dragMoved=false,120)}
},true);

pauseBtn.onclick=()=>{state.paused=!state.paused;pauseBtn.textContent=state.paused?'继续':'暂停';state.paused?loopV.pause():loopV.play().catch(()=>{})};
soundBtn.onclick=()=>{state.sound=!state.sound;soundBtn.textContent=state.sound?'声音':'静音'};

function render(){
  const b=state.enemies[2];
  hpFill.style.width=(b.hp/b.max*100).toFixed(1)+'%';
  bossPct.textContent=Math.ceil(b.hp/b.max*100)+'%';
  const lk=isLocked();
  lockBadge.classList.toggle('is-open',!lk);
  lockBadge.textContent=lk?'封锁中：优先斩破左右暗卫，或以谢凛「破枷」解封':'封锁已破 · 弱点增伤 145%！';
  enemyTags.forEach((t,i)=>{const en=state.enemies[i];t.el.classList.toggle('is-dead',en.hp<=0);t.f.style.width=(en.hp/en.max*100).toFixed(1)+'%';targetEls[i].hidden=en.hp<=0});
  state.squad.forEach((u,i)=>{memEls[i].hf.style.width=u.hp+'%';memEls[i].sf.style.width=u.sh+'%';memEls[i].st.textContent=u.hp+'%'});
  costEl.textContent=String(Math.floor(state.cost));
  [...pips.children].forEach((p,i)=>p.classList.toggle('is-lit',i<Math.floor(state.cost)));
  cardEls.forEach((el,i)=>{el.classList.toggle('is-selected',state.selected===i);el.classList.toggle('is-unavailable',!canCast(i))});
  const m=String(Math.floor(state.time/60)).padStart(2,'0'),sc=String(Math.floor(state.time%60)).padStart(2,'0');
  timerEl.textContent=`锦衣诏狱 · ${m}:${sc}`;
}
loopV.play().catch(()=>{});
render();
let acc=0,last=performance.now();
function tick(now){
  const dt=Math.min(0.1,(now-last)/1000);last=now;
  if(!state.paused&&!state.over){
    state.time=Math.max(0,state.time-dt);
    if(state.breakTimer>0)state.breakTimer=Math.max(0,state.breakTimer-dt);
    state.cost=Math.min(state.maxCost,state.cost+dt*0.65);
    acc+=dt;
    if(acc>=11){
      acc=0;
      const dmg=isLocked()?10:6;
      state.squad.forEach(u=>{if(u.sh>0){const ab=Math.min(u.sh,dmg);u.sh-=ab;u.hp=Math.max(0,u.hp-(dmg-ab))}else u.hp=Math.max(0,u.hp-dmg)});
      playClip(lockV,lockStill,3400);
      pop('铁律封阵',.77,.35,'crit');
      if(state.squad.every(u=>u.hp<=0)){state.over=true;rTitle.textContent='失守诏狱';rDesc.textContent='封阵未破，重整玄甲再战。';result.hidden=false;}
    }
    if(state.time<=0){state.over=true;rTitle.textContent='限时未克';rDesc.textContent='天明诏狱封门，再战一次。';result.hidden=false;}
    render();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
