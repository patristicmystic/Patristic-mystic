// Local, ephemeral performance measurements. No analytics, identity or content.
export type LaunchStage='rootLayout'|'artwork'|'redux'|'account'|'library'|'splashHidden'|'interactive';
const now=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
export function createLaunchTiming(clock:()=>number=now){
 const start=clock(),marks:Partial<Record<LaunchStage,number>>={};
 return {mark(stage:LaunchStage){if(marks[stage]===undefined)marks[stage]=Math.max(0,Math.round(clock()-start));},snapshot(){return {...marks};}};
}
export const launchTiming=createLaunchTiming();
