import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {rows,reference} from "./dist/data.js";
import {extraDates,hints,routeSources} from "./dist/hints.js";
import {treasureByDate,treasureSources} from "./dist/treasures.js";
import {collectiblesByDate,collectibleIds,collectibleSources,loadCollectibles,saveCollectibles} from "./dist/collectibles.js";
import {achievementItems,achievementStepsByDate,achievementExtraTimeStepIds,achievementSources} from "./dist/achievements.js";
import {romanceGuide,romanceReminders,romanceSources} from "./dist/romance.js";
import {buildSchedule,compareDates} from "./dist/schedule.js";
import {personaReminders,monthlyPersonaRecommendations,personaCapacityForDate} from "./dist/persona-reminders.js";
import {order,rowIds,slotId,allIds,stats,nextPending,parseDate,load,save,loadChecks,saveChecks} from "./dist/state.js";

assert.deepEqual([...new Set(rows.map(x=>x.month))],order.slice(0,10));
assert.equal(rows.length,247);
assert.equal(reference.max.length,23);
assert.equal(reference.fusion.length,10);
assert.equal(reference.choices.flatMap(c=>c.ranks).length,144);
const html=readFileSync(new URL("./dist/index.html",import.meta.url),"utf8");
const js=readFileSync(new URL("./dist/app.js",import.meta.url),"utf8");
for(const [,id] of js.matchAll(/\$\("([^"]+)"\)/g))assert.ok(html.includes('id="'+id+'"'),id);
const ids=allIds(rows);
assert.ok(ids.length>=376);
assert.equal(new Set(ids).size,ids.length);
const dates=new Set(rows.map(r=>r.date));
assert.ok(extraDates.every(d=>!dates.has(d)&&hints[d]));
assert.ok(Object.keys(hints).every(d=>dates.has(d)||extraDates.includes(d)));
for(const row of Object.values(hints))assert.ok(row.stop.length>=20);
for(const d of ["4/20","5/18","5/19","5/21","6/21","7/26","9/19","10/30","10/31","11/27","1/25","1/26"]){
  assert.ok(hints[d]?.stop,d);
}
assert.ok(hints["6/21"].solutions.flat().join("").includes("RICH = 0102"));
assert.ok(hints["7/26"].solutions.flat().join("").includes("红 01100、蓝 10011"));
assert.ok(hints["9/19"].solutions.flat().join("").includes("蓝 Ω"));
assert.ok(routeSources.every(([,u])=>u.startsWith("https://")));
const publishedCopy=Object.values(hints).flatMap(h=>[h.title,h.stop,...(h.tips??[]),...(h.solutions??[]).flat()]).join("\n");
for(const spoiler of ["鸭志田","斑目","狮童","芳泽堇","拉雯妲","亚尔达","新岛冴","奥村邦和","丸喜"])assert.ok(!publishedCopy.includes(spoiler),spoiler);
const treasureDays=["4/20","5/21","6/21","7/27","9/19","10/31","11/27","1/26"];
assert.equal(new Set(treasureDays.map(d=>treasureByDate[d]?.room)).size,8);
assert.equal(treasureSources.length,8);
assert.ok(Object.keys(treasureByDate).every(d=>dates.has(d)||extraDates.includes(d)));
for(const d of treasureDays){
  assert.ok(treasureByDate[d].safe);
  assert.equal(treasureByDate[d].steps.length,3);
}
for(const d of ["5/18","5/19","7/26","10/30","1/12"]){
  assert.ok(treasureByDate[d].locked);
  assert.equal(treasureByDate[d].steps.length,0);
}
for(const c of Object.values(treasureByDate))assert.ok(!/鸭志田|斑目|狮童|拉雯妲|亚尔达|新岛冴|奥村邦和|丸喜|真面目|真实身份/.test(JSON.stringify(c)));
const collectDates=Object.keys(collectiblesByDate);
assert.equal(collectDates.length,11);
assert.ok(collectDates.every(d=>(dates.has(d)||extraDates.includes(d))&&hints[d]));
const seeds=Object.values(collectiblesByDate).flatMap(c=>c.seeds);
const chests=Object.values(collectiblesByDate).flatMap(c=>c.chests);
assert.equal(seeds.length,24);
assert.equal(chests.length,30);
assert.equal(new Set(collectibleIds).size,54);
assert.ok(!collectibleIds.some(id=>ids.includes(id)));
for(const palace of ["castle","gallery","vault","pyramid","factory","casino","ship","garden"]){
  assert.deepEqual(seeds.filter(s=>s.id.startsWith(palace+"-")).map(s=>s.id.split("-")[1]),["red","green","blue"]);
}
assert.deepEqual(collectiblesByDate["5/18"].seeds.map(x=>x.id),["gallery-red"]);
assert.deepEqual(collectiblesByDate["10/30"].seeds.map(x=>x.id),["casino-red","casino-green"]);
assert.equal(collectiblesByDate["1/12"].seeds.length,0);
assert.ok([...seeds,...chests].every(c=>c.where.trim().length>=2&&c.how.length>20));
assert.ok(chests.some(c=>c.lock)&&chests.some(c=>!c.lock));
assert.equal(collectibleSources.length,10);
assert.ok(collectibleSources.every(([,url])=>url.startsWith("https://")));
assert.ok(!/鸭志田|斑目|狮童|拉雯妲|亚尔达|新岛冴|奥村邦和|丸喜|真面目|真实身份/.test(JSON.stringify(collectiblesByDate)));
assert.equal(rowIds(rows[0]).length,0);
const day=rows.find(r=>r.date==="4/18");
assert.equal(rowIds(day).length,2);
let memory=new Map();
const browser={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
const S=load(browser,"qa",ids);
assert.equal(S.month,4);
assert.equal(S.done.size,0);
S.done.add(slotId(day.date,"day"));
assert.equal(stats(rowIds(day),S.done).finished,1);
assert.equal(nextPending([day],S.done).key,"night");
S.month=7;
S.pending=true;
assert.ok(save(browser,"qa",S));
const restored=load(browser,"qa",ids);
assert.equal(restored.month,7);
assert.equal(restored.pending,true);
assert.ok(restored.done.has("4/18:day"));
assert.ok(!restored.done.has("4/18:night"));
assert.equal(loadCollectibles(browser,"loot").size,0);
assert.ok(saveCollectibles(browser,"loot",new Set(["castle-red","ship-soma","unknown"])));
assert.deepEqual([...loadCollectibles(browser,"loot")],["castle-red","ship-soma"]);
assert.deepEqual([...load(browser,"qa",ids).done],["4/18:day"]);
assert.equal(loadCollectibles({getItem:()=>"{malformed"},"loot").size,0);
restored.done.add(slotId(day.date,"night"));
assert.equal(stats(rowIds(day),restored.done).finished,2);
assert.equal(nextPending([day],restored.done),null);
assert.equal(nextPending(rows,new Set(ids)),null);
assert.equal(parseDate("4月18日"),"4/18");
assert.equal(parseDate("01 / 19"),"1/19");
assert.equal(parseDate("11/31"),null);
assert.equal(parseDate("2/01"),"2/1");
assert.equal(parseDate("3月20日"),"3/20");
assert.ok(!save({setItem:()=>{throw Error("storage disabled")}},"qa",S));
for(const [date,marker] of [["11/5","明智 → 8"],["11/12","丸喜拓人 → 9"],["1/19","信念协助者 → MAX"]]){
  assert.ok(rows.find(r=>r.date===date).day.includes(marker)||rows.find(r=>r.date===date).night.includes(marker));
}
assert.equal(achievementItems.length,53);
assert.equal(new Set(achievementItems.map(item=>item.id)).size,53);
assert.ok(achievementItems.every(item=>item.title&&item.description&&parseDate(item.date)===item.date));
assert.ok(achievementSources.every(([,url])=>url.startsWith("https://")));
const steps=Object.entries(achievementStepsByDate).flatMap(([date,entries])=>entries.map(entry=>({...entry,date})));
assert.equal(new Set(steps.map(step=>step.id)).size,steps.length);
assert.ok(steps.every(step=>parseDate(step.date)===step.date&&["day","night","any"].includes(step.period)&&step.text));
for(const step of steps.filter(step=>achievementExtraTimeStepIds.has(step.id))){
  assert.equal(rows.find(row=>row.date===step.date)?.[step.period],"可补漏",step.id);
}
assert.equal(steps.filter(step=>achievementExtraTimeStepIds.has(step.id)).length,achievementExtraTimeStepIds.size);
assert.ok(!achievementExtraTimeStepIds.has("gun-customize"));
assert.ok(!achievementExtraTimeStepIds.has("crane-win"));
const schedule=buildSchedule(rows,extraDates,hints,achievementStepsByDate,achievementItems);
const scheduleIds=allIds(schedule);
assert.equal(new Set(schedule.map(row=>row.date)).size,schedule.length);
assert.equal(new Set(scheduleIds).size,scheduleIds.length);
assert.ok(ids.every(id=>scheduleIds.includes(id)),"existing saved actions remain valid");
assert.ok(schedule.every((row,i)=>!i||compareDates(schedule[i-1].date,row.date)<0));
for(const date of ["4/12","5/11","5/12","5/13","7/13","7/14","7/15","10/17","10/18","10/19","11/19","11/20","11/21","12/20","12/21","12/24","1/8","1/9","1/11","1/12","1/20","1/21","1/24","1/25","1/26","1/27","2/2","2/3","3/20"]){
  assert.ok(scheduleIds.includes(slotId(date,"check")),date+" must remain visible in pending navigation");
}
const first=nextPending(schedule,new Set());
assert.equal(first.row.date,"4/12");
assert.ok(!achievementItems.some(item=>item.spoiler&&compareDates(item.date,first.row.date)<=0));
assert.equal(romanceGuide.people.length,10);
assert.equal(new Set(romanceGuide.people.map(person=>person.id)).size,10);
for(const person of romanceGuide.people){
  const row=rows.find(r=>r.date===person.choiceDate);
  const name=person.id==="kasumi"?"信念协助者":person.name;
  assert.ok(row&&[row.day,row.night].some(text=>text.includes(name)),person.name);
  assert.ok(romanceReminders[person.choiceDate]?.length,person.choiceDate);
}
assert.ok(romanceSources.every(([,url])=>url.startsWith("https://")));
const reminders=(date,period)=>personaReminders(rows.find(row=>row.date===date),period);
assert.deepEqual(reminders("4/19","day"),[]);
assert.deepEqual(reminders("4/25","day"),["死神"]);
assert.deepEqual(reminders("4/25","night"),["教皇"]);
assert.deepEqual(reminders("6/8","day"),[]);
assert.deepEqual(new Set(reminders("7/3","day")),new Set(["战车","节制"]));
assert.deepEqual(new Set(reminders("8/1","night")),new Set(["恋爱","恶魔"]));
assert.deepEqual(new Set(reminders("9/25","day")),new Set(["倒悬者","女教皇"]));
assert.deepEqual(reminders("1/13","day"),["信念"]);
assert.deepEqual(new Set(reminders("4/20","prep")),new Set(["教皇","恋爱","战车","死神"]));
assert.deepEqual(reminders("5/13","prep"),[]);
assert.deepEqual(reminders("5/24","prep"),["教皇"]);
assert.deepEqual(reminders("6/20","prep"),["恋爱"]);
assert.deepEqual(new Set(reminders("9/19","prep")),new Set(["女皇","塔"]));
const aprilPersonas=monthlyPersonaRecommendations(rows.filter(row=>row.month===4),3);
assert.deepEqual(aprilPersonas.recommended.map(item=>[item.arcana,item.count]),[["教皇",4],["战车",4],["死神",3]]);
assert.deepEqual(aprilPersonas.other.map(item=>item.arcana),["恋爱"]);
for(const [date,capacity] of [["5/4",6],["5/5",8],["6/10",8],["6/11",10],["8/30",10],["8/31",12],["1/13",12]]){
  assert.equal(personaCapacityForDate(date),capacity,date);
}
assert.ok(saveChecks(browser,"steam",new Set(["partner","unknown"])));
assert.deepEqual([...loadChecks(browser,"steam",achievementItems.map(item=>item.id))],["partner"]);
assert.deepEqual([...load(browser,"qa",ids).done],["4/18:day"]);
assert.equal(loadChecks({getItem:()=>"{malformed"},"steam",[]).size,0);
assert.ok(!saveChecks({setItem:()=>{throw Error("storage disabled")}},"steam",new Set()));
console.log(schedule.length+" dates, "+scheduleIds.length+" schedule checks, "+achievementItems.length+" Steam achievements, "+romanceGuide.people.length+" relationship branches and "+collectibleIds.length+" optional collectibles. Checks passed.");
