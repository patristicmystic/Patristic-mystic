// Preview-only client contract. A build flag is not an authorization boundary;
// the staging server must enforce membership and moderation.
export const communityBetaEnabled=process.env.EXPO_PUBLIC_COMMUNITY_BETA==='1';
export const circleIds=['sonship','prayer','fathers','temple'] as const;
export type CircleId=typeof circleIds[number];
export const postKinds=['discussion','prayer','testimony'] as const;
export type PostKind=typeof postKinds[number];
export const reportReasons=['harassment','privacy','unsafe','spam','other'] as const;
export type ReportReason=typeof reportReasons[number];
export type CommunityPost={id:string;circle_id:CircleId;author_id:string;kind:PostKind;body:string;status:'pending'|'approved'|'rejected';created_at:string};
const uuid=(x:unknown):x is string=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
export function parseMemberships(rows:unknown,owner:string):CircleId[]{
 if(!Array.isArray(rows))throw Error('Invalid membership response');
 return circleIds.filter(id=>rows.some(r=>r?.user_id===owner&&r.circle_id===id&&r.active===true));
}
export function parseFeed(rows:unknown,circle:CircleId,owner:string):CommunityPost[]{
 if(!Array.isArray(rows))throw Error('Invalid community response');
 const seen=new Set<string>();return rows.filter((r):r is CommunityPost=>{
  if(!r||!uuid(r.id)||!uuid(r.author_id)||r.circle_id!==circle||!postKinds.includes(r.kind)||typeof r.body!=='string'||!r.body.trim()||r.body.length>3000||!['pending','approved','rejected'].includes(r.status)||r.status!=='approved'&&r.author_id!==owner||typeof r.created_at!=='string'||!Number.isFinite(Date.parse(r.created_at))||seen.has(r.id))return false;
  seen.add(r.id);return true;
 });
}
export function createPostInput(circle:CircleId,kind:PostKind,body:string){
 const text=body.trim();if(!circleIds.includes(circle)||!postKinds.includes(kind)||!text||Array.from(text).length>1500)throw Error('Write a message of 1–1,500 characters.');
 return {circle_id:circle,kind,body:text};
}
