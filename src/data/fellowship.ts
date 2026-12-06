export const fellowshipEnabled=process.env.EXPO_PUBLIC_FELLOWSHIP_BETA==='true';
export const fellowshipKinds=['prayer','testimony','discussion'] as const;
export type FellowshipKind=typeof fellowshipKinds[number];
export const reportReasons=['harassment','privacy','spam','unsafe','other'] as const;
export type ReportReason=typeof reportReasons[number];
export type FellowshipPost={id:string;author_id:string;kind:FellowshipKind;body:string;display_name:string;status:'pending'|'approved'|'rejected';created_at:string};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function fellowshipId(id:unknown):string{if(typeof id!=='string'||!uuid.test(id))throw Error('Invalid community reference.');return id;}
export function prepareFellowshipPost(kind:FellowshipKind,body:string,name:string){
 const text=body.trim(),display=name.trim();
 if(!fellowshipKinds.includes(kind)||!text||text.length>2000||!display||display.length>40)throw Error('Enter a display name and a message of up to 2,000 characters.');
 return {kind,body:text,display_name:display};
}
export function parseFellowshipFeed(raw:unknown,owner:string):FellowshipPost[]{
 if(!Array.isArray(raw)||raw.length>50)throw Error('Invalid community response.');
 const seen=new Set<string>();
 return raw.map(p=>{
  if(!p||typeof p!=='object')throw Error('Invalid community entry.');
  const id=fellowshipId(p.id),author=fellowshipId(p.author_id),fields=prepareFellowshipPost(p.kind,p.body,p.display_name);
  if(seen.has(id)||!['pending','approved','rejected'].includes(p.status)||(p.status!=='approved'&&author!==owner)||typeof p.created_at!=='string'||!Number.isFinite(Date.parse(p.created_at)))throw Error('Invalid community entry.');
  seen.add(id);return {id,author_id:author,...fields,status:p.status,created_at:p.created_at};
 });
}
