/* Original, offline Canvas stage. Combat rules are exclusively in battle.js. */
(()=>{
'use strict';
const W=1000,H=510,GROUND=414,TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function poly(c,p,fill,stroke,width=1){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();
 if(fill){c.fillStyle=fill;c.fill();}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
}
function line(c,x,y,a,b,paint,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=paint;c.lineWidth=w;c.stroke();
}
function ellipse(c,x,y,rx,ry,paint){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=paint;c.fill();
}
function gradient(c,x,y,a,b,colors){
 const g=c.createLinearGradient(x,y,a,b);colors.forEach(([p,k])=>g.addColorStop(p,k));return g;
}
function halo(c,x,y,r,s){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,s);g.addColorStop(1,'transparent');
 const before=c.fillStyle;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle=before;
}
function ornament(c,x,y,w,h,color){
 c.strokeStyle=color;c.lineWidth=.9;c.beginPath();
 for(let i=0;i<5;i++){
  const s=1-i*.145,u=x+w*(1-s)*.5,v=y+h*(1-s)*.5;
  c.moveTo(u,v+h*s*.47);c.lineTo(u,v);c.lineTo(u+w*s,v);c.lineTo(u+w*s,v+h*s*.53);
  c.moveTo(u+w*s,v+h*s*.62);c.lineTo(u+w*s,v+h*s);c.lineTo(u,v+h*s);c.lineTo(u,v+h*s*.76);
 }
 c.stroke();
}
function paintHall(c){
 const sky=gradient(c,0,0,W,H,[[0,'#202f3b'],[.38,'#131821'],[.72,'#271316'],[1,'#44201a']]);
 c.fillStyle=sky;c.fillRect(0,0,W,H);
 // The snow window, hand-drawn tiled roofs and warm closed gate share one perspective.
 c.save();c.beginPath();c.rect(18,61,324,291);c.clip();
 c.fillStyle=gradient(c,0,65,100,350,[[0,'#435b70'],[.55,'#334650'],[1,'#182736']]);c.fillRect(18,54,326,306);
 halo(c,81,144,158,'#6e90a77c');
 poly(c,[0,256,43,195,86,214,140,175,238,227,288,197,353,258,353,354,0,354],'#334656');
 poly(c,[0,287,29,242,66,239,106,212,146,228,174,227,225,263,254,223,299,226,354,268,354,357,0,357],'#283540');
 for(let j=0;j<2;j++){
  const x=j?188:5,y=j?278:299;
  poly(c,[x,y,x+22,y-13,x+44,y-21,x+69,y-52,x+79,y-60,x+116,y-42,x+155,y-16,x+181,y,x+155,y+3,x+148,y+43,x+33,y+43,x+25,y+5],'#1b2733');
  line(c,x+11,y-2,x+35,y-11,'#8196a3aa',2);line(c,x+37,y-11,x+79,y-59,'#aec4cdc7',3);
  line(c,x+79,y-59,x+153,y-16,'#9eafb4af',2);line(c,x+153,y-16,x+170,y-3,'#a9b5b58f');
  for(let z=43;z<150;z+=9)line(c,x+z,y+5,x+z-6,y+40,'#35465577',1);
 }
 c.strokeStyle='#162635';c.lineWidth=6;c.beginPath();c.moveTo(9,198);c.bezierCurveTo(64,177,67,124,148,112);
 c.bezierCurveTo(201,112,226,100,255,66);c.stroke();
 line(c,63,150,53,109,'#172634',2);line(c,135,113,141,93,'#172634',2);
 c.restore();
 c.strokeStyle='#433838';c.lineWidth=10;c.strokeRect(18,59,325,296);
 c.strokeStyle='#99836d88';c.lineWidth=2;c.strokeRect(24,65,313,283);
 for(let x=74;x<342;x+=63){
  line(c,x,62,x,350,'#231f26',8);line(c,x-3,66,x-3,347,'#9f897a66',1);
 }
 for(let y=105;y<350;y+=52)line(c,25,y,337,y,'#251f26',6);
 for(let x=25;x<334;x+=63)for(let y=69;y<344;y+=52)ornament(c,x+2,y+1,20,18,'#171c259c');
 c.fillStyle=gradient(c,350,0,910,370,[[0,'#422528'],[.2,'#1a1419'],[.55,'#3b171c'],[.74,'#27151b'],[1,'#3e1c1d']]);
 c.fillRect(356,58,529,304);
 // Brass studs, cloud motifs and rings, all rendered rather than an image plate.
 for(const x of [369,604]){
  c.fillStyle=gradient(c,x,70,x+228,354,[[0,'#421a21'],[.32,'#2a1921'],[.72,'#4b2025'],[1,'#23171d']]);c.fillRect(x,71,225,286);
  ornament(c,x+12,83,201,258,'#9c6d456d');
  c.strokeStyle='#ae8b577b';c.lineWidth=1;c.strokeRect(x+18,88,189,247);
  for(const y of [100,139,180,220,258,296,328])for(const z of [x+28,x+198]){
   ellipse(c,z+1,y+2,5,5,'#151319');ellipse(c,z,y,4.4,4.4,'#88624b');ellipse(c,z-1.2,y-1.4,1.4,1.4,'#d8b58c');
  }
  const q=x===369?x+188:x+40;
  ellipse(c,q,205,11,11,'#623c31');ellipse(c,q,205,6.5,6.5,'#bc9468');
  c.beginPath();c.arc(q,213,8,0,TAU);c.lineWidth=3;c.strokeStyle='#ad8258';c.stroke();
  c.beginPath();c.arc(x+112,211,37,0,TAU);c.lineWidth=1;c.strokeStyle='#93704a44';c.stroke();
  for(let i=0;i<4;i++){
    c.save();c.translate(x+112,211);c.rotate(i*Math.PI/2);c.beginPath();
    c.moveTo(4,5);c.bezierCurveTo(25,10,6,40,0,24);c.strokeStyle='#a4775345';c.stroke();c.restore();
  }
 }
 for(const x of [341,590,833,933]){
  c.fillStyle=gradient(c,x,0,x+30,1,[[0,'#221519'],[.37,'#6c3c32'],[.65,'#362126'],[1,'#1c161a']]);
  c.fillRect(x,0,28,386);
  for(const y of [55,73,338,353])c.fillRect(x-3,y,34,4);
  line(c,x+3,58,x+3,350,'#a279604f',1.3);
 }
 c.fillStyle=gradient(c,0,0,0,77,[[0,'#11131a'],[.68,'#2c1d25'],[1,'#1a1721']]);c.fillRect(0,0,W,67);
 for(const y of [43,54,61])line(c,0,y,W,y,'#97765769',y===54?2:1);
 for(let x=9;x<W;x+=122)ornament(c,x,15,68,25,'#98744f56');
 c.fillStyle='#18151a';c.fillRect(443,42,318,37);c.strokeStyle='#867052';c.lineWidth=1.5;c.strokeRect(446,45,312,31);
 c.fillStyle='#c2a17a';c.textAlign='center';c.font='bold 16px serif';c.fillText('朱　门　静　肃',602,67);
 const floor=gradient(c,0,358,0,H,[[0,'#393741'],[.21,'#282732'],[.68,'#1b2328'],[1,'#121416']]);
 c.fillStyle=floor;c.fillRect(0,356,W,154);
 for(const [j,y] of [370,389,416,452,501].entries()){
  line(c,0,y,W,y,'#15151ccc',j<2?1:2);line(c,0,y+1,W,y+1,'#8f77683a',1);
 }
 for(let x=-900;x<1900;x+=155)line(c,500+(x-500)*.28,355,x,510,'#7e77702b',1);
 poly(c,[409,359,554,359,683,510,287,510],'#4e232c8b','#81524768');
 for(const off of [0,5,10]){
  line(c,414-off,361,309-off*1.5,509,'#c8986355',1);
  line(c,551+off,361,663+off*1.5,509,'#c8986355',1);
 }
 halo(c,147,370,206,'#739db557');halo(c,917,363,209,'#d1723f63');
 for(const [x,side] of [[73,1],[943,-1]]){
  const y=340;ellipse(c,x,y+49,44,7,'#0c12199f');
  for(const k of [-1,1])line(c,x+k*21,y+11,x+k*29,y+48,'#241c22',6);
  line(c,x-32,y+8,x+32,y+8,'#402d2b',12);line(c,x-35,y+3,x+35,y+3,'#9a6545',2);
  poly(c,[x-29,y+1,x-23,y+15,x-12,y+21,x+12,y+21,x+23,y+15,x+29,y+1],'#251d22','#755443',1.4);
  c.fillStyle=gradient(c,x-41,y,x+40,y,[[0,'#543c33'],[.5,'#c48254'],[1,'#432e2b']]);c.fillRect(x-38,y+1,76,4);
  if(side>0)halo(c,x,y,95,'#bc68442f');
 }
 const vignette=c.createRadialGradient(507,259,140,507,259,590);
 vignette.addColorStop(0,'#10101400');vignette.addColorStop(1,'#080b11bf');
 c.fillStyle=vignette;c.fillRect(0,0,W,H);
}
function fire(c,t,still){
 for(const [x,off] of [[73,0],[943,2.8]]){
  const g=still?.5:.5+Math.sin(t*6+off)*.5;
  halo(c,x,332,98+g*11,'#e2743b38');
  for(let j=0;j<5;j++){const s=j-2,z=still?0:Math.sin(t*(5+j*.2)+j+off)*3;
   c.beginPath();c.moveTo(x+s*8-6,344);c.quadraticCurveTo(x+s*7-3,322+g*7,x+s*8+z,312+Math.abs(s)*8);
   c.quadraticCurveTo(x+s*8+3,325,x+s*8+7,344);c.fillStyle=j%2?'#d66e45aa':'#e99f61d4';c.fill();
  }
 }
}
function drawFighter(c,p,clock,active,reduced=false,portrait=null){
 const enemy=p.id==='marshal',xie=p.id==='xielin',flip=p.face||-1,col=enemy?'#703b38':xie?'#334252':'#2a5057',
       edge=enemy?'#e3ad75':xie?'#bcd7e7':'#c0d3b9',flat=enemy?'#34232a':xie?'#1b222d':'#1c3038';
 const cast=p.cast,sp=cast?clamp((clock-cast.at)/Math.max(1,cast.hit-cast.at)):0,
       live=cast&&clock>=cast.hit&&clock<cast.hit+8,run=p.walk&&!reduced&&!cast&&!p.hurt,
       wv=run?Math.sin(clock*.43):0, lean=p.dodging?13:live?12:p.hurt?-8:cast?-5*sp:0;
 const tall=enemy?1.06:xie?1:.96,bob=reduced?0:run?Math.abs(wv)*5:Math.sin((clock+(xie?0:33))*.11)*1.6;
 const ground=GROUND+(p.depth||0);
 ellipse(c,p.x,ground+6,41*tall,8,'#060910a8');ellipse(c,p.x+9,ground+6,31*tall,4,'#0d13199f');
 if(active){
  c.beginPath();c.ellipse(p.x,ground+8,38,9,0,.044,TAU);c.lineWidth=2;c.strokeStyle='#e9c490a8';c.stroke();
  poly(c,[p.x-5,ground-150,p.x+5,ground-150,p.x,ground-144],'#e5c190');
 }
 c.save();c.translate(p.x,ground-bob);c.scale(flip*tall,tall);
 if(p.down){c.rotate(.27*flip);c.scale(.88,.53);}
 const pil=p.down?-24:0;c.translate(0,pil);
 const knee=run?wv*19:10,foot=run?wv*29:17;
 c.lineCap='round';
 line(c,-10,-66,-11-knee*.55,-35,'#15212a',12);
 line(c,-11-knee*.55,-35,-12-foot*.6,-6,'#171b22',12);
 line(c,-16-foot*.6,-6,1-foot*.6,-6,'#1e2b33',8);
 line(c,12,-66,9+knee,-31,flat,14);
 line(c,9+knee,-31,6+foot,-5,col,10);
 line(c,5+foot,-4,18+foot,-4,'#29232a',7);
 const cloak=gradient(c,-36,-96,28,-34,[[0,flat],[.47,col],[1,'#141c24']]);
 const sweep=run?4+wv*5:p.dodging?16:1;
 poly(c,[-16+lean,-117,19+lean,-116,35+lean,-95,22,-72,25-sweep,-16,8,-24,-7,-15,-28-sweep,-18,-36-sweep,-38,-26,-91],cloak,edge,1);
 // Approved costumes are sampled inside the tactical silhouettes without altering originals.
 if(portrait?.complete&&portrait.naturalWidth===1024){
  c.save();c.clip();c.globalAlpha=.67;
  c.drawImage(portrait,...(xie?[151,522,729,849]:[262,677,566,703]),-42-sweep,-119,82+sweep,108);
  const shade=gradient(c,-39,-74,28,-74,[[0,'#11182180'],[.55,'#18202909'],[1,'#22364637']]);
  c.fillStyle=shade;c.fillRect(-50,-120,95,111);c.restore();
 }
 poly(c,[-28,-92,-27-sweep,-30,-12,-19,2,-57,14,-83,26+lean,-107,-9+lean,-115],portrait?'#2236414c':col,null);
 for(let q=0;q<4;q++){
  line(c,-23+q*12,-78,-24+q*12-sweep*.55,-25,q%2?'#121c25b0':'#abc4b450',q===1?1.5:1);
 }
 poly(c,[-14,-74,17,-77,21,-70,-18,-66],'#201b23','#b08c62',1);
 if(!xie&&!enemy){
  c.beginPath();c.moveTo(1,-101);c.quadraticCurveTo(-4,-90,12,-87);c.quadraticCurveTo(17,-92,12,-99);c.strokeStyle='#c49a68a5';c.lineWidth=1.5;c.stroke();
 }
 if(xie){
  poly(c,[-9+lean,-143,-21+lean,-136,-19+lean,-117,-24,-104,-34-sweep,-77,-29-sweep,-112,-26+lean,-140,-16+lean,-151],'#a2bdcbd1','#d5ecf4aa',1);
  line(c,-23+lean,-132,-28-sweep,-82,'#e4eef4a8',2);
 }
 const headX=lean+3;
 poly(c,[headX-14,-140,headX+8,-145,headX+16,-137,headX+15,-125,headX+9,-116,headX,-111,headX-10,-119,headX-15,-130],
     enemy?'#93675b':xie?'#8e8b8c':'#a08a7a','#46323a',1);
 if(portrait?.complete&&portrait.naturalWidth===1024){
  c.save();c.clip();c.globalAlpha=.86;
  c.drawImage(portrait,...(xie?[391,172,273,296]:[404,233,299,360]),headX-14,-144,33,36);
  c.restore();
 }
 poly(c,[headX-15,-132,headX-17,-145,headX-7,-151,headX+10,-151,headX+18,-143,headX+13,-136,headX+1,-143,headX-8,-135],
     enemy?'#28222b':xie?'#afc1d4':'#232830',edge,1);
 if(enemy){
  poly(c,[headX-15,-133,headX+17,-137,headX+15,-122,headX+7,-118,headX-13,-122],'#41393e','#98755e');
  line(c,headX+1,-132,headX+13,-132,'#e9bd825e',2);
  poly(c,[-39,-101,-35,-113,-18,-117,-7,-105,-18,-96],col,'#a07a55',1.5);
  poly(c,[14+lean,-114,31+lean,-114,40+lean,-99,33+lean,-91,18+lean,-97],'#624341','#bc905e',1.5);
 }else if(!xie){
  poly(c,[headX-7,-151,headX-8,-156,headX+6,-156,headX+9,-151],'#d3ded5','#f0e4ba');
  line(c,headX-7,-131,headX+13,-131,'#e9c184',1.4);
  line(c,headX+12,-130,headX+10,-116,'#c9aa74',.8);
 }else{
  ellipse(c,headX-17,-148,6,8,'#b4c6d9');
  line(c,headX-2,-132,headX+13,-134,'#382d36',1.15);
 }
 const handX=live?57:cast?11-25*sp:28,handY=live?-96:cast?-95-26*sp:-65;
 line(c,18+lean,-103,21+lean,-80,col,12);line(c,21+lean,-80,handX,handY,col,11);
 ellipse(c,handX,handY,4.6,5.4,enemy?'#a97867':'#c3aca3');
 if(xie||enemy){
  const bend=live?-5:cast?-35+sp*6:8,span=enemy?53:38;
  poly(c,[handX-5,handY+3,handX+span,handY+bend,handX+span+9,handY+bend-5,handX+span-9,handY+bend-9,handX-7,handY-2],
      '#dce3e4','#6e9fb2',.9);
  line(c,handX-2,handY-8,handX+2,handY+7,'#9f8064',3);
 }else{
  line(c,handX-7,handY+13,handX+15,handY-17,'#221c26',4);line(c,handX+15,handY-17,handX+18,handY-23,'#c09169',2.9);
 }
 c.restore();
}
function streak(c,x,y,a,face,palette){
 const radius=38+a*84;c.save();c.translate(x,y);c.scale(face,1);
 let g=gradient(c,-radius,-15,radius,12,[[0,'#ffffff00'],[.35,palette],[.65,'#fff0d9'],[1,'#ffffff00']]);
 c.strokeStyle=g;c.lineWidth=2+7*(1-a);c.beginPath();
 c.moveTo(-radius,-42);c.quadraticCurveTo(-7,-62,radius,-8);c.quadraticCurveTo(51,29,-radius*.12,27);
 c.stroke();c.restore();
}
function create(canvas){
 const stamp=document.createElement('canvas');stamp.width=W;stamp.height=H;paintHall(stamp.getContext('2d'));
 const c=canvas.getContext('2d',{alpha:false});
 const portraits={xielin:document.querySelector('#slot-x img'),peiyanqing:document.querySelector('#slot-p img')};
 for(const a of Object.values(portraits))a?.decode?.().catch(()=>{});
 const flake=Array.from({length:59},(_,i)=>({x:(i*151.73)%W,y:(i*81.7)%H,z:i%5}));
 function size(){
  const css=canvas.getBoundingClientRect(),dpr=Math.min(1.5,devicePixelRatio||1);
  const w=Math.max(1,Math.round(css.width*dpr)),h=Math.max(1,Math.round(css.height*dpr));
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
  c.setTransform(w/W,0,0,h/H,0,0);
 }
 function draw(s,fx,now,reduced=false){
  size();
  const secs=s.tick/60,foe=s.foe;
  c.drawImage(stamp,0,0);
  const hit=fx.findLast(a=>a.type==='hit'&&now-a.when<=55),crack=fx.findLast(a=>a.type==='break'&&now-a.when<=290);
  const finish=fx.findLast(a=>a.type==='hit'&&a.kind==='finish'&&a.broken&&now-a.when<=170);
  c.save();
  if(finish&&!reduced){const u=(now-finish.when)/170,k=(1-u)**2;c.translate(Math.cos(u*22)*k*4.1,Math.sin(u*22)*k*2.3);}
  else if(crack&&!reduced){const u=(now-crack.when)/290;c.translate(Math.sin(u*35)*(1-u)*5,Math.cos(u*42)*(1-u)*3);}
  fire(c,secs,reduced);
  if(foe.phase==='windup'){
   const age=clamp((s.tick-foe.phaseTick)/Math.max(1,foe.until-foe.phaseTick)),dx=foe.face*foe.range;
   c.fillStyle=gradient(c,foe.x,GROUND,foe.x+dx,GROUND,[[0,'#cf53431b'],[.4,'#ef695561'],[1,'#b04c3c37']]);
   c.fillRect(Math.min(foe.x,foe.x+dx),GROUND-4,Math.abs(dx),8);
   line(c,foe.x,GROUND+8,foe.x+dx,GROUND+8,'#f3896b',2);
   line(c,foe.x,GROUND+8,foe.x+dx*age,GROUND+8,'#fff0c4',3.1);
   for(let j=0;j<5;j++){
    const x=foe.x+dx*(j+.5)/5;
    poly(c,[x-3,GROUND-11,x+3,GROUND-11,x+5,GROUND-4,x-2,GROUND-4],'#ef9e6899');
   }
  }
  const e={id:'marshal',x:hit?.x??foe.x,face:foe.face,down:foe.hp<=0,
    hurt:foe.phase==='broken',walk:foe.phase==='march',
    cast:foe.phase==='windup'?{at:foe.phaseTick,hit:foe.until,end:foe.until+5}:null};
  const ordered=s.party.slice().sort((a,b)=>Number(a.id===s.turn)-Number(b.id===s.turn));
  for(const a of ordered){
   const q={...a,depth:a.id===s.turn?2:-13,walk:(s.turn===a.id&&s.axis)||(!a.cast&&s.turn!==a.id&&Math.abs(a.x-e.x)>170)};
   if(hit?.id===a.id){q.x=hit.from;q.face=hit.face;}
   drawFighter(c,q,hit?.id===a.id?hit.tick:s.tick,s.turn===a.id,reduced,portraits[a.id]);
  }
  drawFighter(c,e,hit?.tick??s.tick,false,reduced);
  if(foe.phase==='broken'&&foe.hp>0){
   for(let j=0;j<4;j++){
    const x=foe.x+(j-1.5)*12,y=GROUND-167+(reduced?0:Math.sin(secs*6+j)*3);
    poly(c,[x,y-3,x+4,y,x,y+3,x-4,y],'#f2c69b','#72404d',.5);
   }
  }
  for(const f of fx){
   const dt=now-f.when,u=clamp(dt/420);if(u>=1||dt<0)continue;
   if(['hit','enemySwing','interrupt'].includes(f.type)){
    c.globalAlpha=(1-u)*(f.type==='enemySwing'?.68:1);
    streak(c,f.x,GROUND-94,u,f.face??1,f.type==='enemySwing'?'#b46355':f.id==='xielin'?'#b7dfef':'#e6a77d');
    for(let j=0;j<6;j++){
     const a=j*1.19+f.tick*.25,p=3+u*(13+j*4),x=f.x+Math.cos(a)*p,y=GROUND-91+Math.sin(a)*p-u*22;
     poly(c,[x,y,x+1.8,y+3,x-3.4,y-1],'#fbdfad');
    }
   }
   if(['hit','hurt','rime'].includes(f.type)){
    const dir=f.type==='hurt'?'#fac4b0':f.broken?'#ffe0a4':'#e0ecf1';
    c.globalAlpha=1-u;c.fillStyle=dir;c.textAlign='center';c.font=f.broken?'bold 21px sans-serif':'bold 16px sans-serif';
    c.fillText(String(f.damage),f.x+Math.sin(f.seq)*12,GROUND-115-u*37);
   }
   c.globalAlpha=1;
  }
  if(crack){const q=1-(now-crack.when)/290;c.globalAlpha=q*.86;halo(c,foe.x,GROUND-97,152,'#ffc686b1');c.globalAlpha=1;}
  c.restore();
  if(!reduced){
   for(const p of flake){
    const x=(p.x+secs*(17+p.z*5))%W,y=(p.y+secs*(16+p.z*4))%(H-17);
    ellipse(c,x,y,.8+p.z*.27,1+p.z*.29,p.z%2?'#c6dfeb53':'#d4c5b83d');
   }
  }
 }
 return {draw};
}
window.JinxArena=Object.freeze({create});
})();
