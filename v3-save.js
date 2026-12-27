/* v3 does not mutate the v2 key. Same validated save fields, new independent slot. */
((root,build)=>{
 if(typeof module==='object'&&module.exports)module.exports=build(require('./v2-data.js'));
 else root.JinxV3Save=build(root.JinxV2);
})(globalThis,D=>{
'use strict';
const KEY='jinxueling.story.v3.slot01';
const read=(store,key)=>{
 try{const x=store?.getItem(key);return x?D.clean(JSON.parse(x)):null;}catch{return null;}
};
function write(store,state){
 const checked=D.clean(state);
 try{if(!store||!checked)return false;store.setItem(KEY,JSON.stringify(checked));return true;}catch{return false;}
}
function open(store){
 const current=read(store,KEY);if(current)return {state:current,source:'v3'};
 const past=read(store,D.SAVE_KEY);
 if(past){write(store,past);return {state:past,source:'v2 copy'};}
 return {state:D.blank(),source:'new'};
}
return Object.freeze({KEY,open,write});
});
