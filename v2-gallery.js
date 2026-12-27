(()=>{
'use strict';
const D=window.JinxV2, I=window.JINX_V2_FILE_INDEX?.info||{}, $=id=>document.getElementById(id);
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
const gallery=$('gallery'),viewer=$('art-view'),list=$('art-notebooks');
let focus=null;
function open(piece,b){
 const src=D.assets.path(piece.path),r=I[piece.path];if(!src||!r)return;
 focus=b;
 $('view-title').textContent=piece.label;
 $('view-info').textContent=r.width+' × '+r.height+' · '+(piece.alpha?'透明绘件':'全幅画件');
 const mat=$('view-mat');mat.classList.toggle('alpha',piece.alpha);
 const img=make('img');img.alt=piece.label;img.src=src;mat.replaceChildren(img);
 viewer.dataset.mat=gallery.dataset.mat||'dark';viewer.showModal();$('view-close').focus({preventScroll:true});
}
$('view-close').addEventListener('click',()=>viewer.close());
viewer.addEventListener('close',()=>{if(focus?.isConnected)focus.focus({preventScroll:true});});
for(const b of gallery.querySelectorAll('[data-mat]')){
 b.addEventListener('click',()=>{
  gallery.dataset.mat=b.dataset.mat;
  for(const k of gallery.querySelectorAll('button[data-mat]'))k.setAttribute('aria-pressed',String(k===b));
 });
}
let present=0;
for(const s of D.gallery){
 const root=make('section','art-section'),h=make('header'),wrap=make('div','art-grid');
 wrap.dataset.n=s.items.length;
 h.append(make('h2','',s.title),make('small','',s.small));root.append(h,wrap);
 for(const p of s.items){
  const src=D.assets.path(p.path), meta=I[p.path],b=make('button','art-card');b.type='button';
  b.dataset.asset=p.path;b.setAttribute('aria-label',p.label);
  const frame=make('span','art-mat'+(p.alpha?' alpha':'')),foot=make('span','art-info');
  foot.append(make('strong','',p.label),make('small','',src?meta.width+' × '+meta.height:'待收录'));
  if(src){
   present++;
   const img=make('img');img.alt='';img.decoding='async';img.loading='lazy';img.src=src;
   img.addEventListener('error',()=>{frame.replaceChildren(make('span','','画件暂不可阅'));b.disabled=true;},{once:true});
   frame.append(img);b.addEventListener('click',()=>open(p,b));
  }else{frame.textContent='画件待收录';b.disabled=true;}
  b.append(frame,foot);wrap.append(b);
 }
 list.append(root);
}
$('catalog-count').textContent='已收录 '+present+' / '+D.assetEntries.length+' 件 · 点开图档可查看原画';
})();
