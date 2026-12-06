import paths from './studyPaths.json';
import sonship from './sonshipPath.json';
export const stageId=(id:string)=>'sonship:'+id;
const validIds=new Set([...paths.map(x=>x.id),...sonship.map(x=>stageId(x.id))]);
export function mergeJourneyProgress(...lists:unknown[]):string[]{
 return Array.from(new Set(lists.flatMap(list=>Array.isArray(list)?list.filter((v):v is string=>typeof v==='string'&&validIds.has(v)):[])));
}
