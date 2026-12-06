import {encounterDayKey,parseEncounterDay} from './encounterPosition';
export const streakKey=(owner:string)=>'pm.daily.checkin.v1.'+owner;
export function validCheckins(raw:string|null,today:Date):string[]{
 try{const a=raw?JSON.parse(raw):[];return Array.isArray(a)?[...new Set<string>(a.filter((x:unknown):x is string=>typeof x==='string'&&!!parseEncounterDay(x)&&x<=encounterDayKey(today)))].sort():[];}catch{return [];}
}
export function dailyStreak(days:string[],today:Date){
 const set=new Set(days),cursor=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);
 const checkedToday=set.has(encounterDayKey(cursor));if(!checkedToday)cursor.setDate(cursor.getDate()-1);
 let count=0;while(set.has(encounterDayKey(cursor))){count++;cursor.setDate(cursor.getDate()-1);}
 return {count,checkedToday};
}
