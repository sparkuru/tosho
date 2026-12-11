import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {rows,reference} from "./dist/data.js";
import {extraDates,hints,routeSources} from "./dist/hints.js";
import {treasureByDate,treasureSources} from "./dist/treasures.js";
import {collectiblesByDate,collectibleIds,collectibleSources,loadCollectibles,saveCollectibles} from "./dist/collectibles.js";
import {order,rowIds,slotId,allIds,stats,nextPending,parseDate,load,save} from "./dist/state.js";

assert.deepEqual([...new Set(rows.map(x=>x.month))],order);
assert.equal(rows.length,247);
assert.equal(reference.max.length,23);
assert.equal(reference.fusion.length,10);
assert.equal(reference.choices.flatMap(c=>c.ranks).length,144);
const html=readFileSync(new URL("./dist/index.html",import.meta.url),"utf8");
const js=readFileSync(new URL("./dist/app.js",import.meta.url),"utf8");
for(const [,id] of js.matchAll(/\$\("([^"]+)"\)/g))assert.ok(html.includes('id="'+id+'"'),id);
const ids=allIds(rows);
assert.equal(ids.length,376);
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
assert.equal(parseDate("2/01"),null);
assert.ok(!save({setItem:()=>{throw Error("storage disabled")}},"qa",S));
for(const [date,marker] of [["11/5","明智 → 8"],["11/12","丸喜拓人 → 9"],["1/19","芳泽霞 → MAX"]]){
  assert.ok(rows.find(r=>r.date===date).day.includes(marker)||rows.find(r=>r.date===date).night.includes(marker));
}
console.log(rows.length+" original dates, "+extraDates.length+" supplemental dates, "+ids.length+" independent action slots, "+Object.keys(hints).length+" route notes, "+Object.keys(treasureByDate).length+" dated treasure notes, "+seeds.length+" Will Seeds and "+chests.length+" optional chest/side-room entries. Checks passed.");
