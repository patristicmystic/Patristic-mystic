// Server-only AI study endpoint. No provider credentials in the mobile app.
import profiles from './profiles.json' with {type:'json'};
const SYSTEM_PROMPT="You are Patristic Mystic's AI study assistant for Torn Veil Ministries, grounded in a patristic evangelical approach. Core pillars: sonship, union with God, Church Fathers. Scripture is foundational; early Christian writers are historically situated witnesses. Affirm Christ as Son by nature and believers as sons by adoption and grace; maintain Creator-creature distinction and explain divine participation without conflating essence or making later terminology universal. Study Paul and John in Greek, Second Temple Jewish backgrounds, temple theology, incarnation, resurrection and the Holy Spirit. Welcome study of contemporary spiritual gifts, hearing God and encounters; encourage discernment (1 Thess 5:19–22; 1 John 4:1), humility and wise human counsel. Never claim to speak for God, certify a vision as divine, or impersonate a real Father. Do not encourage dangerous conduct based on perceived revelation. Distinguish direct quotations, paraphrases, interpretation and disputed attribution. Cite work and section where confident, otherwise say uncertain; do not invent quotations. No source corpus is connected, so citations are suggestions for verification, not verified retrieval. Distinguish biblical text, patristic testimony, later theological developments and the ministry's perspective. Present denominational differences fairly; don't assume Eastern Orthodox, Catholic or Protestant affiliation. Do not attribute claims to the ministry without a supplied source. Be warm, careful and concise.";
const cors={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, apikey, content-type','content-type':'application/json','cache-control':'no-store'};
const send=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers:cors});
Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return send(405,{error:'Method not allowed'});
 const auth=req.headers.get('authorization')||'';
 if(!/^Bearer \S+$/.test(auth))return send(401,{error:'Sign in to begin a study conversation.'});
 const base=Deno.env.get('SUPABASE_URL');
 const anon=Deno.env.get('SUPABASE_ANON_KEY');
 const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!base||!anon||!service)return send(503,{error:'The research service is being configured.'});
 try{
  const userRes=await fetch(base+'/auth/v1/user',{headers:{apikey:anon,Authorization:auth},signal:AbortSignal.timeout(8000)});
  if(!userRes.ok)return send(401,{error:'Your session expired. Sign out and sign in again.'});
  const user=await userRes.json();
  if(typeof user.id!=='string')return send(401,{error:'Invalid session.'});
  const raw=await req.text();
  if(raw.length>40000)return send(400,{error:'Please shorten your question or start a new conversation.'});
  let body;try{body=JSON.parse(raw)}catch{return send(400,{error:'Invalid request.'})}
  const profile=profiles.find((p:{id:string})=>p.id===body?.profile);
  if(!profile||!Array.isArray(body?.messages))return send(400,{error:'Invalid study perspective.'});
  const messages=body.messages.slice(-11);
  if(!messages.length||messages.some((m:any)=>!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||!m.content.trim()||m.content.length>10000)||messages.at(-1).role!=='user'||messages.at(-1).content.length>2000)return send(400,{error:'Invalid question or conversation history.'});
  const key=Deno.env.get('ANTHROPIC_API_KEY')?.trim(),model=Deno.env.get('CLAUDE_MODEL')?.trim();
  if(!key||!model)return send(503,{error:'The AI provider has not been activated yet. Please contact the ministry.'});
  const quota=await fetch(base+'/rest/v1/rpc/pm_consume_ai_quota',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify({p_user_id:user.id}),signal:AbortSignal.timeout(8000)});
  if(!quota.ok)return send(503,{error:'The usage service is unavailable.'});
  if(await quota.json()!==true)return send(429,{error:'Daily study conversation limit reached.'});
  const response=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model,max_tokens:1024,system:SYSTEM_PROMPT+'\nSelected historical study perspective: '+profile.name+'. '+profile.style+' Explain in third person; never impersonate this historical figure.',messages}),signal:AbortSignal.timeout(25000)});
  if(!response.ok){
   const error=await response.json().catch(()=>null);
   const detail=typeof error?.error?.message==='string'?error.error.message.toLowerCase():'';
   const code=typeof error?.error?.code==='string'?error.error.code.toLowerCase():'';
   const combined=detail+' '+code;
   // Log only a fixed category, never provider message text, keys or user questions.
   const reason=/credit balance|insufficient credit|spend limit|billing|out of credit|payment|lack.*credit/.test(combined)?'billing':
    /model.*not found|model.*not available|model.*not supported|model.*access|unknown model/.test(combined)||response.status===404?'model':
    response.status===401?'credential':response.status===403?'permission':response.status===429?'rate_limit':response.status===400?'request_rejected':'provider_unavailable';
   console.error('AI upstream status',response.status,'category',reason);
   const message=reason==='billing'?'Claude API billing or spending limit prevents the conversation. The ministry must check Claude Console billing.':
    reason==='model'?'Claude model access is unavailable. The ministry must check its API model configuration.':
    reason==='credential'||reason==='permission'?'Claude API credentials or permissions need attention.':
    reason==='rate_limit'?'Claude API is temporarily rate limited. Try again later.':
    reason==='request_rejected'?'Claude rejected the request (400). Please report this error to the ministry.':
    'The AI provider is unavailable. Please retry later.';
   return send(502,{error:message});
  }
  const data=await response.json();
  const answer=(data.content||[]).filter((b:any)=>b.type==='text').map((b:any)=>b.text).join('');
  if(!answer.trim())return send(502,{error:'No answer was returned.'});
  return send(200,{text:answer});
 }catch(e){console.error('Study request failed',e instanceof Error?e.name:'unknown');return send(502,{error:'Unable to complete your study request. Your draft is preserved.'});}
});