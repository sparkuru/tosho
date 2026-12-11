import {rows as calendar,reference} from "./data.js";
import {extraDates,hints,routeSources} from "./hints.js";
import {treasureByDate,treasureSources} from "./treasures.js";
import {collectiblesByDate,collectibleSources,loadCollectibles,saveCollectibles} from "./collectibles.js";
import {order,validText,slotId,rowIds,allIds,stats,nextPending,parseDate,load,save} from "./state.js";

const $=id=>document.getElementById(id);
const key="p5r-coop-checklist-v1";
const collectiblesKey="p5r-palace-collectibles-v1";
const rows=[...calendar,...extraDates.map(date=>({date,month:Number(date.split("/")[0]),day:"—",night:"—",prep:"—",info:true}))]
  .sort((a,b)=>order.indexOf(a.month)-order.indexOf(b.month)||Number(a.date.split("/")[1])-Number(b.date.split("/")[1]));
const groups=new Map(order.map(m=>[m,rows.filter(r=>r.month===m)]));
const byDate=new Map(rows.map(r=>[r.date,r]));
const ids=allIds(rows);
const monthIds=new Map(order.map(m=>[m,allIds(groups.get(m))]));
let storage;
try{storage=window.localStorage}catch{}
const state=load(storage,key,ids);
const collected=loadCollectibles(storage,collectiblesKey);
const chapters={
  4:{phase:"开局",sub:"先立住五维与基础协助者，养成随身带对应面具的习惯。",checks:["4/18 开武见，4/19 见龙司。4/20 进殿堂当天留意面具和资金。","从 4/20 起，赴约前检查对应塔罗牌面具是否在身上。","青汁、植物营养和卢布朗填字可以先做，不占自由时段。"]},
  5:{phase:"解锁",sub:"开始排有期限的角色，尽早解锁能省时间的协助者。",checks:["牛丼店打工两次后，去涩谷站前找吉田。","按表推进丸喜。川上入门要勇气 3，课堂躲粉笔前可以存档。","力量先开通，后续合成不占白天或晚上的行动时段。"]},
  6:{phase:"铺开",sub:"白天推进可升阶的人，晚上优先留给限时邀约和解锁前置。",checks:["这条路线在 6/27 将丸喜升到 5。","留 ¥100,000 做千早的前置。接到需要调查的短信时，把委托记进清单。","明智前段需要魅力 3、知识 3，按表练五维。"]},
  7:{phase:"腾时间",sub:"集中清挡住升阶的委托，拿到按摩和相性占卜。",checks:["7/5 进印象空间前确认川上、千早的委托都已登记。","本路线 7/8 川上到 MAX。之后能用按摩恢复外出时段就用。","本路线 7/30 千早到 5。看到指定相性占卜时，先占再赴约。"]},
  8:{phase:"加速",sub:"提前完成吉田，继续推进白天与夜间的不同协助者。",checks:["吉田在本路线 8/7 满级。别把周日夜晚全部用掉。","芳泽在本路线 8/4 到 5，先在这一阶停住即可。","优先跟紧五维门槛，尤其是勇气、体贴和灵巧。"]},
  9:{phase:"补委托",sub:"一起处理挡住升阶的请求，补齐秋季所需属性。",checks:["9/6 进印象空间前查看委托列表，织田的入门目标先尝试一次。","本路线按 9/22 解锁织田，并推进惣治郎。","准备冲丸喜的后段等级，别一直留着可升阶的邀约不做。"]},
  10:{phase:"收束",sub:"集中收尾已进入高阶的 COOP，把 11 月留给硬期限与后续角色。",checks:["本路线 10/14 丸喜到 8。月底还没到 8 就在空档补。","有几位会卡在登记委托之后，进印象空间前检查目标是否已经识别。","部分日程有补漏时段，用于追回漏掉的高阶 COOP。"]},
  11:{phase:"硬期限",sub:"优先处理两条不可延后的进度，其他漏项用可补漏时段调整。",checks:["11/5 明智到 8；保守安排不要晚于 11/17。","11/12 丸喜到 9；硬门槛是 11/17。","11/1 集中清已登记委托。关键日期前留一份独立存档。"]},
  12:{phase:"补漏",sub:"用开放时段补遗漏，确认力量和已能完成的 COOP 都到位。",checks:["芳泽先确认已到 5；按 12/18 前达成留出余量。","双子的指定面具与技能最晚按 12/22 晚前交齐。","在进下一阶段前对照满级验收表，不用做 MAX 以后的邀约。"]},
  1:{phase:"验收",sub:"完成最后几次升阶，核对全员 COOP。",checks:["本路线 1/19 完成最后一个手动 COOP。","友谊线也能升满。无需把升阶后的可选事件计入完成。"]}
};

function make(tag,cls,content){
  const x=document.createElement(tag);
  if(cls)x.className=cls;
  if(content!==undefined)x.textContent=content;
  return x;
}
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
  $("total-detail").textContent="已完成 "+s.finished+" / "+s.total+" 个时段";
  $("resume").disabled=s.finished===s.total;
  $("resume").textContent=s.finished===s.total?"全部时段已完成":"继续下一项 ↗";
  const current=stats(monthIds.get(state.month),state.done);
  $("month-progress").value=current.finished+" / "+current.total+" 已完成";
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
  return finished?finished+" / "+all.length+" 已完成":all.length+" 个时段";
}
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
  for(const segment of text.split("；"))if(segment.trim())actions.append(make("span",segment==="可补漏"?"flexible":"",segment));
  content.append(actions);
  label.append(box,content);
  box.addEventListener("change",()=>{
    if(box.checked)state.done.add(id);else state.done.delete(id);
    label.classList.toggle("slot-done",box.checked);
    badge.textContent=dayBadge(row);
    persist();
    syncMetrics();
    if(state.pending&&rowIds(row).every(i=>state.done.has(i))){
      const following=[...$("days").querySelectorAll("input[type=checkbox]")].filter(x=>!x.checked).find(x=>x.closest(".day")!==label.closest(".day"));
      const next=following?.dataset.slot;
      renderDays();
      if(next){[...$("days").querySelectorAll("input[type=checkbox]")].find(x=>x.dataset.slot===next)?.focus({preventScroll:true});}
      else $("pending").focus({preventScroll:true});
    }
  });
  return label;
}
function dateId(date){return "day-"+date.replace("/","-");}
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
function renderDays(){
  const candidates=groups.get(state.month);
  const visible=state.pending?candidates.filter(row=>rowIds(row).some(i=>!state.done.has(i))):candidates;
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
    const slots=make("div","slots");
    if(rowIds(row).length){
      slots.append(actionCard(row,"day","白天",badge),actionCard(row,"night","晚上",badge));
      body.append(slots);
    } else {
      body.append(make("p","day-note",row.info?"仅作路线提示，不计入 COOP 勾选。":"当天无需要勾选的时段。"));
    }
    if(validText(row.prep)){
      const d=make("details","day-details");
      d.append(make("summary","","课堂、准备与自动进度"));
      const list=make("ul");
      for(const item of row.prep.split("；"))if(item.trim())list.append(make("li","",item));
      d.append(list);
      body.append(d);
    }
    if(hints[row.date])body.append(makeHint(hints[row.date]));
    if(treasureByDate[row.date])body.append(makeTreasure(treasureByDate[row.date]));
    if(collectiblesByDate[row.date])body.append(makeCollection(collectiblesByDate[row.date]));
    card.append(left,body);
    fragment.append(card);
  }
  if(!visible.length)fragment.append(make("p","empty","本月没有未完成的时段。关闭「只看未完成」可回看原日程。"));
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
  const next=nextPending(groups.get(state.month),state.done)||nextPending(rows,state.done);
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
function renderManual(){
  $("manual-body").append(make("p","","日期是游戏内日期。箭头后是当天要升到的 Rank。友情线一样能升满，不必为了本清单选恋爱。"));
  const quick=manualSection("进度没对上时");
  const notes=make("ul");
  for(const note of reference.notes)notes.append(make("li","",note));
  quick.append(notes);
  const end=manualSection("满级验收");
  end.append(makeTable(["牌面","角色","本路线目标"],reference.max));
  const choices=manualSection("升阶选项序号（友情）");
  choices.append(make("p","","每个数字是一次提问中从上到下的选项位置。「☎」表示后续电话。"));
  for(const c of reference.choices){
    const item=make("details","character");
    item.append(make("summary","",c.name));
    item.append(makeTable(["升到","选项序号"],c.ranks));
    choices.append(item);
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
}
renderManual();
$("guide").addEventListener("click",()=>$("manual").showModal());
$("close-manual").addEventListener("click",()=>$("manual").close());
$("manual").addEventListener("click",e=>{if(e.target===$("manual"))$("manual").close()});

const initial=location.hash.match(/^#day-(\d+)-(\d+)$/);
if(!initial||!jump(initial[1]+"/"+initial[2])){renderMonth();persist()}
