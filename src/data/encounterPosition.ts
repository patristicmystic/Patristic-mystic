// Persist a calendar day, not a rolling offset from today. Local noon avoids midnight DST edges.
export type EncounterPosition={day:string;step:number};
export function encounterDayKey(date:Date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
export function parseEncounterDay(key:string):Date|null{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return null;
 const [y,m,d]=key.split('-').map(Number);
 const date=new Date(y,m-1,d,12);
 return encounterDayKey(date)===key?date:null;
}
export function restoreEncounterPosition(raw:string|null,today:Date):EncounterPosition|null{
 try{const p=raw?JSON.parse(raw):null;
  if(!p||typeof p.day!=='string'||!parseEncounterDay(p.day)||p.day>encounterDayKey(today)||!Number.isInteger(p.step)||p.step<0||p.step>3)return null;
  return {day:p.day,step:p.step};
 }catch{return null;}
}
export function moveEncounterDay(key:string,amount:number,today:Date):string{
 const date=parseEncounterDay(key)||today;
 const next=encounterDayKey(new Date(date.getFullYear(),date.getMonth(),date.getDate()+amount,12));
 const latest=encounterDayKey(today);
 return next>latest?latest:next;
}
