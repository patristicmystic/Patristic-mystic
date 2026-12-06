type Visit={type:'route';key:string};
export function recordVisit(history:readonly Visit[],current:string,validKeys:readonly string[]):Visit[]{
 const visits:Visit[]=[];
 for(const entry of history){
  if(validKeys.includes(entry.key)&&visits[visits.length-1]?.key!==entry.key)visits.push(entry);
 }
 if(visits[visits.length-1]?.key!==current)visits.push({type:'route',key:current});
 return visits;
}
