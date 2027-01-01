/* 烬雪令 v4 P0 · fullscreen field, permanent dossier and independent save. */
(()=>{
'use strict';
const D=window.JinxV2,A=window.JinxV4Assets,S=window.JinxV4Save,$=id=>document.getElementById(id),deck=$('deck'),shell=$('shell'),field=$('v3-arena-mount');
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const doc=(key,attrs={},txt='')=>{const e=document.createElement(key);for(const [k,v] of Object.entries(attrs)){if(v!==null&&v!==undefined)e.setAttribute(k,v);}if(txt)e.textContent=txt;return e;};
const button=(name,act,fn)=>{const b=doc('button',{type:'button','data-do':act},name);if(fn)b.addEventListener('click',fn);return b;};
const picture=(path,cls='')=>doc('img',{src:path,alt:'',class:cls,decoding:'async'});
let local=null;try{local=window.localStorage;}catch{}
const opened=S.open(local);
let state=opened.state,save=state.story,route='edict',cleanup=null,routeEpoch=0,reelOpen=false,drawOpen=false,userReduced=false,actor='xielin',lastRoute='edict';
let running=false,returnReceipt=null,returnHub='edict';
const reduced=()=>userReduced||motionQuery.matches;
const voice=window.JinxV4Cinema.createVoice(()=>save.sound);
const cinema=window.JinxV4Cinema.create($('movie'),{sound:()=>save.sound,reduced,voice});
const audio=window.JinxV4Audio?.create?.({enabled:()=>save.sound});
function persisted({replaceInvalid=false}={}){
 state={...state,story:save};
 const ok=S.write(local,state,{replaceInvalid});
 $('storage-status').textContent=ok?'':'进度仅保留在本次页面。请从名录导出备份。';
 return ok;
}
function adopt(newState){state=newState;save=state.story;return persisted();}
const silence=()=>{audio?.stop?.();voice.stop();};
function syncHead(){
 $('wallet').textContent=save.edicts;
 $('sound').textContent=save.sound?'声音开':'声音关';$('sound').setAttribute('aria-pressed',String(save.sound));
 $('motion').textContent=userReduced?'减动':'动效';$('motion').setAttribute('aria-label',userReduced?'动效已减少':'跟随系统动效');
 $('motion').setAttribute('aria-pressed',String(userReduced));shell.dataset.reduced=String(reduced());
}
$('sound').addEventListener('click',()=>{
 save.sound=!save.sound;if(!save.sound)silence();else if(running){audio?.unlock?.();audio?.start?.()}persisted();syncHead();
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
 field.replaceChildren();showField(false);silence();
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
let gachaFocus=0;
const upPool=[
 {id:'xielin_bloodsnow',name:'谢凛',title:'血衣缚雪',tag:'✦ 六星限定 · 行刺',quote:'「殿下要罚要赏，谢凛绝不躲。」',art:'media/gacha/card_6star_xielin_bloodsnow.png'},
 {id:'peiyanqing_brokenchain',name:'裴砚清',title:'断链失控',tag:'✦ 六星限定 · 特攻',quote:'「扯断这根金链，臣便彻底失控了。」',art:'media/gacha/card_6star_peiyanqing_brokenchain.png'},
 {id:'wuming_unveiled',name:'无名',title:'掀纱露颜',tag:'✦ 六星限定 · 操盘',quote:'「纱既掀开了，殿下想罚我……还是想留我？」',art:'media/gacha/card_6star_wuming_unveiled.png'},
];
function drawScreen(){
 const el=doc('section',{class:'edict-screen edict-luxury','aria-label':'玄衣敕令抽卡'}),intro=doc('section',{class:'edict-brief'});
 const cur=upPool[gachaFocus]||upPool[0];
 const note=label('玄衣暗阁 · 永晦限定敕令','玄衣敕令',cur.quote);
 const upPill=doc('div',{class:'edict-up-pill'});
 upPill.append(doc('span',{class:'up-tag'},cur.tag),doc('strong',{},cur.name+' · '+cur.title));
 const stations=doc('div',{class:'edict-actions'});
 for(const [n,act,txt] of [[1,'draw-one','单召 · 1 枚'],[10,'draw-ten','十连敕令 · 10 枚']]){
  const b=button(txt,act,()=>summon(n));if(n===10)b.classList.add('gold');
  b.disabled=save.edicts<n||drawOpen;stations.append(b);
 }
 const pityWrap=doc('div',{class:'edict-pity-bar'}),pityFill=doc('i',{});pityFill.style.width=(save.pity*10)+'%';pityWrap.append(pityFill);
 const terms=doc('div',{class:'edict-terms'});
 terms.append(doc('p',{class:'pity-track'},'六星保底进度　'+save.pity+' / 10'),pityWrap,doc('p',{},'六星基础 8%，至多 10 抽必出限定六星（新风格优先）。'));
 intro.append(note,upPill,stations,terms);

 const right=doc('div',{class:'edict-showcase'});
 const fan=doc('div',{class:'edict-fan'});
 upPool.forEach((u,idx)=>{
  const c=button('','pick-up-'+idx,()=>{gachaFocus=idx;drawScreen();});
  c.className='edict-up-card'+(idx===gachaFocus?' is-active':'');
  c.dataset.pos=String((idx-gachaFocus+3)%3);
  c.append(picture(u.art,'up-art'),doc('span',{class:'up-badge'},'✦ 六星'));
  const cap=doc('span',{class:'up-cap'});cap.append(doc('strong',{},u.name),doc('small',{},u.title));
  c.append(cap);fan.append(c);
 });
 const back=D.assets.path('media/gacha/edict_card_back.png');
 if(back){const sealCard=picture(back,'edict-seal-back');sealCard.setAttribute('aria-hidden','true');right.append(sealCard);}
 right.append(fan);
 el.append(intro,right);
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
 if(payload?.auto||payload?.skipMovie){settle();return Promise.resolve('auto-skipped');}
 const e=routeEpoch;reelOpen=true;audio?.duck?.(true);
 const effect=cinema.show({...payload,kind:'ult',styleId:save.equipped[payload.id]});
 const resume=()=>{reelOpen=false;audio?.duck?.(false);if(e===routeEpoch&&running)settle();};
 effect.then(resume,resume);return effect;
}
let warMode='v4', warStage='s1';
function showV5War(){
 if(route!=='war')return;
 running=true;returnReceipt=null;field.replaceChildren();showField(true);field.focus({preventScroll:true});
 const wrap=doc('div',{class:'v5-embed-wrap'});
 wrap.style.cssText='position:relative;width:100%;height:100%;background:#0b1015;overflow:hidden';
 const src=warStage==='s2'?'./V5_锦衣诏狱.html?embed=1':'./V5_雪夜叩阙.html?embed=1';
 const frame=doc('iframe',{src,title:warStage==='s2'?'武装交涉 · 锦衣诏狱':'武装交涉 · 雪夜叩阙',allow:'autoplay'});
 frame.style.cssText='width:100%;height:100%;border:0;display:block;background:#0b1015';
 const bar=doc('div',{class:'v5-embed-bar'});
 bar.style.cssText='position:fixed;left:18px;top:44px;z-index:50;display:flex;gap:6px;align-items:center;pointer-events:auto';
 const back=button('‹ 回暗阁','v5-back-hub',()=>navigate(returnHub==='war'?'edict':returnHub));
 const s1=button('壹·雪夜叩阙','v5-stage-s1',()=>{if(warStage==='s1')return;warStage='s1';stop();beginWar();});
 const s2=button('贰·锦衣诏狱','v5-stage-s2',()=>{if(warStage==='s2')return;warStage='s2';stop();beginWar();});
 const sw=button('经典V4','v5-switch-v4',()=>{warMode='v4';stop();beginWar();});
 for(const b of [back,s1,s2,sw])b.style.cssText='padding:4px 9px;font:12px/1.2 "Noto Serif SC",serif;color:#e6d0a6;background:rgba(14,11,15,.76);border:1px solid rgba(205,167,108,.38);border-radius:3px;cursor:pointer;backdrop-filter:blur(6px)';
 const activeBtn=warStage==='s2'?s2:s1;
 activeBtn.style.borderColor='#f0ca7d';activeBtn.style.color='#fff2cc';activeBtn.style.background='rgba(92,34,28,.88)';
 bar.append(back,s1,s2,sw);
 wrap.append(frame,bar);
 field.append(wrap);
 cleanup=()=>{bar.remove();wrap.remove();};
}
function beginWar(){
 if(route!=='war'||running)return;
 if(warMode==='v5'){showV5War();return;}
 const B=window.JinxV4Battle;
 if(!B?.mount){
  const panel=label('武装交涉','朱门未开','暗阁尚未遣人。先回敕令台。');
  panel.append(button('返回暗阁','return-hub',()=>navigate('edict')));
  deck.replaceChildren(panel);deck.focus({preventScroll:true});return;
 }
 const issued=S.begin(state);if(!issued)return;
 adopt(issued.state);
 const e=routeEpoch,rn=issued.round;running=true;returnReceipt=null;field.replaceChildren();showField(true);field.focus({preventScroll:true});
 audio?.unlock?.();audio?.start?.();
 cleanup=B.mount(field,{roster:[...save.formation],variants:{...save.equipped},assets:A,reduced,audio,runSeq:rn,
   introSeen:state.tutorial.field,onIntroDone:()=>{if(e===routeEpoch&&running){state.tutorial.field=true;persisted();}},
   supports:{wuming:true},onMovie:makeMovie,
   onResult:r=>{if(e===routeEpoch&&running){const t=S.settle(state,rn,r);if(!t)return;adopt(t.state);returnReceipt=t;syncHead();endWar(t);}},
   onExit:()=>{if(e===routeEpoch&&!reelOpen)navigate(returnHub==='war'?'edict':returnHub);}});
}
function endWar({record,reward}){
 stop();
 const won=!!record.won;
 const el=doc('section',{class:'war-report war-cinema'+(won?' is-win':' is-lose')}),title=won?'密折到手':'暂退暗阁';
 const left=doc('div',{class:'war-report-copy'});
 left.append(label('玄衣暗阁 · 朱门复命',title,won?'三城押印已入掌中。今夜这道朱门，彻底为你敞开了。':'暂收队伍退回暗阁，先封口供，择机再破朱门。'));
 const meta=doc('div',{class:'war-meta-row'});
 const medal=doc('div',{class:'war-reward-badge'});
 medal.append(doc('span',{},won?'✦ 战利封赏':'◇ 案卷留痕'),doc('strong',{},reward?'+'+reward+' 枚暗阁密令':'本局不记伪折'));
 const squadRow=doc('div',{class:'war-squad-strip'});
 const mvpMap={xielin:'media/gacha/card_6star_xielin_bloodsnow.png',peiyanqing:'media/gacha/card_6star_peiyanqing_brokenchain.png',lizheng:'01_角色设定图/02_厉峥_赤枭_常态定妆_v1.png',huozhenbei:'01_角色设定图/05_霍镇北_玄甲_常态定妆_v1.png'};
 for(const id of save.formation){
  const p=D.people[id];if(!p)continue;
  const chip=doc('div',{class:'war-squad-chip'});
  chip.append(picture(mvpMap[id]||p.portrait,'war-chip-img'),doc('span',{},p.name));
  squadRow.append(chip);
 }
 meta.append(medal,squadRow);
 left.append(meta);
 const actions=doc('div',{class:'edict-actions'});
 const into=button('进雪夜暖阁','battle-chamber',()=>navigate('chamber'));into.classList.add('gold');
 actions.append(into,button('再过朱门','reform',beginWar),button('回暗阁总控','result-home',()=>navigate('edict')));
 left.append(actions);

 const right=doc('div',{class:'war-mvp-stage','aria-hidden':'true'});
 const mvpId=save.formation[0]||'xielin';
 const mvpArt=won?(mvpMap[mvpId]||'media/gacha/card_6star_xielin_bloodsnow.png'):'media/gacha/card_6star_peiyanqing_brokenchain.png';
 right.append(picture(mvpArt,'war-mvp-art'),doc('div',{class:'war-seal-stamp'},won?'捷':'退'));
 const cap=doc('div',{class:'war-mvp-cap'});
 cap.append(doc('small',{},won?'本战首功':'断后掩护'),doc('strong',{},D.people[mvpId]?.name||'谢凛'));
 right.append(cap);

 el.append(left,right);deck.replaceChildren(el);
 const h=el.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
}
function warm(){
 const host=doc('div',{class:'v2-chamber-host',id:'v2-chamber-host'});deck.replaceChildren(host);
 const api=window.JinxChamberV2||window.JinxChamber;
 if(!api?.mount){host.append(label('雪夜暖阁','灯下无人','先回敕令台。'));return;}
 const e=routeEpoch;
 const story=S.forChamber(state);
 cleanup=api.mount(host,{looks:D.looks(save),voice,battleResult:story,
  onExit:()=>{if(e!==routeEpoch)return;
   const t=returnReceipt;if(lastRoute==='war'&&t){stop();route='war';routeEpoch++;shell.dataset.route='war';
    for(const b of document.querySelectorAll('[data-route]'))b.dataset.route==='war'?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');endWar(t);
   }else navigate(lastRoute==='chamber'?'edict':lastRoute);
  }});
 if(story?.evidence&&story.attempt?.won===false)host.querySelector('.jxch-box>div')?.append(doc('p',{class:'v4-archive-note'},'本局未新获密折，先前取得的三城押印仍在案卷。'));
}
function saveControls(){
 const d=doc('div',{class:'save-controls'}),input=doc('input',{type:'file',accept:'.json,application/json',hidden:''}),status=doc('p',{class:'save-status',role:'status'});
 d.append(button('导出进度','save-export',()=>{
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const u=URL.createObjectURL(blob),a=doc('a',{href:u,download:'烬雪令_离线进度_v4.json'});
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),500);status.textContent='已发起进度下载。';
 }),button('导入进度','save-import',()=>input.click()),input,status);
 input.addEventListener('change',async()=>{
  const f=input.files[0];input.value='';if(!f)return;
  if(f.size>65536){status.textContent='不是本版离线进度。';return;}
  try{
   const x=S.unpack(JSON.parse(await f.text()));if(!x)throw new Error();
   if(!confirm('以此文件替换本浏览器的《烬雪令》v4 进度？旧档不会改动。'))return;
   state=x;save=x.story;const stored=persisted({replaceInvalid:true});syncHead();roster();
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
if(debug)Object.defineProperty(window,'JinxV4Inspect',{value:()=>({scene:route,running,saveSource:opened.source,save:structuredClone(state),film:$('movie').dataset.playback,assetSet:A.knownCount,audio:audio?.inspect?.()}),configurable:false});
if(!opened.writable)$('storage-status').textContent='原存档未被覆盖；可从名录导出当前进度。';
syncHead();navigate('edict',{focus:false});
})();
