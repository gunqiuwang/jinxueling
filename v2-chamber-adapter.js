(() => {
 "use strict";
 const cast={
  xielin:{name:"谢凛",look:"血衣缚雪",key:"xielin_bloodsnow",
   public:"你要我守住朱门，我就守到天亮。要我替谁遮罪，那就别开口。",
   secret:"血衣我自己收。那一夜你没问我疼不疼，只问我想不想活。明烬，今夜我想亲口答你。",
   choice:"说下去，我听着",end:"我想活。不是为了还债，是想亲眼看你把天亮带回来。"},
  peiyanqing:{name:"裴砚清",look:"断链失控",key:"peiyanqing_brokenchain",
   public:"御笔可以仿，军令可以换。经手的名册，总有人忘了烧。",
   secret:"金链脱了扣，规矩却还在。萧明烬，若你问的是我的意思，我不想再拿朝局来作答。",
   choice:"今晚不谈朝局",end:"好。那我只欠你一句实话：我原本处处防你。如今倒怕你不来问。"},
  wuming:{name:"无名",look:"掀纱露颜",key:"wuming_unveiled",
   public:"暗阁传的每一句话，都是我亲手剪的线头。殿下想扯断哪一根？",
   secret:"戴了半生黑纱，原是怕人看透心意。今夜既被殿下掀开了，我也不必再装作无名之人。",
   choice:"告诉我你的真名",end:"真名早埋在永晦旧雪里了。殿下若肯留我，往后便只唤我——你的先生。"},
  lizheng:{name:"厉峥",look:"赤焰焚关",key:"lizheng_crimson",
   public:"火器库账目我亲手押的，少一两硝石，拿我项上人头填。",
   secret:"战场上的伤早不疼了。倒是殿下每次盯我的时候，比火铳后坐力还让人喘不过气。",
   choice:"那你别躲",end:"我从不躲。只要殿下肯下令，这条命和这身火，全归你调遣。"}
 };
 const pick=(looks,key)=>{
  const a=cast[key],short=a.key.substring(key.length+1),slug=a.key.replaceAll("_","-");
  const accepted=[a.key,slug,a.look,key+"_"+short+"_"+6,"6star_"+a.key,"card_6star_"+a.key];
  const valid=v=>v===true||accepted.includes(v)||accepted.includes(v?.id)||accepted.includes(v?.key)||accepted.includes(v?.lookId);
  if(looks instanceof Set)return [...looks].some(v=>v!==true&&valid(v));
  if(Array.isArray(looks))return looks.some(v=>v!==true&&valid(v));
  return !!(looks&&(valid(looks[key])||valid(looks[a.key])||valid(looks[slug])||valid(looks[a.look])||valid(looks[short])));
 };
 const mk=(label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;return b;};
 function mount(host,opts={}) {
  if(!window.JinxChamber?.mount)throw Error("Warm chamber module must load before its V2 adapter.");
  let shut=false, dialog=null, speaker="xielin", sound=null, cancelVoice=null, returnFocus=null;
  const unmount=window.JinxChamber.mount(host,{battleResult:opts.battleResult,onExit:()=>{stop();shut=true;opts.onExit?.();}});
  const pane=host.querySelector(".jxch");
  const inline=document.createElement("style");
  inline.textContent=".jxch[data-v2] .jxch-head{gap:6px}.jxch-v2-tools{display:flex;gap:6px;align-items:center;flex-wrap:wrap;letter-spacing:0}.jxch-v2-tools>b{margin-right:4px}.jxch-v2-dialog{width:min(510px,calc(100% - 38px));max-height:calc(100dvh - 32px);box-sizing:border-box;overflow:auto;border:1px solid #ae705c;background:#1b171ced;color:#f7e5ca;border-radius:10px;padding:18px;box-shadow:0 12px 60px #000a}.jxch-v2-dialog::backdrop{background:#100b11aa}.jxch-v2-dialog h2{margin:0;color:#ffc68a;font-size:20px}.jxch-v2-dialog p{margin:12px 0;line-height:1.55}.jxch-v2-actions{display:flex;gap:7px;flex-wrap:wrap}@media(max-width:650px){.jxch-v2-tools{gap:3px}.jxch-v2-tools>b{display:none}.jxch-v2-dialog{padding:10px}.jxch-v2-dialog h2{font-size:16px}.jxch-v2-dialog p{margin:7px 0}}";
  pane.append(inline);pane.dataset.v2="1";
  const tools=document.createElement("div");tools.className="jxch-v2-tools";
  const label=document.createElement("b");label.textContent="玄衣暗阁 · 雪夜暖阁";tools.append(label);
  pane.querySelector(".jxch-head>div").replaceWith(tools);
  function stop(){if(cancelVoice){cancelVoice();cancelVoice=null;}if(sound){sound.pause();sound.removeAttribute("src");sound.load();sound=null;}}
  function cue(id){
   stop();
   if(opts.voice===false || opts.voice?.enabled?.()===false)return; if(typeof opts.voice?.play==="function"){const cancel=opts.voice.play(id,"chamber"); if(typeof cancel==="function")cancelVoice=cancel;return;}
   if(typeof opts.voice==="function"){opts.voice(id,"chamber");return;}
   const index=opts.voice?.files||opts.voice?.paths||window.JINX_VOICE_FILES;
   const path=index?.[id]?.chamber||index?.[id+"_chamber"];
   const expected="media/voice/voice_"+id+"_chamber.mp3";
   if(path!==expected && path!==true)return;
   const a=new Audio(expected);sound=a;
   a.addEventListener("error",()=>{if(sound===a)stop();},{once:true});
   a.play().catch(()=>{if(sound===a)stop();});
  }
  function close(){
   stop(); if(!dialog)return;
   const d=dialog;dialog=null;d.close();d.remove();
   returnFocus?.focus({preventScroll:true});
  }
  function choiceBox(title,content,buttons){
   if(!dialog){
    returnFocus=document.activeElement;
    // A new political/story scene cancels any pending contact in the underlying scene.
    [...pane.querySelectorAll(".jxch-controls button")].find(b=>b.textContent==="撤回靠近")?.click();
    dialog=document.createElement("dialog");dialog.className="jxch-v2-dialog";dialog.setAttribute("aria-label",title);pane.append(dialog);
    dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
   }
   const h=document.createElement("h2"),p=document.createElement("p"),actions=document.createElement("div");
   h.textContent=title;p.textContent=content;p.setAttribute("aria-live","polite");actions.className="jxch-v2-actions";
   for(const [title,act] of buttons)actions.append(mk(title,act));
   actions.append(mk("收起谈话",close));dialog.replaceChildren(h,p,actions);
   if(!dialog.open)dialog.showModal();
   actions.firstElementChild?.focus({preventScroll:true});
  }
  function power(){
   const s=cast[speaker], r=opts.battleResult||{}, won=r.won===true||r.outcome==="won";
   const witness=won&&r.evidence?.label?String(r.evidence.label):"未取得密折";
   choiceBox("审视威压 · 只问案卷",s.name+"：「"+s.public+"」",[
    [won?"亮封记 · 当堂核押":"封口供 · 追查递折人",()=>choiceBox("案卷留痕",won?("呈验："+witness+"。先核押印，另请经手人对质；此询问不改变原证。"):"只留口供时地与证人名，作为后续查访线索，不补造密折。",[])],
    ["退半步 · 容他陈述",()=>choiceBox("案卷留痕","你收回催问。案卷只记其自愿陈述，不据此裁断。",[])]
   ]);
  }
  const limited=mk("限定面谈",()=>{
   const s=cast[speaker], looks=typeof opts.looks==="function"?opts.looks():opts.looks;
   if(!pick(looks,speaker)){choiceBox("限定面谈 · 未解锁","持有「"+s.look+"」限定风格后开放；问证与常态暖阁不受影响。",[]);return;}
   choiceBox(s.name+" · "+s.look,s.secret,[[s.choice,()=>choiceBox(s.name+" · "+s.look,s.end,[])],["今日到此",close]]);
  });
  tools.append(mk("审视威压",power),limited);
  pane.querySelector(".jxch-cast").addEventListener("click",e=>{
   const key=e.target.closest("button")?.dataset.key;
   if(key&&cast[key]&&key!==speaker){speaker=key;cue(speaker);}
  });
  function cleanup(){if(shut)return;close();stop();shut=true;unmount();}
  cue(speaker);
  return cleanup;
 }
 window.JinxChamberV2=Object.freeze({mount,hasLook:pick});
})();