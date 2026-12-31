(() => {
 const media = window.JINXUELING_CHAMBER_MEDIA;
 window.JinxChamber = { mount(host, opts={}) {
  const pane=document.createElement("section");
  pane.className="jxch";
  pane.innerHTML=`<div class="jxch-stage" aria-hidden="true"></div><header class="jxch-head"><div>玄衣暗阁 · 雪夜暖阁</div><div class="jxch-cast"></div><button type="button" data-exit>离开暖阁</button></header><div class="jxch-rail" hidden><button type="button" class="jxch-drag" hidden>按住并拖动</button><progress hidden max="100" value="0" aria-label="动作进度"></progress></div><div class="jxch-box"><div><div class="jxch-label"></div><p class="jxch-line" aria-live="polite"></p><p class="jxch-result" aria-live="polite"></p></div><div class="jxch-controls"></div></div>`;
  host.append(pane);
  const q = s=>pane.querySelector(s);
  const stage=q(".jxch-stage"), controls=q(".jxch-controls"), line=q(".jxch-line"), result=q(".jxch-result"), grip=q(".jxch-drag"), bar=q("progress");
  const receipt=opts.battleResult || {};
  const won=receipt.won===true || ["won","victory","win"].includes(receipt.outcome);
  let name="xielin", epoch=0, consent=false, reacted=false, drag=null, closed=false, decision="", asked=false, care=false;
  function button(parent,label,fn,pressed) {
   const b=document.createElement("button");b.type="button";b.textContent=label;
   if(pressed!==undefined)b.setAttribute("aria-pressed",pressed);
   b.addEventListener("click",fn);parent.append(b);return b;
  }
  const missing = new Set();
  let response=null, shown=null, responseWanted=false;
  function destroy(v){if(!v)return;v.pause();v.removeAttribute("src");v.load();v.remove();}
  function disposeVideo(){responseWanted=false;const old=[shown,response];shown=response=null;old.forEach(destroy);}
  function makeVideo(kind) {
   const actor=media[name], path=actor[kind], view=epoch;
   if(missing.has(path))return null;
   const v=document.createElement("video");
   v.className="jxch-movie";v.muted=true;v.defaultMuted=true;v.volume=0;v.playsInline=true;v.preload="auto";v.setAttribute("muted","");v.setAttribute("playsinline","");v.loop=kind==="idle";
   v.dataset.clip=kind;
   const valid=()=>!closed&&view===epoch&&(kind==="idle"?shown===v:response===v);
   const onFrame=()=>{
    if(!valid()||v.paused||v.readyState<2||v.currentTime<.06)return;
    if(kind==="react"&&!responseWanted)return;
    v.classList.add("is-playing");
    if(kind==="react"){pane.dataset.media="react";pane.dataset.playback="playing";shown?.pause();}
    else if(!responseWanted||!response?.classList.contains("is-playing")){pane.dataset.media="idle";if(!responseWanted)pane.dataset.playback="playing";}
   };
   v.addEventListener("playing",onFrame);
   v.addEventListener("timeupdate",onFrame);
   v.addEventListener("error",()=>{
    if(!valid())return;
    missing.add(path);
    if(kind==="react"){response=null;responseWanted=false;pane.dataset.playback="optional-unavailable";if(shown?.classList.contains("is-playing")){pane.dataset.media="idle";requestPlay(shown,"idle");}}
    else {shown=null;if(pane.dataset.media!=="react")pane.dataset.media="fallback";}
    destroy(v);
   });
   if(kind==="react")v.addEventListener("ended",()=>{if(valid()&&responseWanted)play("idle");});
   stage.append(v);return v;
  }
  function requestPlay(v, kind) {
   if(!v)return;
   v.muted=true;v.play().catch(e=>{
    if(!closed&&(kind==="idle"?shown===v:responseWanted&&response===v)&&v.paused)pane.dataset.playback=e.name||"blocked";
   });
  }
  function setupVideo(kind) {
   const v=makeVideo(kind);if(!v)return;
   if(kind==="idle")shown=v;else response=v;
   v.src=media[name][kind];v.load();
  }
  function play(which) {
   if(which==="idle"){
    responseWanted=false;
    if(response){response.pause();response.classList.remove("is-playing");if(response.readyState>0)response.currentTime=0;}
    pane.dataset.media=shown?.classList.contains("is-playing")?"idle":"fallback";
    pane.dataset.playback="loading";
    if(!shown)setupVideo("idle");
    requestPlay(shown,"idle");
    return;
   }
   if(!response)setupVideo("react");
   if(!response){pane.dataset.playback="optional-unavailable";return;}
   responseWanted=true;
   pane.dataset.playback="reaction-loading";
   requestPlay(response,"react");
  }

  function redraw() {
   const actor=media[name];
   q(".jxch-label").textContent=`${actor.name} · ${actor.title}`;
   line.textContent=reacted?actor.reply:care?"药留下便是。这一回，让我记你的好。":consent?(name==="xielin"?"可以。饰链搭在肩上，你可碰那一段。若不想继续，只管停。":name==="wuming"?"可以。骨铃与银丝都在指间，你若想试，我便不动。说一声停，我便收手。":name==="lizheng"?"行，火药壶和肩上的旧疤都在这儿。殿下想碰就碰，叫停我立刻退。":"可以。我解开金链，你来接。说一声停，我便收手。"):asked?(won?"有折在手，先核印根。伪造御笔的人，明早不敢在殿上看你。":"折子没到手。今夜只能先封口供，别让一句传言盖成铁案。"):actor.line;
   result.textContent=decision||(won?"密折已获 · 可核朱印":"密折未获 · 可封存口供");
   q(".jxch-rail").hidden=grip.hidden=bar.hidden=!consent||reacted;
   grip.textContent=actor.gesture+" · 向右拖动";
   controls.replaceChildren();
   button(controls,won?"核实密折":"追问去向",()=>{resetContact(true);asked=true;refresh();});
   button(controls,"惩戒 · 停令候审",()=>{decision="案卷裁决：暂停涉案职权，候审；不涉及身体接触。";refresh();});
   button(controls,"恩赏 · 留任护证",()=>{decision="案卷裁决：准留任护证，不免除复核。";refresh();});
   if(!consent)button(controls,"相问 · 可近些？",()=>{consent=true;reacted=false;care=false;refresh();grip.focus({preventScroll:true});});
   else {
    if(!reacted)button(controls,actor.gesture+"〔按键〕",perform);
    button(controls,"递洁布 · 由他自理",()=>{care=true;if(reacted)play("idle");reacted=false;refresh();});
    button(controls,"撤回靠近",()=>{resetContact(true);refresh();});
   }
  }
  function refresh(){
    const focused=document.activeElement?.textContent;
    redraw();const next=[...controls.children].find(b=>b.textContent===focused);
    if(next)next.focus({preventScroll:true});
  }
  function resetContact(revert){
   const was=reacted;
   drag=null;bar.value=0;consent=false;reacted=false;care=false;
   if(revert&&was)play("idle");
  }
  function perform(){
   if(!consent||reacted)return;reacted=true;drag=null;bar.value=0;redraw();play("react");
   [...controls.children].find(b=>b.textContent==="撤回靠近")?.focus({preventScroll:true});
  }
  function choose(key) {
   name=key;epoch++;disposeVideo();resetContact(false);asked=false;
   const actor=media[name], view=epoch;
   stage.replaceChildren();pane.dataset.media="fallback";
   const anchor = new Image();anchor.className="jxch-still";anchor.src=actor.fallback;stage.append(anchor);
   const poster=new Image();poster.className="jxch-poster";poster.onload=()=>{if(view===epoch&&!closed)stage.insertBefore(poster,shown);};
   poster.onerror=()=>{missing.add(actor.poster);};if(!missing.has(actor.poster))poster.src=actor.poster;
   for(const b of q(".jxch-cast").children)b.setAttribute("aria-pressed",b.dataset.key===key);
   redraw();play("idle");setupVideo("react");
  }
  for(const [key, actor] of Object.entries(media))button(q(".jxch-cast"),actor.name,()=>choose(key),false).dataset.key=key;
  grip.addEventListener("pointerdown",e=>{if(!consent||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX};grip.setPointerCapture(e.pointerId);});
  const move=e=>{
   if(drag?.id!==e.pointerId)return;
   if(e.pointerType==="mouse" && !(e.buttons&1)){drag=null;bar.value=0;return;}
   bar.value=Math.max(0,Math.min(100,(e.clientX-drag.x)*100/64));
  };
  const release=e=>{if(drag?.id!==e.pointerId)return;if(e.clientX-drag.x>=64)perform();else{drag=null;bar.value=0;}};
  const interrupted=()=>{if(consent){resetContact(true);redraw();}};
  const cancel=e=>{if(drag?.id===e.pointerId)interrupted();};
  document.addEventListener("pointermove",move,true);
  document.addEventListener("pointerup",release,true);
  document.addEventListener("pointercancel",cancel,true);
  grip.addEventListener("lostpointercapture",e=>{if(drag?.id===e.pointerId&&!(e.buttons&1))interrupted();});
  grip.addEventListener("click",e=>{if(!e.detail)perform();});
  const key=e=>{if(e.key==="Escape"&&consent){e.preventDefault();interrupted();}};
  const hide=()=>{if(document.hidden)interrupted();};
  window.addEventListener("blur",interrupted);
  document.addEventListener("visibilitychange",hide);
  pane.addEventListener("keydown",key);
  function unmount(){if(closed)return;closed=true;epoch++;disposeVideo();window.removeEventListener("blur",interrupted);document.removeEventListener("visibilitychange",hide);document.removeEventListener("pointermove",move,true);document.removeEventListener("pointerup",release,true);document.removeEventListener("pointercancel",cancel,true);pane.remove();}
  q("[data-exit]").addEventListener("click",()=>{unmount();opts.onExit?.();});
  choose(name);
  return unmount;
 }};
})();