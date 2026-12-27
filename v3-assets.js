/* 烬雪令 v3 · explicit local media catalogue (no browser filesystem permissions). */
((root,factory)=>{
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./v2-data.js'),null);
 else root.JinxV3Assets=factory(root.JinxV2,root.JINX_V3_FILE_INDEX);
})(globalThis,(D,index)=>{
'use strict';
const normal=x=>typeof x==='string'?x.replace(/^\.\//,''):'';
const stage='media/art/stage_25d_courtyard.png';
const backdrop='media/art/stage_zhumen_snow.png';
const stageParts=Object.freeze([stage,'media/art/stage_25d_foreground.png','media/art/stage_25d_rail.png']);
const boss=Object.freeze(['idle','windup','broken'].reduce((o,k)=>(o[k]='media/sprites/boss_giant_'+k+'.png',o),{}));
const supporters=Object.freeze(['wuming']);
const ids=new Set([...D.battleRoster,...supporters]);
const known=new Set((index?.files||[]).map(normal));
const has=x=>index?known.has(normal(x)):D.assets.has(x);
const path=x=>has(x)?'./'+normal(x):'';
const portrait=(id,{styleId}={})=>{
 const s=D.styles[styleId],a=D.people[id];
 return s?.actor===id&&path(s.art)||a?.portrait||D.people.xielin.portrait;
};
const movie=id=>ids.has(id)?'./media/flow/ult_'+id+'.mp4':'';
const voice=(id,cue)=>{
 if(!Object.hasOwn(D.people,id)||!['gacha','ult','chamber'].includes(cue))return '';
 return './media/voice/voice_'+id+'_'+cue+'.mp3';
};
const reveal='./media/flow/gacha_6star_reveal.mp4';
const allExpected=Object.freeze([...new Set([
 ...D.assetEntries.map(x=>x.path),...D.cast.map(x=>normal(x.portrait)),
 '01_角色设定图/06_无名_先生_常态定妆_v1.png',
 ...stageParts,...Object.values(boss),...['idle','cover','atk','hurt'].map(s=>'media/sprites/wuming_'+s+'.png'),
 'media/art/boss_giant_avatar.png',
 ...[reveal,...[...ids].map(movie)].map(normal),
 ...D.cast.flatMap(a=>['gacha','ult','chamber'].map(k=>normal(voice(a.id,k)))),
 ...['xielin','peiyanqing'].flatMap(id=>['chamber_16plus.png','idle.mp4','react.mp4'].map(x=>'media/chamber/'+id+'_'+x))
])]);
return Object.freeze({stage,backdrop,stageParts,boss,supporters,allExpected,has,path,portrait,movie,voice,reveal,knownCount:known.size,
 v3CoreReady:()=>has(stage)&&Object.values(boss).every(has)});
});
