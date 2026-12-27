/* 烬雪令 v3 · independent slot, fullscreen field, shared local dossier. */
(()=>{
'use strict';
const D=window.JinxV2,A=window.JinxV3Assets,S=window.JinxV3Save,$=id=>document.getElementById(id),deck=$('deck'),shell=$('shell'),field=$('v3-arena-mount');
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const doc=(key,attrs={},txt='')=>{const e=document.createElement(key);for(const [k,v] of Object.entries(attrs)){if(v!==null&&v!==undefined)e.setAttribute(k,v);}if(txt)e.textContent=txt;return e;};
const button=(name,act,fn)=>{const b=doc('button',{type:'button','data-do':act},name);if(fn)b.addEventListener('click',fn);return b;};
const picture=(path,cls='')=>doc('img',{src:path,alt:'',class:cls,decoding:'async'});
let local=null;try{local=window.localStorage;}catch{}
const opened=S.open(local);
let save=opened.state,route='edict',cleanup=null,routeEpoch=0,reelOpen=false,drawOpen=false,userReduced=false,actor='xielin',lastRoute='edict';
let running=false,returnReceipt=null,returnHub='edict';
const reduced=()=>userReduced||motionQuery.matches;
const voice=window.JinxV3Cinema.createVoice(()=>save.sound);
const cinema=window.JinxV3Cinema.create($('movie'),{sound:()=>save.sound,reduced,voice});
const persisted=()=>S.write(local,save);
function syncHead(){
 $('wallet').textContent=save.edicts;
 $('sound').textContent=save.sound?'声音开':'声音关';$('sound').setAttribute('aria-pressed',String(save.sound));
 $('motion').textContent=userReduced?'减动':'动效';$('motion').setAttribute('aria-label',userReduced?'动效已减少':'跟随系统动效');
 $('motion').setAttribute('aria-pressed',String(userReduced));shell.dataset.reduced=String(reduced());
}
$('sound').addEventListener('click',()=>{
 save.sound=!save.sound;if(!save.sound)voice.stop();persisted();syncHead();
});
$('motion').addEventListener('click',()=>{userReduced=!userReduced;syncHead();});
motionQuery.addEventListener?.('change',syncHead);
const titles={edict:'玄衣敕令',war:'武装交涉',chamber:'雪夜暖阁',roster:'暗阁名录'};
function showField(on){
 field.hidden=!on;shell.hidden=on;document.querySelector('.skip-to').hidden=on;
 document.documentElement.classList.toggle('v3-field',on);
}
function stop(){
 const c=cleanup;cleanup=null;running=false;
 if(typeof c==='function')c();else c?.destroy?.();
 field.replaceChildren();showField(false);voice.stop();
}
function navigate(key,{focus=true}={}){
 if(!(key in titles)||reelOpen||drawOpen)return;
 if(key==='chamber'&&route!=='chamber')lastRoute=route;
 if(key==='war'&&route!=='war')returnHub=route;
 stop();route=key;routeEpoch++;shell.dataset.route=key;
 for(const b of document.querySelectorAll('[data-route]'))b.dataset.route===key?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
 if(key==='edict')drawScreen();
 else if(key==='war'){beginWar();return;}
 else if(key==='chamber')warm();
 else roster();
 if(focus)deck.focus({preventScroll:true});
}
for(const b of document.querySelectorAll('[data-route]'))b.addEventListener('click',()=>navigate(b.dataset.route));
function label(eyebrow,title,sub){
 const h=doc('div',{class:'chapter-heading'});
 h.append(doc('p',{class:'kicker'},eyebrow),doc('h1',{},title));
 if(sub)h.append(doc('p',{class:'chapter-deck'},sub));
 return h;
}
function makeCard(card){
 const variant=card.rank===6?D.styles[card.id]:null,a=D.people[variant?.actor||card.id];
 if(!a)return null;
 const b=button('',variant?'open-style':'open-cast',()=>{actor=a.id;navigate('roster');});
 b.className='summon-card';
 b.dataset.rank=card.rank;b.dataset.card=card.id;
 if(!variant)b.setAttribute('aria-label','四星 · '+a.name);
 else b.setAttribute('aria-label','六星 · '+a.name+' · '+variant.name);
 b.append(picture(variant?(D.assets.path(variant.art)||a.portrait):a.portrait),doc('span',{class:'card-rank'},variant?'✦ 六星':'四星'));
 const foot=doc('span',{class:'card-foot'});
 foot.append(doc('strong',{},a.name),doc('small',{},variant?.name||a.title));
 b.append(foot);return b;
}
function gachaResults(){
 const el=doc('section',{class:'edict-result','aria-label':'本次敕令'});
 const rares=save.lastDraw.filter(x=>x.rank===6);
 const header=doc('div',{class:'result-heading'});
 header.append(doc('p',{class:'kicker'},rares.length?'✦ 六星档案已开':'玄衣名录 · 已收录'),doc('h2',{},rares.length?'朱火开印':'敕令已达'));
 el.append(header);
 const cards=doc('div',{class:'draw-grid','data-count':save.lastDraw.length});for(const card of save.lastDraw){const c=makeCard(card);if(c)cards.append(c);}
 el.append(cards);return el;
}
function scrollResults(){const q=deck.querySelector('.edict-result');if(q){q.setAttribute('tabindex','-1');q.focus({preventScroll:true});}}
function drawScreen(){
 const el=doc('section',{class:'edict-screen','aria-label':'玄衣敕令抽卡'}),intro=doc('section',{class:'edict-brief'});
 const back=D.assets.path('media/gacha/edict_card_back.png'),right=doc('div',{class:'edict-treatment','aria-hidden':'true'});
 if(back)right.append(picture(back,'real-edict'));else right.append(doc('div',{class:'wax-card'},'敕'));
 const note=label('玄衣暗阁 · 密令司','玄衣敕令','你点哪一个名字，今夜就由谁踏进朱门。');
 const stations=doc('div',{class:'edict-actions'});
 for(const [n,act,txt] of [[1,'draw-one','单召 · 1 枚'],[10,'draw-ten','十连敕令 · 10 枚']]){
  const b=button(txt,act,()=>summon(n));if(n===10)b.classList.add('gold');
  b.disabled=save.edicts<n||drawOpen;stations.append(b);
 }
 const terms=doc('div',{class:'edict-terms'});
 terms.append(doc('p',{class:'pity-track'},'六星保底　'+save.pity+'/10'),doc('p',{},'六星单召基础 8%，至多 10 抽保底。新风格优先。'),
     doc('p',{},'密令仅由开局、通关免费获得，无购买或兑现。'));
 intro.append(note,stations,terms);el.append(intro,right);
 if(save.lastDraw.length)el.append(gachaResults());
 deck.replaceChildren(el);
}
async function summon(n){
 if(drawOpen||reelOpen||route!=='edict')return;
 const t=D.draw(save,n);if(!t)return;
 save=t.state;persisted();syncHead();
 const e=routeEpoch;drawOpen=true;let chosen=t.rare[0];
 if(chosen){
  reelOpen=true;
  try{await cinema.show({kind:'reveal',id:chosen.id});}finally{reelOpen=false;}
 }
 drawOpen=false;
 if(e===routeEpoch&&route==='edict'){drawScreen();scrollResults();}
}
function formationTool(open=false){
 const section=doc('details',{class:'v3-formation',open:open?'':null}),team=doc('div',{class:'formation','aria-label':'四职能编队'});
 section.append(doc('summary',{},'前阵顺序'),team);
 save.formation.forEach((id,i)=>{
  const a=D.people[id],v=D.styles[save.equipped[id]],g=doc('div',{class:'formation-slot'}),body=doc('div',{class:'formation-name'}),move=doc('div',{class:'slot-move'});
  body.append(doc('small',{},'0'+(i+1)+' · '+a.role),doc('strong',{},a.name),doc('small',{},v?.name||'常态'));
  function change(j){
   const copy=D.swapFormation(save,i,j);if(!copy)return;
   save=copy;persisted();section.replaceWith(formationTool(true));
   const active=deck.querySelector('.v3-formation summary');active?.focus({preventScroll:true});
  }
  move.append(button('‹','move-left',()=>change(i-1)),button('›','move-right',()=>change(i+1)));
  move.children[0].disabled=i===0;move.children[0].setAttribute('aria-label',a.name+'前移一位');
  move.children[1].disabled=i===3;move.children[1].setAttribute('aria-label',a.name+'后移一位');
  g.append(picture(A.portrait(id,{styleId:v?.id})),body,move);team.append(g);
 });
 return section;
}
function makeMovie(payload,done){
 const settle=typeof done==='function'?done:()=>{};
 if(!running||route!=='war'||reelOpen){settle();return;}
 const e=routeEpoch;reelOpen=true;
 const effect=cinema.show({...payload,kind:'ult',styleId:save.equipped[payload.id]});
 effect.then(()=>{reelOpen=false;if(e===routeEpoch&&running)settle();},()=>{reelOpen=false;if(e===routeEpoch&&running)settle();});
 return effect;
}
function beginWar(){
 if(route!=='war'||running)return;
 const B=window.JinxV3Battle;
 if(!B?.mount){
  const panel=label('武装交涉','朱门未开','暗阁尚未遣人。先回敕令台。');
  panel.append(button('返回暗阁','return-hub',()=>navigate('edict')));
  deck.replaceChildren(panel);deck.focus({preventScroll:true});return;
 }
 const e=routeEpoch;running=true;returnReceipt=null;field.replaceChildren();showField(true);field.focus({preventScroll:true});
 cleanup=B.mount(field,{roster:[...save.formation],variants:{...save.equipped},assets:A,reduced,
   supports:{wuming:true},onMovie:makeMovie,
   onResult:r=>{if(e===routeEpoch&&running){const t=D.receipt(save,r);if(!t)return;save=t.state;returnReceipt=t;persisted();syncHead();endWar(t);}},
   onExit:()=>{if(e===routeEpoch&&!reelOpen)navigate(returnHub==='war'?'edict':returnHub);}});
}
function endWar({record,reward}){
 stop();
 const el=doc('section',{class:'war-report'}),title=record.won?'密折到手':'没有截住密折';
 el.append(label('玄衣暗阁 · 朱门复命',title,record.won?'足以对查三城押印。今夜这道朱门，算是打开了。':'放了队伍回阁，止住口供外泄。没有证据就不能替它作证。'),
  doc('p',{class:'war-reward'},reward?'获得 '+reward+' 枚免费密令':'本次不记伪折'));
 const actions=doc('div',{class:'edict-actions'});
 const into=button('进雪夜暖阁','battle-chamber',()=>navigate('chamber'));into.classList.add('gold');
 actions.append(into,button('再过朱门','reform',beginWar),button('回暗阁总控','result-home',()=>navigate('edict')));
 el.append(actions);deck.replaceChildren(el);
 const h=el.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
}
function warm(){
 const host=doc('div',{class:'v2-chamber-host',id:'v2-chamber-host'});deck.replaceChildren(host);
 const api=window.JinxChamberV2||window.JinxChamber;
 if(!api?.mount){host.append(label('雪夜暖阁','灯下无人','先回敕令台。'));return;}
 const e=routeEpoch;
 cleanup=api.mount(host,{looks:D.looks(save),voice,battleResult:save.lastBattle,
  onExit:()=>{if(e!==routeEpoch)return;
   const t=returnReceipt;if(lastRoute==='war'&&t){stop();route='war';routeEpoch++;shell.dataset.route='war';
    for(const b of document.querySelectorAll('[data-route]'))b.dataset.route==='war'?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');endWar(t);
   }else navigate(lastRoute==='chamber'?'edict':lastRoute);
  }});
}
function saveControls(){
 const d=doc('div',{class:'save-controls'}),input=doc('input',{type:'file',accept:'.json,application/json',hidden:''}),status=doc('p',{class:'save-status',role:'status'});
 d.append(button('导出进度','save-export',()=>{
  const blob=new Blob([JSON.stringify(save,null,2)],{type:'application/json'});
  const u=URL.createObjectURL(blob),a=doc('a',{href:u,download:'烬雪令_离线进度_v3.json'});
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),500);status.textContent='已发起进度下载。';
 }),button('导入进度','save-import',()=>input.click()),input,status);
 input.addEventListener('change',async()=>{
  const f=input.files[0];input.value='';if(!f)return;
  if(f.size>65536){status.textContent='不是本版离线进度。';return;}
  try{
   const x=D.clean(JSON.parse(await f.text()));if(!x)throw new Error();
   if(!confirm('以此文件替换本浏览器的《烬雪令》v3 进度？'))return;
   save=x;const stored=persisted();syncHead();roster();
   deck.querySelector('.save-status').textContent=stored?'已导入本浏览器。':'已导入本次；浏览器未开放持久存储。';
  }catch{status.textContent='未导入：不是本版离线进度。';}
 });
 return d;
}
function roster(){
 const a=D.people[actor],v=D.forActor[actor],has=v&&save.rare[v.id],active=D.styles[save.equipped[actor]],el=doc('section',{class:'roster-screen'});
 const index=doc('div',{class:'roster-tabs','aria-label':'暗阁六人'});
 for(const k of D.cast){
  const b=button(k.name,'actor-'+k.id,()=>{actor=k.id;voice.stop();roster();deck.querySelector('[data-do="actor-'+k.id+'"]').focus({preventScroll:true});});
  b.setAttribute('aria-pressed',String(actor===k.id));index.append(b);
 }
 const dossier=doc('article',{class:'actor-file'});
 dossier.append(picture(active?(D.assets.path(active.art)||a.portrait):a.portrait,'actor-photo'));
 const c=doc('div',{class:'actor-copy'});
 c.append(label(a.no+' 卷 · '+a.station,a.name,a.story),doc('p',{class:'actor-title'},a.title+' · '+a.role),index);
 const skins=doc('div',{class:'skin-controls'});
 const standard=button('常态','skin-normal',()=>{const t=D.equip(save,a.id,'normal');if(t){save=t;persisted();roster();}});
 standard.setAttribute('aria-pressed',String(!active));skins.append(standard);
 if(v){
  const special=button((has?'✦ ':'未开 · ')+v.name,'skin-variant',()=>{const t=D.equip(save,a.id,v.id);if(t){save=t;persisted();roster();}});
  special.disabled=!has;special.setAttribute('aria-pressed',String(!!active)); skins.append(special);
  if(has){
   const clue=doc('p',{class:'variant-note'},v.line);c.append(clue);
   const path=A.voice(a.id,'gacha');
   if(A.has(path))skins.append(button('听敕令台词','roster-voice',()=>voice.play(a.id,'gacha')));
  }
 }
 c.append(skins,formationTool(),saveControls());dossier.append(c);el.append(dossier);deck.replaceChildren(el);
}
const debug=new URLSearchParams(location.search).get('qa')==='1';
if(debug)Object.defineProperty(window,'JinxV3Inspect',{value:()=>({scene:route,running,saveSource:opened.source,save:structuredClone(save),film:$('movie').dataset.playback,assetSet:A.knownCount}),configurable:false});
syncHead();navigate('edict',{focus:false});
})();
