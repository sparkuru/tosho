import {reference} from "./data.js";
import {compareDates} from "./schedule.js";

// These confidants do not use matching-arcana bonuses for their rank progression.
const noMatch=new Set(["愚者","魔术师","力量","月亮","太阳","审判"]);
const characters=reference.max
  .filter(([arcana])=>!noMatch.has(arcana))
  .map(([arcana,name])=>({arcana,names:[name]}));
characters.find(person=>person.arcana==="正义").names.push("明智");
characters.find(person=>person.arcana==="信念").names.push("信念协助者");

// Hints describe the existing route's assumptions, not a claim that every
// individual bonus is indispensable. Rank MAX events do not need a later rank.
export function personaReminders(row,period){
  if(compareDates(row.date,"4/20")<0)return [];
  const found=new Set();
  for(const segment of (row[period]??"").split("；")){
    if(/自动|不必|无需|不需要/.test(segment)||(row.date==="6/8"&&period==="day"))continue;
    if(/(?:带|留|预备)[^；]*面具/.test(segment)){
      for(const {arcana} of characters)if(segment.includes(arcana))found.add(arcana);
    }
    if(!(/→\s*[2-9](?!\d)/.test(segment)||/普通出游|相性占卜/.test(segment)))continue;
    for(const {arcana,names} of characters){
      if(names.some(name=>segment.includes(name)))found.add(arcana);
    }
  }
  return [...found];
}

// Count each attribute once per time slot, including explicit preparation.
export function monthlyPersonaRecommendations(rows,limit){
  const counts=new Map();
  for(const row of rows){
    for(const period of ["prep","day","night"]){
      for(const arcana of personaReminders(row,period)){
        const item=counts.get(arcana);
        if(item){
          item.count++;
          if(compareDates(row.date,item.firstDate)<0)item.firstDate=row.date;
        }else counts.set(arcana,{arcana,count:1,firstDate:row.date});
      }
    }
  }
  const ranked=[...counts.values()].sort((a,b)=>b.count-a.count||compareDates(a.firstDate,b.firstDate));
  return {recommended:ranked.slice(0,limit),other:ranked.slice(limit)};
}

// Fool COOP expands stock automatically on 5/5, 6/11 and 8/31.
export function personaCapacityForDate(date){
  if(compareDates(date,"8/31")>=0)return 12;
  if(compareDates(date,"6/11")>=0)return 10;
  if(compareDates(date,"5/5")>=0)return 8;
  return 6;
}
