const profiles = require('../../src/data/fatherProfiles.json');
const SYSTEM_PROMPT = `You are Patristic Mystic's AI study assistant for Torn Veil Ministries, grounded in a patristic evangelical approach. Core pillars: sonship, union with God, Church Fathers. Scripture is foundational; early Christian writers are historically situated witnesses. Affirm Christ as Son by nature and believers as sons by adoption and grace; maintain Creator-creature distinction and explain divine participation without conflating essence or making later terminology universal. Study Paul and John in Greek, Second Temple Jewish backgrounds, temple theology, incarnation, resurrection and the Holy Spirit. Welcome study of contemporary spiritual gifts, hearing God and encounters; encourage discernment (1 Thess 5:19–22; 1 John 4:1), humility and wise human counsel. Never claim to speak for God, certify a vision as divine, or impersonate a real Father. Do not encourage dangerous conduct based on perceived revelation. Distinguish direct quotations, paraphrases, interpretation and disputed attribution. Cite work and section where confident, otherwise say uncertain; do not invent quotations. No source corpus is connected, so citations are suggestions for verification, not verified retrieval. Distinguish biblical text, patristic testimony, later theological developments and the ministry's perspective. Present denominational differences fairly; don't assume Eastern Orthodox, Catholic or Protestant affiliation. Do not attribute claims to the ministry without a supplied source. Be warm, careful and concise.`;
const headers={'content-type':'application/json','cache-control':'no-store'};
const reply=(statusCode,data)=>({statusCode,headers,body:JSON.stringify(data)});
exports.handler=async(event)=>{
 const origin=event.headers?.origin;
 const allowed=!!origin && origin===process.env.WEB_APP_ORIGIN;
 const cors=allowed?{'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'authorization, content-type','vary':'Origin'}:{};
 const send=(code,data)=>({...reply(code,data),headers:{...headers,...cors}});
 if(event.httpMethod==='OPTIONS')return allowed?send(204,{}):send(403,{error:'Origin not allowed'});
 if(event.httpMethod!=='POST')return send(405,{error:'Method not allowed'});
 if(typeof event.body!=='string'||event.body.length>40000)return send(400,{error:'Invalid request'});
 let body;try{body=JSON.parse(event.body);}catch{return send(400,{error:'Invalid JSON'});}
 if(!body||!Array.isArray(body.messages))return send(400,{error:'Messages required'});
 const profile=profiles.find(p=>p.id===(body.profile||"paul"));
 if(!profile)return send(400,{error:"Unknown study perspective"});
 const messages=body.messages.slice(-12);
 if(!messages.length||messages.some(m=>!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||!m.content.trim()||m.content.length>10000)||messages.at(-1).role!=='user'||messages.at(-1).content.length>2000)return send(400,{error:'Invalid messages'});
 const auth=event.headers?.authorization||event.headers?.Authorization||'';
 if(!/^Bearer \S+$/.test(auth))return send(401,{error:'Sign in first.'});
 const {SUPABASE_URL,SUPABASE_ANON_KEY,ANTHROPIC_API_KEY,CLAUDE_MODEL}=process.env;
 if(!SUPABASE_URL||!SUPABASE_ANON_KEY||!ANTHROPIC_API_KEY||!CLAUDE_MODEL)return send(503,{error:'AI service is not configured.'});
 try{
  const h={apikey:SUPABASE_ANON_KEY,Authorization:auth,'Content-Type':'application/json'};
  const user=await fetch(SUPABASE_URL+'/auth/v1/user',{headers:h,signal:AbortSignal.timeout(8000)});
  if(!user.ok)return send(401,{error:'Session expired. Sign in again.'});
  const quota=await fetch(SUPABASE_URL+'/rest/v1/rpc/consume_ai_quota',{method:'POST',headers:h,body:'{}',signal:AbortSignal.timeout(8000)});
  if(!quota.ok)return send(503,{error:'Usage service unavailable.'});
  if(await quota.json()!==true)return send(429,{error:'Daily AI limit reached.'});
  const upstream=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:CLAUDE_MODEL,max_tokens:1024,system:SYSTEM_PROMPT+"\nSelected historical study perspective: "+profile.name+". "+profile.style+" Explain in third person; do not claim to be this person.",messages}),signal:AbortSignal.timeout(25000)});
  if(!upstream.ok)return send(502,{error:'AI provider unavailable.'});
  const data=await upstream.json();const text=(data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('');
  if(!text.trim())return send(502,{error:'No answer returned.'});
  return send(200,{text});
 }catch{return send(502,{error:'Research service unavailable.'});}
};
