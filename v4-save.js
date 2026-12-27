/* 烬雪令 P0: append-free idempotent round settlement and a persistent dossier. */
((root,build)=>{
 if(typeof module==='object'&&module.exports)module.exports=build(require('./v2-data.js'));
 else root.JinxV4Save=build(root.JinxV2);
})(globalThis,D=>{
'use strict';
const KEY='jinxueling.story.v4.slot01', LEGACY='jinxueling.story.v3.slot01',SCHEMA=4, UNIT='centi-100';
const ID='forged-memorial',LABEL='弑君伪折 · 三城押印';
const safe=x=>Number.isSafeInteger(x)&&x>=0?x:0;
const dossier=z=>({id:ID,label:LABEL,via:z});
function shell(story,d=null){
 return {schema:SCHEMA,unit:UNIT,story:story||D.blank(),dossier:{memorial:d},runs:{issued:0,settled:0},tutorial:{field:false}};
}
function clean(x){
 if(!x||typeof x!=='object'||x.schema!==SCHEMA||x.unit!==UNIT)return null;
 const story=D.clean(x.story);if(!story)return null;
 const record=x.dossier?.memorial;
 const y=shell(story,record?.id===ID?dossier(record?.via==='v4 result'?'v4 result':'legacy victory'):null);
 y.runs.issued=safe(x.runs?.issued);y.runs.settled=Math.min(y.runs.issued,safe(x.runs?.settled));
 y.tutorial.field=x.tutorial?.field===true;
 return y;
}
function migrate(raw){
 const story=D.clean(raw);if(!story)return null;
 // The single canonical encounter in v2/v3 always returned this fixed document on any win.
 // Recover it even if the old UI replaced that win's receipt with a newer loss.
 const has=(story.lastBattle?.won&&story.lastBattle.evidence?.id===ID)||story.victories>0;
 return shell(story,has?dossier('legacy victory'):null);
}
const raw=(s,k)=>{try{return s?.getItem(k)||null;}catch{return null;}};
const parse=s=>{try{return s?JSON.parse(s):null;}catch{return null;}};
const read=(s,k)=>parse(raw(s,k));
function write(store,state,{replaceInvalid=false}={}){
 const x=clean(state);
 try{
  if(!store||!x)return false;
  const previous=store.getItem(KEY);
  if(previous&&!clean(parse(previous))&&!replaceInvalid)return false;
  store.setItem(KEY,JSON.stringify(x));return true;
 }catch{return false;}
}
function open(store){
 const former=raw(store,KEY), current=clean(parse(former));
 if(current)return {state:current,source:'v4',writable:true};
 for(const [key,source] of [[LEGACY,'v3 copy'],[D.SAVE_KEY,'v2 copy']]){
  const older=migrate(read(store,key));
  if(older){const writable=!former&&write(store,older);return {state:older,source,writable};}
 }
 return {state:shell(),source:'new',writable:!former};
}
function begin(state){
 const s=clean(state);if(!s||s.runs.issued===Number.MAX_SAFE_INTEGER)return null;
 s.runs.issued++;
 return {state:s,round:s.runs.issued};
}
function settle(state,round,result){
 const s=clean(state);
 if(!s||!Number.isSafeInteger(round)||round<1||round!==s.runs.issued||round<=s.runs.settled)return null;
 const ticks=result?.ticks??result?.tick;
 if(typeof result?.won!=='boolean'||!Number.isSafeInteger(ticks)||ticks<0)return null;
 const t=D.receipt(s.story,result);if(!t)return null;
 s.story=t.state;s.runs.settled=round;
 if(t.record.won&&t.record.evidence?.id===ID&&!s.dossier.memorial)s.dossier.memorial=dossier('v4 result');
 return {state:s,record:t.record,reward:t.reward};
}
function forChamber(state){
 const s=clean(state);if(!s)return null;
 const last=s.story.lastBattle,doc=s.dossier.memorial;
 if(!doc)return last;
 return {...last,won:true,outcome:'won',evidence:{id:doc.id,label:doc.label},attempt:last};
}
const unpack=x=>clean(x)||migrate(x);
return Object.freeze({KEY,LEGACY,UNIT,open,write,clean,unpack,begin,settle,forChamber});
});
