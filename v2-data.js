/* 烬雪令 v2 · local roster, assets and free-edict save. No runtime imports. */
((root,factory)=>{
 const x=factory();if(typeof module==='object'&&module.exports)module.exports=x;else root.JinxV2=x;
})(globalThis,()=>{
'use strict';
const SAVE_KEY='jinxueling.story.v2.slot01', VERSION=2, MAX=9999, FIRST=20;
const cast=[
 ['xielin','01','谢凛','雪刃','影卫首领','行刺','杯中酒未温，玄衣已经过了三道宫门。'],
 ['lizheng','02','厉峥','赤枭','九门漕主','歼灭','他守着九门水路，只把暗账交给你看。'],
 ['peiyanqing','03','裴砚清','朱笔','大理寺少卿','特攻','这份供词他能写十二遍，只有一遍会在灯下交给你。'],
 ['shenweixue','04','沈微雪','玉蝉','教坊暗桩','名录','唱过一阕南调的人，从此在京城换了一个名字。'],
 ['huozhenbei','05','霍镇北','玄甲','镇北都督','护盾','戴甲在外，卸甲方入内殿。北疆的奏报从不假手。'],
 ['wuming','06','无名','先生','皇陵暗线','名录','名录上只缺他一行；皇陵灯下所有旧事都有他的笔迹。']
].map(([id,no,name,title,station,role,story])=>Object.freeze({
 id,no,name,title,station,role,story,portrait:'./01_角色设定图/'+no+'_'+name+'_'+title+'_常态定妆_'+(id==='wuming'?'v2':'v1')+'.png'
}));
const people=Object.freeze(Object.fromEntries(cast.map(x=>[x.id,x]))), battleRoster=Object.freeze(['xielin','peiyanqing','lizheng','huozhenbei']);
const styleList=[
 {id:'xielin_bloodsnow',actor:'xielin',name:'血衣缚雪',art:'media/gacha/card_6star_xielin_bloodsnow.png',line:'北门封死之前，他把唯一的退路画在了你的袖上。',title:'雪刃断魂'},
 {id:'peiyanqing_brokenchain',actor:'peiyanqing',name:'断链失控',art:'media/gacha/card_6star_peiyanqing_brokenchain.png',line:'他没递供词，先把另一份抄本放上了案。',title:'朱笔定罪'},
 {id:'wuming_unveiled',actor:'wuming',name:'掀纱绝世真容',art:'media/gacha/card_6star_wuming_unveiled.png',line:'帷纱落在案上。缠指的冰蚕银丝没有收起，暗金镂空镇魂骨铃只响了一次。'}
].map(Object.freeze);
const styles=Object.freeze(Object.fromEntries(styleList.map(x=>[x.id,x]))), forActor=Object.freeze(Object.fromEntries(styleList.map(x=>[x.actor,x])));
const stage='media/art/stage_zhumen_snow.png', coverNames={screen:'朱漆屏风',lantern:'覆雪青石宫灯',desk:'玄铁暗阁案几'};
const poses={idle:'待机 / 探身',cover:'入掩体',atk:'交火',hurt:'受击',windup:'红光蓄力',broken:'破防'};
const item=(path,label,alpha=false)=>Object.freeze({path,label,alpha});
const gallery=[
 {title:'朱门 · 战场',small:'雪地与战术掩体',items:[item(stage,'朱门雪夜 · 全景'),...Object.entries(coverNames).map(([k,n])=>item('media/art/cover_'+k+'.png',n,true))]},
 ...battleRoster.map(id=>({title:people[id].name+' · '+people[id].role,small:'玄衣小队',items:['idle','cover','atk','hurt'].map(p=>item('media/sprites/'+id+'_'+p+'.png',poses[p],true))})),
 {title:'镇门 · 对阵',small:'敌方小队',items:[...['idle','atk','hurt'].map(p=>item('media/sprites/enemy_guard_'+p+'.png','暗卫 · '+poses[p],true)),...['idle','atk','windup','broken'].map(p=>item('media/sprites/enemy_marshal_'+p+'.png','都尉 · '+poses[p],true))]},
 {title:'玄衣 · 敕令',small:'卡背与六星风格',items:[item('media/gacha/edict_card_back.png','敕令卡背'),...styleList.map(a=>item(a.art,people[a.actor].name+' · '+a.name))]}
].map(x=>Object.freeze({...x,items:Object.freeze(x.items)}));
const assetEntries=Object.freeze(gallery.flatMap(x=>x.items));
const movieIds=new Set([...battleRoster,'wuming']);
function mediaMove(id){return movieIds.has(id)?'./media/flow/ult_'+id+'.mp4':'';}
function voicePath(id,cue){return ['xielin','peiyanqing','wuming'].includes(id)&&['gacha','ult','chamber'].includes(cue)?'./media/voice/voice_'+id+'_'+cue+'.mp3':'';}
const moviePaths=Object.freeze(['media/flow/gacha_6star_reveal.mp4',...[...movieIds].map(id=>mediaMove(id).slice(2))]);
const voicePaths=Object.freeze(['xielin','peiyanqing','wuming'].flatMap(id=>['gacha','ult','chamber'].map(cue=>voicePath(id,cue).slice(2))));
const keyPath=s=>typeof s==='string'?s.replace(/^\.\//,''):'';
const recordNames=new Set(['won','defeated','timeout','escaped']);
const evidence=()=>({id:'forged-memorial',label:'弑君伪折 · 三城押印'});
function int(x,lo=0,hi=MAX){
 return Number.isFinite(x)?Math.max(lo,Math.min(hi,Math.trunc(x))):lo;
}
function seed(x){return (Number.isInteger(x)?x>>>0:0)||1837510479;}
function randomSeed(){return seed(Math.floor(Math.random()*4294967296));}
function blank(rng=randomSeed()){
 return {version:VERSION,rng:seed(rng),edicts:FIRST,pity:0,drawn:0,cast:{},rare:{},equipped:{},formation:[...battleRoster],
         victories:0,lastBattle:null,lastDraw:[],sound:true};
}
function record(x){
 if(!x||typeof x!=='object')return null;
 const won=x.won===true,outcome=won?'won':recordNames.has(x.outcome)&&x.outcome!=='won'?x.outcome:'defeated';
 return {won,outcome,ticks:int(x.ticks??x.tick,0,360000),breaks:int(x.breaks),evidence:won&&x.evidence?evidence():null};
}
function clean(x){
 if(!x||typeof x!=='object'||x.version!==VERSION)return null;
 const s=blank(x.rng);s.edicts=int(x.edicts);s.pity=int(x.pity,0,9);s.drawn=int(x.drawn);s.victories=int(x.victories);s.sound=x.sound===true;
 for(const k of Object.keys(people)){const n=int(x.cast?.[k]);if(n)s.cast[k]=n;}
 for(const k of Object.keys(styles)){
  const n=int(x.rare?.[k]);
  if(n){s.rare[k]=n;const a=styles[k].actor;if(x.equipped?.[a]===k)s.equipped[a]=k;}
 }
 const order=Array.isArray(x.formation)?[...new Set(x.formation.filter(k=>battleRoster.includes(k)))]:[];
 if(order.length===battleRoster.length)s.formation=order;
 const trail=Array.isArray(x.lastDraw)?x.lastDraw.slice(0,10):[];
 s.lastDraw=trail.flatMap(x=>{
  if(x&&x.rank===6&&Object.hasOwn(styles,x.id)&&s.rare[x.id])return [{rank:6,id:x.id}];
  if(x&&x.rank===4&&Object.hasOwn(people,x.id)&&s.cast[x.id])return [{rank:4,id:x.id}];
  return [];
 });
 s.lastBattle=record(x.lastBattle);return s;
}
function next(n){n^=n<<13;n^=n>>>17;n^=n<<5;return seed(n);}
function draw(prev,count){
 if(count!==1&&count!==10)return null;
 const s=clean(prev);if(!s||s.edicts<count)return null;
 const take=()=>{s.rng=next(s.rng);return s.rng/4294967296;},out=[];
 s.edicts-=count;
 for(let k=0;k<count;k++){
  const roll=take(),rare=s.pity>=9||roll<.08;
  if(rare){
   const unowned=styleList.filter(x=>!s.rare[x.id]),pool=unowned.length?unowned:styleList;
   const v=pool[Math.floor(take()*pool.length)],was=s.rare[v.id]||0;s.rare[v.id]=Math.min(MAX,was+1);
   if(!was)s.equipped[v.actor]=v.id;
   out.push({rank:6,id:v.id});s.pity=0;
  }else{
   const a=cast[Math.floor(take()*cast.length)];s.cast[a.id]=Math.min(MAX,(s.cast[a.id]||0)+1);
   out.push({rank:4,id:a.id});s.pity++;
  }
 }
 s.drawn=Math.min(MAX,s.drawn+count);s.lastDraw=out;
 return {state:s,items:out,rare:out.filter(d=>d.rank===6)};
}
function equip(prev,id,variant){
 const s=clean(prev);if(!s||!Object.hasOwn(people,id))return null;
 if(variant==='normal'){delete s.equipped[id];return s;}
 if(!Object.hasOwn(styles,variant)||styles[variant].actor!==id||!s.rare[variant])return null;
 s.equipped[id]=variant;return s;
}
function swapFormation(prev,left,right){
 const s=clean(prev); if(!s||left<0||right<0||left>=4||right>=4||left===right)return null;
 const a=s.formation;[a[left],a[right]]=[a[right],a[left]];return s;
}
function looks(s){return Object.fromEntries(styleList.filter(x=>s.rare[x.id]>0).map(x=>[x.actor,x.id]));}
function receipt(prev,result){
 const s=clean(prev),r=record(result);if(!s||!r)return null;
 let reward=0;if(r.won){reward=s.victories?1:10;s.victories=Math.min(MAX,s.victories+1);s.edicts=Math.min(MAX,s.edicts+reward);}
 s.lastBattle=r;return {state:s,record:r,reward};
}
function load(storage){
 try{const v=storage?.getItem(SAVE_KEY);if(v){const s=clean(JSON.parse(v));if(s)return s;}}catch{}
 return blank();
}
function save(storage,s){try{if(!storage)return false;storage.setItem(SAVE_KEY,JSON.stringify(s));return true;}catch{return false;}}
const listed=globalThis.JINX_V2_FILE_INDEX||{};
const files=new Set(Array.isArray(listed.files)?listed.files:[]);
const assets=Object.freeze({has:s=>files.has(keyPath(s)),path:s=>files.has(keyPath(s))?'./'+keyPath(s):'',stage,entries:assetEntries,sourceCount:files.size,revision:listed.revision||'待登记'});
return Object.freeze({SAVE_KEY,VERSION,cast:Object.freeze(cast),people,battleRoster,styles,styleList:Object.freeze(styleList),forActor,
 gallery:Object.freeze(gallery),assetEntries,moviePaths,voicePaths,movie:mediaMove,voice:voicePath,assets,blank,clean,draw,equip,swapFormation,looks,receipt,load,save});
});
