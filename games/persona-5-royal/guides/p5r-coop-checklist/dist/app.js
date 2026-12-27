import {encounters,eventCard} from "./encounters.js";
import {applyRecovery} from "./recovery.js?v=8";
import {rows as calendar,reference} from "./data.js";
import {extraDates,hints,routeSources} from "./hints.js";
import {treasureByDate,treasureSources} from "./treasures.js";
import {collectiblesByDate,collectibleSources,loadCollectibles,saveCollectibles} from "./collectibles.js";
import {achievementItems,achievementStepsByDate,achievementExtraTimeStepIds,achievementSources} from "./achievements.js";
import {romanceGuide,romanceReminders,romanceSources} from "./romance.js";
import {compareDates,buildSchedule} from "./schedule.js";
import {personaReminders,monthlyPersonaRecommendations,personaCapacityForDate} from "./persona-reminders.js";
import {order,validText,slotId,rowIds,allIds,stats,nextPending,parseDate,load,save,loadChecks,saveChecks} from "./state.js";

const $=id=>document.getElementById(id);
const key="p5r-coop-checklist-v1";
const collectiblesKey="p5r-palace-collectibles-v1";
const achievementKey="p5r-steam-achievements-v1";
const personaLimitKey="p5r-persona-recommendation-limit";
let storage;
try{storage=window.localStorage}catch{}
const detours={};
const options={fromAug1:"8/1 存档接续",fromJune2:"6/2 存档接续",fromMay31:"从 5/31 晚接续",lateCall:"5/27 晚补勇气",missedSunday:"5/29 补约杏和吉田"};
const params=new URLSearchParams(location.search);
for(const name of Object.keys(options)){
  const setting=key+"-"+name;
  let enabled=params.get(name)==="1";
  try{if(!params.has(name))enabled=storage?.getItem(setting)==="1"}catch{}
  detours[name]=enabled;
  $(name).checked=enabled;
  $(name).addEventListener("change",()=>{
    const value=$(name).checked?"1":"0";
    const url=new URL(location.href);
    try{
      storage.setItem(setting,value);
      url.searchParams.delete(name);
    }catch{url.searchParams.set(name,value)}
    if(name==="fromAug1"&&value==="1")url.hash="day-8-1";
    if(name==="fromJune2"&&value==="1")url.hash="day-6-2";
    history.replaceState(null,"",url);
    location.reload();
  });
}
const startDate=detours.fromAug1?"8/1":detours.fromJune2?"6/2":null;
if(startDate||detours.fromMay31){
  const overridden=["lateCall","missedSunday"];
  if(startDate)overridden.push("fromMay31");
  if(detours.fromAug1)overridden.push("fromJune2");
  for(const name of overridden){
    $(name).checked=false;
    $(name).disabled=true;
    detours[name]=false;
  }
}
const active=Object.keys(options).filter(name=>detours[name]).map(name=>options[name]);
$("detour-label").textContent="存档接续与 5 月进度补救 · "+(active.join("、")||"未启用");
applyRecovery(detours,{calendar,hints,romanceReminders,treasures:treasureByDate,people:romanceGuide.people,
  achievements:achievementItems,steps:achievementStepsByDate,max:reference.max});
const rows=buildSchedule(calendar,extraDates,hints,achievementStepsByDate,achievementItems);
const groups=new Map(order.map(m=>[m,rows.filter(r=>r.month===m)]));
const byDate=new Map(rows.map(r=>[r.date,r]));
const ids=allIds(rows);
const monthIds=new Map(order.map(m=>[m,allIds(groups.get(m))]));
const achievementIds=achievementItems.map(item=>item.id);
const achievementsByDate=new Map();
for(const item of achievementItems)achievementsByDate.set(item.date,[...(achievementsByDate.get(item.date)??[]),item]);
let personaLimit=null;
try{
  const saved=storage?.getItem(personaLimitKey);
  if(saved&&Number.isInteger(Number(saved))&&Number(saved)>=1&&Number(saved)<=12)personaLimit=Number(saved);
}catch{}
const state=load(storage,key,ids);
const collected=loadCollectibles(storage,collectiblesKey);
const achieved=loadChecks(storage,achievementKey,achievementIds);
const remainingRoute=startDate?rows.filter(row=>compareDates(row.date,startDate)>=0):rows;
const resumeSlot=()=>nextPending(remainingRoute,state.done);
const progressDate=()=>resumeSlot()?.row.date??rows.at(-1).date;
const chapters={
  4:{phase:"开局",sub:"先立住五维与基础协助者，按路线分批准备对应面具。",checks:["4/18 开武见，4/19 见龙司。4/20 进殿堂当天留意面具和资金。","4/20 起，普通 COOP 按持有对应属性面具计算好感；可以同时保留多种。","青汁、植物营养和卢布朗填字可以先做，不占自由时段。"]},
  5:{phase:"解锁",sub:"开始排有期限的角色，尽早解锁能省时间的协助者。",checks:["牛丼店打工两次后，去涩谷站前找吉田。","按表推进丸喜。川上入门要勇气 3，课堂躲粉笔前可以存档。","力量先开通，后续合成不占白天或晚上的行动时段。"]},
  6:{phase:"铺开",sub:"白天推进可升阶的人，晚上优先留给限时邀约和解锁前置。",checks:["这条路线在 6/27 将丸喜升到 5。","留 ¥100,000 做千早的前置。接到需要调查的短信时，把委托记进清单。","明智前段需要魅力 3、知识 3，按表练五维。"]},
  7:{phase:"腾时间",sub:"集中清挡住升阶的委托，拿到按摩和相性占卜。",checks:["7/5 进印象空间前确认川上、千早的委托都已登记。","本路线 7/8 川上到 MAX。之后能用按摩恢复外出时段就用。","本路线 7/30 千早到 5。看到指定相性占卜时，先占再赴约。"]},
  8:{phase:"加速",sub:"提前完成吉田，继续推进白天与夜间的不同协助者。",checks:["吉田在本路线 "+((detours.missedSunday||detours.fromMay31||startDate)?"8/14":"8/7")+" 满级。别把周日夜晚全部用掉。","芳泽在本路线 8/4 到 5，先在这一阶停住即可。","优先跟紧五维门槛，尤其是勇气、体贴和灵巧。"]},
  9:{phase:"补委托",sub:"一起处理挡住升阶的请求，补齐秋季所需属性。",checks:["9/6 进印象空间前查看委托列表，织田的入门目标先尝试一次。","本路线按 9/22 解锁织田，并推进惣治郎。","准备冲丸喜的后段等级，别一直留着可升阶的邀约不做。"]},
  10:{phase:"收束",sub:"集中收尾已进入高阶的 COOP，把 11 月留给硬期限与后续角色。",checks:["本路线 10/14 丸喜到 8。月底还没到 8 就在空档补。","有几位会卡在登记委托之后，进印象空间前检查目标是否已经识别。","部分日程有补漏时段，用于追回漏掉的高阶 COOP。"]},
  11:{phase:"硬期限",sub:"优先处理两条不可延后的进度，其他漏项用可补漏时段调整。",checks:["11/5 明智到 8；保守安排不要晚于 11/17。","11/12 丸喜到 9；硬门槛是 11/17。","11/1 集中清已登记委托。关键日期前留一份独立存档。"]},
  12:{phase:"补漏",sub:"用开放时段补遗漏，确认力量和已能完成的 COOP 都到位。",checks:["芳泽先确认已到 5；按 12/18 前达成留出余量。","双子的指定面具与技能最晚按 12/22 晚前交齐。","在进下一阶段前对照满级验收表，不用做 MAX 以后的邀约。"]},
  1:{phase:"验收",sub:"完成最后几次升阶，核对全员 COOP，并继续按日程推进。",checks:["本路线 1/19 完成最后一个手动 COOP。","友谊线也能升满。无需把升阶后的可选事件计入完成。","1/19 不是路线终点，之后还要查看当日提示。"]},
  2:{phase:"继续",sub:"跟随当天提示完成后续行动。",checks:["按顺序查看关键提醒。","确认未完成的 Steam 成就，不要只看日程进度。"]},
  3:{phase:"收尾",sub:"继续到结尾，核对 Steam 成就。",checks:["跟随游戏流程至结尾。","Steam 成就以 Steam 实际解锁为准，网页仅作手动记录。"]}
};

function make(tag,cls,content){
  const x=document.createElement(tag);
  if(cls)x.className=cls;
  if(content!==undefined)x.textContent=content;
  return x;
}
for(let n=1;n<=12;n++){
  const option=make("option","",n+" 格");
  option.value=String(n);
  $("persona-capacity").append(option);
}
$("persona-capacity").addEventListener("change",event=>{
  const value=event.currentTarget.value;
  personaLimit=value==="auto"?null:Number(value);
  try{
    if(personaLimit===null)storage?.removeItem(personaLimitKey);
    else storage?.setItem(personaLimitKey,String(personaLimit));
  }catch{}
  renderPersonaGuide();
});
const nav=new Map();
for(const m of order){
  const btn=make("button","month-button");
  btn.type="button";
  const name=make("span","month-name",m+" 月");
  const phase=make("span","month-phase",chapters[m].phase);
  const meter=make("span","month-meter");
  meter.setAttribute("aria-hidden","true");
  btn.append(name,phase,meter);
  btn.addEventListener("click",()=>{switchMonth(m,true);$("schedule").focus({preventScroll:true})});
  $("months").append(btn);
  nav.set(m,{btn,meter});
}

function persist(){
  const saved=save(storage,key,state);
  $("storage").textContent=saved?"进度保存在当前浏览器。":"浏览器未启用本地存储，刷新后进度可能丢失。";
}
function renderPersonaGuide(){
  const automatic=personaCapacityForDate(progressDate());
  $("persona-auto").textContent="自动（"+automatic+" 格）";
  $("persona-capacity").value=personaLimit===null?"auto":String(personaLimit);
  const {recommended,other}=monthlyPersonaRecommendations(groups.get(state.month),personaLimit??automatic);
  const entry=item=>{
    const li=make("li");
    li.append(document.createTextNode(item.arcana),make("span","",item.count+" 个时段"));
    return li;
  };
  $("persona-list").replaceChildren(...recommended.map(entry));
  $("persona-other").replaceChildren(...other.map(entry));
  $("persona-empty").hidden=recommended.length>0;
  $("persona-limit-label").hidden=!recommended.length;
  $("persona-count-note").hidden=!recommended.length;
  $("persona-overflow").hidden=!other.length;
  $("persona-overflow-summary").textContent="另外 "+other.length+" 种，按当天提示更换";
}
function syncMetrics(){
  for(const [m,{btn,meter}] of nav){
    const s=stats(monthIds.get(m),state.done);
    meter.textContent=s.finished+"/"+s.total;
    btn.setAttribute("aria-label",m+" 月，"+chapters[m].phase+"，完成 "+s.finished+" / "+s.total);
    if(m===state.month)btn.setAttribute("aria-current","true");
    else btn.removeAttribute("aria-current");
  }
  const s=stats(ids,state.done),percent=s.total?Math.floor(s.finished/s.total*100):0;
  $("total-num").textContent=percent+"%";
  $("total-bar").max=s.total||1;
  $("total-bar").value=s.finished;
  $("total-detail").textContent="已完成 "+s.finished+" / "+s.total+" 个日程项目";
  $("steam-progress").textContent="Steam 成就："+achieved.size+" / "+achievementItems.length+"（手动记录）";
  $("resume").disabled=!resumeSlot();
  $("resume").textContent=$("resume").disabled?"当前路线已完成":"继续下一项 ↗";
  const current=stats(monthIds.get(state.month),state.done);
  $("month-progress").value=current.finished+" / "+current.total+" 已完成";
  renderPersonaGuide();
}

function renderMonth(){
  const m=state.month,c=chapters[m];
  $("chapter-number").textContent="CHAPTER "+String(order.indexOf(m)+1).padStart(2,"0");
  $("phase").textContent=c.phase;
  $("month-title").textContent=m+" 月行动";
  $("month-subtitle").textContent=c.sub;
  $("gate-count").textContent=c.checks.length+" 项";
  $("month-gate").open=false;
  $("month-checkpoints").replaceChildren(...c.checks.map(s=>make("li","",s)));
  const useful=groups.get(m).filter(row=>hints[row.date]);
  $("route-index").hidden=!useful.length;
  $("route-index").open=false;
  $("route-count").textContent=useful.length+" 天";
  $("route-dates").replaceChildren(...useful.map(row=>{
    const b=make("button","route-date",row.date);
    b.type="button";
    b.setAttribute("aria-label","查看 "+row.date+" 的推进说明");
    b.addEventListener("click",()=>jump(row.date,null,true));
    return b;
  }));
  const collecting=groups.get(m).filter(row=>collectiblesByDate[row.date]);
  $("collection-index").hidden=!collecting.length;
  $("collection-dates").replaceChildren(...collecting.map(row=>{
    const b=make("button","route-date",row.date);
    b.type="button";
    b.setAttribute("aria-label","查看 "+row.date+" 的隐藏房间与重要宝箱");
    b.addEventListener("click",()=>jump(row.date,null,"collection"));
    return b;
  }));
  $("pending").checked=state.pending;
  syncMetrics();
  renderDays();
}
function clearHash(){
  if(location.hash)history.replaceState(null,"",location.pathname+location.search);
}
function switchMonth(m,scroll){
  state.month=m;
  clearHash();
  clearError();
  renderMonth();
  persist();
  if(scroll)$("schedule").scrollIntoView({block:"start",behavior:"auto"});
}
function dayBadge(row){
  const all=rowIds(row);
  if(!all.length)return "仅提示";
  const finished=stats(all,state.done).finished;
  if(finished===all.length)return "已完成";
  return finished?finished+" / "+all.length+" 已完成":all.length+" 个项目";
}
// 固定槽号不随计划日期或角色展示顺序变化。
const branchSlots={kawakami:"07",ann:"08",makoto:"09",chihaya:"10",ohya:"11",takemi:"12",hifumi:"13",futaba:"14",haru:"15",kasumi:"16"};
function actionCard(row,k,title,badge){
  const text=row[k];
  if(!validText(text)){
    const none=make("div","slot slot-unplanned");
    const line=make("div");
    line.append(make("span","slot-name",title),make("span","slot-text","无清单安排"));
    none.append(line);
    return none;
  }
  const id=slotId(row.date,k);
  const checked=state.done.has(id);
  const label=make("label","slot"+(checked?" slot-done":""));
  const box=make("input");
  box.type="checkbox";
  box.checked=checked;
  box.dataset.slot=id;
  box.setAttribute("aria-label",row.date+" "+title+"完成");
  const content=make("div");
  content.append(make("span","slot-name",title));
  const actions=make("span","slot-text");
  for(const event of encounters(text)){
    if(Number(event.rank)!==9)continue;
    const person=romanceGuide.people.find(p=>p.name===event.name);
    if(!person)continue;
    const slot=branchSlots[person.id];
    actions.append(make("strong","save-alert",`★ ${displayPersonName(person.name)}升 9 前，请先存入 ${slot} 号槽！已有分支档请勿覆盖。主线选友情，之后存回 01～03。`));
  }
  const steps=row.steps.filter(step=>step.period===k);
  let flexible=false;
  for(const segment of text.split("；")){
    if(segment.trim()==="可补漏"){flexible=true;continue;}
    if(segment.trim())actions.append(make("span","",segment));
  }
  const personas=personaReminders(row,k);
  if(personas.length)actions.append(make("span","persona-reminder","本时段对应面具："+personas.join("、")+"（持有即可）"));
  for(const step of steps)actions.append(make("span","plan-step","成就行动："+step.text));
  if(flexible&&!steps.some(step=>achievementExtraTimeStepIds.has(step.id)))actions.append(make("span","flexible",steps.length?"完成不耗时事项后，可补漏或自由活动。":"可补漏"));
  content.append(actions);
  label.append(box,content);
  box.addEventListener("change",()=>{
    if(box.checked)state.done.add(id);else state.done.delete(id);
    label.classList.toggle("slot-done",box.checked);
    badge.textContent=dayBadge(row);
    persist();
    syncMetrics();
    if(!box.checked||!rowIds(row).every(i=>state.done.has(i)))return;
    // Earlier gaps stay available to Resume without blocking the day being played.
    const month=groups.get(row.month);
    const next=nextPending(month.slice(month.indexOf(row)+1),state.done);
    const hidden=state.pending&&!(achievementsByDate.get(row.date)??[]).some(item=>!achieved.has(item.id));
    if(hidden)renderDays();
    if(next){
      const reveal=$(dateId(next.row.date)).querySelector(".day-reveal");
      reveal.open=true;
      if(hidden)reveal.querySelector("input[data-slot]:not(:checked)")?.focus({preventScroll:true});
    }else if(hidden)$("pending").focus({preventScroll:true});
  });
  const events=encounters(text);
  if(!events.length)return label;
  // Controls for inspecting a different rank must not toggle the completion label.
  const group=make("div","slot-events");
  group.append(label,...events.map(e=>eventCard(e,make,displayPersonName(e.name))));
  return group;
}
function dateId(date){return "day-"+date.replace("/","-");}
function displayPersonName(name){
  return compareDates(progressDate(),"1/13")>=0?name.replace("芳泽霞","信念协助者"):name;
}
function makeHint(info){
  const wrap=make("details","route-hint");
  wrap.append(make("summary","",info.title));
  const body=make("div","route-content");
  const stop=make("p","route-stop");
  stop.append(make("strong","","今天做到这里"),make("span","",info.stop));
  body.append(stop);
  if(info.tips?.length){
    body.append(make("p","route-label","卡住先看"));
    const tips=make("ul","route-list");
    for(const line of info.tips)tips.append(make("li","",line));
    body.append(tips);
  }
  if(info.solutions?.length){
    const reveal=make("details","route-solution");
    reveal.append(make("summary","","直接看解法"));
    for(const [label,answer] of info.solutions){
      const step=make("p","route-answer");
      step.append(make("strong","",label),make("span","",answer));
      reveal.append(step);
    }
    body.append(reveal);
  }
  wrap.append(body);
  return wrap;
}
function makeTreasure(info){
  const wrap=make("details","route-treasure");
  wrap.append(make("summary","","秘宝位置"));
  const content=make("div","treasure-content");
  const facts=make("dl","treasure-facts");
  facts.append(make("dt","",info.locked?"今日能到哪":"所在房间"),make("dd","",info.room),
    make("dt","","安全屋"),make("dd","",info.safe));
  content.append(facts);
  if(info.steps.length){
    content.append(make("p","route-label","最后一段怎么走"));
    const steps=make("ol","treasure-steps");
    for(const step of info.steps)steps.append(make("li","",step));
    content.append(steps);
  }
  content.append(make("p","treasure-note",info.note));
  wrap.append(content);
  return wrap;
}
function makeCollection(info){
  const wrap=make("details","route-collection");
  const summary=make("summary");
  const count=make("span","collection-count");
  summary.append(make("span","","隐藏房间与重要宝箱"),count);
  wrap.append(summary);
  const content=make("div","collection-content");
  content.append(make("p","collection-note",info.note));
  const all=[...info.seeds,...info.chests];
  const updateCount=()=>{
    count.textContent="已收 "+all.filter(item=>collected.has(item.id)).length+" / "+all.length;
  };
  updateCount();
  const status=make("p","collection-note");
  status.setAttribute("role","status");
  for(const [title,entries] of [["欲石隐藏房间",info.seeds],["重要宝箱与隐藏支路",info.chests]]){
    if(!entries.length)continue;
    content.append(make("p","route-label",title));
    const list=make("ul","collection-list");
    for(const entry of entries){
      const li=make("li","collection-item");
      const label=make("label","collection-label");
      const box=make("input");
      box.type="checkbox";
      box.checked=collected.has(entry.id);
      box.dataset.collectible=entry.id;
      label.append(box,make("span","",entry.title));
      if(entry.lock)label.append(make("span","collection-lock","需开锁工具"));
      li.append(label,make("p","collection-where",entry.where),make("p","collection-how",entry.how));
      li.classList.toggle("collection-done",box.checked);
      box.addEventListener("change",()=>{
        if(box.checked)collected.add(entry.id);else collected.delete(entry.id);
        li.classList.toggle("collection-done",box.checked);
        updateCount();
        status.textContent=saveCollectibles(storage,collectiblesKey,collected)?"":"收集勾选暂时无法写入本地存储。";
      });
      list.append(li);
    }
    content.append(list);
  }
  content.append(make("p","collection-note","可选收集，单独保存，不计入白天、晚上的 COOP 进度。"),status);
  wrap.append(content);
  return wrap;
}
function achievementEntry(item){
  const li=make("li","steam-item"+(achieved.has(item.id)?" is-done":""));
  const label=make("label");
  const box=make("input");
  box.type="checkbox";
  box.checked=achieved.has(item.id);
  box.dataset.achievementId=item.id;
  box.setAttribute("aria-label",item.title+"已在 Steam 解锁");
  label.append(box,make("span","",item.title));
  li.append(label,make("p","",item.description));
  box.addEventListener("change",()=>{
    if(box.checked)achieved.add(item.id);else achieved.delete(item.id);
    const saved=saveChecks(storage,achievementKey,achieved);
    for(const other of document.querySelectorAll("input[data-achievement-id]")){
      if(other.dataset.achievementId===item.id){
        other.checked=box.checked;
        other.closest(".steam-item")?.classList.toggle("is-done",box.checked);
      }
    }
    if(!saved)$("storage").textContent="成就勾选暂时无法写入本地存储。";
    syncMetrics();
    $("achievements-count").textContent="已记录 "+achieved.size+" / "+achievementItems.length+" 项；以 Steam 实际解锁为准。";
    if(state.pending)renderDays();
  });
  return li;
}
function makeAchievementDay(items){
  const wrap=make("details","steam-day");
  wrap.append(make("summary","","Steam 成就检查 · "+items.length+" 项"));
  const list=make("ul","steam-list");
  for(const item of items)list.append(achievementEntry(item));
  wrap.append(make("p","collection-note","建议在此时检查；只在 Steam 实际解锁后勾选。"),list);
  return wrap;
}
function makeDayReminders(row){
  const reminders=romanceReminders[row.date]??[],steps=row.steps.filter(step=>step.period==="any");
  if(!reminders.length&&!steps.length)return null;
  const wrap=make("div","day-reminders");
  for(const reminder of reminders){
    const card=make("div","day-reminder");
    card.append(make("strong","",reminder.title),make("p","",reminder.text));
    wrap.append(card);
  }
  const people=romanceGuide.people.filter(person=>person.choiceDate===row.date);
  if(people.length){
    const detail=make("details","route-solution");
    detail.append(make("summary","","查看今天的友情与恋人选项"));
    for(const person of people){
      const content=make("div","route-content");
      content.append(make("strong","",displayPersonName(person.name)),make("p","","友情："+person.friend),make("p","","恋人："+person.romance),make("p","","前置："+person.prerequisite),make("p","",person.note));
      detail.append(content);
    }
    wrap.append(detail);
  }
  for(const step of steps){
    const card=make("div","day-reminder");
    card.append(make("strong","","当日成就行动"),make("p","",step.text));
    wrap.append(card);
  }
  return wrap;
}
function renderDays(){
  const candidates=groups.get(state.month);
  const visible=state.pending?candidates.filter(row=>rowIds(row).some(i=>!state.done.has(i))||(achievementsByDate.get(row.date)??[]).some(item=>!achieved.has(item.id))):candidates;
  $("shown").textContent=visible.length+" 天";
  const fragment=document.createDocumentFragment();
  for(const row of visible){
    const card=make("article","day");
    card.id=dateId(row.date);
    card.tabIndex=-1;
    const left=make("header","day-date");
    const date=make("h3","",row.date);
    const badge=make("p","done-date",dayBadge(row)); 
    left.append(date,badge);
    const body=make("div","day-body");
    const reveal=make("details","day-reveal");
    reveal.open=compareDates(row.date,progressDate())<=0;
    reveal.append(make("summary","","当天行动与提示"));
    const content=make("div","day-content");
    const reminders=makeDayReminders(row);
    if(reminders)content.append(reminders);
    if(hints[row.date]?.critical){
      const important=makeHint(hints[row.date]);
      important.open=true;
      content.append(important);
    }
    const slots=make("div","slots");
    if(validText(row.day)||validText(row.night)){
      slots.append(actionCard(row,"day","白天",badge),actionCard(row,"night","晚上",badge));
      content.append(slots);
    } else if(!validText(row.check)){
      content.append(make("p","day-note",row.info?"本日为进度或成就提示。":"当天无需要勾选的行动时段。"));
    }
    if(validText(row.prep)){
      const d=make("details","day-details");
      d.open=true;
      d.append(make("summary","","课堂、准备与自动进度"));
      const list=make("ul");
      for(const item of row.prep.split("；"))if(item.trim())list.append(make("li","",item));
      d.append(list,...encounters(row.prep).map(e=>eventCard(e,make,displayPersonName(e.name))));
      content.append(d);
    }
    if(validText(row.check)){
      const checkpoint=actionCard(row,"check","当天进度确认",badge);
      checkpoint.classList.add("day-check");
      content.append(checkpoint);
    }
    if(hints[row.date]&&!hints[row.date].critical)content.append(makeHint(hints[row.date]));
    if(treasureByDate[row.date])content.append(makeTreasure(treasureByDate[row.date]));
    if(collectiblesByDate[row.date])content.append(makeCollection(collectiblesByDate[row.date]));
    if(achievementsByDate.has(row.date))content.append(makeAchievementDay(achievementsByDate.get(row.date)));
    reveal.append(content);
    body.append(reveal);
    card.append(left,body);
    fragment.append(card);
  }
  if(!visible.length)fragment.append(make("p","empty","本月没有未完成的日程或成就检查。关闭「只看未完成」可回看。"));
  $("days").replaceChildren(fragment);
}

function clearError(){
  $("jump-error").hidden=true;
  $("jump-input").removeAttribute("aria-invalid");
}
function jump(date,slot=null,openHint=false){
  const row=byDate.get(date);
  if(!row)return false;
  if(state.pending&&rowIds(row).every(id=>state.done.has(id)))state.pending=false;
  state.month=row.month;
  renderMonth();
  persist();
  clearError();
  const id=dateId(row.date);
  history.replaceState(null,"","#"+id);
  const day=$(id);
  if(day){
    day.dataset.focused="true";
    const reveal=day.querySelector(".day-reveal");
    if(reveal)reveal.open=true;
    const hint=day.querySelector(openHint==="collection"?".route-collection":".route-hint");
    if(openHint&&hint)hint.open=true;
    day.scrollIntoView({block:"start",behavior:"auto"});
    const focus=slot?[...day.querySelectorAll("input")].find(x=>x.dataset.slot===slotId(date,slot)):day;
    (focus||day).focus({preventScroll:true});
  }
  return true;
}

$("pending").addEventListener("change",()=>{
  state.pending=$("pending").checked;
  persist();
  renderDays();
});
$("jump-form").addEventListener("submit",e=>{
  e.preventDefault();
  const date=parseDate($("jump-input").value);
  if(date&&jump(date))return;
  $("jump-error").textContent=date?"这一天没有独立清单条目，按月份查看相邻日期。":"请输入游戏内日期，例如 4/18。";
  $("jump-error").hidden=false;
  $("jump-input").setAttribute("aria-invalid","true");
});
$("jump-input").addEventListener("input",clearError);
$("resume").addEventListener("click",()=>{
  const next=resumeSlot();
  if(next)jump(next.row.date,next.key);
});
$("page-top").addEventListener("click",()=>$("schedule").scrollIntoView({block:"start"}));
function manualSection(title){
  const d=make("details");
  d.append(make("summary","",title));
  $("manual-body").append(d);
  return d;
}
function makeTable(headers,entries){
  const table=make("table"),head=make("thead"),h=make("tr"),body=make("tbody");
  for(const k of headers)h.append(make("th","",k));
  head.append(h);
  for(const row of entries){
    const tr=make("tr");
    for(const value of row)tr.append(make("td","",value));
    body.append(tr);
  }
  table.append(head,body);
  return table;
}
function firstMention(name){
  const row=calendar.find(r=>[r.prep,r.day,r.night].some(value=>value.includes(name)));
  return row?.date??null;
}
function hasAppeared(name){
  const date=firstMention(name);
  return date!==null&&compareDates(date,progressDate())<=0;
}
function addPersonGuide(parent,person){
  const detail=make("details","character");
  detail.append(make("summary","",displayPersonName(person.name)+" · "+person.arcana+" · 分支存档 "+branchSlots[person.id]));
  const list=make("ul");
  for(const text of ["本表开始培养："+person.start,"本表关系选择："+person.choiceDate,"友情："+person.friend,"恋人："+person.romance,"提前前置："+person.prerequisite,person.note])list.append(make("li","",text));
  detail.append(list);
  parent.append(detail);
}
function addSourceSection(title,sources){
  const section=manualSection(title);
  for(const [name,url] of sources){
    const line=make("p"),link=make("a","",name);
    link.href=url;link.target="_blank";link.rel="noopener noreferrer";
    line.append(link);
    section.append(line);
  }
}
function renderManual(){
  $("manual-body").replaceChildren();
  $("manual-body").append(
    make("p","","日期是游戏内日期。箭头后是当天要升到的 Rank。本表默认友情；Steam 恋爱成就有存档后读档的做法。"),
    make("p","","「带某属性面具」是指放在主角的持有栏中，不必装备或每天重新召唤，登记在全书里不算持有。日程按大多数 COOP 互动有对应属性加成计算；不带仍能互动，但之后可能无法按时升阶。每日时段和月度推荐会提示属性。「恋爱」是塔罗属性名称，不代表必须选恋爱关系。"),
    make("p","","力量、月亮、太阳及剧情自动推进的 COOP，升级无需专门携带对应面具；相性占卜按占卜对象的属性计算。")
  );
  const quick=manualSection("进度没对上时");
  const notes=make("ul");
  for(const note of reference.notes)notes.append(make("li","",note));
  quick.append(notes);
  const romance=manualSection("友情与恋人：何时决定");
  const relationshipNotes=make("ul");
  for(const note of romanceGuide.general)relationshipNotes.append(make("li","",note));
  romance.append(relationshipNotes,make("p","collection-note","根据已勾选的日程进度显示已开展的对象；展开后续对象可能涉及尚未遇到的人物。"));
  const known=romanceGuide.people.filter(person=>compareDates(person.start,progressDate())<=0);
  const futurePeople=romanceGuide.people.filter(person=>compareDates(person.start,progressDate())>0);
  for(const person of known)addPersonGuide(romance,person);
  if(futurePeople.length){
    const future=make("details","character");
    future.append(make("summary","","查看尚未开展的对象（可能剧透）"));
    for(const person of futurePeople)addPersonGuide(future,person);
    romance.append(future);
  }
  const end=manualSection("满级验收");
  end.append(make("p","collection-note","先显示日程中已出现的角色。"));
  const displayMax=entries=>entries.map(([arcana,name,date])=>[arcana,displayPersonName(name),date]);
  end.append(makeTable(["牌面","角色","本路线目标"],displayMax(reference.max.filter(row=>hasAppeared(row[1])))));
  const laterMax=reference.max.filter(row=>!hasAppeared(row[1]));
  if(laterMax.length){
    const future=make("details","character");
    future.append(make("summary","","查看其余角色（可能剧透）"),makeTable(["牌面","角色","本路线目标"],displayMax(laterMax)));
    end.append(future);
  }
  const choices=manualSection("升阶选项序号（友情）");
  choices.append(make("p","","每个数字是一次提问中从上到下的选项位置。「☎」表示后续电话。先显示日程中已出现的角色。"));
  function addChoices(parent,c){
    const item=make("details","character");
    item.append(make("summary","",displayPersonName(c.name)));
    item.append(makeTable(["升到","选项序号"],c.ranks));
    parent.append(item);
  }
  for(const c of reference.choices.filter(c=>hasAppeared(c.name.split(/[（(]/)[0])))addChoices(choices,c);
  const laterChoices=reference.choices.filter(c=>!hasAppeared(c.name.split(/[（(]/)[0]));
  if(laterChoices.length){
    const future=make("details","character");
    future.append(make("summary","","查看其余角色（可能剧透）"));
    for(const c of laterChoices)addChoices(future,c);
    choices.append(future);
  }
  const fusion=manualSection("双子力量合成清单");
  fusion.append(makeTable(["阶","面具","必备技能"],reference.fusion));
  fusion.append(make("p","","合成时手动选择继承技能。巴古斯需要先完成相应委托，见 9/6 的日程。"));
  const sources=manualSection("课堂与合成的外部工具");
  for(const [name,url] of reference.links){
    const line=make("p");
    const a=make("a","",name);
    a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    line.append(a);
    sources.append(line);
  }
  sources.append(make("p","","外部工具可能包含更多游戏信息，本页不会自动打开。"));
  const routeRefs=manualSection("殿堂资料来源（外部原文可能有剧透）");
  for(const [name,url] of routeSources){
    const line=make("p");
    const a=make("a","",name);
    a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    line.append(a);
    routeRefs.append(line);
  }
  const treasureRefs=manualSection("秘宝位置来源（外部原文可能有剧透）");
  for(const [name,url] of treasureSources){
    const line=make("p");
    const a=make("a","",name);
    a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    line.append(a);
    treasureRefs.append(line);
  }
  const collectibleRefs=manualSection("隐藏房间及宝箱来源（外部原文可能有剧透）");
  for(const [name,url] of collectibleSources){
    const line=make("p");
    const a=make("a","",name);
    a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    line.append(a);
    collectibleRefs.append(line);
  }
  addSourceSection("Steam 成就资料（外部原文可能有剧透）",achievementSources);
  addSourceSection("友情与恋爱资料（外部原文可能有剧透）",romanceSources);
}
$("guide").addEventListener("click",()=>{renderManual();$("manual").showModal()});
$("close-manual").addEventListener("click",()=>$("manual").close());
$("manual").addEventListener("click",e=>{if(e.target===$("manual"))$("manual").close()});

function renderAchievements(){
  const showFuture=$("show-future-achievements").checked;
  const visible=achievementItems.filter(item=>showFuture||achieved.has(item.id)||compareDates(item.date,progressDate())<=0);
  const target=$("achievement-list");
  target.replaceChildren();
  $("achievements-count").textContent="已记录 "+achieved.size+" / "+achievementItems.length+" 项；以 Steam 实际解锁为准。";
  if(visible.length<achievementItems.length)target.append(make("p","collection-note","还有 "+(achievementItems.length-visible.length)+" 项将在日程推进后显示。"));
  for(const category of [...new Set(achievementItems.map(item=>item.category))]){
    const items=visible.filter(item=>item.category===category);
    if(!items.length)continue;
    target.append(make("h3","steam-category",category));
    const list=make("ul","steam-list");
    for(const item of items)list.append(achievementEntry(item));
    target.append(list);
  }
}
$("achievements-open").addEventListener("click",()=>{renderAchievements();$("achievements").showModal()});
$("close-achievements").addEventListener("click",()=>$("achievements").close());
$("achievements").addEventListener("click",e=>{if(e.target===$("achievements"))$("achievements").close()});
$("show-future-achievements").addEventListener("change",renderAchievements);

const initial=location.hash.match(/^#day-(\d+)-(\d+)$/);
if(!initial||!jump(initial[1]+"/"+initial[2])){renderMonth();persist()}
