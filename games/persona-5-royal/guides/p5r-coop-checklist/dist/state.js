export const order=[4,5,6,7,8,9,10,11,12,1,2,3];
export const validText=s=>typeof s==="string"&&s.length>0&&s!=="—";
export const slotId=(date,period)=>date+":"+period;
export const rowIds=row=>["day","night","check"].filter(k=>validText(row[k])).map(k=>slotId(row.date,k));
export const allIds=rows=>rows.flatMap(rowIds);
export const stats=(ids,done)=>({finished:ids.reduce((a,id)=>a+(done.has(id)?1:0),0),total:ids.length});
export function nextPending(rows,done) {
  for(const row of rows)for(const key of ["day","night","check"])if(validText(row[key])&&!done.has(slotId(row.date,key)))return {row,key};
  return null;
}
export function parseDate(input){
  const m=String(input).trim().match(/^(\d{1,2})\s*(?:[-/.]|月)\s*(\d{1,2})\s*(?:日|号)?$/);
  if(!m)return null;
  const month=Number(m[1]),day=Number(m[2]);
  return order.includes(month)&&day>=1&&day<=[31,31,28,31,30,31,30,31,31,30,31,30,31][month]?month+"/"+day:null;
}
export function load(storage,key,ids){
  const allowed=new Set(ids);
  let value=null;
  try{value=JSON.parse(storage.getItem(key)||"null")}catch{}
  return {
    month:order.includes(value?.month)?value.month:4,
    pending:value?.pending===true,
    done:new Set(Array.isArray(value?.done)?value.done.filter(id=>allowed.has(id)):[])
  };
}
export function save(storage,key,state){
  try{
    storage.setItem(key,JSON.stringify({month:state.month,pending:state.pending,done:[...state.done]}));
    return true;
  }catch{return false;}
}
export function loadChecks(storage,key,ids){
  try{
    const value=JSON.parse(storage.getItem(key)||"[]"),allowed=new Set(ids);
    return new Set(Array.isArray(value)?value.filter(id=>allowed.has(id)):[]);
  }catch{return new Set();}
}
export function saveChecks(storage,key,done){
  try{storage.setItem(key,JSON.stringify([...done]));return true;}catch{return false;}
}
