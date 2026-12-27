(()=>{'use strict';
const ids=['xielin','peiyanqing','lizheng','huozhenbei'], names=['谢凛','裴砚清','厉峥','霍镇北'], roles=['行刺','特攻','歼灭','玄甲'], moves=['雪刃断魂','朱笔定罪','赤枭焚城','玄甲护阵'], portraits=['01_谢凛_雪刃','03_裴砚清_朱笔','02_厉峥_赤枭','05_霍镇北_玄甲'];
function create(roster=ids, variants={}) {
const squad=[...new Set([...roster.filter(x=>ids.includes(x)),...ids])].slice(0,4).map(id=>{let i=ids.indexOf(id),hp=[270,285,320,445][i];return {id,i,hp,max:hp,shield:0,energy:0,cover:false,atk:0,hurt:0,next:34+i*11,variant:!!variants[id]}});
const s={t:0, squad, covers:[115,80,155,155], guard:330,boss:3550,white:250,until:0,focus:'enemy_guard',wind:0,next:210,enemyCover:120,events:[],result:null,speed:1,auto:false};
const emit=(type,value)=>s.events.push({type,value,t:s.t});
function bossHit(d,b){if(s.t>=s.until){s.boss=Math.max(0,s.boss-Math.ceil(d*.55));s.white=Math.max(0,s.white-b);if(!s.white){s.until=s.t+300;s.wind=0;s.next=s.until+110;emit('break',300)}}else{s.boss=Math.max(0,s.boss-d*2)}}
function ult(a){if(s.result||a.hp<=0||a.energy<100)return false;a.energy=0;return true}
function release(a){if(s.result)return;if(a.i===3){for(const u of squad)if(u.hp>0)u.shield=86;emit('shield',a.id)}else{const k=a.variant?1.20:1;if(a.i===2)s.guard=Math.max(0,s.guard-120);bossHit(Math.round([205,144,170][a.i]*k),[65,140,90][a.i]);if(a.i===1&&s.wind){s.wind=0;s.next=s.t+135;emit('interrupt',a.id)}}emit('ult',a.id)}
function step(){if(s.result)return;s.t++;if(s.until===s.t)s.white=250;
for(const a of squad){if(!a.hp||s.t<a.next)continue;a.next=s.t+(a.cover?138:59)+a.i*5;a.atk=s.t+19;const d=[38,27,33,23][a.i]+(a.variant?6:0), b=[14,30,19,10][a.i];a.energy=Math.min(100,a.energy+16);
if(s.focus==='enemy_guard'&&s.guard>0){const n=Math.min(s.enemyCover,Math.ceil(d*.6));s.enemyCover-=n;if(n&&s.enemyCover===0)emit('debris','enemy');s.guard=Math.max(0,s.guard-d+n);emit('hit','enemy_guard');}
else {bossHit(d,b);emit('hit','enemy_marshal')}}
if(s.t===s.next&&s.t>=s.until){s.wind=s.t+72;emit('alert',72)}
if(s.wind&&s.t>=s.wind){s.wind=0;s.next=s.t+235;for(let i=0;i<squad.length;i++){const a=squad[i];if(!a.hp)continue;let d=120;if(a.cover&&s.covers[i]){d=15;s.covers[i]=Math.max(0,s.covers[i]-45);if(!s.covers[i]){a.cover=false;emit('debris',i)}}const shield=Math.min(d,a.shield);a.shield-=shield;a.hp=Math.max(0,a.hp-d+shield);a.hurt=s.t+22;a.energy=Math.min(100,a.energy+12)}emit('sweep',null)}
if(s.guard>0&&s.t%105===0){let i=squad.findIndex(a=>a.hp>0);if(i>=0){let a=squad[i], d=a.cover&&s.covers[i]?4:22;let sh=Math.min(a.shield,d);a.shield-=sh;a.hp=Math.max(0,a.hp-d+sh);a.hurt=s.t+15;emit('shot',i)}}
if(s.boss<=0||s.t>=3600||!squad.some(a=>a.hp)){const won=s.boss<=0;s.result={won,tick:s.t,evidence:won?'三城押印':null,breaks:s.events.filter(e=>e.type==='break').length};emit('result',s.result)}}
return {s, step, ult, release,emit};
}
function mount(root,opt={}){const game=create(opt.roster,opt.variants),s=game.s;
const has=(path)=>!opt.assets||opt.assets.has(path);
const n=(tag,cls,p)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(p)p.append(e);return e};
const wrap=n('section','jv2-battle',root),header=n('header','jv2-tactics',wrap),title=n('strong','',header);title.textContent='武装交涉 · 朱门截密折';
function button(p,label,fn){const e=n('button','',p);e.type='button';e.textContent=label;e.onclick=fn;return e}
const group=button(header,'全队入掩体',()=>{const a=s.squad.some((u,i)=>u.hp&&s.covers[i]&&!u.cover);s.squad.forEach((u,i)=>u.cover=!!(a&&u.hp&&s.covers[i]));draw()});
const speed=button(header,'1×',()=>{s.speed=3-s.speed;draw()});const auto=button(header,'自动大招：关',()=>{s.auto=!s.auto;draw()});
const stage=n('div','jv2-arena',wrap), top=n('div','jv2-threat',stage), overlay=n('div','jv2-effect',stage), cards=n('div','jv2-cards',wrap);
const img=(p,cls,src)=>{const e=n('img',cls,p);e.alt='';e.draggable=false;if(src&&has(src))e.src=src;return e};
if(!has('media/art/stage_zhumen_snow.png'))stage.style.backgroundImage='none';
const preloads=[];
for(const [id,poses] of [...s.squad.map(a=>[a.id,['idle','atk','hurt','cover']]),['enemy_guard',['idle','atk','hurt']],['enemy_marshal',['idle','atk','windup','broken']]]) for(const pose of poses){const path='media/sprites/'+id+'_'+pose+'.png';if(has(path)){const preload=new Image();preload.src=path;preloads.push(preload)}}
const coverTypes=['screen','lantern','desk','screen','desk'],coverEls=coverTypes.map((type,i)=>{const p=n('div','jv2-cover c'+i,stage),im=img(p,'','media/art/cover_'+type+'.png'), hp=n('i','',p);return {p,im,hp}});
const entities=[...s.squad.map(a=>a.id),'enemy_guard','enemy_marshal'].map((id,i)=>{const e=button(stage,'',()=>{if(i<4)toggle(i);else{s.focus=id;draw()}});e.className='jv2-fighter f'+i;const im=img(e,'','media/sprites/'+id+'_idle.png');const label=n('span','',e);label.textContent=i<4?names[s.squad[i].i]:i===4?'东厂暗卫':'镇门都尉';e.setAttribute('aria-label',i<4?label.textContent+' 切换掩体':label.textContent+' 集火');return {e,im,pose:'idle'}});
function toggle(i){let a=s.squad[i];if(a.hp&&s.covers[i])a.cover=!a.cover;draw()}
const cardEls=s.squad.map((a,i)=>{const p=n('article','',cards),trigger=button(p,'',()=>cast(a)),portrait='01_角色设定图/'+portraits[a.i]+'_常态定妆_v1.png';img(trigger,'',portrait);const text=n('span','',trigger),bar=n('i','',trigger);const cover=button(p,'入掩体',()=>toggle(i));return {p,trigger,text,bar,cover,portrait}});
let live=true,raf,paused=false,movieTimer=0,index=0,last=performance.now(),acc=0,reported=false;
function cast(a){if(paused||!live||!game.ult(a))return;paused=true;let done=false;const finish=()=>{if(done||!live)return;done=true;clearTimeout(movieTimer);game.release(a);paused=false;last=performance.now();acc=0;draw()};movieTimer=setTimeout(finish,8500);if(typeof opt.onMovie==='function'){try{opt.onMovie({id:a.id,name:moves[a.i],portrait:cardEls[s.squad.indexOf(a)].portrait,kind:'ult'},finish)}catch{finish()}}else finish();draw()}
function draw(){const broken=s.t<s.until;top.textContent='镇门都尉 '+s.boss+' · 戒备 '+s.white+'  |  '+Math.ceil((3600-s.t)/60)+' 秒'+(s.wind?'  ·  红线蓄力！立即入掩体':broken?'  ·  '+((s.until-s.t)/60).toFixed(1)+'秒易伤':'');top.classList.toggle('danger',!!s.wind);
group.textContent=s.squad.some((a,i)=>a.hp&&s.covers[i]&&!a.cover)?'全队入掩体':'全队出掩体';speed.textContent=s.speed+'×';auto.textContent='自动大招：'+(s.auto?'开':'关');
const ev=s.events.slice(index);index=s.events.length;
for(let k=0;k<ev.length;k++){const v=ev[k];if(!['hit','debris','sweep','ult','shield'].includes(v.type))continue;const fx=n('i','jv2-impact '+v.type,stage);fx.style.left=(v.type==='debris'?(v.value==='enemy'?68:14+11*v.value):v.type==='shield'?26:v.value==='enemy_guard'?69:85)+'%';fx.style.top=(v.type==='debris'?70:v.type==='shield'?56:44)+'%';fx.addEventListener('animationend',()=>fx.remove(),{once:true});}

if(ev.some(x=>['break','ult','sweep','debris'].includes(x.type))){overlay.className='jv2-effect';void overlay.offsetWidth;overlay.classList.add('flash');overlay.textContent=ev.some(x=>x.type==='break')?'戒备击破':ev.some(x=>x.type==='debris')?'掩体破碎':''}
coverEls.forEach(({p,hp},i)=>{let h=i<4?s.covers[i]:s.enemyCover;p.hidden=!h;hp.style.width=(h/(i===0?115:i===1?80:i===4?120:155)*100)+'%'});
entities.forEach(({e,im},i)=>{let a=s.squad[i],id=a?.id||(i===4?'enemy_guard':'enemy_marshal'),pose=a?(a.hurt>s.t?'hurt':a.atk>s.t?'atk':a.cover?'cover':'idle'):i===4?(ev.some(x=>x.type==='hit'&&x.value===id)?'hurt':s.t%105<15?'atk':'idle'):broken?'broken':s.wind?'windup':s.t>=s.next-235&&s.t<s.next-215?'atk':'idle';e.hidden=a?!a.hp:i===4?!s.guard:!s.boss;e.classList.toggle('target',id===s.focus);e.classList.toggle('covered',!!a?.cover);const path='media/sprites/'+id+'_'+pose+'.png';if(has(path)&&im.getAttribute('src')!==path)im.src=path});
cardEls.forEach(({p,trigger,text,bar,cover},i)=>{const a=s.squad[i];p.classList.toggle('charged',a.energy===100&&a.hp>0);trigger.disabled=paused||a.energy<100||!a.hp;cover.disabled=!s.covers[i]||!a.hp;cover.textContent=a.cover?'出掩体':'入掩体';text.textContent=names[a.i]+' · '+roles[a.i]+' | '+a.hp+'/'+a.max+(a.shield?' 盾'+a.shield:'')+' | '+a.energy+'%';bar.style.width=a.energy+'%'})}
function frame(now){if(!live)return;let dt=Math.min(100,now-last);last=now;if(!paused&&!s.result){acc+=dt*s.speed;while(acc>=1000/60&&!paused&&!s.result){acc-=1000/60;game.step();if(s.auto&&!s.result){const a=s.squad.find(a=>a.hp&&a.energy===100);if(a)cast(a)}}}draw();if(s.result&&!reported){reported=true;opt.onResult?.(s.result)}if(live)raf=requestAnimationFrame(frame)}
draw();raf=requestAnimationFrame(frame);return()=>{live=false;clearTimeout(movieTimer);cancelAnimationFrame(raf);wrap.remove()}
}
const api={mount,create,ids};if(typeof module!=='undefined')module.exports=api;else window.JinxV2Battle=api;
})();


