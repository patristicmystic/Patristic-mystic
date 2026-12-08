// LXX Psalm numbering; one reading per session, no missed-day penalty.
export const psalterRanges:ReadonlyArray<readonly [number,number]>=[[1,8],[9,16],[17,23],[24,31],[32,36],[37,45],[46,54],[55,63],[64,69],[70,76],[77,84],[85,90],[91,100],[101,104],[105,108],[109,117],[118,118],[119,133],[134,142],[143,150]];
export const prayerSteps=[
 {title:'Enter His presence',label:'Stillness',text:'Be still before the Father. You are invited to come through Christ, not to earn His presence.',prompt:'Take a moment of quiet. Turn your attention toward God.'},
 {title:'Give thanks',label:'Thanksgiving',text:'Father, thank You for Your mercy, for the gift of life, and for Your Son Jesus Christ.',prompt:'Name the gifts for which you are grateful today.'},
 {title:'Hear the Word',label:'Scripture',text:'',prompt:'Read the Scripture slowly. Consider what it reveals about God and how to respond in faith.'},
 {title:'Pray for others',label:'Intercession',text:'Lord Jesus Christ, have mercy on those who are suffering, those who are lonely, and those who need Your peace.',prompt:'Bring specific people and needs before God.'},
 {title:'Abide in Christ',label:'Closing prayer',text:'Father, through Your Son and in the Holy Spirit, teach me to walk in love, wisdom and holiness. Let my life bear witness to Your goodness. Amen.',prompt:'Carry this prayer into your day.'}
] as const;
export function validPsalterPosition(value:unknown){return typeof value==='number'&&Number.isInteger(value)&&value>=0&&value<=psalterRanges.length?value:0;}
export function nextPsalterPosition(value:number){return Math.min(psalterRanges.length,validPsalterPosition(value)+1);}

import {parseEncounterDay,encounterDayKey} from './encounterPosition';
export type GuidedPrayerPosition={day:string;step:number};
export function restoreGuidedPrayer(raw:string|null,today:Date):GuidedPrayerPosition|null{try{const p=raw?JSON.parse(raw):null;if(!p||typeof p.day!=='string'||!parseEncounterDay(p.day)||p.day>encounterDayKey(today)||!Number.isInteger(p.step)||p.step<0||p.step>=prayerSteps.length)return null;return {day:p.day,step:p.step};}catch{return null;}}

// Reject malformed or blank text instead of marking an incomplete reading as complete.
// This checks structural integrity, not textual fidelity or expected verse counts.
export function hasUsablePsalmText(rows:unknown):boolean{
 return Array.isArray(rows)&&rows.length>0&&rows.every(row=>Array.isArray(row)&&row.length>=2&&((typeof row[0]==='string'&&row[0].trim().length>0)||(typeof row[0]==='number'&&Number.isFinite(row[0])))&&typeof row[1]==='string'&&row[1].trim().length>0);
}

export function restorePsalterPlan(raw:string|null):{days:number;progress:number}{
 if(raw===null)return {days:20,progress:0};
 const plan=JSON.parse(raw);
 if(![7,20,30].includes(plan?.days)||!Number.isInteger(plan?.progress)||plan.progress<0||plan.progress>plan.days){
  throw Error('Invalid saved Psalter plan');
 }
 return {days:plan.days,progress:plan.progress};
}
