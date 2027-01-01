(()=>{'use strict';
const IDs=['xielin','peiyanqing','lizheng','huozhenbei'],N={xielin:'谢凛',peiyanqing:'裴砚清',lizheng:'厉峥',huozhenbei:'霍镇北',wuming:'无名'},M={xielin:'雪刃寒域',peiyanqing:'朱笔判阵',lizheng:'赤枭焚域',huozhenbei:'玄甲金钟',wuming:'银丝镇魂'},C={xielin:'#60cbea',peiyanqing:'#ef921f',lizheng:'#fa492c',huozhenbei:'#e7bd5f'},cards=[['xielin',2,'敌'],['peiyanqing',3,'敌'],['lizheng',4,'敌'],['wuming',4,'敌'],['huozhenbei',3,'友'],['cover',0,'友']];
const {home,shelter,guard,boss}=window.JinxV4Core;
function mount(root,o={}){
function prewarmImpactType(){const canvas=document.createElement('canvas');canvas.width=480;canvas.height=180;const ctx=canvas.getContext('2d');if(!ctx)return;ctx.lineJoin='round';ctx.shadowBlur=10;for(const [size,label] of [[39,'−0123456789, 阻挡'],[65,'−0123456789, 破防 弱点 护盾']]){ctx.font='italic 700 '+size+'px "Noto Serif SC","Songti SC","SimSun",Georgia,serif';ctx.measureText(label);ctx.strokeText(label,4,size+3);ctx.fillText(label,4,size+3)}}
prewarmImpactType();

const g=window.JinxV4Core.create(o.roster,o.variants),s=g.s;
const n=(tag,cl,p)=>{let e=document.createElement(tag);if(cl)e.className=cl;p?.append(e);return e}; const b=(p,t,f)=>{const e=n('button','',p);e.type='button';e.textContent=t;e.onclick=f;return e};
const path=p=>o.assets?.path?.(p)||(o.assets?.has?.(p)?p:'');
const portrait=id=>{const P={xielin:'media/gacha/card_6star_xielin_bloodsnow.png',peiyanqing:'media/gacha/card_6star_peiyanqing_brokenchain.png',wuming:'media/gacha/card_6star_wuming_unveiled.png',lizheng:'01_角色设定图/02_厉峥_赤枭_常态定妆_v1.png',huozhenbei:'01_角色设定图/05_霍镇北_玄甲_常态定妆_v1.png'};if(P[id])return P[id];const D=window.JinxV2,style=D?.styles?.[o.variants?.[id]];return o.assets?.portrait?.(id,{styleId:o.variants?.[id]})||path(style?.art||style?.image||style?.portrait||D?.people?.[id]?.portrait||'')||''};
const stage=n('section','jx3-arena',root),world=n('div','jx3-world',stage);
const bg=path('media/art/stage_25d_courtyard.png')||path('media/art/stage_zhumen_snow.png');if(bg)world.style.backgroundImage='url('+JSON.stringify(bg)+')';
const tl=n('aside','jx3-time',stage);b(tl,'‹ 暗阁',()=>o.onExit?.());const tt=n('span','',tl);
const th=n('div','jx3-bossbar',stage),face=n('img','jx3-face',th),info=n('div','jx3-info',th);
face.alt='';const facePath=path('media/sprites/boss_giant_idle.png')||path('media/sprites/enemy_marshal_idle.png');if(facePath)face.src=facePath;
const label=n('strong','',info);label.textContent='血铠玄煞  ·  Lv.90';const hp=n('div','jx3-red',info),hpfill=n('i','',hp),pct=n('span','',hp),white=n('div','jx3-white',info),wfill=n('i','',white),weak=n('small','',info);setText(weak,String('◇  寒  ◈  朱砂'));
const rt=n('aside','jx3-controls',stage);
let playing=true,movie=false,pausing=false,auto=false,movieTimeout,index=0,cost=4,sp=1,raf,last=performance.now(),acc=0,selected=-1,drag=null,cool=0,done=false,flash=0,sawCover=false,sawBreak=false,introDone=!!o.introSeen;
const speed=b(rt,'» 1×',()=>{sp=3-sp});const ab=b(rt,'自 动',()=>{auto=!auto});const pb=b(rt,'Ⅱ',()=>{pausing=!pausing;audio?.pause?.(pausing)});
const hud=n('aside','jx3-hand',stage);const orb=n('div','jx3-cost',hud),count=n('strong','',orb),costLabel=n('small','',orb);costLabel.textContent='COST';const gems=n('div','jx3-gems',orb);for(let i=0;i<10;i++)n('i','',gems);
const h=n('div','jx3-cards',hud),cancel=b(hud,'取消',()=>select(-1));cancel.className='jx3-cancel';
const aimSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');aimSvg.setAttribute('class','jx3-aim-svg');aimSvg.setAttribute('aria-hidden','true');
const aimPath=document.createElementNS('http://www.w3.org/2000/svg','path');aimPath.setAttribute('class','jx3-aim-path');
const aimDot=document.createElementNS('http://www.w3.org/2000/svg','circle');aimDot.setAttribute('class','jx3-aim-dot');aimDot.setAttribute('r','7');
aimSvg.append(aimPath,aimDot);aimSvg.style.display='none';stage.append(aimSvg);
const hint=n('div','jx3-hint',stage);hint.setAttribute('aria-live','polite');
const img=(p,cl)=>{const e=n('img',cl,p);e.alt='';e.draggable=false;return e};
function setText(e,v){if(e.textContent!==v)e.textContent=v} const at=(e,x,y)=>{if(e._lastX===x&&e._lastY===y)return;e._lastX=x;e._lastY=y;e.style.left=x*100+'%';e.style.top=y*100+'%';e.style.zIndex=String(2+Math.round(y*12))};
const covers=['screen','lantern','desk','screen','desk'].map((a,i)=>{const p=img(world,'jx3-cover');const src=path('media/art/cover_'+a+'.png');if(src)p.src=src;const q=i===4?[.56,.59]:shelter[i];at(p,q[0]+.055,q[1]+.035);return p});
const all=[...s.squad.map(a=>a.id),'enemy_guard','enemy_marshal'];
const cache=[];for(const id of [...all,'boss_giant'])for(const pose of ['idle','atk','cover','hurt','windup','broken']){const src=path('media/sprites/'+id+'_'+pose+'.png');if(src){const i=new Image();i.src=src;cache.push(i)}}
const characters=all.map((id,i)=>{const u=b(world,'',()=>{if(selected>=0){resolve(selected,i);return}if(i<4){if(s.squad[i].hp&&s.covers[i]){s.squad[i].cover=!s.squad[i].cover;stepFx(i)};}else s.focus=id});
u.className='jx3-unit '+(i===5?'giant':i===4?'guard':'ally');u.dataset.id=id;u.dataset.slot=i;u.setAttribute('aria-label',N[id]||(i===4?'暗卫':'血铠玄煞'));
const halo=n('i','jx3-ring',u);halo.style.color=C[id]||'#ad363c';const unit=img(u,'jx3-sprite'),bar=n('div','jx3-life',u),fill=n('i','',bar),buff=n('small','',bar);return {u,unit,fill,bar,buff}});
const elements=cards.map(([id,c,t],i)=>{const e=b(h,'',()=>{if(e.dataset.drag==='1'){e.dataset.drag='0';return}if(selected===i)resolve(i,i===5?0:i===4?3:5);else select(i)});e.className='jx3-card '+(i<3?'major':'minor');e.dataset.card=id;e.setAttribute('aria-label',(N[id]||'全队入掩体')+' '+c+' COST');
const pic=img(e,'');const src=id==='cover'?path('media/art/cover_screen.png'):portrait(id);if(src)pic.src=src;const vc=n('i','jx3-fee',e);vc.textContent=c;const ct=n('span','',e);ct.textContent=id==='cover'?'全队掩体':N[id]+' · '+M[id];
e.addEventListener('pointerdown',ev=>{if(ev.button!==0||movie||pausing||cost+1e-6<c)return;drag={i,x:ev.clientX,y:ev.clientY,p:ev.pointerId};});
return e});
function select(i){if(i>=0&&(movie||pausing||s.result||cost+1e-6<cards[i][1]))return false;selected=i;return true}
const release=ev=>{if(!drag||ev.pointerId!==drag.p)return;const d=drag;drag=null;aimSvg.style.display='none';if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<12)return;const e=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.jx3-unit');const i=e&&stage.contains(e)?Number(e.dataset.slot):-1;if(i>=0)resolve(d.i,i);else select(-1);elements[d.i].dataset.drag='1';setTimeout(()=>{elements[d.i].dataset.drag='0'},0)};
const pm=ev=>{if(!drag||drag.p!==ev.pointerId)return;if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>12){select(drag.i);const r=stage.getBoundingClientRect(),cr=elements[drag.i].getBoundingClientRect(),x0=cr.left+cr.width/2-r.left,y0=cr.top+10-r.top,x1=ev.clientX-r.left,y1=ev.clientY-r.top,cx=(x0+x1)/2,cy=Math.min(y0,y1)-Math.max(46,Math.abs(x1-x0)*.16);const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.jx3-unit');aimPath.setAttribute('d',`M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);aimPath.classList.toggle('is-locked',!!(hit&&stage.contains(hit)));aimDot.setAttribute('cx',x1.toFixed(1));aimDot.setAttribute('cy',y1.toFixed(1));aimSvg.style.display='block';}};document.addEventListener('pointermove',pm);
const pc=()=>{drag=null;aimSvg.style.display='none';select(-1)};document.addEventListener('pointerup',release);document.addEventListener('pointercancel',pc);
const audio=o.audio||window.JinxV4Audio?.create?.({enabled:o.sound});const ownAudio=!o.audio;
const unlock=()=>{if(ownAudio)audio?.start?.();audio?.unlock?.()};stage.addEventListener('pointerdown',unlock,{once:true});
const fx=window.JinxV4VFX?.mount?.(stage,{reduced:o.reduced,audio});
const maxBoss=s.boss;
const xy=i=>i===4?guard:i===5?boss:i>=0?g.pos(i):[.48,.42];
function stepFx(i){if(s.squad[i].cover)sawCover=true;const p=xy(i);fx?.emit?.({type:'footstep',id:s.squad[i].id,targetId:s.squad[i].id,x:p[0],y:p[1],impactTick:s.t})}
function relay(e){if(!['launch','windup','hit','shield','block','coverhit','break','debris','ult','alert','footstep'].includes(e.type))return;
const a=e.action,p=xy(e.target??a?.target??5),q=a?.origin||p;const targetId=all[e.target??a?.target??5];
const f=e.type==='hit'?(p[1]-(e.target===5?.24:.10)):p[1];
fx?.emit?.({type:e.type,id:a?.id||e.value,targetId,actionId:a?.actionId,impactTick:a?.impactTick??s.t,x:p[0],y:f,fromX:q[0],fromY:q[1],amount:e.amount??0,projectile:a?.projectile,crit:false,broken:!!e.broken})}
function resolve(i,target){if(movie||pausing||s.result||i<0)return false;const [id,fee,to]=cards[i];if(cost+1e-6<fee||(to==='敌'?(target<4||(target===4&&!s.guard)||(target===5&&!s.boss)):target<0||target>=4||!s.squad[target].hp))return false;
const actor=s.squad.find(a=>a.id===id);if(actor&&!actor.hp)return false;
cost-=fee;selected=-1;cool=s.t+85;
if(id==='cover'){let set=s.squad.some((a,k)=>a.hp&&s.covers[k]&&!a.cover);s.squad.forEach((a,k)=>{const target=!!(set&&a.hp&&s.covers[k]);if(a.cover!==target){a.cover=target;stepFx(k)}});return true}
if(to==='敌')s.focus=target===4?'enemy_guard':'enemy_marshal';
const doCast=()=>{if(playing)g.cast(id,target)};
if(id==='huozhenbei' || auto || !o.onMovie){doCast();return true}
movie=true;let sent=false;const finish=()=>{if(sent||!playing)return;sent=true;clearTimeout(movieTimeout);doCast();movie=false;last=performance.now();acc=0};movieTimeout=setTimeout(finish,13500);try{o.onMovie({id,name:M[id],portrait:portrait(id),styleId:o.variants?.[id],kind:'ult'},finish)}catch{finish()}return true}
function draw(now){
const broken=s.t<s.until,seconds=Math.ceil((3600-s.t)/60);const ev=s.events.slice(index);index=s.events.length;
for(const e of ev){relay(e);if(e.type==='break')sawBreak=true;if((e.type==='break'||e.type==='alert')&&!(typeof o.reduced==='function'?o.reduced():o.reduced))flash=now+50}
if(!introDone&&sawCover&&sawBreak){introDone=true;o.onIntroDone?.()}fx?.draw?.({units:s.squad.map((a,i)=>{const act=s.actions.filter(x=>x.src===i&&x.kind==='melee'&&(x.launched||!x.resolved)).at(-1),p=act?g.motion(act):xy(i);return{id:a.id,x:p[0],y:p[1],hp:a.hp,shield:a.shield}}),boss:{x:boss[0],y:boss[1],hp:s.boss},wind:!!s.wind,broken,tick:s.t,actions:s.actions.map(a=>{const p=xy(a.target);return {...a,fromX:a.origin[0],fromY:a.origin[1],x:p[0],y:p[1],progress:(s.t-a.launchTick)/(a.impactTick-a.launchTick)}})});
setText(tt,String('◈ 01/01   ⌛ '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')+'  ·  累计 '+Math.floor(s.t/60)+'s'));
const pc=Math.max(0,s.boss/maxBoss*100);hpfill.style.width=pc+'%';setText(pct,String(pc.toFixed(0)+'%'));wfill.style.width=(s.white/25000*100)+'%';setText(weak,String(broken?'✦ 破防 '+((s.until-s.t)/60).toFixed(1)+'s':s.wind?'◆ 重击预警  ·  入掩体':'◇ 寒  ◈ 朱砂'));th.classList.toggle('danger',!!s.wind);
setText(speed,String('» '+sp+'×'));ab.setAttribute('aria-pressed',String(auto));setText(pb,String(pausing?'▶':'Ⅱ'));
setText(count,String(Math.floor(cost)));[...gems.children].forEach((e,i)=>e.classList.toggle('lit',cost>i));
cancel.hidden=selected<0;setText(hint,String(pausing?'战斗暂停':selected>=0?(cards[selected][2]==='友'?'选择我方单位':'选择敌方目标'):s.wind?'重击将至  ·  可点己方入掩体或下达全队令':!introDone&&s.t<205?'红光来临时进入掩体；用朱笔削减戒备白条':''));
cards.forEach(([id,c],i)=>{const el=elements[i];el.classList.toggle('afford',cost+1e-6>=c);el.classList.toggle('sel',selected===i);el.setAttribute('aria-pressed',String(selected===i))});
world.classList.toggle('jolt',flash>now);
covers.forEach((e,i)=>{e.hidden=!(i<4?s.covers[i]:s.enemyCover);e.style.filter='brightness('+(.68+(i<4?s.covers[i]/15500:s.enemyCover/12000)*.32)+')'});
const units=[];
characters.forEach(({u,unit,fill,bar,buff},i)=>{
const a=s.squad[i],base=a?(a.cover?shelter[i]:home[i]):i===4?guard:boss;
const action=s.actions.filter(x=>x.src===i&&!(!x.launched&&x.resolved)).at(-1);
let q=base;
if(action?.kind==='melee'){
q=g.motion(action)}
const firing=action&&s.t>=action.launchTick-2&&s.t<=action.impactTick+5;
let pose=a?(a.hurt>s.t?'hurt':firing?'atk':a.cover?'cover':'idle'):i===4?(firing?'atk':'idle'):broken?'broken':s.wind?'windup':'idle';
u.classList.toggle('advancing',action?.kind==='melee'&&s.t>=action.launchTick&&s.t<action.endTick);
const on=a?a.hp:i===4?s.guard:s.boss;u.hidden=!on;u.classList.toggle('target',s.focus===all[i]);u.classList.toggle('allytarget',selected>=4);u.dataset.pose=pose;u.dataset.shield=a?.shield?'yes':'no';
at(u,q[0],q[1]);fill.style.width=(a?a.hp/a.max*100:i===4?s.guard/33000*100:pc)+'%';setText(buff,String(a?(a.shield?'◆ ': '')+(a.cover?'▣':'✦'):''));
let src=i===5?(path('media/sprites/boss_giant_'+pose+'.png')||path('media/sprites/enemy_marshal_'+pose+'.png')):path('media/sprites/'+all[i]+'_'+pose+'.png');
if(src&&src!==unit.getAttribute('src'))unit.src=src;
if(a)units.push({id:a.id,x:q[0],y:q[1],hp:a.hp,shield:a.shield});
});

}
function frame(now){if(!playing)return;const dt=Math.min(100,now-last);last=now;if(!movie&&!pausing&&!s.result){acc+=dt*sp;
while(acc>=1000/60&&!s.result&&!movie){acc-=1000/60;g.step();cost=Math.min(10,cost+1/120);
if(auto&&s.t>=cool){const active=s.squad.findIndex(a=>a.hp>0);if(s.wind&&s.squad.some((a,i)=>a.hp&&!a.cover&&s.covers[i]))resolve(5,active);else if(!s.wind&&s.squad.some(a=>a.cover))resolve(5,active);else if(s.squad.some(a=>a.hp&&!a.shield)&&s.t%240===0)resolve(4,active);else if(cost>=4)resolve(s.t%3,5)}
}}
draw(now);if(s.result&&!done){done=true;o.onResult?.(s.result)}if(playing)raf=requestAnimationFrame(frame)}
draw(last);raf=requestAnimationFrame(frame);
return()=>{playing=false;cancelAnimationFrame(raf);clearTimeout(movieTimeout);document.removeEventListener('pointermove',pm);document.removeEventListener('pointerup',release);document.removeEventListener('pointercancel',pc);fx?.destroy?.();if(ownAudio)audio?.destroy?.();stage.remove()}
}
window.JinxV4Battle={mount};
})();











