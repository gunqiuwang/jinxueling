(()=>{'use strict';
const PI=Math.PI,TAU=2*PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const IW=1672,IH=941, pal={xielin:'#d4e7f2',peiyanqing:'#bc422c',lizheng:'#f0b96a',huozhenbei:'#edc378',wuming:'#d8e7ea',enemy_marshal:'#b84232',enemy_guard:'#b78a61'};
const points={xielin:[.26,.58],peiyanqing:[.10,.62],lizheng:[.17,.58],huozhenbei:[.41,.61],enemy_guard:[.57,.56],enemy_marshal:[.74,.43],wuming:[.47,.43]};
const aim={standoff:[.74,.43],xielin:[.715,.40],huo:[.52,.44]};
const num=(x,f)=>Number.isFinite(Number(x))?Number(x):f, rand=n=>((Math.sin(n*78.233+17.31)*43758.5453)%1+1)%1;
const rgba=(hex,a)=>{let h=hex.replace('#','');return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+clamp(a)+')'};
function mount(canvas,opt={}){
 if(!canvas||typeof canvas.getContext!=='function')return {emit(){},draw(){},destroy(){}};
 const c=canvas.getContext('2d');if(!c)return {emit(){},draw(){},destroy(){}};
 let W=0,H=0,D=1,scale=1,ox=0,oy=0,clock=0,last=performance.now(),lastTick=0,reduced=false,scene='standoff',destroyed=false,serial=0;
 let effects=[],specks=[],labels=[],snow=[],seen=new Map(),labelTime=new Map();
 const pref=()=>{try{return !!(typeof opt.reduced==='function'?opt.reduced():opt.reduced)||matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}};
 const xy=(a,b)=>[ox+a*IW*scale,oy+b*IH*scale];
 const px=()=>Math.min(W/IW,H/IH);
 const color=(id)=>pal[id]||'#cbd9de';
 const noScene=s=>!s||s==='standoff';
 const sceneName=x=>['xielin','huo','film','standoff'].includes(x)?x:'standoff';
 const actors=['xielin','peiyanqing','lizheng','huozhenbei','enemy_guard','enemy_marshal'];
 function resize(){
  const w=Math.max(1,canvas.clientWidth||canvas.offsetWidth||canvas.width||1),h=Math.max(1,canvas.clientHeight||canvas.offsetHeight||canvas.height||1);
  const d=Math.min(1.35,window.devicePixelRatio||1,Math.sqrt(2300000/(w*h)));
  if(w===W&&h===H&&Math.abs(d-D)<.001)return;
  W=w;H=h;D=d;canvas.width=Math.max(1,Math.round(W*D));canvas.height=Math.max(1,Math.round(H*D));c.setTransform(D,0,0,D,0,0);
  scale=Math.max(W/IW,H/IH);ox=(W-IW*scale)*.5;oy=(H-IH*scale)*.5;
 }
 function normalize(e){
  const id=e.id||e.action?.id||'',targetId=e.targetId||actors[e.target]||'enemy_marshal';
  const sc=sceneName(e.scene),p=points[targetId]||aim[sc]||aim.standoff,src=points[id]||p;
  return {...e,id,targetId,scene:sc,x:num(e.x,p[0]),y:num(e.y,p[1]),fromX:num(e.fromX,src[0]),fromY:num(e.fromY,src[1]),amount:num(e.amount,0)};
 }
 function glow(x,y,r,col,a){
  if(a<=.01||r<1)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(.35,rgba(col,a*.38));g.addColorStop(1,rgba(col,0));
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 // A ribbon is a tapered, asymmetrical painted path; no generic radial spoke or asterisk.
 function ribbon(x0,y0,x1,y1,bend,w,col,a){
  if(a<.01)return;
  const dx=x1-x0,dy=y1-y0,L=Math.max(1,Math.hypot(dx,dy)),nx=-dy/L,ny=dx/L;
  const mx=(x0+x1)*.5+nx*bend,my=(y0+y1)*.5+ny*bend;
  const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,rgba(col,0));g.addColorStop(.22,rgba(col,a*.29));g.addColorStop(.72,rgba(col,a));g.addColorStop(1,rgba(col,a*.62));
  c.fillStyle=g;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx+nx*w,my+ny*w,x1,y1);c.quadraticCurveTo(mx-nx*w*.27,my-ny*w*.27,x0,y0);c.closePath();c.fill();
 }
 function strand(x0,y0,x1,y1,bend,col,a,w){
  if(a<.01)return;const dx=x1-x0,dy=y1-y0,L=Math.max(1,Math.hypot(dx,dy)),nx=-dy/L,ny=dx/L;
  c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(x0+dx*.22+nx*bend,y0+dy*.22+ny*bend,x0+dx*.72-nx*bend*.48,y0+dy*.72-ny*bend*.48,x1,y1);
  c.strokeStyle=rgba(col,a);c.lineWidth=w;c.lineCap='round';c.stroke();
 }
 function snowInit(){for(let i=0;i<43;i++){const k=i+900;snow.push({x:rand(k+2),y:rand(k+4),r:rand(k+8),z:rand(k+9),phase:rand(k+7)*TAU})}}
 snowInit();
 function ambient(dt,paused){
  if(reduced||scene==='film')return;
  const q=clock*.001;const pos=[xy(.58,.53),xy(.96,.57)];
  c.save();c.globalCompositeOperation='screen';for(let i=0;i<pos.length;i++){const [x,y]=pos[i];const f=.018+(Math.sin(q*(i+1.47)+i*2)*.5+.5)*.022;glow(x,y,H*.145,'#c46e32',f);}
  c.restore();
  for(const s of snow){if(!paused){s.x-=dt*(.000011+s.z*.000014);s.y+=dt*(.000014+s.z*.000023);if(s.x<-.04)s.x=1.04;if(s.y>1.02)s.y=-.02}
   const x=s.x*W+Math.sin(q*.45+s.phase)*9,y=s.y*H,r=(.45+s.r*1.35)*Math.max(.65,H/760),a=.10+s.z*.22;
   c.fillStyle=rgba('#e1edf2',a);c.beginPath();c.ellipse(x,y,r*(1+s.z*.28),r*.65,-.48,0,TAU);c.fill();
  }
 }
 function key(e){return e.actionId!==undefined&&e.actionId!==null?e.actionId+':'+e.type+':'+e.targetId:''}
 function addLabel(e){
  if(e.amount<=0||!['hit','shield','block'].includes(e.type))return;
  const plus=e.type==='shield',blocked=e.type==='block',special=plus||blocked||e.broken||e.mode==='ult'||e.mode==='shield';
  // Group equal team shield grants/block values: the scalar remains a per-target real amount.
  if(plus||blocked){const old=labels.find(v=>v.actionId===e.actionId&&v.type===e.type&&v.amount===e.amount&&clock-v.t<140);
   if(old&&e.actionId!==undefined){old.targets.add(e.targetId);old.t=clock;return}}
  const k=e.type+':'+e.targetId;if(!special&&clock-(labelTime.get(k)??-1e6)<180)return;
  labelTime.set(k,clock);
  const same=labels.filter(v=>v.targetId===e.targetId);if(same.length>=2)labels.splice(labels.indexOf(same[0]),1);
  const slot=same.length&&same[same.length-1].slot===0?1:0;
  labels.push({...e,t:clock,d:special?950:760,slot,plus,blocked,special,targets:new Set([e.targetId])});
  while(labels.length>6){const j=labels.findIndex(v=>!v.special);labels.splice(j<0?0:j,1)}
 }
 function particles(e,id,n=8){
  if(reduced)return;
  const k=++serial,sc=e.scene,x=e.x,y=e.y,dx=e.x-e.fromX,dy=e.y-e.fromY,ang=Math.atan2(dy,dx||.001),warm=['huozhenbei','lizheng','enemy_marshal','enemy_guard'].includes(id);
  for(let i=0;i<n;i++){const a=ang+(rand(k*41+i*3)-.5)*1.6,v=(.025+rand(k*11+i*19)*.055);specks.push({scene:sc,t:clock,d:230+rand(k*17+i*7)*380,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.012,col:warm?(i%3?'#e3aa66':'#ffe7bd'):id==='peiyanqing'?'#bb4b35':i%4?'#b9d5e2':'#f1eee3',r:.5+rand(k*13+i)*1.65,ink:id==='peiyanqing',seed:k+i})}
  if(specks.length>85)specks.splice(0,specks.length-85);
 }
 function add(e,k,d){effects.push({...e,k,t:clock,d,seed:++serial});if(effects.length>20)effects.shift()}
 function emit(raw){
  if(destroyed||!raw||!raw.type)return;
  reduced=pref();const e=normalize(raw),k=key(e);
  if(k&&seen.has(k))return;if(k){seen.set(k,clock);if(seen.size>180)seen.delete(seen.keys().next().value)}
  addLabel(e);
  const isUlt=e.mode==='ult'||e.mode==='shield';
  if(e.type==='launch'){
   if(['peiyanqing','lizheng','wuming','enemy_guard','enemy_marshal','xielin'].includes(e.id))add(e,'travel',e.id==='enemy_marshal'?490:420);
  }else if(e.type==='hit'){
   // normal hit remains understated; cinematic still already carries most of its own action.
   add(e,'impact',isUlt||e.broken?460:290);
   if(isUlt||e.broken)particles(e,e.id,e.id==='lizheng'?12:8);else if(e.amount)particles(e,e.id,3);
  }else if(e.type==='block'){
   if(!effects.some(q=>q.k==='block'&&q.actionId===e.actionId&&clock-q.t<150)){const q={...e,x:e.scene==='huo'?.52:e.x,y:e.scene==='huo'?.44:e.y};add(q,'block',500);particles(q,'huozhenbei',9);}
  }else if(e.type==='shield'){
   if(!effects.some(q=>q.k==='ward'&&q.actionId===e.actionId&&clock-q.t<150))add({...e,x:.43,y:.55},'ward',430);
  }else if(e.type==='break'){
   add(e,'break',700);particles(e,'xielin',9);
  }else if(e.type==='coverhit'||e.type==='debris'||e.type==='footstep'){
   if(e.type!=='footstep'||!effects.some(q=>q.k==='dust'&&clock-q.t<160))add(e,'dust',350);
  }else if(e.type==='interrupt'){add(e,'break',460)}
 }
 function relevant(e){
  if(scene==='film')return false;
  return e.scene===scene;
 }
 function impact(e,p,a){
  const [x,y]=xy(e.x,e.y),u=Math.max(.7,H/760),col=color(e.id),s=e.mode==='ult'||e.broken?1:.55;
  if(e.id==='xielin'){
   glow(x,y,(22+20*p)*u,'#c7e4ec',a*.29*s);
   if(scene==='xielin'||e.mode==='ult'){
    // An oblique, tapered crescent stays near the actual sword/armor contact.
    ribbon(x-120*u,y+57*u,x+16*u,y-27*u,-(33+12*p)*u,(10+5*p)*u,'#8fc8da',a*.47);
    ribbon(x-84*u,y+40*u,x+13*u,y-23*u,-(24+9*p)*u,5.4*u,'#f3fbfb',a*.82);
   }else ribbon(x-38*u,y+20*u,x+11*u,y-9*u,-12*u,3*u,'#e1f4f5',a*.65);
  }else if(e.id==='peiyanqing'){
   // Dry-brush vermilion, irregular ink drops and a very short terminal flourish.
   const dx=(e.x-e.fromX)*W,dy=(e.y-e.fromY)*H,ang=Math.atan2(dy,dx);
   c.save();c.translate(x,y);c.rotate(ang);
   ribbon(-55*u,8*u,19*u,-4*u,10*u,12*u,'#813325',a*.66*s);
   ribbon(-39*u,-4*u,13*u,5*u,-7*u,4*u,'#e4774c',a*.66);
   for(let i=0;i<5;i++){const r=rand(e.seed+i*9);c.fillStyle=rgba('#b54e35',a*(.22+r*.39));c.beginPath();c.ellipse((12+r*23)*p*u,(rand(e.seed+i*5+3)-.5)*33*u,2+r*4,1.2+r*2,ang,0,TAU);c.fill();}
   c.restore();
  }else if(e.id==='lizheng'||e.id==='enemy_guard'){
   glow(x,y,(18+16*p)*u,'#ffbf69',a*.34*s);
   ribbon(x-27*u,y+3*u,x+12*u,y-9*u,-4*u,5*u,'#ffdc9c',a*.84);
   glow(x-5*u,y-8*u,(19+25*p)*u,'#a59080',a*.14);
  }else if(e.id==='wuming'){
   for(let i=0;i<3;i++)strand(x-45*u,y+(i-1)*11*u,x+10*u,y+(i-1)*3*u,(i-1)*11*u,'#e1e9ea',a*.65,Math.max(.65,u));
   glow(x,y,18*u,'#acb8bf',a*.2);
  }else if(e.id==='enemy_marshal'){
   ribbon(x-36*u,y-12*u,x+25*u,y+5*u,13*u,6*u,'#bd5742',a*.34);glow(x,y,30*u,'#e28659',a*.2);
  }
 }
 function drawTravel(e,p,a,tick){
  // Projectiles use simulated impact tick when available. No full-screen flourish.
  let t0=num(e.launchTick,num(e.impactTick,lastTick+15)-15),t1=num(e.impactTick,t0+15);
  let q=clamp((tick-t0)/Math.max(1,t1-t0));if(tick<t0||tick>t1+3){if(tick>t1+3)return;q=clamp(p);}
  const handOffset=e.id==='peiyanqing'?.075:e.id==='lizheng'?.025:0;
  const [x0,y0]=xy(e.fromX,e.fromY+handOffset),[x1,y1]=xy(e.x,e.y),u=Math.max(.65,H/760),dx=x1-x0,dy=y1-y0;
  let sx=x0+dx*q,sy=y0+dy*q-Math.sin(PI*q)*H*.027;const tail=Math.max(0,q-.21),tx=x0+dx*tail,ty=y0+dy*tail-Math.sin(PI*tail)*H*.027;
  const alpha=Math.min(a,.75);
  if(e.id==='peiyanqing'){
   ribbon(tx,ty,sx,sy,-10*u,8*u,'#85362c',alpha*.8);
   ribbon(tx,ty+4*u,sx,sy-3*u,5*u,3.5*u,'#df7756',alpha*.85);
   glow(sx,sy,8*u,'#bc553a',alpha*.45);
  }else if(e.id==='lizheng'||e.id==='enemy_guard'){
   if(q<.25){const f=(1-q/.25);glow(x0,y0,36*u,'#f39c45',f*.24);ribbon(x0-4*u,y0,x0+dx*.10,y0+dy*.10,-5*u,7*u,'#f9ce8a',f*.85);glow(x0-10*u,y0-10*u,32*u,'#908b80',.16*f);}
   ribbon(tx,ty,sx,sy,1*u,2.3*u,'#ffcf87',alpha);glow(sx,sy,7*u,'#ffe4be',alpha*.5);
  }else if(e.id==='wuming'){
   for(let i=-1;i<=1;i++)strand(tx,ty+i*9*u,sx,sy+i*3*u,i*12*u,'#d6e4e9',alpha*.55,Math.max(.6,.9*u));
  }else if(e.id==='xielin'){
   ribbon(tx,ty+8*u,sx,sy,-6*u,3*u,'#98b4cb',alpha*.3);
  }else if(e.id==='enemy_marshal'){
   ribbon(tx,ty-21*u,sx,sy+6*u,23*u,14*u,'#ba4133',alpha*.57);ribbon(tx,ty-18*u,sx,sy+6*u,18*u,3*u,'#e39962',alpha*.65);
  }
 }
 function drawSpecial(e,p,a){
  const [x,y]=xy(e.x,e.y),u=Math.max(.65,H/760);
  if(e.k==='block'){
   glow(x,y,(31+35*p)*u,'#e2a84b',a*.24);
   c.save();c.translate(x,y);c.rotate(-.65);
   // One partial, perspective-local shockwave (not a full ground ring).
   c.beginPath();c.ellipse(0,0,(18+46*p)*u,(7+17*p)*u,0,-1.75,1.12);c.strokeStyle=rgba('#f4c67a',a*.68);c.lineWidth=1.6*u;c.stroke();
   ribbon(-15*u,-12*u,21*u,12*u,6*u,4.5*u,'#f9db9e',a*.72);c.restore();
  }else if(e.k==='ward'){
   glow(x,y,34*u,'#daaa6d',a*.17);ribbon(x-29*u,y+20*u,x+5*u,y-21*u,-8*u,3*u,'#e4bb6b',a*.52);
  }else if(e.k==='break'){
   glow(x,y,(40+28*p)*u,'#d5c0a1',a*.23);
   for(let i=0;i<3;i++){const d=i*9*u;strand(x-18*u,y-23*u+d,x+32*u,y+12*u+d,-12*u,'#f1d3ae',a*.5,1.15*u)}
  }else if(e.k==='dust'){
   const g=Math.max(.5,e.type==='footstep'?.55:1);glow(x,y+H*.045,22*u*(1+p),'#a5aeaa',a*.16*g);glow(x-14*u,y+H*.05,13*u,'#bfc8cb',a*.19*g);
  }
 }
 function labelPosition(q){
  const isBoss=q.targetId==='enemy_marshal'||q.targetId==='enemy_guard';
  let x=q.x,y=q.y;
  if(q.plus){x=scene==='huo'?.52:.44;y=scene==='huo'?.255:.425}
  else if(q.blocked&&scene==='huo'){x=.53;y=.27}
  else if(isBoss){x=scene==='xielin'?.64:q.x-.105;y=scene==='xielin'?.285:q.y-.075}
  else {x=q.x+.045;y=q.y+.105;}
  const [a,b]=xy(x,y),fontScale=Math.max(.68,Math.min(W/1344,H/768,1.4));
  return [clamp(a,W*.12,W*.87),clamp(b,H*.17,H*.70-62*fontScale)+q.slot*62*fontScale];
 }
 function drawLabels(){
  const occupied=[];
  c.globalCompositeOperation='source-over';
  for(const q of labels){if(!relevant(q))continue;const p=clamp((clock-q.t)/q.d),a=clamp(Math.min(1,(1-p)*3.5));let [x,y]=labelPosition(q);
   const s=Math.max(.7,Math.min(W/1344,H/768,1.4));y-=reduced?0:11*p*s;
   const amount=Math.round(q.amount).toLocaleString('en-US'),n=q.targets.size;
   const main=q.blocked?'格挡 '+amount:(q.plus?'+':'−')+amount;
   const sub=q.plus?'玄甲护盾'+(n>1?' · '+n+' 人':''):q.blocked?'盾 · 已抵挡'+(n>1?' · '+n+' 人':''):q.broken?'破防伤害':q.mode==='ult'?({xielin:'斩击',peiyanqing:'朱判',lizheng:'赤铳',wuming:'银丝'}[q.id]||''):'';
   const size=(q.plus||q.blocked?25:q.special?31:19)*s;const ink=q.plus||q.blocked?'#edc478':q.special?'#f4d894':'#dfe4e0';
   c.save();c.globalAlpha=a;c.textAlign='center';c.lineJoin='round';c.font='600 '+size+'px "Noto Serif SC","Microsoft YaHei","Songti SC","SimSun",Georgia,serif';
   const mainFont=c.font,mainW=num(c.measureText(main)?.width,main.length*size*.70);let subW=0;
   if(sub){c.font='500 '+(11.5*s)+'px "Microsoft YaHei","Noto Serif SC",serif';subW=num(c.measureText(sub)?.width,sub.length*11.5*s);c.font=mainFont;}
   const half=Math.max(mainW,subW)*.5+5*s,box=(xx,yy)=>({l:xx-half,r:xx+half,t:yy-size*.95-3*s,b:yy+(sub?24:5)*s});
   const collide=b=>occupied.some(o=>b.l<o.r+3*s&&b.r>o.l-3*s&&b.t<o.b+3*s&&b.b>o.t-3*s);
   const options=[y,y-64*s,y+64*s];let chosen=null;
   for(const yy of options){const b=box(x,yy);if(b.t>=H*.12&&b.b<=H*.77&&b.l>=W*.025&&b.r<=W*.975&&!collide(b)){chosen=yy;occupied.push(b);break}}
   if(chosen===null){c.restore();continue}y=chosen;
   c.strokeStyle='rgba(14,15,19,.86)';c.lineWidth=2.1*s;c.strokeText(main,x,y);c.fillStyle=ink;c.fillText(main,x,y);
   if(sub){c.font='500 '+(11.5*s)+'px "Microsoft YaHei","Noto Serif SC",serif';c.lineWidth=1.6*s;c.strokeText(sub,x,y+16*s);c.fillStyle=q.plus||q.blocked?'#d9b875':'#cec6ad';c.fillText(sub,x,y+16*s);}
   c.restore();
  }
 }
 function draw(state={}){
  if(destroyed)return;resize();const now=performance.now(),delta=clamp(num(state.dt,now-last),0,100);last=now;
  reduced=pref();scene=sceneName(state.scene);const paused=!!state.paused,tick=num(state.tick,lastTick);lastTick=tick;
  if(!paused)clock+=delta;
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='source-over';
  if(scene==='film')return;
  ambient(delta,paused);
  if(!!state.wind&&scene!=='film'){
   const p=.5+.5*Math.sin(reduced?0:clock*.009),[x,y]=xy(scene==='xielin'?.72:scene==='huo'?.78:.74,.40);
   c.save();c.globalCompositeOperation='screen';glow(x,y,H*.21,'#a82e27',.08+p*.075);glow(x+H*.025,y-H*.05,H*.07,'#c44e2e',.14+p*.07);c.restore();
  }
  effects=effects.filter(e=>clock-e.t<e.d);labels=labels.filter(e=>clock-e.t<e.d);specks=specks.filter(e=>clock-e.t<e.d);
  c.save();c.globalCompositeOperation='screen';
  for(const e of effects){if(!relevant(e))continue;const p=clamp((clock-e.t)/e.d),a=(1-p)*(reduced?.55:1);
   if(e.k==='impact')impact(e,p,a);else if(e.k==='travel'){if(!reduced)drawTravel(e,p,a,tick)}else drawSpecial(e,p,a)
  }
  for(const n of specks){if(!relevant(n)||reduced)continue;const p=clamp((clock-n.t)/n.d),a=(1-p)*.78,[x,y]=xy(n.x+n.vx*p,n.y+n.vy*p+.018*p*p),r=n.r*Math.max(.6,H/760);
   if(n.ink){c.fillStyle=rgba(n.col,a*.62);c.beginPath();c.ellipse(x,y,r*2,r*.8,Math.atan2(n.vy,n.vx),0,TAU);c.fill()}
   else{const m=Math.max(.001,Math.hypot(n.vx,n.vy));ribbon(x-n.vx/m*r*5,y-n.vy/m*r*5,x,y,0,r*.55,n.col,a)}
  }c.restore();
  drawLabels();
 }
 return {emit,draw,destroy(){destroyed=true;effects=[];specks=[];labels=[];snow=[];seen.clear();labelTime.clear();c.clearRect(0,0,W,H)}};
}
window.JinxV5VFX={mount};
})();