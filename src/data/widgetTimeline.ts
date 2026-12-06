import {dailyScripture} from './dailyScripture';
import {encounterDayKey} from './encounterPosition';
// Public-domain reference editions only. Never export private TVT or personal data to widgets.
export function scriptureWidgetTimeline(now=new Date(),days=30){
 const n=Math.max(1,Math.min(45,Math.floor(days)||30));
 const entries=Array.from({length:n},(_,i)=>{const date=i===0?now:new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,0,0,0);const verse=dailyScripture(date,true);const publicEdition=verse.edition==='Brenton'||verse.edition==='KJV Reference';return {date,props:{label:publicEdition?verse.label:'Daily Bread',verse:publicEdition?verse.text:'',edition:publicEdition?verse.edition:'',day:encounterDayKey(date)}};});
 const expire=new Date(now.getFullYear(),now.getMonth(),now.getDate()+n,0,0,0);
 return [...entries,{date:expire,props:{label:'Daily Bread',verse:'',edition:'',day:encounterDayKey(expire)}}];
}
