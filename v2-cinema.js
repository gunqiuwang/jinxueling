/* 烬雪令 v2 · one offline playback gate for rare draws and battle ultimates. */
(()=>{
'use strict';
const D=window.JinxV2;
const missing=new Set();
function createVoice(enabled){
 let active=null;
 const stop=()=>{const a=active;active=null;if(a){a.pause();a.removeAttribute('src');a.load();}};
 function play(id,cue='chamber'){
  stop();
  const src=D.voice(id,cue);
  if(!enabled()||!src||missing.has(src))return ()=>{};
  const a=new Audio();active=a;a.preload='auto';
  a.addEventListener('error',()=>{if(active===a){missing.add(src);stop();}},{once:true});
  a.addEventListener('ended',()=>{if(active===a)stop();},{once:true});
  a.src=src;
  a.play().catch(err=>{if(active!==a)return;if(err?.name==='NotSupportedError')missing.add(src);stop();});
  return ()=>{if(active===a)stop();};
 }
 return {enabled,play,stop};
}
function openDialog(x){if(typeof x.showModal==='function'){if(!x.open)x.showModal();}else x.setAttribute('open','');}
function shutDialog(x){if(typeof x.close==='function'){if(x.open)x.close();}else x.removeAttribute('open');}
function create(layer,{sound,reduced,voice}){
 const host=layer.querySelector('.movie-surface'),fallback=layer.querySelector('.movie-fallback'),
  poster=layer.querySelector('.movie-portrait'),caption=layer.querySelector('#movie-caption'),eyebrow=layer.querySelector('#movie-kind'),
  skip=layer.querySelector('#movie-skip');
 let active=null;
 const tell=(s,mode)=>{if(active===s)layer.dataset.playback=mode;};
 function clear(s){
  clearTimeout(s.loadTimer);clearTimeout(s.endTimer);
  if(s.video){
   const v=s.video;s.video=null;v.pause();v.removeAttribute('src');v.load();v.remove();
  }
 }
 function finish(why='complete'){
  const s=active;if(!s||s.done)return;active=null;s.done=true;clear(s);
  s.closeVoice?.();
  shutDialog(layer);layer.classList.remove('moving');
  if(s.returnFocus?.isConnected&&!s.returnFocus.closest('[hidden]'))s.returnFocus.focus({preventScroll:true});
  s.resolve(why);
 }
 function startVoice(s){
  if(s.voiceStarted||!sound()||!s.actor)return;
  s.voiceStarted=true;s.closeVoice=voice.play(s.actor,s.kind==='ult'?'ult':'gacha');
 }
 function showFallback(s){
  if(active!==s)return;
  clear(s);
  tell(s,'portrait');
  startVoice(s);
  s.endTimer=setTimeout(()=>finish('portrait'),reduced()?920:2050);
 }
 function motion(s,src){
  if(!src||missing.has(src)){showFallback(s);return;}
  tell(s,'loading');
  const v=document.createElement('video');s.video=v;
  v.className='movie-video';v.preload='auto';v.playsInline=true;v.loop=false;v.muted=!sound();
  const alive=()=>active===s&&s.video===v;
  const reveal=()=>{
   if(!alive()||v.paused||v.readyState<2||v.currentTime<=.029||s.shown)return;
   s.shown=true;clearTimeout(s.loadTimer);
   host.append(v);tell(s,'video');startVoice(s);
   const duration=v.duration;
   s.endTimer=setTimeout(()=>finish('watchdog'),Math.min(s.kind==='ult'?6200:11000,Math.max(2700,(Number.isFinite(duration)?duration*1000:6000)+1250)));
  };
  v.addEventListener('timeupdate',reveal);
  v.addEventListener('playing',()=>{ 
   if(!alive())return;
   if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(()=>{if(alive())reveal();});
   setTimeout(()=>{if(alive())reveal();},90);
  });
  v.addEventListener('ended',()=>{if(alive())finish('video');});
  v.addEventListener('error',()=>{if(alive()){missing.add(src);showFallback(s);}});
  s.loadTimer=setTimeout(()=>{if(alive()&&!s.shown){missing.add(src);showFallback(s);}},1800);
  v.src=src;
  v.play().catch(()=>{if(!alive())return;
   if(!v.muted){v.muted=true;v.play().catch(e=>{if(alive()){if(e?.name==='NotSupportedError')missing.add(src);showFallback(s);}});}
   else showFallback(s);
  });
 }
 function show(opts={}){
  if(active)finish('superseded');
  const r=opts.kind==='reveal'?D.styles[opts.id]:null,
   actor=r?.actor??opts.id,profile=D.people[actor],
   kind=r?'reveal':'ult',art=r?D.assets.path(r.art)||profile.portrait:profile?.portrait||D.people.xielin.portrait;
  const title=r?profile.name+' · '+r.name:opts.title||opts.name||D.forActor[actor]?.title||'玄衣敕令';
  const src=r?'./media/flow/gacha_6star_reveal.mp4':D.movie(actor);
  const from=document.activeElement;
  return new Promise(resolve=>{
   const s={actor,kind,resolve,returnFocus:from,voiceStarted:false,shown:false,done:false};
   active=s;layer.dataset.kind=kind;layer.dataset.actor=actor||'';layer.dataset.playback='loading';
   eyebrow.textContent=r?'玄衣敕令 · 六星出金':'武装交涉 · 必杀敕令';
   caption.textContent=title;poster.src=art;
   layer.classList.toggle('moving',!reduced());
   openDialog(layer);skip.focus({preventScroll:true});motion(s,src);
  });
 }
 skip.addEventListener('click',()=>finish('skip'));
 layer.addEventListener('cancel',e=>{e.preventDefault();finish('escape');});
 window.addEventListener('pagehide',()=>finish('pagehide'));
 return Object.freeze({show,finish});
}
window.JinxV2Cinema=Object.freeze({create,createVoice});
})();
