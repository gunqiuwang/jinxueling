(()=>{'use strict';
/* V5: independent presentation layer. Battle math is the read-only V4 60 Hz core.
   No inventory or save migration; no V4 entry or asset mutation. */
const root=document.querySelector('#v5-stage');
if(!root||!window.JinxV4Core)return;
const ART='./工程验收/V5_概念门禁样板/Dot对比版/';
const still={standoff:ART+'Dot_V5_01_常态对峙_无UI裸图.png',xielin:ART+'Dot_V5_02_雪刃命中_无UI裸图.png',huo:ART+'Dot_V5_03_盾挡破防_无UI裸图.png',peiyanqing:ART+'Dot_V5_04_朱判命中_无UI裸图.png',lizheng:ART+'Dot_V5_05_赤铳轰击_无UI裸图.png',wuming:ART+'Dot_V5_06_银丝镇魂_v3_无UI裸图.png'};
const films={xielin:'./media/flow/ult_xielin.mp4',peiyanqing:'./media/flow/ult_peiyanqing.mp4',wuming:'./media/flow/ult_wuming.mp4'};
const mediaPaths={loop:'./media/v5/v5_standoff_loop.mp4',xielin:'./media/v5/v5_clash_xielin.mp4',huo:'./media/v5/v5_clash_huo_block.mp4',peiyanqing:'./media/v5/v5_clash_peiyanqing.mp4',lizheng:'./media/v5/v5_clash_lizheng.mp4',wuming:'./media/v5/v5_clash_wuming.mp4'};
const actionKeys=['xielin','huo','peiyanqing','lizheng','wuming'];
const cards=[
{id:'xielin',name:'雪刃',caption:'冷锋突斩',actor:'谢凛',fee:2,art:'media/gacha/card_6star_xielin_bloodsnow.png',pos:'54% 20%',zoom:'1.34'},
{id:'huozhenbei',name:'玄盾',caption:'全队玄甲',actor:'霍镇北',fee:3,art:'01_角色设定图/05_霍镇北_玄甲_常态定妆_v1.png',pos:'50% 15%',zoom:'1.32'},
{id:'peiyanqing',name:'朱判',caption:'朱印断谋',actor:'裴砚清',fee:3,art:'media/gacha/card_6star_peiyanqing_brokenchain.png',pos:'54% 24%',zoom:'1.38'},
{id:'lizheng',name:'赤铳',caption:'穿阵轰裂',actor:'厉峥',fee:4,art:'01_角色设定图/02_厉峥_赤枭_常态定妆_v1.png',pos:'50% 16%',zoom:'1.32'},
{id:'wuming',name:'银丝',caption:'全屏破白',actor:'无名',fee:4,art:'media/gacha/card_6star_wuming_unveiled.png',pos:'50% 28%',zoom:'1.42'}
];
const name={xielin:'谢凛',peiyanqing:'裴砚清',lizheng:'厉峥',huozhenbei:'霍镇北',wuming:'无名',enemy_guard:'暗卫·侧翼',enemy_marshal:'血铠玄煞'};
const point={
standoff:[[.264,.57,.135,.52],[.092,.575,.110,.42],[.168,.52,.092,.33],[.407,.57,.17,.47],[.59,.56,.11,.16],[.754,.51,.245,.74]],
xielin:[[.45,.65,.29,.52],[.248,.45,.11,.35],[.17,.52,0,0],[.14,.50,.16,.56],[.56,.56,.11,.16],[.76,.53,.26,.69]],
huo:[[.137,.59,.18,.53],[.245,.46,.135,.36],[.17,.52,0,0],[.385,.63,.27,.55],[.59,.56,.11,.16],[.78,.57,.29,.69]]
};
const defaultPoint=[.49,.5], reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(tag,cls,parent=root,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(parent)parent.append(e);if(txt!==undefined)e.textContent=txt;return e};
const button=(cls,parent,txt)=>{const e=$('button',cls,parent,txt);e.type='button';return e};
const txt=(el,s)=>{s=String(s);if(el.textContent!==s)el.textContent=s};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const fill=(el,v)=>{el.style.width=(clamp(v)*100).toFixed(2)+'%'};
const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const img=(cls,parent,src)=>{let e=$('img',cls,parent);e.alt='';e.draggable=false;if(src)e.src=src;return e};
const video=(cls,parent)=>{let e=$('video',cls,parent);e.preload='none';e.playsInline=true;e.muted=true;e.disablePictureInPicture=true;e.setAttribute('playsinline','');e.setAttribute('aria-hidden','true');return e};
const g=window.JinxV4Core.create(),s=g.s;
s.focus='enemy_marshal';
const metrics={casts:0,dragCasts:0,tapCasts:0,shieldScenes:0,slashScenes:0,videoScenes:0,fallbackScenes:0,cinemas:0,skips:0,autoFilmSkipped:0,impacts:0,invalidDamage:0,mediaFailures:0,events:0,covers:0,frames:0};
const manual=new Map(),clashSeen=new Set(),filmSeen=new Set();
let cost=4,sp=1,auto=false,paused=false,sound=true,audioStarted=false,disposed=false,last=performance.now(),acc=0,raf=0,scene='standoff',selected=-1,drag=null,suppressClick=null,eventIndex=0,done=false,autoCool=0,lastAutoWind=0,activeAction=null,nextProbe=0,film=null,filmDelay=0,queuedFilm=null,resultWait=null;
root.dataset.scene='standoff';root.dataset.activeLoop='false';root.dataset.actionMode='none';root.dataset.paused='false';root.dataset.auto='false';
const world=$('div','v5-world'),base=img('v5-still',world,still.standoff),loopVideo=video('v5-loop',world);loopVideo.loop=true;
// First decoded frame is the only seam bridge: a single canvas, no second video decoder.
const loopBridge=$('canvas','v5-loop-bridge',world);loopBridge.setAttribute('aria-hidden','true');Object.assign(loopBridge.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',objectPosition:'center',zIndex:'1',pointerEvents:'none',opacity:'0'});
const bridge={ready:false,armed:false,opacity:0,headTime:null,previous:null,cycles:0,bridgedCycles:0,blendFrames:0};root.dataset.loopBridge='off';
const actionStills=Object.fromEntries(actionKeys.map(k=>[k,img('v5-action-still',world,still[k])]));
const actionVideos=Object.fromEntries(actionKeys.map(k=>[k,video('v5-action-video',world)]));
let actionStill=null;const stillReady=Object.fromEntries(actionKeys.map(k=>[k,false]));for(const [k,el] of Object.entries(actionStills)){el.decoding='async';el.decode().then(()=>{stillReady[k]=true}).catch(()=>{});}
const warm=$('div','v5-warm',world),veil=$('div','v5-veil',world),cv=$('canvas','v5-fx',world);cv.id='v5-fx';cv.setAttribute('aria-hidden','true');
const aimSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');aimSvg.setAttribute('class','v5-aim-svg');aimSvg.setAttribute('aria-hidden','true');
const aimPath=document.createElementNS('http://www.w3.org/2000/svg','path');aimPath.setAttribute('class','v5-aim-path');
const aimDot=document.createElementNS('http://www.w3.org/2000/svg','circle');aimDot.setAttribute('class','v5-aim-dot');aimDot.setAttribute('r','7');
aimSvg.append(aimPath,aimDot);aimSvg.style.display='none';
if(location.search.includes('embed=1'))root.classList.add('is-embed');
function flashVeil(){if(reduced())return;veil.classList.add('is-flash');void veil.offsetWidth;requestAnimationFrame(()=>veil.classList.remove('is-flash'))}
function updateAim(ev){
 if(!drag||!drag.moved){aimSvg.style.display='none';return}
 const r=root.getBoundingClientRect(),cr=cardEls[drag.i].getBoundingClientRect();
 const x0=cr.left+cr.width/2-r.left,y0=cr.top+12-r.top;
 const hitIdx=dropTarget(ev.clientX,ev.clientY,drag.i);
 const x1=ev.clientX-r.left,y1=ev.clientY-r.top;
 const cx=(x0+x1)/2,cy=Math.min(y0,y1)-Math.max(46,Math.abs(x1-x0)*0.16);
 aimPath.setAttribute('d',`M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
 aimPath.classList.toggle('is-locked',hitIdx>=0);
 aimDot.setAttribute('cx',x1.toFixed(1));aimDot.setAttribute('cy',y1.toFixed(1));
 aimSvg.style.display='block';
}
function hideAim(){aimSvg.style.display='none';aimPath.classList.remove('is-locked')}
const targets=$('div','v5-targets',world);
const targetEls=Array.from({length:6},(_,i)=>{const e=button('v5-target',targets,'');e.dataset.slot=i;e.setAttribute('aria-label',i<4?name[s.squad[i].id]:i===4?name.enemy_guard:name.enemy_marshal);return e});
const hud=$('div','v5-hud'),tl=$('div','v5-top-left',hud),exit=$('a','v5-exit',tl,'‹ 暗阁');exit.href='./START.html';root.append(aimSvg);
const title=$('span','v5-title',tl,'雪夜叩阙 · 01:00');
const bossbar=$('div','v5-bossbar',hud),bossName=$('div','v5-bossname',bossbar,'血铠玄煞 ');$('small','',bossName,'永晦禁卫 · 玖拾阶');
bossbar.tabIndex=0;bossbar.setAttribute('role','button');bossbar.setAttribute('aria-label','选择血铠玄煞');
const hpTrack=$('div','v5-hp-track',bossbar),hpFill=$('i','v5-hp-fill',hpTrack),bossPct=$('span','v5-boss-pct',hpTrack,'100%');
const breakTrack=$('div','v5-break-track',bossbar),breakFill=$('i','v5-break-fill',breakTrack),bossState=$('div','v5-boss-state',bossbar);
const controls=$('div','v5-controls',hud);
const speedBtn=button('v5-speed',controls,'一倍速'),autoBtn=button('v5-auto',controls,'自动'),pauseBtn=button('v5-pause',controls,'暂停'),soundBtn=button('v5-sound',controls,'声音');
const team=$('div','v5-team',hud),teamSlots=[0,3,1,2];
const members=teamSlots.map(i=>{const u=s.squad[i],b=button('v5-member',team,'');b.dataset.slot=i;const meta=cards.find(c=>c.id===u.id),av=img('v5-member-avatar',b,meta?.art||still.standoff);if(meta?.pos)av.style.objectPosition=meta.pos;const label=$('span','v5-member-name',b,name[u.id]),bars=$('div','v5-member-bars',b),hp=$('div','v5-member-hp',bars),hpF=$('i','',hp),sh=$('div','v5-member-shield',bars),shF=$('i','',sh),status=$('span','v5-member-status',b,'100%');return{b,i,hpF,shF,status}});
const hand=$('div','v5-hand',hud),seal=$('div','v5-cost',hand),count=$('strong','v5-cost-value',seal,'4');$('small','',seal,'密令');
const pips=$('div','v5-cost-pips',seal);for(let i=0;i<8;i++)$('i','',pips);
const deck=$('div','v5-cards',hand),cardEls=cards.map((c,i)=>{const el=button('v5-card',deck,'');el.dataset.card=c.id;el.setAttribute('aria-label',c.actor+'·'+c.name+'，'+c.fee+'密令');el.style.setProperty('--card-art','url("'+c.art+'")');const a=img('v5-card-art',el,c.art);if(c.pos)a.style.objectPosition=c.pos;if(c.zoom)a.style.setProperty('--card-zoom',c.zoom);$('i','v5-fee',el,String(c.fee));$('strong','v5-card-name',el,c.name);$('small','v5-card-caption',el,c.caption);return el});
const cancel=button('v5-cancel',hand,'取消');cancel.hidden=true;
const hint=$('div','v5-hint',hand);hint.setAttribute('aria-live','polite');
const threat=button('v5-side-threat',hud,'暗卫·侧翼');threat.dataset.slot='4';threat.setAttribute('aria-label','选择侧翼暗卫');
const jumps=$('div','v5-jump-layer',hud);jumps.setAttribute('aria-hidden','true');
const cinema=$('section','v5-cinema');cinema.hidden=true;cinema.setAttribute('aria-label','大招电影');
const cinemaStill=img('v5-cinema-still',cinema),cinemaVideo=video('v5-cinema-video',cinema),cinemaLabel=$('div','v5-cinema-label',cinema),skip=button('v5-skip',cinema,'跳过 »');
const result=$('section','v5-result');result.hidden=true;const resultPanel=$('div','v5-result-panel',result),resultTitle=$('h2','',resultPanel),resultText=$('p','',resultPanel),replay=button('v5-replay',resultPanel,'再战雪夜'),back=button('v5-return',resultPanel,'返回暗阁');
const audio=window.JinxV4Audio?.create?.({enabled:()=>sound});
const fx=window.JinxV5VFX?.mount?.(cv,{reduced});
const sources={loop:{el:loopVideo,path:mediaPaths.loop,ready:false,loading:false,failedAt:0,decoded:false,attempts:0,frames:0},...Object.fromEntries(actionKeys.map(k=>[k,{el:actionVideos[k],path:mediaPaths[k],ready:false,loading:false,failedAt:0,decoded:false,attempts:0,frames:0}]))};
let loopWanted=true;
function bridgeOpacity(x){const v=clamp(x);if(Math.abs(v-bridge.opacity)>.004||v===0&&bridge.opacity!==0){bridge.opacity=v;loopBridge.style.opacity=v.toFixed(3);root.dataset.loopBridge=v>.01?'on':'off'}}
function clearBridge(reset=false){bridge.armed=false;bridgeOpacity(0);if(reset){bridge.ready=false;bridge.headTime=null;bridge.previous=null}}
function captureLoopHead(){if(bridge.ready||loopVideo.readyState<2||loopVideo.currentTime>.12||!loopVideo.videoWidth)return;try{loopBridge.width=loopVideo.videoWidth;loopBridge.height=loopVideo.videoHeight;const c=loopBridge.getContext('2d',{alpha:false});if(!c)return;c.drawImage(loopVideo,0,0,loopBridge.width,loopBridge.height);bridge.ready=true;bridge.headTime=loopVideo.currentTime;}catch{clearBridge(true)}}
function drawLoopBridge(dt){
 if(paused&&!activeAction&&!film&&!done&&!document.hidden)return; // freeze the exact paused composite
 const t=loopVideo.currentTime,d=loopVideo.duration,remaining=d-t;
 if(!loopWanted||!sources.loop.decoded||loopVideo.paused||!bridge.ready||!Number.isFinite(d)||d<1||reduced()){clearBridge();bridge.previous=t;return}
 const crossed=bridge.previous!==null&&bridge.previous>d-.55&&t<.32&&bridge.previous-t>d*.5;
 if(crossed){bridge.cycles++;if(bridge.armed)bridge.bridgedCycles++}
 const smooth=x=>{const u=clamp(x);return u*u*(3-2*u)};
 let op=0;
 if(remaining>=0&&remaining<.24&&(dt<65||bridge.armed)){bridge.armed=true;op=smooth((.24-remaining)/.20)}
 else if(bridge.armed&&t<.12)op=smooth(1-t/.12);
 else bridge.armed=false;
 if(op>.01)bridge.blendFrames++;bridgeOpacity(op);bridge.previous=t;
}
function showVideo(source,on){source.el.classList.toggle('is-visible',on);source.decoded=!!on;if(source===sources.loop){root.dataset.activeLoop=String(on);if(!on)clearBridge(true)}}
function pauseVideo(v){try{v.pause()}catch{}}
function playVideo(v){return Promise.resolve(v.play()).catch(()=>false)}
function resetTime(v){try{v.currentTime=0}catch{}}
function sourceFailure(source){source.loading=false;source.ready=false;source.failedAt=performance.now();metrics.mediaFailures++;showVideo(source,false);pauseVideo(source.el);if(activeAction?.key===source.key){if(activeAction.video)metrics.fallbackScenes++;activeAction.video=false;root.dataset.actionMode='fallback';activeAction.ends=Math.min(activeAction.ends,activeAction.elapsed+650)}}
function watchFrame(source,forAction){
 const v=source.el,valid=()=>!disposed&&source.ready&&v.readyState>=2&&!v.paused&&(forAction?activeAction?.key===source.key&&activeAction.video:loopWanted&&!paused&&!film&&!done&&!document.hidden);
 const reveal=()=>{if(!valid())return;source.frames++;if(forAction&&root.dataset.actionMode!=='video'){metrics.videoScenes++;root.dataset.actionMode='video'}if(!forAction)captureLoopHead();showVideo(source,true)};
 if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(reveal);
 else requestAnimationFrame(()=>{if(v.currentTime>=.015)reveal()});
}
function probe(source,now){
 if(source.ready||source.loading||now-source.failedAt<8500&&source.failedAt!==0)return;
 source.loading=true;source.attempts++;source.started=now;
 try{source.el.preload='auto';source.el.src=source.path;source.el.load()}catch{sourceFailure(source)}
}
for(const [key,source] of Object.entries(sources)){
 source.key=key;const v=source.el;
 v.addEventListener('loadeddata',()=>{source.ready=v.readyState>=2;source.loading=false;if(key==='loop'){captureLoopHead();syncLoop()}});
 v.addEventListener('canplay',()=>{source.ready=v.readyState>=2;source.loading=false;if(key==='loop')syncLoop()});
 v.addEventListener('error',()=>sourceFailure(source));
 v.addEventListener('playing',()=>watchFrame(source,key!=='loop'));
 v.addEventListener('timeupdate',()=>{if(source.decoded)source.frames++;else if(v.currentTime>.04)watchFrame(source,key!=='loop')});
 if(key!=='loop')v.addEventListener('ended',()=>{if(activeAction?.key===key&&activeAction.video)finishAction('video-ended')});
}
function syncLoop(){
 loopWanted=!film&&!queuedFilm&&!activeAction&&!paused&&!done&&!document.hidden;
 if(!loopWanted){pauseVideo(loopVideo);if(!paused||activeAction||film||done||document.hidden)clearBridge();return}
 if(!sources.loop.ready)return;
 if(loopVideo.paused)playVideo(loopVideo).then(r=>{if(r===false&&sources.loop.ready&&!disposed){showVideo(sources.loop,false);sources.loop.ready=false;sources.loop.loading=false;sources.loop.failedAt=performance.now()}});
 else if(!sources.loop.decoded)watchFrame(sources.loop,false);
}
function probeMedia(now){
 if(now<nextProbe)return;nextProbe=now+3000;
 for(const source of Object.values(sources)){
  if(source.loading&&now-source.started>6000){source.loading=false;source.ready=false;source.failedAt=now;showVideo(source,false);pauseVideo(source.el)}
  probe(source,now);
 }
}
function uiScene(k){scene=k;root.dataset.scene=actionKeys.includes(k)?'clash-'+k:k;placeTargets()}
function stopActionVideos(){for(const k of actionKeys){pauseVideo(sources[k].el);showVideo(sources[k],false);resetTime(sources[k].el)}}
function finishAction(why='normal'){if(!activeAction)return;activeAction=null;stopActionVideos();flashVeil();if(actionStill){if(why==='replace'||why==='film'){actionStill.style.transition='none';actionStill.classList.remove('is-visible');void actionStill.offsetWidth;actionStill.style.transition=''}else actionStill.classList.remove('is-visible');actionStill=null;}root.dataset.actionMode='none';uiScene('standoff');syncLoop()}
function showAction(key,actionId){
 if(done||film||queuedFilm||clashSeen.has(key+':'+actionId))return;
 if(activeAction?.key==='huo'&&activeAction.startTick===s.t&&key==='xielin')return;
 clashSeen.add(key+':'+actionId);
 if(key==='xielin')metrics.slashScenes++;else metrics.shieldScenes++;
 if(activeAction)finishAction('replace');
 else flashVeil();
 const source=sources[key],usable=source.ready&&!auto;
 activeAction={key,actionId,startTick:s.t,elapsed:0,ends:usable?Math.min(4600,Math.max(850,(Number.isFinite(source.el.duration)?source.el.duration*1000:3600)+430))/sp:(auto?420:850),video:usable};
 actionStill=actionStills[key];for(const [k,el] of Object.entries(actionStills))if(k!==key){el.style.transition='none';el.classList.remove('is-visible');void el.offsetWidth;el.style.transition=''}actionStill.classList.remove('is-visible');
 // Every picture displayed at a real hit/block tick begins with exact approved contact still.
 // Video decode is supplementary. It is muted, never gates or causes damage.
 uiScene(key);actionStill.style.transition='transform .36s cubic-bezier(.2,.65,.2,1)';void actionStill.offsetWidth;actionStill.classList.add('is-visible');void actionStill.offsetWidth;requestAnimationFrame(()=>{if(activeAction?.actionId===actionId)actionStill.style.transition=''});root.dataset.actionMode='fallback';
 if(usable){resetTime(source.el);source.el.playbackRate=sp;playVideo(source.el).then(r=>{if(r===false&&activeAction?.key===key&&activeAction.actionId===actionId){metrics.fallbackScenes++;activeAction.video=false;activeAction.ends=Math.min(activeAction.ends,activeAction.elapsed+650);showVideo(source,false);root.dataset.actionMode='fallback'}})}
 else metrics.fallbackScenes++;
 syncLoop();
}
function drawAction(dt){
 if(!activeAction||paused||document.hidden)return;
 activeAction.elapsed+=dt;
 if(activeAction.video&&activeAction.elapsed>=900&&!sources[activeAction.key].decoded){activeAction.video=false;pauseVideo(sources[activeAction.key].el);activeAction.ends=Math.min(activeAction.ends,activeAction.elapsed+350);root.dataset.actionMode='fallback';metrics.fallbackScenes++}
 if(activeAction.elapsed>=activeAction.ends)finishAction('watchdog')
}
function unlock(){if(!audioStarted){audioStarted=true;audio?.start?.()}if(sound)audio?.unlock?.()}
function syncAudio(){audio?.pause?.(paused||!sound||done);if(sound&&!paused)audio?.unlock?.()}
root.addEventListener('pointerdown',unlock,{once:true});
root.addEventListener('keydown',unlock,{once:true});
function filmReady(t,reason){
 if(film!==t)return;
 t.visualDone=true;t.reason=reason;
 if(!t.voicePending)finishFilm(reason)
}
function stopFilmVideo(){pauseVideo(cinemaVideo);cinemaVideo.classList.remove('is-visible');cinemaVideo.removeAttribute('src');cinemaVideo.load()}
function finishFilm(why='complete'){
 const t=film;if(!t)return;film=null;clearTimeout(t.probe);clearTimeout(t.hard);clearTimeout(t.fallback);clearTimeout(t.voiceTimer);stopFilmVideo();
 if(t.voice){t.voice.pause();t.voice.removeAttribute('src');t.voice.load()}
 cinema.hidden=true;cinema.dataset.playback='idle';audio?.duck?.(false);
 if(why==='skip'||why==='escape')metrics.skips++;
 root.dataset.scene='standoff';root.dataset.actionMode='none';scene='standoff';last=performance.now();acc=0;placeTargets();syncLoop();
 if(t.restore?.isConnected)t.restore.focus({preventScroll:true});
}
function playFilmVoice(t){
 if(!sound)return;const a=new Audio('./media/voice/voice_'+t.id+'_ult.mp3');t.voice=a;t.voicePending=true;a.volume=.64;
 const end=()=>{if(film!==t)return;t.voicePending=false;clearTimeout(t.voiceTimer);if(t.visualDone)finishFilm(t.reason)};
 a.addEventListener('ended',end,{once:true});a.addEventListener('error',end,{once:true});
 t.voiceTimer=setTimeout(end,7200);a.play().catch(end);
}
function showFilm(id){
 if(done||film||!films[id])return;
 if(activeAction)finishAction('film');queuedFilm=null;filmDelay=0;
 const t={id,visualDone:false,voicePending:false,shown:false,restore:document.activeElement};film=t;metrics.cinemas++;
 cinema.hidden=false;cinema.dataset.playback='loading';uiScene('film');cinemaStill.src=id==='xielin'?still.xielin:cards.find(c=>c.id===id)?.art||still.standoff;
 txt(cinemaLabel,name[id]+' · '+({xielin:'雪刃断魂',peiyanqing:'朱笔定罪',wuming:'银丝镇魂'}[id]||'大招敕令'));
 audio?.duck?.(true);syncLoop();skip.focus({preventScroll:true});
 const fallback=()=>{if(film!==t||t.shown)return;stopFilmVideo();cinema.dataset.playback='fallback';t.shown=true;t.fallback=setTimeout(()=>filmReady(t,'portrait'),2000);playFilmVoice(t)};
 const reveal=()=>{if(film!==t||t.shown||cinemaVideo.readyState<2||cinemaVideo.paused)return;t.shown=true;clearTimeout(t.probe);cinemaVideo.classList.add('is-visible');cinema.dataset.playback='video';playFilmVoice(t)};
 cinemaVideo.onplaying=()=>{if(cinemaVideo.requestVideoFrameCallback)cinemaVideo.requestVideoFrameCallback(reveal);else setTimeout(reveal,70)};
 cinemaVideo.ontimeupdate=()=>{if(cinemaVideo.currentTime>.04)reveal()};
 cinemaVideo.onended=()=>{if(film===t&&t.shown)filmReady(t,'video-ended')};
 cinemaVideo.onerror=()=>{if(film!==t)return;if(!t.shown)fallback();else filmReady(t,'video-error')};
 cinemaVideo.volume=.23;cinemaVideo.muted=!sound;cinemaVideo.playbackRate=1;cinemaVideo.src=films[id];cinemaVideo.preload='auto';
 t.probe=setTimeout(fallback,1500);t.hard=setTimeout(()=>{if(film===t)finishFilm('watchdog')},11500);
 cinemaVideo.play().catch(()=>{if(film!==t)return;cinemaVideo.muted=true;cinemaVideo.play().catch(fallback)});
}
function queueFilm(id){
 if(auto||film||queuedFilm||!films[id]||filmSeen.has(id))return;
 filmSeen.add(id);queuedFilm=id;filmDelay=350;
 // The genuine impact is already committed. Short presentation hold preserves the
 // entire five-second break opportunity rather than spending it on a film.
 syncLoop();
}
skip.onclick=()=>finishFilm('skip');
const keyboard=e=>{if(e.key==='Escape'){if(film){finishFilm('escape');e.preventDefault()}else select(-1)}};
document.addEventListener('keydown',keyboard);
function pt(i,key=scene){return(point[key]||point.standoff)[i]||defaultPoint}
function placeTargets(){
 const W=world.clientWidth,H=world.clientHeight;if(!W||!H)return;
 const r=1672/941,w=Math.max(W,H*r),h=w/r,ox=(W-w)/2,oy=(H-h)/2;
 targetEls.forEach((t,i)=>{const [x,y,bw,bh]=pt(i);t.style.left=(ox+w*(x-bw/2))+'px';t.style.top=(oy+h*(y-bh/2))+'px';t.style.width=(w*bw)+'px';t.style.height=(h*bh)+'px';t.hidden=scene==='film'||!bw||(i===4&&!s.guard)||i===5&&!s.boss||i<4&&!s.squad[i].hp;t.classList.toggle('is-target',isTarget(i));t.classList.toggle('is-focus',i===5?s.focus==='enemy_marshal':i===4?s.focus==='enemy_guard':false);t.tabIndex=selected>=0&&isTarget(i)?0:-1});
}
const onResize=()=>placeTargets();window.addEventListener('resize',onResize);
function alive(i){return g.alive(i)}
function available(i){const c=cards[i];return c&&cost+1e-6>=c.fee&&!s.result&&!done&&!paused&&!film&&!queuedFilm&&(c.id==='wuming'||s.squad.some(a=>a.id===c.id&&a.hp))}
function isTarget(i){if(selected<0)return false;const c=cards[selected];return c.id==='huozhenbei'?i<4&&alive(i):i>=4&&alive(i)}
function select(i){
 if(i>=0&&!available(i))return false;
 selected=i;cancel.hidden=i<0;placeTargets();renderHud();return true
}
function targetDefault(i){return cards[i].id==='huozhenbei'?Math.max(0,s.squad.findIndex(a=>a.hp)):s.boss?5:4}
function cast(i,t,input='tap'){
 if(!available(i))return false;
 const c=cards[i],friendly=c.id==='huozhenbei';
 if(!alive(t)||(friendly?t>=4:t<4))return false;
 if(!friendly)s.focus=t===4?'enemy_guard':'enemy_marshal';
 const a=g.cast(c.id,t);if(!a)return false;
 cost=Math.max(0,cost-c.fee);selected=-1;autoCool=s.t+58;metrics.casts++;
 if(input!=='auto'){manual.set(a.actionId,{id:c.id,wasBroken:s.t<s.until});if(input==='drag')metrics.dragCasts++;else metrics.tapCasts++}
 drain();renderHud();placeTargets();return true
}
function targetClick(i){
 if(done||paused||film||queuedFilm)return;
 unlock();
 if(selected>=0){if(!cast(selected,i,'tap'))select(-1);return}
 if(i<4){const u=s.squad[i];if(u.hp&&s.covers[i]){u.cover=!u.cover;metrics.covers++;const p=pt(i);fx?.emit?.({type:'footstep',id:u.id,target:i,targetId:u.id,x:p[0],y:p[1],impactTick:s.t,scene});audio?.event?.({type:'footstep',id:u.id,targetId:u.id,impactTick:s.t});renderHud()}}
 else if(alive(i)){s.focus=i===4?'enemy_guard':'enemy_marshal';placeTargets()}
}
targetEls.forEach((e,i)=>e.onclick=()=>targetClick(i));members.forEach(({b,i})=>b.onclick=()=>targetClick(i));threat.onclick=()=>targetClick(4);
bossbar.onclick=()=>targetClick(5);bossbar.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();targetClick(5)}};
cancel.onclick=()=>select(-1);
function dropTarget(x,y,i){
 const raw=document.elementFromPoint(x,y),hit=raw?.closest('.v5-target,.v5-member,.v5-side-threat,.v5-bossbar');
 const friendly=cards[i]?.id==='huozhenbei',valid=k=>Number.isInteger(k)&&alive(k)&&(friendly?k<4:k>=4);
 const k=hit===bossbar?5:Number(hit?.dataset.slot);if(valid(k))return k;
 // On a capture loss or presentation layer change, recover only a target physically
 // under the release point; a release over a control or empty floor cancels.
 if(raw&&raw!==root&&!raw.closest('.v5-world'))return -1;
 const found=targetEls.filter(e=>!e.hidden&&valid(Number(e.dataset.slot))).map(e=>({e,r:e.getBoundingClientRect()})).filter(({r})=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom).sort((a,b)=>a.r.width*a.r.height-b.r.width*b.r.height);
 return found.length?Number(found[0].e.dataset.slot):-1
}
function onPointerMove(ev){
 if(drag?.p!==ev.pointerId)return;
 if(!drag.moved&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)>10){drag.moved=true;select(drag.i);cardEls[drag.i].classList.add('is-dragging')}
 if(drag.moved)updateAim(ev);
}
function onPointerUp(ev){
 if(drag?.p!==ev.pointerId)return;
 const d=drag,e=cardEls[d.i];drag=null;hideAim();e.classList.remove('is-dragging');try{e.releasePointerCapture(ev.pointerId)}catch{};
 if(!(d.moved||Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>10))return;
 suppressClick={i:d.i,until:performance.now()+450};ev.preventDefault();
 if(!cast(d.i,dropTarget(ev.clientX,ev.clientY,d.i),'drag'))select(-1)
}
function onPointerCancel(ev){
 if(!drag||ev.pointerId!==drag.p)return;
 hideAim();cardEls[drag.i].classList.remove('is-dragging');drag=null;select(-1)
}
// Chrome can lose pointer capture while a button transforms on drag. Document
// capture keeps the same physical pointer id alive until UP/CANCEL, including touch.
document.addEventListener('pointermove',onPointerMove,true);
document.addEventListener('pointerup',onPointerUp,true);
document.addEventListener('pointercancel',onPointerCancel,true);
cardEls.forEach((e,i)=>{
 e.addEventListener('pointerdown',ev=>{if(ev.button!==0||!available(i)||drag&&drag.p!==ev.pointerId)return;if(suppressClick?.i===i)suppressClick=null;unlock();drag={i,p:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:false};try{e.setPointerCapture(ev.pointerId)}catch{}});
 e.onclick=()=>{if(suppressClick?.i===i&&performance.now()<suppressClick.until){suppressClick=null;return}unlock();if(selected===i)cast(i,targetDefault(i),'tap');else select(i)};
});
speedBtn.onclick=()=>{sp=3-sp;for(const k of actionKeys)sources[k].el.playbackRate=sp;renderHud()};
autoBtn.onclick=()=>{auto=!auto;if(auto&&queuedFilm){queuedFilm=null;filmDelay=0;metrics.autoFilmSkipped++;syncLoop()}root.dataset.auto=String(auto);select(-1);renderHud()};
pauseBtn.onclick=()=>{if(done||film)return;paused=!paused;root.dataset.paused=String(paused);if(paused){if(activeAction?.video)pauseVideo(sources[activeAction.key].el)}else if(activeAction?.video)playVideo(sources[activeAction.key].el);last=performance.now();syncLoop();syncAudio();renderHud()};
soundBtn.onclick=()=>{sound=!sound;unlock();cinemaVideo.muted=!sound;if(film?.voice){if(sound)film.voice.play().catch(()=>{});else film.voice.pause()}syncAudio();renderHud()};
replay.onclick=()=>location.reload();back.onclick=()=>location.href='./START.html';
function autoAction(){
 if(!auto||s.result||film||queuedFilm)return;
 const ally=s.squad.findIndex(a=>a.hp);if(ally<0)return;
 if(s.wind&&s.wind!==lastAutoWind){lastAutoWind=s.wind;
  if(cost>=3&&available(1)&&s.squad.some(a=>a.hp&&a.shield<6500)){cast(1,ally,'auto');autoCool=s.t+24}
  else s.squad.forEach((a,i)=>{if(a.hp&&s.covers[i])a.cover=true});
 }else if(!s.wind)s.squad.forEach(a=>a.cover=false);
 if(s.t<autoCool||s.wind)return;
 if(s.t<s.until&&available(0))cast(0,5,'auto');
 else if(available(2))cast(2,5,'auto');
 else if(s.white>17000&&available(4))cast(4,5,'auto');
}
function drain(){
 while(eventIndex<s.events.length){
  const e=s.events[eventIndex++],a=e.action,id=a?.id||e.value,i=e.target??a?.target??5;metrics.events++;
  if(e.type==='hit'||e.type==='shield'||e.type==='block'){metrics.impacts++;if(!a||s.t!==a.impactTick)metrics.invalidDamage++}
  // Switch the visuals at the real committed contact, not at card click or before damage.
  if(e.type==='hit'&&['xielin','peiyanqing','lizheng','wuming'].includes(id)&&i===5&&manual.has(a?.actionId))showAction(id,a.actionId);
  if(e.type==='block'&&id==='enemy_marshal'&&a?.actionId&&!clashSeen.has('huo:'+a.actionId))showAction('huo',a.actionId);
  const target=pt(i),src=pt(a?.src??i),p=['xielin','peiyanqing','lizheng','wuming'].includes(scene)&&i===5&&id===scene?[.70,.41]:scene==='huo'&&id==='enemy_marshal'&&e.type==='block'?[.52,.44]:scene==='wuming'&&i<4?[.14,.42]:[target[0],target[1]-.08];
  const msg={type:e.type,id,target:i,targetId:i<4?s.squad[i]?.id:i===4?'enemy_guard':'enemy_marshal',x:p[0],y:p[1],fromX:src[0],fromY:src[1]-.07,actionId:a?.actionId,impactTick:a?.impactTick??s.t,launchTick:a?.launchTick,startTick:a?.startTick,endTick:a?.endTick,tick:e.t,amount:e.amount||0,projectile:a?.projectile,mode:a?.mode,broken:!!e.broken,scene};
  audio?.event?.(msg);fx?.emit?.(msg);
  if(e.type==='hit'&&i===5&&e.broken&&films[id]&&a?.mode==='ult'&&!s.result){if(auto)metrics.autoFilmSkipped++;else if(manual.has(a.actionId))queueFilm(id)}
 }
}
function renderHud(){
 const broken=s.t<s.until,seconds=Math.max(0,Math.ceil((3600-s.t)/60));
 txt(title,'雪夜叩阙 · '+time(seconds));fill(hpFill,s.boss/355000);txt(bossPct,Math.ceil(s.boss/355000*100)+'%');fill(breakFill,s.white/25000);
 bossbar.classList.toggle('is-danger',!!s.wind);bossbar.classList.toggle('is-broken',broken);
 txt(bossState,s.wind?'重击将至 · 立即举盾':broken?'破防易伤 · '+((s.until-s.t)/60).toFixed(1)+'s':'戒备完整 · 弱点：寒 / 朱砂');
 txt(speedBtn,sp===1?'一倍速':'二倍速');txt(pauseBtn,paused?'继续':'暂停');txt(soundBtn,sound?'声音':'静音');[autoBtn,pauseBtn,soundBtn].forEach((b,i)=>b.setAttribute('aria-pressed',String([auto,paused,sound][i])));
 txt(count,Math.floor(cost));[...pips.children].forEach((e,i)=>e.classList.toggle('lit',cost>=i+1));
 members.forEach(({b,i,hpF,shF,status})=>{const u=s.squad[i];fill(hpF,u.hp/u.max);fill(shF,u.shield/8600);b.classList.toggle('is-shielded',u.shield>0);b.classList.toggle('is-covered',u.cover);b.classList.toggle('is-dead',!u.hp);b.classList.toggle('is-target',isTarget(i));txt(status,!u.hp?'失守':Math.ceil(u.hp/u.max*100)+'%'+(u.shield?' 盾':u.cover?' 掩护':''));b.setAttribute('aria-label',name[u.id]+' 生命 '+u.hp+' / '+u.max+' 玄盾 '+u.shield+(u.cover?' 入掩护':' 点击入掩护'))});
 threat.hidden=!s.guard;txt(threat,'暗卫·侧翼 '+Math.ceil(s.guard/33000*100)+'%');threat.classList.toggle('is-target',isTarget(4));
 cardEls.forEach((el,i)=>{el.classList.toggle('is-selected',selected===i);el.classList.toggle('is-unavailable',!available(i));el.setAttribute('aria-disabled',String(!available(i)));el.setAttribute('aria-pressed',String(selected===i))});
 cancel.hidden=selected<0;
 const msg=film?'':paused?'战斗暂停':selected>=0?(cards[selected].id==='huozhenbei'?'选择任一队友 · 全队玄盾':'选择敌方目标 · 再点同牌快捷施放'):s.wind?'重击将至 · 玄盾或点击队友入掩护':broken?'易伤窗口 · 施放雪刃 / 朱判':s.t<220?'点牌再点目标 · 拖牌至目标均可':'';
 txt(hint,msg);
 root.dataset.wind=String(!!s.wind);root.dataset.broken=String(broken);
}
function settle(){if(done||!s.result)return;done=true;if(activeAction)finishAction('result');if(film)finishFilm('result');queuedFilm=null;audio?.stop?.();syncLoop();result.hidden=false;txt(resultTitle,s.result.won?'叩阙告捷':'雪夜失守');txt(resultText,s.result.won?'血铠玄煞已败 · 获得三城押印（独立试战，不写入正式卷宗）':'败局未获密折 · 可重新挑战。正式卷宗与旧档未改动。');renderHud();replay.focus({preventScroll:true})}
function frame(now){
 if(disposed)return;const dt=Math.min(100,Math.max(0,now-last));last=now;metrics.frames++;
 if(!paused&&!done&&!document.hidden&&!film&&!queuedFilm){acc+=dt*sp;while(acc>=1000/60&&!s.result&&!film&&!queuedFilm){acc-=1000/60;g.step();cost=Math.min(8,cost+1/120);drain();autoAction()}}
 if(queuedFilm&&!paused&&!document.hidden&&!done){filmDelay-=dt;if(filmDelay<=0)showFilm(queuedFilm)}
 drawAction(dt);drawLoopBridge(dt);
 if(s.result&&!done){if(resultWait===null){resultWait=420;queuedFilm=null;}resultWait-=dt;if(resultWait<=0)settle();}
 renderHud();if(!done)probeMedia(now);
 fx?.draw?.({dt,tick:s.t,wind:!!s.wind,broken:s.t<s.until,scene,paused:paused||!!film||done||document.hidden});
 raf=requestAnimationFrame(frame)
}
const onVisible=()=>{last=performance.now();acc=0;syncLoop();if(document.hidden){if(activeAction?.video)pauseVideo(sources[activeAction.key].el);audio?.pause?.(true)}else{if(activeAction?.video&&!paused)playVideo(sources[activeAction.key].el);syncAudio()}};
document.addEventListener('visibilitychange',onVisible);
function destroy(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);if(film)finishFilm('pagehide');stopActionVideos();pauseVideo(loopVideo);audio?.destroy?.();fx?.destroy?.();window.removeEventListener('resize',onResize);document.removeEventListener('visibilitychange',onVisible);document.removeEventListener('keydown',keyboard);document.removeEventListener('pointermove',onPointerMove,true);document.removeEventListener('pointerup',onPointerUp,true);document.removeEventListener('pointercancel',onPointerCancel,true)}
window.addEventListener('pagehide',destroy,{once:true});
const snapshot=()=>({tick:s.t,cost,auto,paused,sound,selected,scene,boss:s.boss,white:s.white,guard:s.guard,until:s.until,wind:s.wind,squad:s.squad.map(u=>({...u})),result:s.result&&{...s.result},events:s.events.map(e=>({type:e.type,t:e.t,id:e.action?.id||e.value,target:e.target,amount:e.amount||0,actionId:e.action?.actionId,impactTick:e.action?.impactTick,broken:!!e.broken})),log:s.log.map(e=>({...e,targets:[...e.targets],delta:[...e.delta]})),actions:s.actions.map(e=>({...e})),metrics:{...metrics},media:{stillReady:{...stillReady},loopBridge:{...bridge,width:loopBridge.width,height:loopBridge.height},loop:Object.fromEntries(Object.entries(sources).map(([k,v])=>[k,{ready:v.ready,decoded:v.decoded,attempts:v.attempts,frames:v.frames,currentTime:v.el.currentTime,paused:v.el.paused}])),action:activeAction&&{...activeAction},cinema:film?{id:film.id,playback:cinema.dataset.playback,currentTime:cinemaVideo.currentTime,voiceTime:film.voice?.currentTime||0}:null},audio:audio?.inspect?.()||null});
window.JinxV5Stage=Object.freeze({inspect:snapshot,destroy});
placeTargets();renderHud();probeMedia(performance.now());raf=requestAnimationFrame(frame);
})();