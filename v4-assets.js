/* No file:// fetch. The user's generated inventory owns availability; v4 only reads it. */
(()=>{
'use strict';
const old=window.JinxV3Assets,D=window.JinxV2,i=window.JINX_V4_FILE_INDEX;
const normal=x=>typeof x==='string'?x.replace(/^\.\//,''):'';
const list=Array.isArray(i?.files)?i.files:[],set=new Set(list.map(normal));
const has=x=>set.has(normal(x))||old.has(x),path=x=>has(x)?'./'+normal(x):'';
const meta=x=>i?.info?.[normal(x)]||window.JINX_V3_FILE_INDEX?.info?.[normal(x)]||null;
const files=Object.freeze([...new Set([...(window.JINX_V3_FILE_INDEX?.files||[]),...list].map(normal))].filter(Boolean).sort());
const portrait=(id,{styleId}={})=>{
 const s=D.styles[styleId],a=D.people[id];
 return s?.actor===id&&path(s.art)||a?.portrait||D.people.xielin.portrait;
};
const sprite=(id,pose)=>{
 for(const name of ['media/sprites/v4/'+id+'_'+pose+'.png','media/sprites/'+id+'_'+pose+'_v4.png','media/sprites/'+id+'_v4_'+pose+'.png']){
  const src=path(name);if(src)return src;
 }
 return path('media/sprites/'+id+'_'+pose+'.png');
};
window.JinxV4Assets=Object.freeze({...old,has,path,meta,files,portrait,sprite,knownCount:files.length});
})();
