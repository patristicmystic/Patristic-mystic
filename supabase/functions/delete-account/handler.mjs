// Server-side only. Never expose the service role to the application.
export function createDeleteAccountHandler({url,anonKey,serviceKey,fetcher=fetch}){
 const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 const fail=(status,message)=>reply(status,{message});
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 const request=(path,key,token,method='GET',body)=>fetcher(url.replace(/\/$/,'')+path,{
  method,headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},
  ...(body===undefined?{}:{body:JSON.stringify(body)})
 });
 return async function handler(req){
  if(req.method!=='POST')return fail(405,'Method not allowed.');
  if(!url||!anonKey||!serviceKey)return fail(503,'Account deletion unavailable.');
  const token=req.headers.get('Authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if(!token)return fail(401,'Sign in first.');
  let input;
  try{
   const text=await req.text();
   if(text.length>4096)return fail(400,'Invalid request.');
   input=JSON.parse(text);
  }catch{return fail(400,'Invalid request.');}
  if(!input||input.confirmation!=='DELETE'||typeof input.password!=='string'||!input.password||input.password.length>1024)
   return fail(400,'Password and confirmation required.');
  try{
   // The identity comes from Auth, never a client-supplied account ID.
   const current=await request('/auth/v1/user',anonKey,token);
   if(!current.ok)return fail(401,'Sign in again.');
   const user=await current.json();
   if(!uuid.test(user?.id)||typeof user.email!=='string'||user.is_anonymous)return fail(403,'Account not eligible.');
   const check=await request('/auth/v1/token?grant_type=password',anonKey,anonKey,'POST',{email:user.email,password:input.password});
   if(!check.ok)return fail(403,'Unable to confirm password.');
   const fresh=await check.json();
   if(typeof fresh.access_token!=='string'||fresh.user?.id!==user.id)return fail(403,'Account verification failed.');
   // Revoke refresh sessions before destructive operations. Existing access JWTs
   // remain valid until expiry, so storage session policies must also be hardened
   // before deploying this endpoint.
   const revoke=await request('/auth/v1/logout?scope=global',anonKey,fresh.access_token,'POST');
   if(!revoke.ok)return fail(503,'Could not revoke sessions. Sign in again and retry.');
   // Current application supports exactly one account-owned storage object.
   const remove=await request('/storage/v1/object/profile-photos',serviceKey,serviceKey,'DELETE',{prefixes:[user.id+'/avatar.jpg']});
   if(!remove.ok)return fail(503,'Could not remove profile photo. Sign in again and retry.');
   // Auth deletion cascades to the user's sanctuary_entries through the FK.
   const deleted=await request('/auth/v1/admin/users/'+user.id,serviceKey,serviceKey,'DELETE');
   if(!deleted.ok)return fail(503,'Account deletion could not be completed. Sign in again and retry.');
   return reply(200,{deleted:true});
  }catch{return fail(503,'Account deletion could not be confirmed.');}
 };
}
