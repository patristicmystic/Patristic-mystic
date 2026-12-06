export type Teaching={id:string;title:string;description:string;pillar:string;youtube_url:string;featured:boolean;minutes?:number};
export const teachingSavedKey=(owner:string)=>'pm.teachings.saved.v1.'+owner;
export function teachingVideoId(url:string){
 const match=url.match(/^https:\/\/(?:www\.)?youtube\.com\/watch\?(?:[^#]*&)?v=([\w-]{11})(?:&|$)/)||url.match(/^https:\/\/youtu\.be\/([\w-]{11})(?:[?&#]|$)/);
 return match?.[1]||null;
}
export function parseSavedTeachings(raw:string|null):string[]{
 const rows:unknown=raw?JSON.parse(raw):[];
 if(!Array.isArray(rows))throw Error('Invalid watchlist');
 return [...new Set(rows.filter((id):id is string=>typeof id==='string'&&/^[\w-]{11}$/.test(id)))];
}
// Server results must come from the published, owner-confirmed endpoint. Local
// entries are the existing curated collection, not automatically imported videos.
export function mergeTeachingCatalog(remote:unknown,local:readonly Teaching[]):Teaching[]{
 if(!Array.isArray(remote))throw Error('Invalid teaching catalog');
 const seen=new Set<string>(),ids=new Set<string>(),result:Teaching[]=[];
 for(const row of [...remote,...local]){
  if(!row||typeof row.id!=='string'||!row.id.trim()||typeof row.title!=='string'||!row.title.trim()||typeof row.pillar!=='string'||typeof row.youtube_url!=='string')continue;
  const video=teachingVideoId(row.youtube_url);if(!video||seen.has(video)||ids.has(row.id))continue;
  seen.add(video);ids.add(row.id);result.push({id:row.id,title:row.title,pillar:row.pillar,description:typeof row.description==='string'?row.description:'',youtube_url:row.youtube_url,featured:row.featured===true,...(typeof row.minutes==='number'&&Number.isFinite(row.minutes)&&row.minutes>0?{minutes:row.minutes}:{})});
 }
 return result;
}
