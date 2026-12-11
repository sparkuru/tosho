import {order,validText} from "./state.js";

// These are progress checkpoints, including days without a free day/night slot.
const checkpoints={
  "11/19":"跟随当天流程完成行动；卡住时查看下方指引。",
  "1/12":"跟随当天流程完成行动；卡住时查看下方指引。",
  "1/25":"按下方指引完成这一天安排的推进。",
  "1/26":"按下方指引确保路线，再跟随游戏后续安排。",
  "2/3":"跟随游戏完成当天行动。",
  "3/20":"跟随流程直到结尾，并核对 Steam 成就。"
};

export function compareDates(a,b){
  const [am,ad]=a.split("/").map(Number),[bm,bd]=b.split("/").map(Number);
  return order.indexOf(am)-order.indexOf(bm)||ad-bd;
}

export function buildSchedule(calendar,extraDates,hints,stepsByDate,achievements){
  const byDate=new Map(calendar.map(row=>[row.date,{...row}]));
  const ensure=date=>{
    if(!byDate.has(date))byDate.set(date,{date,month:Number(date.split("/")[0]),day:"—",night:"—",prep:"—",info:true});
    return byDate.get(date);
  };
  for(const date of extraDates)ensure(date);
  for(const date of Object.keys(stepsByDate))ensure(date);
  for(const item of achievements)ensure(item.date);
  for(const row of byDate.values()){
    row.steps=stepsByDate[row.date]??[];
    for(const period of ["day","night"]){
      if(!validText(row[period])&&row.steps.some(step=>step.period===period))row[period]="完成本时段的成就行动。";
    }
    const checks=[];
    if(checkpoints[row.date])checks.push(checkpoints[row.date]);
    if(hints[row.date]?.critical)checks.push("先查看当天的重要提示，再继续游戏。");
    if(row.steps.some(step=>step.period==="any"))checks.push("完成下方标注的当日补充事项。");
    if(!validText(row.day)&&!validText(row.night)&&validText(row.prep)&&!hints[row.date]?.critical)checks.push("查看并完成当天的课堂与自动进度。");
    if(checks.length)row.check=checks.join(" ");
  }
  return [...byDate.values()].sort((a,b)=>compareDates(a.date,b.date));
}
