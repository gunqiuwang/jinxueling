/* P0 inventory-backed catalogue: only read assets, never write the catalogue source. */
(()=>{
'use strict';
const A=window.JinxV4Assets,D=window.JinxV2,$=x=>document.getElementById(x),list=$('art-notebooks'),g=$('gallery'),view=$('art-view');
const N=(tag,cl,content)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(content)e.textContent=content;return e;};
const names=new Map(D.gallery.flatMap(g=>g.items.map(x=>[x.path,x.label])));
const stage='media/art/stage_25d_courtyard.png',label=(p)=>{
 if(names.has(p))return names.get(p);
 if(p===stage)return '斜俯视 · 朱门新广场';
 if(p.includes('/boss_giant_')){
  const id=p.match(/_(idle|windup|broken)\./)?.[1];return '巨将 · '+({idle:'驻立',windup:'蓄力',broken:'破防'}[id]||'战场姿态');
 }
 return p.split('/').at(-1);
};
const kind=p=>p.endsWith('.mp4')?'video':p.endsWith('.mp3')?'audio':/\.(png|webp|jpg|jpeg)$/i.test(p)?'image':'unknown';
const groups=[
 ['战场与掩体','完整图件，原尺寸可查',p=>p.startsWith('media/art/')],
 ['战斗精灵与巨将','真正 Alpha 与脚点检查',p=>p.startsWith('media/sprites/')],
 ['敕令与卡面','保留已批准素材',p=>p.startsWith('media/gacha/')],
 ['定妆','保留新旧批准形象',p=>p.startsWith('01_角色设定图/')],
 ['电影','点击后加载，不预播',p=>p.startsWith('media/flow/')],
 ['暖阁','原素材，禁自动播放',p=>p.startsWith('media/chamber/')],
 ['配音','未批准的暖阁草稿仅列文件',p=>p.startsWith('media/voice/')]
];
const allowed=(p,k)=>k==='video'?(/^media\/(?:flow|chamber)\/.+\.mp4$/i.test(p)):k!=='audio'||/^media\/voice\/voice_(?:xielin|peiyanqing|wuming)_(?:gacha|ult)\.mp3$/.test(p);
let from=null;
function place(p,b){
 if(!A.has(p))return;
 from=b;const meta=A.meta(p),k=kind(p),m=$('view-mat');
 $('view-title').textContent=label(p);
 $('view-info').textContent=p+(meta?.width?' · '+meta.width+' × '+meta.height:'')+(meta?.bytes?' · '+Math.round(meta.bytes/1024)+' KiB':'');
 m.classList.toggle('alpha',!!meta?.alpha);m.classList.toggle('audio-preview',k==='audio');m.replaceChildren();
 if(!allowed(p,k))m.append(N('p','','本文件仅作库存核对，未批准播放。'));
 else if(k==='image'){
  const im=N('img');im.alt=label(p);im.src=A.path(p);m.append(im);
 }else if(k==='video'||k==='audio'){
  const el=N(k,'catalogue-media');el.preload='metadata';el.controls=true;el.src=A.path(p);
  if(k==='video'){el.playsInline=true;el.muted=true;}
  m.append(el);
 }else m.append(N('p','','仅提供文件名。'));
 view.dataset.mat=g.dataset.mat||'dark';view.showModal();$('view-close').focus({preventScroll:true});
}
$('view-close').addEventListener('click',()=>view.close());
view.addEventListener('close',()=>{$('view-mat').replaceChildren();if(from?.isConnected)from.focus({preventScroll:true});});
for(const b of g.querySelectorAll('button[data-mat]'))b.addEventListener('click',()=>{
 g.dataset.mat=b.dataset.mat;for(const x of g.querySelectorAll('button[data-mat]'))x.setAttribute('aria-pressed',String(x===b));
});
let count=0;
const draw=(title,sub,arr)=>{
 if(!arr.length)return;
 const s=N('section','art-section'),h=N('header'),deck=N('div','art-grid');
 h.append(N('h2','',title),N('small','',sub));s.append(h,deck);list.append(s);
 for(const p of arr){
  const k=kind(p),m=A.meta(p),b=N('button','art-card');b.type='button';b.dataset.asset=p;b.dataset.type=k;b.setAttribute('aria-label',label(p));
  const frame=N('span','art-mat'+(m?.alpha?' alpha':'')),foot=N('span','art-info');
  if(k==='image'){const im=N('img');im.alt='';im.decoding='async';im.loading='lazy';im.src=A.path(p);frame.append(im);}
  else frame.append(N('span','',k==='video'?'影片 · 点开查看':k==='audio'?(allowed(p,k)?'配音 · 点开查看':'草稿 · 仅文件'):'已登记'));
  foot.append(N('strong','',label(p)),N('small','',m?.width?m.width+' × '+m.height:k==='video'?'MP4':k==='audio'?'MP3':'本地'));
  b.append(frame,foot);b.addEventListener('click',()=>place(p,b));deck.append(b);count++;
 }
};
const marked=new Set();
for(const [title,sub,inGroup] of groups){
 const items=A.files.filter(p=>!marked.has(p)&&inGroup(p));for(const p of items)marked.add(p);
 draw(title,sub,items);
}
draw('其他','登记资源',A.files.filter(p=>!marked.has(p)));
$('catalog-count').textContent='当前本地清单 '+count+' 件 · 不预加载音影片';
})();
