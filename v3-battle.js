(()=>{'use strict';
const IDs=['xielin','peiyanqing','lizheng','huozhenbei'],N={xielin:'谢凛',peiyanqing:'裴砚清',lizheng:'厉峥',huozhenbei:'霍镇北',wuming:'无名'},M={xielin:'雪刃寒域',peiyanqing:'朱笔判阵',lizheng:'赤枭焚域',huozhenbei:'玄甲金钟',wuming:'银丝镇魂'},C={xielin:'#60cbea',peiyanqing:'#ef921f',lizheng:'#fa492c',huozhenbei:'#e7bd5f'},cards=[['xielin',2,'敌'],['peiyanqing',3,'敌'],['lizheng',4,'敌'],['wuming',4,'敌'],['huozhenbei',3,'友'],['cover',0,'友']];
const home=[[.18,.57],[.28,.66],[.37,.73],[.48,.79]],shelter=[[.21,.59],[.31,.68],[.40,.75],[.51,.81]],guard=[.59,.54],boss=[.80,.72];
function mount(root,o={}){
const g=window.JinxV2Battle.create(o.roster,o.variants),s=g.s;
const n=(tag,cl,p)=>{let e=document.createElement(tag);if(cl)e.className=cl;p?.append(e);return e}; const b=(p,t,f)=>{const e=n('button','',p);e.type='button';e.textContent=t;e.onclick=f;return e};
const path=p=>o.assets?.path?.(p)||(o.assets?.has?.(p)?p:'');
const portrait=id=>{const D=window.JinxV2,style=D?.styles?.[o.variants?.[id]];return o.assets?.portrait?.(id,{styleId:o.variants?.[id]})||path(style?.art||style?.image||style?.portrait||D?.people?.[id]?.portrait||'')||''};
const stage=n('section','jx3-arena',root),world=n('div','jx3-world',stage);
const bg=path('media/art/stage_25d_courtyard.png')||path('media/art/stage_zhumen_snow.png');if(bg)world.style.backgroundImage='url('+JSON.stringify(bg)+')';
const tl=n('aside','jx3-time',stage);b(tl,'‹ 暗阁',()=>o.onExit?.());const tt=n('span','',tl);
const th=n('div','jx3-bossbar',stage),face=n('img','jx3-face',th),info=n('div','jx3-info',th);
face.alt='';const facePath=path('media/sprites/boss_giant_idle.png')||path('media/sprites/enemy_marshal_idle.png');if(facePath)face.src=facePath;
const label=n('strong','',info);label.textContent='血铠玄煞  ·  Lv.90';const hp=n('div','jx3-red',info),hpfill=n('i','',hp),pct=n('span','',hp),white=n('div','jx3-white',info),wfill=n('i','',white),weak=n('small','',info);weak.textContent='◇  寒  ◈  朱砂';
const rt=n('aside','jx3-controls',stage);
let playing=true,movie=false,pausing=false,auto=false,movieTimeout,index=0,cost=4,sp=1,raf,last=performance.now(),acc=0,selected=-1,drag=null,cool=0,done=false,flash=0;
const speed=b(rt,'» 1×',()=>{sp=3-sp});const ab=b(rt,'自 动',()=>{auto=!auto});const pb=b(rt,'Ⅱ',()=>{pausing=!pausing});
const hud=n('aside','jx3-hand',stage);const orb=n('div','jx3-cost',hud),count=n('strong','',orb),costLabel=n('small','',orb);costLabel.textContent='COST';const gems=n('div','jx3-gems',orb);for(let i=0;i<10;i++)n('i','',gems);
const h=n('div','jx3-cards',hud),cancel=b(hud,'取消',()=>select(-1));cancel.className='jx3-cancel';
const hint=n('div','jx3-hint',stage);hint.setAttribute('aria-live','polite');
const img=(p,cl)=>{const e=n('img',cl,p);e.alt='';e.draggable=false;return e};
const at=(e,x,y)=>{e.style.left=x*100+'%';e.style.top=y*100+'%';e.style.zIndex=String(2+Math.round(y*12))};
const covers=['screen','lantern','desk','screen','desk'].map((a,i)=>{const p=img(world,'jx3-cover');const src=path('media/art/cover_'+a+'.png');if(src)p.src=src;const q=i===4?[.56,.59]:shelter[i];at(p,q[0]+.055,q[1]+.035);return p});
const all=[...s.squad.map(a=>a.id),'enemy_guard','enemy_marshal'];
const cache=[];for(const id of [...all,'boss_giant'])for(const pose of ['idle','atk','cover','hurt','windup','broken']){const src=path('media/sprites/'+id+'_'+pose+'.png');if(src){const i=new Image();i.src=src;cache.push(i)}}
const characters=all.map((id,i)=>{const u=b(world,'',()=>{if(selected>=0){resolve(selected,i);return}if(i<4){if(s.squad[i].hp&&s.covers[i])s.squad[i].cover=!s.squad[i].cover;}else s.focus=id});
u.className='jx3-unit '+(i===5?'giant':i===4?'guard':'ally');u.dataset.id=id;u.dataset.slot=i;u.setAttribute('aria-label',N[id]||(i===4?'暗卫':'血铠玄煞'));
const halo=n('i','jx3-ring',u);halo.style.color=C[id]||'#ad363c';const unit=img(u,'jx3-sprite'),bar=n('div','jx3-life',u),fill=n('i','',bar),buff=n('small','',bar);return {u,unit,fill,bar,buff}});
const elements=cards.map(([id,c,t],i)=>{const e=b(h,'',()=>{if(e.dataset.drag==='1'){e.dataset.drag='0';return}if(selected===i)resolve(i,i===5?0:i===4?3:5);else select(i)});e.className='jx3-card '+(i<3?'major':'minor');e.dataset.card=id;e.setAttribute('aria-label',(N[id]||'全队入掩体')+' '+c+' COST');
const pic=img(e,'');const src=id==='cover'?path('media/art/cover_screen.png'):portrait(id);if(src)pic.src=src;const vc=n('i','jx3-fee',e);vc.textContent=c;const ct=n('span','',e);ct.textContent=id==='cover'?'全队掩体':N[id]+' · '+M[id];
e.addEventListener('pointerdown',ev=>{if(ev.button!==0||movie||pausing||cost+1e-6<c)return;drag={i,x:ev.clientX,y:ev.clientY,p:ev.pointerId};});
return e});
function select(i){if(i>=0&&(movie||pausing||s.result||cost+1e-6<cards[i][1]))return false;selected=i;return true}
const release=ev=>{if(!drag||ev.pointerId!==drag.p)return;const d=drag;drag=null;if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<12)return;const e=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.jx3-unit');const i=e&&stage.contains(e)?Number(e.dataset.slot):-1;if(i>=0)resolve(d.i,i);else select(-1);elements[d.i].dataset.drag='1';setTimeout(()=>{elements[d.i].dataset.drag='0'},0)};
const pm=ev=>{if(drag&&drag.p===ev.pointerId&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>12)select(drag.i)};document.addEventListener('pointermove',pm);
const pc=()=>{drag=null;select(-1)};document.addEventListener('pointerup',release);document.addEventListener('pointercancel',pc);
const fx=window.JinxV3VFX?.mount?.(stage,{reduced:o.reduced});
const maxBoss=s.boss;
function emit(type,id,x,y,amount,crit=false){fx?.emit?.({type,id,x,y,amount,crit,broken:s.t<s.until})}
function resolve(i,target){if(movie||pausing||s.result||i<0)return false;const [id,fee,to]=cards[i];if(cost+1e-6<fee||(to==='敌'?(target<4||(target===4&&!s.guard)||(target===5&&!s.boss)):target<0||target>=4||!s.squad[target].hp))return false;
const actor=s.squad.find(a=>a.id===id);if(actor&&!actor.hp)return false;
cost-=fee;selected=-1;cool=s.t+85;
if(id==='cover'){let set=s.squad.some((a,k)=>a.hp&&s.covers[k]&&!a.cover);s.squad.forEach((a,k)=>a.cover=!!(set&&a.hp&&s.covers[k]));return true}
if(to==='敌')s.focus=target===4?'enemy_guard':'enemy_marshal';
const doCast=()=>{if(!playing)return;const v=s.boss,k=s.guard,sh=s.squad.map(x=>x.shield),broken=s.t<s.until;const t=target===4?guard:boss;
if(id==='wuming'){const before=s.white;if(!broken){s.white=Math.max(0,s.white-95);if(before>0&&!s.white){s.until=s.t+300;s.wind=0;s.next=s.until+110;g.emit('break',300)}}if(target===4)s.guard=Math.max(0,s.guard-135);else s.boss=Math.max(0,s.boss-(broken?270:135));g.emit('ult',id)}
else if(target===4&&id!=='huozhenbei'){const dmg=[205,144,170][actor.i];s.guard=Math.max(0,s.guard-Math.round(dmg*(actor.variant?1.20:1)));if(id==='lizheng')s.boss=Math.max(0,s.boss-55);g.emit('ult',id)}
else g.release(actor);
if(v>s.boss)emit('hit',id,boss[0],boss[1]-.24,v-s.boss,broken);if(k>s.guard)emit('hit',id,guard[0],guard[1]-.1,k-s.guard,broken);
if(id==='huozhenbei')s.squad.forEach((a,j)=>{if(a.hp&&a.shield>sh[j])emit('shield',a.id,home[j][0],home[j][1]-.12,a.shield-sh[j])});
};
if(id==='huozhenbei' || auto || !o.onMovie){doCast();return true}
movie=true;let sent=false;const finish=()=>{if(sent||!playing)return;sent=true;clearTimeout(movieTimeout);doCast();movie=false;last=performance.now();acc=0};movieTimeout=setTimeout(finish,9000);try{o.onMovie({id,name:M[id],portrait:portrait(id),kind:'ult'},finish)}catch{finish()}return true}
function draw(now){
const broken=s.t<s.until,seconds=Math.ceil((3600-s.t)/60);tt.textContent='◈ 01/01   ⌛ '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')+'  ·  累计 '+Math.floor(s.t/60)+'s';
const pc=Math.max(0,s.boss/maxBoss*100);hpfill.style.width=pc+'%';pct.textContent=pc.toFixed(0)+'%';wfill.style.width=(s.white/250*100)+'%';weak.textContent=broken?'✦ 破防 '+((s.until-s.t)/60).toFixed(1)+'s':s.wind?'◆ 重击预警  ·  入掩体':'◇ 寒  ◈ 朱砂';th.classList.toggle('danger',!!s.wind);
speed.textContent='» '+sp+'×';ab.setAttribute('aria-pressed',String(auto));pb.textContent=pausing?'▶':'Ⅱ';
count.textContent=Math.floor(cost);[...gems.children].forEach((e,i)=>e.classList.toggle('lit',cost>i));
cancel.hidden=selected<0;hint.textContent=pausing?'战斗暂停':selected>=0?(cards[selected][2]==='友'?'选择我方单位':'选择敌方目标'):s.wind?'重击将至  ·  可点己方入掩体或下达全队令':'';
cards.forEach(([id,c],i)=>{const el=elements[i];el.classList.toggle('afford',cost+1e-6>=c);el.classList.toggle('sel',selected===i);el.setAttribute('aria-pressed',String(selected===i))});
const ev=s.events.slice(index);index=s.events.length;
for(const e of ev){if(['alert','break','ult','debris'].includes(e.type)){emit(e.type,e.type==='ult'?e.value:undefined,boss[0],boss[1],0,broken);if(e.type==='break'||e.type==='alert')flash=now+50}}
world.classList.toggle('jolt',flash>now);
covers.forEach((e,i)=>{e.hidden=!(i<4?s.covers[i]:s.enemyCover);e.style.filter='brightness('+(.68+(i<4?s.covers[i]/155:s.enemyCover/120)*.32)+')'});
const units=[];
characters.forEach(({u,unit,fill,bar,buff},i)=>{
const a=s.squad[i],q=a?(a.cover?shelter[i]:home[i]):i===4?guard:boss;
let pose=a?(a.hurt>s.t?'hurt':a.atk>s.t?'atk':a.cover?'cover':'idle'):i===4?(s.t%105<15?'atk':'idle'):broken?'broken':s.wind?'windup':'idle';
const on=a?a.hp:i===4?s.guard:s.boss;u.hidden=!on;u.classList.toggle('target',s.focus===all[i]);u.classList.toggle('allytarget',selected>=4);u.dataset.pose=pose;u.dataset.shield=a?.shield?'yes':'no';
at(u,q[0],q[1]);fill.style.width=(a?a.hp/a.max*100:i===4?s.guard/330*100:pc)+'%';buff.textContent=a?(a.shield?'◆ ': '')+(a.cover?'▣':'✦'):'';
let src=i===5?(path('media/sprites/boss_giant_'+pose+'.png')||path('media/sprites/enemy_marshal_'+pose+'.png')):path('media/sprites/'+all[i]+'_'+pose+'.png');
if(src&&src!==unit.getAttribute('src'))unit.src=src;
if(a)units.push({id:a.id,x:q[0],y:q[1],hp:a.hp,shield:a.shield});
});
fx?.draw?.({units,boss:{x:boss[0],y:boss[1],hp:s.boss},wind:!!s.wind,broken,tick:s.t});
}
function frame(now){if(!playing)return;const dt=Math.min(100,now-last);last=now;if(!movie&&!pausing&&!s.result){acc+=dt*sp;
while(acc>=1000/60&&!s.result&&!movie){acc-=1000/60;const p=s.boss,k=s.guard,br=s.t<s.until;g.step();cost=Math.min(10,cost+1/120);
if(p>s.boss)emit('hit',null,boss[0],boss[1]-.24,p-s.boss,br);if(k>s.guard)emit('hit',null,guard[0],guard[1]-.10,k-s.guard,br);
if(auto&&s.t>=cool){const active=s.squad.findIndex(a=>a.hp>0);if(s.wind&&s.squad.some((a,i)=>a.hp&&!a.cover&&s.covers[i]))resolve(5,active);else if(!s.wind&&s.squad.some(a=>a.cover))resolve(5,active);else if(s.squad.some(a=>a.hp&&!a.shield)&&s.t%240===0)resolve(4,active);else if(cost>=4)resolve(s.t%3,5)}
}}
draw(now);if(s.result&&!done){done=true;o.onResult?.(s.result)}if(playing)raf=requestAnimationFrame(frame)}
draw(last);raf=requestAnimationFrame(frame);
return()=>{playing=false;cancelAnimationFrame(raf);clearTimeout(movieTimeout);document.removeEventListener('pointermove',pm);document.removeEventListener('pointerup',release);document.removeEventListener('pointercancel',pc);fx?.destroy?.();stage.remove()}
}
window.JinxV3Battle={mount};
})();

