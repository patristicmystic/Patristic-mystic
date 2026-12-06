import type {Session} from '../auth/Auth';
// Read the existing private avatar, never a public URL or a persisted token.
const maxBytes=2*1024*1024;
export async function readPrivateAvatar(session:Session,signal:AbortSignal):Promise<string|null>{
 const root=(process.env.EXPO_PUBLIC_SUPABASE_URL||'').replace(/\/$/,'');
 if(!root||!session.access_token)return null;
 const url=root+'/storage/v1/object/authenticated/profile-photos/'+encodeURIComponent(session.user.id)+'/avatar.jpg';
 const response=await fetch(url,{signal,headers:{apikey:process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY||'',Authorization:'Bearer '+session.access_token}});
 if(!response.ok)return null;
 const size=Number(response.headers.get('content-length')||0);
 if(size>maxBytes)return null;
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes.length<3||bytes.length>maxBytes||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return null;
 let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return 'data:image/jpeg;base64,'+btoa(raw);
}
