import {reference} from "./data.js";
import {partyScenes} from "./party-scenes.js";
import {cityScenes} from "./city-scenes.js";
import {affinity} from "./affinity.js";

const scenes={...partyScenes,...cityScenes};
const choices=new Map(reference.choices.map(c=>[c.name.split("（")[0],new Map(c.ranks)]));
const aliases={三岛:"三岛由辉",明智:"明智吾郎",织田:"织田信也",信念协助者:"芳泽霞"};
const pattern=new RegExp("("+[...Object.keys(scenes),...Object.keys(aliases)].join("|")+")\\s*→\\s*(MAX|\\d+(?:\\.\\d+)?)","g");
const errands={
  武见妙:"回诊所追问旧案，确认委托目标",
  岩井宗久:"到店里打听威胁岩井的人，登记委托",
  御船千早:"到占卜摊了解团体的内幕，登记委托",
  大宅一子:"去酒吧了解上司的干涉，登记委托",
  东乡一二三:"到教堂听她谈母亲的安排，登记委托",
  川上贞代:"上学时留意办公室前的对话，确认委托目标"
};
const outings=[
  ["高卷杏","井之头公园","在公园散步，选 3，约 ♪3"],
  ["高卷杏","涩谷","去涩谷吃甜点，选 1，约 ♪3"],
  ["高卷杏","原宿","逛原宿看偶像周边，选 1，约 ♪2"],
  ["坂本龙司","市谷","和龙司钓鱼，选 1、任意、2。龙司约 ♪2、0、♪2，川上最后约 ♪2"],
  ["坂本龙司","","一起锻炼，基础约 ♪2"],
  ["东乡一二三","井之头公园","去公园寻找将棋灵感，选 2，约 ♪3"],
  ["东乡一二三","神保町","陪她去旧书街找书，选 1，约 ♪3"],
  ["芳泽霞","品川","参观水族馆，选 1、3，各约 ♪3"],
  ["明智吾郎","品川","逛水族馆，选 1、任意、1、2。第1、4问加明智好感，第3问加大宅好感，具体音符未核实"],
  ["川上贞代","","用店内电话指名，利用本次见面补好感，具体音符未核实"],
  ["御船千早","","去新宿占卜摊见面补好感，具体音符未核实"]
];

export function encounters(text){
  const events=[];
  for(const [,raw,target] of text.matchAll(pattern)){
    events.push({name:aliases[raw]??raw,rank:target==="MAX"?"10":target});
  }
  if(text.includes("普通出游")){
    const outing=outings.find(([name,place])=>text.includes(name)&&text.includes(place));
    if(outing)events.push({name:outing[0],rank:"outing",outing:outing[2]});
  }
  for(const [trigger,name,scene] of [
    ["初见千早","御船千早","去新宿体验占卜，开始解锁流程"],
    ["再访千早","御船千早","带十万日元购买石头，之后还要回访"],
    ["回访千早","御船千早","接受占卜摊的委托，完成后再来建立关系"],
    ["启动川上前置","川上贞代","找三岛参加女仆活动，之后去学校找川上"],
    ["完成惣治郎的升阶委托","佐仓惣治郎","和双叶处理家庭委托，之后再回店里升阶"],
    ["去涩谷站前找吉田","吉田寅之助","打工两次后去听演讲，和吉田交谈"]
  ])if(text.includes(trigger))events.push({name,rank:"setup",setup:scene});
  return events;
}

function title(rank){
  if(rank==="setup")return "前置事件";
  if(rank==="outing")return "普通出游";
  if(rank.endsWith(".1"))return "Rank "+parseInt(rank)+" 后的委托";
  if(rank==="1")return "建立关系";
  return (Number(rank)-1)+" → "+(rank==="10"?"MAX":rank);
}

export function eventInfo({name,rank,outing,setup}){
  if(rank==="setup")return {scene:setup,note:"这一步只推进条件，不按好感音符判断是否完成。"};
  const scene=rank==="outing"?outing:rank.endsWith(".1")?errands[name]:scenes[name][Number(rank)-1];
  if(outing)return {scene,note:"只补好感，结束后等级不变。下次见面前查看 UP。"};
  if(name==="吉田寅之助"||name==="三岛由辉")return {scene,note:name==="三岛由辉"?"靠完成委托推进，回答不影响升阶。":"按演讲事件推进，回答不影响升阶。"};
  if(rank==="10")return {scene,note:"满级后无需再补好感。"};
  if(name==="明智吾郎"&&rank==="9")return {scene,note:"剧情自动推进。"};
  if(rank==="1")return {scene,note:"本次目标是解锁 COOP，结束后确认 Rank 1。"};
  if(name==="芳泽霞"&&rank==="9")return {scene,note:"友情线在关系提问时选继续做朋友。不同资料的问序不一致，暂不标逐问音符。"};
  const seq=choices.get(name)?.get(rank);
  const pair=affinity[name]?.[rank];
  const note=rank.endsWith(".1")?"这是委托前置，等级暂不变。":rank==="9"?"按友情线列出。关系分支以当天提示为准。":"";
  return {scene,note,seq,pair};
}

const notes=s=>[...s].map(v=>v==="0"?"0":"♪"+v).join(" · ");
export function eventCard(event,make,displayName){
  const {name,rank}=event;
  const card=make("section","encounter");
  const info=make("div","event-info");
  const detail=make("details","event-switch");
  detail.append(make("summary","","对比面具加成 · 核对其他等级"));
  const select=make("select");
  select.setAttribute("aria-label",displayName+"实际遇到的事件");
  const ranks=Array.from({length:10},(_,i)=>String(i+1));
  if(errands[name])ranks.splice(name==="川上贞代"?8:7,0,name==="川上贞代"?"8.1":"7.1");
  if(event.outing||event.setup)ranks.unshift(rank);
  for(const r of ranks){
    const option=make("option","",title(r)+(r===rank?"（计划）":""));
    option.value=r;
    select.append(option);
  }
  select.value=rank;
  const comparison=make("div","event-compare");
  function update(){
    const target=select.value;
    const {scene,note,seq,pair}=eventInfo({name,setup:event.setup,rank:target,outing:target==="outing"?event.outing:null});
    info.replaceChildren(make("strong","",displayName+" · "+title(target)),make("div","",scene));
    comparison.replaceChildren();
    if(seq)info.append(make("div","event-choice","选项　"+seq));
    if(pair){
      info.append(make("div","event-score","带面具　"+notes(pair[1])));
      comparison.append(make("div","","未带面具　"+notes(pair[0])),make("div","","同牌面具　"+notes(pair[1])));
    }
    if(note)info.append(make("div","",note));
  }
  select.addEventListener("change",update);
  update();
  detail.append(select,comparison,make("p","","按游戏内当前等级选下一阶。☎ 是事后电话，音符逐问对应推荐选项，0 表示该答复没有好感加成。音符为估算，考试等加成可能改变显示，不能直接相加推算升级。"),
    make("p","","开场不符就先核对 COOP。没有 UP 时可能只补好感，另查天气、五维和委托。这里切换仅供对照，不改日程。"));
  const source=make("a","","查看角色对话资料（含剧透）");
  source.href="https://wiki.biligame.com/persona/P5R/COOP对话/"+name;
  source.target="_blank";
  source.rel="noopener noreferrer";
  if(choices.has(name))detail.append(source);
  card.append(info,detail);
  return card;
}
