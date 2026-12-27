(()=>{'use strict';
const ids=['xielin','peiyanqing','lizheng','huozhenbei'], home=[[.18,.52],[.29,.66],[.39,.56],[.47,.74]], shelter=[[.22,.55],[.32,.69],[.43,.58],[.51,.77]], guard=[.59,.54],boss=[.80,.72];
const plan={
xielin:[14,12,14,'melee','blade'],peiyanqing:[13,14,12,'ranged','brush'],lizheng:[20,10,16,'ranged','fire'],huozhenbei:[13,12,15,'ranged','shield'],enemy_guard:[18,12,15,'ranged','bolt'],enemy_marshal:[55,17,22,'ranged','sweep'],wuming:[12,15,18,'aoe','silk']
};
function create(roster=ids,variants={}){
const squad=[...new Set([...roster.filter(x=>ids.includes(x)),...ids])].slice(0,4).map((id,i)=>{let r=ids.indexOf(id),hp=[270,285,320,445][r]*100;return{id,i:r,slot:i,hp,max:hp,shield:0,energy:0,cover:false,atk:0,hurt:0,next:34+i*11,variant:!!variants[id]}});
const s={t:0,squad,covers:[11500,8000,15500,15500],guard:33000,boss:355000,white:25000,until:0,focus:'enemy_guard',wind:0,next:210,enemyCover:12000,events:[],actions:[],log:[],result:null};
let serial=0;const emit=(type,value,meta={})=>s.events.push({type,value,t:s.t,...meta});const alive=i=>i>=0&&i<4?squad[i].hp>0:i===4?s.guard>0:i===5?s.boss>0:false;
const pos=i=>i<4?(squad[i].cover?shelter[i]:home[i]):i===4?guard:boss;
function schedule(id,target,kind='normal',targets=[target]){
const [lead,flight,rec,k,projectile]=kind==='shield'?[0,12,10,'shield','shield']:plan[id];
const slot=squad.findIndex(a=>a.id===id),src=id==='enemy_guard'?4:id==='enemy_marshal'?5:slot;
const a={actionId:++serial,id,target,targets:[...targets],src,kind:k,projectile,mode:kind,startTick:s.t,launchTick:s.t+lead,impactTick:s.t+lead+flight,endTick:s.t+lead+flight+rec,origin:src>=0?pos(src):[.48,.42],launched:false,resolved:false};
s.actions.push(a);emit('windup',id,{action:a});return a;
}
function hitBoss(d,b,a){const b4=s.boss,broken=s.t<s.until;if(!broken){s.boss=Math.max(0,s.boss-Math.ceil(d*.55/100)*100);s.white=Math.max(0,s.white-b);if(!s.white){s.until=s.t+300;s.wind=0;s.next=s.until+110;for(const q of s.actions)if(q!==a&&q.id==='enemy_marshal'&&!q.resolved){q.resolved=true;emit('cancel',q.id,{action:q})}emit('break',300,{action:a,target:5})}}else s.boss=Math.max(0,s.boss-d*2);
if(b4>s.boss)emit('hit',a.id,{action:a,target:5,amount:b4-s.boss,broken});
}
function hitGuard(d,a){const b4=s.guard;let n=0;if(a.mode==='normal'){n=Math.min(s.enemyCover,Math.ceil((d/100)*.6)*100);s.enemyCover-=n;if(n){emit('coverhit','enemy',{action:a,target:4,amount:n});if(!s.enemyCover)emit('debris','enemy',{action:a,target:4})}}
s.guard=Math.max(0,s.guard-d+n);if(b4>s.guard)emit('hit',a.id,{action:a,target:4,amount:b4-s.guard});}
function hitAlly(i,d,a){const u=squad[i],sw=a.id==='enemy_marshal';if(u.cover&&s.covers[i]){if(sw){const prior=s.covers[i];s.covers[i]=Math.max(0,prior-4500);emit('coverhit',i,{action:a,target:i,amount:prior-s.covers[i]});if(!s.covers[i]){u.cover=false;emit('debris',i,{action:a,target:i})}}d=sw?1500:400}
const shield=Math.min(d,u.shield),hp=u.hp;u.shield-=shield;u.hp=Math.max(0,hp-d+shield);u.hurt=s.t+(sw?22:15);
if(sw)u.energy=Math.min(100,u.energy+12);if(shield)emit('block',a.id,{action:a,target:i,amount:shield});if(hp>u.hp)emit('hit',a.id,{action:a,target:i,amount:hp-u.hp});}
function contact(a){const p=pos(a.target);return[p[0]-(a.target===5?.075:.032),p[1]]}
function motion(a){const base=pos(a.src), goal=contact(a),f=s.t<=a.impactTick?Math.max(0,(s.t-a.launchTick)/(a.impactTick-a.launchTick)):Math.max(0,(a.endTick-s.t)/(a.endTick-a.impactTick));return [base[0]+(goal[0]-base[0])*f,base[1]+(goal[1]-base[1])*f]}
function impact(a){if(a.resolved||s.t!==a.impactTick)return;a.resolved=true;
if(a.src>=0&&!alive(a.src)&&!a.launched)return;
if(a.kind==='melee'){const c=contact(a),p=motion(a);if(Math.hypot(c[0]-p[0],c[1]-p[1])>.013)return;}
const b4=s.boss,h4=s.guard,rows=squad.map(x=>x.hp),ledger=[];
for(const i of new Set(a.targets)){if(!alive(i))continue;ledger.push(i);
if(a.mode==='shield'){const u=squad[i],before=u.shield;u.shield=8600;if(u.shield>before)emit('shield',a.id,{action:a,target:i,amount:u.shield-before});continue}
if(a.src>=4){hitAlly(i,a.src===4?2200:12000,a);continue}
const u=squad[a.src],d=a.id==='wuming'?13500:a.mode==='ult'?Math.round([205,144,170][u.i]*(u.variant?1.2:1))*100:([38,27,33,23][u.i]+(u.variant?6:0))*100;
const b=a.id==='wuming'?9500:a.mode==='ult'?[6500,14000,9000][u.i]:[1400,3000,1900,1000][u.i];
if(i===5){
hitBoss(d,b,a);
if(a.mode==='ult'&&a.id==='peiyanqing'&&s.wind){s.wind=0;s.next=s.t+135;for(const q of s.actions)if(q.id==='enemy_marshal'&&!q.resolved){q.resolved=true;emit('cancel',q.id,{action:q})}emit('interrupt',a.id,{action:a,target:5})}
}else if(i===4){hitGuard(d,a)}
}
s.log.push({actionId:a.actionId,t:s.t,ready:a.impactTick,targets:ledger,delta:[b4-s.boss,h4-s.guard,...rows.map((x,i)=>x-squad[i].hp)]});
if(a.id==='enemy_marshal'){s.wind=0;s.next=s.t+235;emit('sweep',null,{action:a})}
if(a.mode==='ult'||a.mode==='shield')emit('ult',a.id,{action:a});
}
function cast(id,target){
if(s.result)return null;const u=squad.find(x=>x.id===id);if(id!=='wuming'&&!u?.hp)return null;
if(id==='huozhenbei')return schedule(id,target,'shield',[0,1,2,3]);
if(id==='wuming')return schedule(id,target,'ult',[4,5]);
return schedule(id,target,'ult',id==='lizheng'?[target,target===4?5:4]:[target]);
}
function step(){
if(s.result)return;s.t++;if(s.t===s.until)s.white=25000;
for(const u of squad){if(!u.hp||s.t<u.next)continue;u.next=s.t+(u.cover?138:59)+u.i*5;u.energy=Math.min(100,u.energy+16);const target=s.focus==='enemy_guard'&&s.guard?4:5;schedule(u.id,target)}
if(s.t===s.next&&s.t>=s.until){const a=schedule('enemy_marshal',0,'normal',[0,1,2,3]);s.wind=a.impactTick;emit('alert',72,{action:a,target:5})}
if(s.guard>0&&s.t%105===0){const i=squad.findIndex(u=>u.hp>0);if(i>=0)schedule('enemy_guard',i)}
for(const a of s.actions){if(a.resolved)continue;if(s.t>=a.launchTick&&!a.launched){if(a.src>=0&&!alive(a.src)){a.resolved=true;emit('cancel',a.id,{action:a});continue}a.launched=true;a.destination=pos(a.target);emit('launch',a.id,{action:a,target:a.target});if(a.kind==='melee')emit('footstep',a.id,{action:a,target:a.target})}
if(s.t===a.impactTick)impact(a)}
s.actions=s.actions.filter(a=>a.endTick>s.t);
if(s.boss<=0||s.t>=3600||!squad.some(a=>a.hp)){const won=s.boss<=0;s.result={won,tick:s.t,evidence:won?'三城押印':null,breaks:s.events.filter(a=>a.type==='break').length};emit('result',s.result)}
}
return{s,step,cast,pos,alive,motion}
}
const api={create,home,shelter,guard,boss};if(typeof module!=='undefined')module.exports=api;else window.JinxV4Core=api
})();

