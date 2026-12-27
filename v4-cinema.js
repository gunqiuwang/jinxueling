/* 烬雪令 v4 · owner-original stills, procedural camera planes and offline video gate. */
(()=>{
'use strict';
const D=window.JinxV2,A=window.JinxV4Assets;
const badSource=new Map();const denied=path=>(badSource.get(path)||0)>performance.now();
const chamberReview=Object.freeze({}); // Approved replacement SHA-256 by character; currently none.
const THEME={
 reveal:{warm:[255,171,81],core:[255,234,179],glyph:'edict'},
 xielin:{warm:[100,203,252],core:[210,245,255],glyph:'blades'},
 peiyanqing:{warm:[249,100,83],core:[255,220,153],glyph:'seal'},
 lizheng:{warm:[255,124,60],core:[255,223,141],glyph:'embers'},
 huozhenbei:{warm:[223,169,86],core:[255,241,181],glyph:'shield'},
 wuming:{warm:[146,201,223],core:[245,248,245],glyph:'silk'}
};
function audioController(enabled){
 let active=null;
 function finish(t,why,notify=true){
  if(!t||active!==t)return;
  active=null;clearTimeout(t.probe);clearTimeout(t.tail);
  const v=t.audio;v.pause();v.removeAttribute('src');v.load();
  if(notify)t.opt?.onDone?.(why);
 }
 function stop(){if(active)finish(active,'stopped');}
 function play(id,cue='chamber',opt){
  stop();
  if(cue==='chamber'){
   const approved=chamberReview[id],info=A.meta('media/voice/voice_'+id+'_chamber.mp3');
   if(!approved||info?.sha256!==approved){queueMicrotask(()=>opt?.onDone?.('caption-only'));return ()=>{};}
  }
  const u=A.voice(id,cue);
  if(!u||!enabled()||denied(u)){queueMicrotask(()=>opt?.onDone?.('unavailable'));return ()=>{};}
  const v=new Audio(),t={audio:v,opt,probe:0,tail:0,started:false};active=t;v.preload='auto';v.volume=.64;
  v.addEventListener('error',()=>{if(active===t){if(v.error?.code===4)badSource.set(u,performance.now()+8000);finish(t,'media-error');}},{once:true});
  v.addEventListener('ended',()=>finish(t,'ended'),{once:true});
  v.addEventListener('playing',()=>{
   if(active!==t||t.started)return;
   t.started=true;clearTimeout(t.probe);
   const dur=Number.isFinite(v.duration)?v.duration:9.5;
   t.tail=setTimeout(()=>finish(t,'voice-watchdog'),Math.min(10500,(dur+.85)*1000));
  },{once:true});
  t.probe=setTimeout(()=>{if(active===t&&!t.started)finish(t,'probe-timeout');},2250);
  v.src=u;v.play().catch(()=>{if(active===t)finish(t,'play-failed');});
  return ()=>finish(t,'cancel',false);
 }
 return Object.freeze({enabled,stop,play});
}
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), rgb=(r,a)=>'rgba('+r.join(',')+','+clamp(a)+')';
const PI=Math.PI, TAU=PI*2;
function graphics(cv){
 const g=cv.getContext('2d',{alpha:true}),pts=[];
 let w=0,h=0,seed=7;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function reset(code){
  seed=code;pts.length=0;
  for(let i=0;i<119;i++)pts.push({
   a:rand()*TAU,v:.1+rand()*.92,r:rand()*.2,z:.12+rand()*.88, born:.05+rand()*.38,ax:rand()>.5?1:-1,kind:i%4
  });
 }
 function size(){
  const dpr=Math.min(1.32,window.devicePixelRatio||1),
        W=Math.max(1,Math.round(cv.clientWidth*dpr)),H=Math.max(1,Math.round(cv.clientHeight*dpr));
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  w=W;h=H;
 }
 function crescent(cx,cy,u,dim,t){
  const l=dim*(.16+u*1.22),y=cy+(u-.52)*dim*.12;
  g.strokeStyle=rgb(t.warm,(1-u)*.41);g.lineWidth=dim*(.015*(1-u)+.001);
  g.beginPath();g.moveTo(cx-l*.78,y+l*.32);g.bezierCurveTo(cx-l*.26,y-l*.6,cx+l*.3,y-l*.52,cx+l*.78,y+l*.04);g.stroke();
  g.strokeStyle=rgb(t.core,(1-u)*.86);g.lineWidth=dim*.0036;
  g.beginPath();g.moveTo(cx-l*.72,y+l*.24);g.quadraticCurveTo(cx+l*.02,y-l*.54,cx+l*.59,y-l*.08);g.stroke();
 }
 function seals(cx,cy,u,d,t){
  const s=d*(.075+u*.42);
  g.save();g.translate(cx,cy);g.rotate(-.2+u*.69);g.scale(1,.76);
  g.strokeStyle=rgb(t.warm,(1-u)*.78);g.lineWidth=d*.006;
  g.strokeRect(-s,-s,s*2,s*2);g.strokeRect(-s*.86,-s*.86,s*1.72,s*1.72);
  g.strokeStyle=rgb(t.core,(1-u)*.77);g.lineWidth=d*.003;
  g.beginPath();g.moveTo(-s*.41,s*.6);g.lineTo(-s*.41,-s*.46);g.lineTo(s*.55,-s*.46);
  g.moveTo(-s*.56,s*.14);g.lineTo(s*.42,s*.14);g.lineTo(s*.42,s*.64);
  g.moveTo(s*.12,-s*.55);g.lineTo(s*.12,s*.57);g.stroke();g.restore();
 }
 function rings(cx,cy,u,d,t,count=3){
  for(let j=0;j<count;j++){
   const p=clamp(u+j*.095),s=d*(.035+p*.48);
   g.strokeStyle=rgb(j%2?t.core:t.warm,(1-p)*(.57-j*.04));g.lineWidth=d*(.0032*(1-p)+.0016);
   g.beginPath();g.ellipse(cx,cy,s,s*.53,-.16+j*.045,0,TAU);g.stroke();
  }
 }
 function filaments(cx,cy,u,d,t){
  const v=clamp(u),a=(1-v);
  for(let i=0;i<8;i++){
   const j=i-3.5,sh=(v-.49)*h*.18;
   const x0=-w*.12,y0=cy+j*h*.115+sh,x1=w*1.09,y1=cy-j*h*.054-sh*.4;
   g.lineWidth=(i%3===0?2.9:1.1)*Math.min(1.25,d/620);
   g.strokeStyle=rgb(i%2?t.warm:t.core,a*(i%3===0?.74:.44));
   g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(cx-w*.43,cy+(j+2)*h*.03,cx+w*.16,cy+(j-3)*h*.043,x1,y1);g.stroke();
  }
  rings(cx*.91,cy*1.09,v,d,t,3);
 }
 function draw(ms,theme,reduced,progress){
  if(!g)return;size();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
  if(reduced)return;
  const dim=Math.min(w,h),cx=w*(theme.glyph==='silk'?.62:.55),cy=h*(theme.glyph==='silk'?.55:.54);
  const pulse=clamp((ms-225)/685),fade=clamp(1-pulse),kick=ms>225&&ms<1070?Math.sin(pulse*PI)**1.4:0;
  g.globalCompositeOperation='lighter';
  for(const p of pts){
   const sec=(ms-120)/1000-p.born;if(sec<0||sec>1.72)continue;
   const life=1-sec/1.72;
   const f=p.v*sec*(1.09+p.z*.82);
   const x=cx+Math.cos(p.a)*w*(f*.68+p.r*.3),y=cy+Math.sin(p.a)*h*(f*.76+p.r*.14)+sec*sec*p.ax*h*.074;
   const r=(.6+p.z*2.1)*dim/700,aa=life*life*(.35+p.z*.5);
   g.fillStyle=rgb(p.kind===1?theme.core:theme.warm,aa);
   if(p.kind===2){
    g.save();g.translate(x,y);g.rotate(p.a+sec*4);
    g.fillRect(-r*2.6,-r*.42,r*5.2,r*.84);g.restore();
   }else{g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
   if(p.kind===1||p.kind===3){
    g.strokeStyle=rgb(theme.core,aa*.67);g.lineWidth=Math.max(1,r*.54);
    g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.cos(p.a)*r*(6+9*p.z),y-Math.sin(p.a)*r*(6+9*p.z));g.stroke();
   }
  }
  if(kick>0){
   const rad=dim*(.09+pulse*.31),haze=g.createRadialGradient(cx,cy,0,cx,cy,rad);
   haze.addColorStop(0,rgb(theme.core,.37*kick));haze.addColorStop(.32,rgb(theme.warm,.20*kick));haze.addColorStop(1,rgb(theme.warm,0));
   g.fillStyle=haze;g.fillRect(cx-rad,cy-rad,rad*2,rad*2);
   if(theme.glyph==='blades'){crescent(cx,cy,pulse,dim,theme);crescent(cx*.97,cy*1.14,clamp(pulse+.16),dim*.82,theme);}
   else if(theme.glyph==='seal'){seals(cx,cy,pulse,dim,theme);rings(cx,cy,pulse,dim,theme,2);}
   else if(theme.glyph==='silk')filaments(cx,cy,pulse,dim,theme);
   else if(theme.glyph==='shield'){rings(cx,cy,pulse,dim,theme,4);g.strokeStyle=rgb(theme.core,fade*.68);g.lineWidth=dim*.004;g.beginPath();g.ellipse(cx,cy,rad*1.1,rad*1.05,-.26,PI,TAU);g.stroke();}
   else {rings(cx,cy,pulse,dim,theme,3);if(theme.glyph==='edict')seals(cx,cy,clamp(pulse+.14),dim*.74,theme);}
  }
  g.globalCompositeOperation='source-over';
 }
 return {reset,draw,clear:()=>{if(g)g.clearRect(0,0,cv.width,cv.height);}};
}
function create(layer,{sound,reduced,voice}){
 const host=layer.querySelector('.movie-surface'),far=layer.querySelector('.v3-far'),near=layer.querySelector('.v3-near'),
  fog=layer.querySelector('.v3-fog'),fx=layer.querySelector('.v3-movie-fx'),paint=graphics(fx),
  caption=layer.querySelector('#movie-caption'),eyebrow=layer.querySelector('#movie-kind'),skip=layer.querySelector('#movie-skip');
 let active=null;
 const tell=(s,key)=>{if(active===s)layer.dataset.playback=key;};
 function stopVideo(s){
  clearTimeout(s.probe);clearTimeout(s.finishTimer);
  if(s.video){const v=s.video;s.video=null;v.pause();v.removeAttribute('src');v.load();v.remove();}
 }
 function finish(why){
  const s=active;if(!s||s.done)return;
  active=null;s.done=true;clearTimeout(s.hard);stopVideo(s);cancelAnimationFrame(s.frame);
  s.stopVoice?.();paint.clear();
  if(layer.open)layer.close();
  delete layer.dataset.cinematicBeat;delete layer.dataset.voiceTail;
  if(s.focus?.isConnected&&!s.focus.closest('[hidden]'))s.focus.focus({preventScroll:true});
  s.resolve(why||'complete');
 }
 function ready(s){
  if(active!==s||!s.visualDone)return;
  if(s.voicePending){layer.dataset.voiceTail='playing';return;}
  finish(s.reason);
 }
 function doneVisual(s,why){
  if(active!==s)return;s.visualDone=true;s.reason=why;ready(s);
 }
 function listen(s){
  if(s.voiced||!sound()||!s.actor)return;
  s.voiced=true;s.voicePending=true;
  s.stopVoice=voice.play(s.actor,s.kind==='ult'?'ult':'gacha',{
   onDone:()=>{if(active===s){s.voicePending=false;ready(s);}}
  });
 }
 function fallback(s,why){
  if(active!==s||s.begun)return;
  stopVideo(s);s.begun=true;tell(s,'portrait');
  layer.dataset.mediaProbe=why;
  const t=performance.now(),len=reduced()?970:2480;
  const wave=stamp=>{
   if(active!==s)return;
   const ms=stamp-t,u=clamp(ms/len);
   if(!reduced()){
    const bump=ms>235&&ms<900?Math.sin((ms-235)/665*PI)**2:0;
    far.style.setProperty('--mx',((u-.5)*-32).toFixed(2)+'px');
    far.style.setProperty('--my',(-u*10).toFixed(2)+'px');
    near.style.setProperty('--mx',((.6-u)*48+(bump*7)).toFixed(2)+'px');
    near.style.setProperty('--ms',(1.115-u*.092+bump*.019).toFixed(3));
    fog.style.setProperty('--drift',((u-.32)*83).toFixed(2)+'px');
    paint.draw(ms,s.theme,false,u);
   }else paint.clear();
   layer.dataset.cinematicBeat=ms<210?'gather':ms<845?'strike':'afterglow';
   if(u<1)s.frame=requestAnimationFrame(wave);
  };
  s.frame=requestAnimationFrame(wave);s.finishTimer=setTimeout(()=>doneVisual(s,'portrait'),len);listen(s);
 }
 function video(s,path){
  if(!path||denied(path)){fallback(s,path?'confirmed-unavailable':'not-provided');return;}
  tell(s,'loading');
  const v=document.createElement('video');s.video=v;
  v.className='movie-video';v.preload='auto';v.playsInline=true;v.muted=!sound();
  // Separate a low ambience track from dialog; source mix is normalized independently offline.
  v.volume=.23;
  const current=()=>active===s&&s.video===v;
  function reveal(){
   if(!current()||s.firstFrame||v.readyState<2||v.paused||v.currentTime<.036)return;
   s.firstFrame=true;clearTimeout(s.probe);host.append(v);tell(s,'video');layer.dataset.mediaProbe='decoded';listen(s);
   const d=v.duration,cap=s.kind==='ult'?8200:11000;
   s.finishTimer=setTimeout(()=>{if(current()){v.pause();doneVisual(s,'video watchdog');}},Math.min(cap,Math.max(2100,(Number.isFinite(d)?d*1000:5700)+950)));
  }
  v.addEventListener('timeupdate',reveal);
  v.addEventListener('playing',()=>{if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(reveal);setTimeout(reveal,90);});
  v.addEventListener('ended',()=>{if(current()){clearTimeout(s.finishTimer);doneVisual(s,'video');}});
  v.addEventListener('error',()=>{
   if(!current())return;
   if(v.error?.code===4)badSource.set(path,performance.now()+8000);
   fallback(s,'media-error');
  });
  // A slow decoder is not proof that a path is absent. A later activation will retry.
  s.probe=setTimeout(()=>{if(current()&&!s.firstFrame)fallback(s,'probe-timeout');},1750);
  v.src=path;
  v.play().catch(err=>{
   if(!current())return;
   if(!v.muted&&err?.name==='NotAllowedError'){v.muted=true;v.play().catch(()=>{if(current())fallback(s,'play-failed');});}
   else fallback(s,'play-failed');
  });
 }
 function show(opts={}){
  if(opts.auto||opts.skipMovie)return Promise.resolve('auto-skipped');
  if(active)finish('replacement');
  const award=opts.kind==='reveal'?D.styles[opts.id]:null,actor=award?.actor||opts.id,profile=D.people[actor],
   kind=award?'reveal':'ult',theme=THEME[kind==='reveal'?'reveal':actor]||THEME.xielin;
  const title=award?profile.name+' · '+award.name:opts.title||opts.name||'玄衣敕令';
  const jpg=award?A.path(award.art)||A.portrait(actor):A.portrait(actor,{styleId:opts.styleId});
  const path=award?A.reveal:A.movie(actor),focus=document.activeElement;
  return new Promise(resolve=>{
   const s={kind,actor,focus,theme,resolve,begun:false,done:false,firstFrame:false,voicePending:false};active=s;
   layer.dataset.kind=kind;layer.dataset.actor=actor||'';layer.dataset.still=String(reduced());
   delete layer.dataset.mediaProbe;tell(s,'loading');layer.dataset.cinematicBeat='gather';
   eyebrow.textContent=award?'朱火开印 · 六星敕令':'玄衣暗阁 · 大招敕令';caption.textContent=title;
   const background=A.path(A.stage)||A.path(A.backdrop);if(background)far.src=background;else far.removeAttribute('src');
   near.src=jpg;near.style.setProperty('--mx','0px');near.style.setProperty('--ms','1.04');
   far.style.setProperty('--mx','0px');far.style.setProperty('--my','0px');fog.style.setProperty('--drift','0px');
   paint.reset(Array.from(actor||'edict').reduce((a,k)=>a*31+k.charCodeAt(0),17));
   if(!layer.open)layer.showModal();skip.focus({preventScroll:true});
   s.hard=setTimeout(()=>finish('hard-watchdog'),12800);
   video(s,path);
  });
 }
 skip.addEventListener('click',()=>finish('skip'));
 layer.addEventListener('cancel',e=>{e.preventDefault();finish('escape');});
 window.addEventListener('pagehide',()=>finish('pagehide'));
 return Object.freeze({show,finish});
}
window.JinxV4Cinema=Object.freeze({create,createVoice:audioController});
})();
