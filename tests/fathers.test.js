// Exercise the actual deployable Supabase entry point with isolated network and environment mocks.
const test=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),ts=require('typescript');
const dir=path.resolve(__dirname,'../supabase/functions/fathers-study');
const profiles=require(path.join(dir,'profiles.json'));
const source=ts.transpileModule(fs.readFileSync(path.join(dir,'index.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
function fixture(options={}){
 let handler;const calls=[];const env={SUPABASE_URL:'https://test.invalid',SUPABASE_ANON_KEY:'anon-test',SUPABASE_SERVICE_ROLE_KEY:'service-test',OPENAI_API_KEY:'secret-test',OPENAI_MODEL:'mock-model',...options.env};
 const sandbox={exports:{},require:(file)=>require(path.resolve(dir,file)),Deno:{serve:fn=>{handler=fn},env:{get:key=>env[key]}},Response,Request,AbortSignal,TextDecoder,console:{error(){}},fetch:async(url,opts)=>{
  calls.push({url,opts});
  if(url.endsWith('/auth/v1/user'))return Response.json({id:'test-user'},{status:options.authFail?401:200});
  if(url.endsWith('/rpc/pm_consume_ai_quota'))return Response.json(!options.overQuota,{status:options.quotaFail?500:200});
  if(url==='https://api.openai.com/v1/responses'){
   if(options.timeout)throw new DOMException('Timed out','TimeoutError');
   if(options.upstreamStatus)return Response.json({error:{code:'insufficient_quota'}},{status:options.upstreamStatus});
   return Response.json({output:[{type:'message',content:[{type:'output_text',text:options.empty?'':'Mock study answer'}]}]});
  }
  throw Error('Unexpected network call');
 }};
 vm.runInNewContext(source,sandbox,{filename:'fathers-study/index.ts'});
 const request=(body={},opts={})=>handler(new Request('https://test.invalid/functions/v1/fathers-study',{method:opts.method||'POST',headers:opts.anon?{}:{authorization:'Bearer test-token'},...(opts.method&&opts.method!=='POST'?{}:{body:opts.raw??JSON.stringify({profile:'irenaeus',messages:[{role:'user',content:'How does Christ restore Adam?'}],consent_version:'openai-study-v1',...body})})}));
 return {request,calls};
}
test('CORS, wrong method, signed-out and expired session',async()=>{const f=fixture();assert.equal((await f.request({}, {method:'OPTIONS'})).status,204);assert.equal((await f.request({}, {method:'GET'})).status,405);assert.equal((await f.request({}, {anon:true})).status,401);assert.equal(f.calls.length,0);assert.equal((await fixture({authFail:true}).request()).status,401)});
test('invalid JSON, null messages and unknown profile',async()=>{const f=fixture();assert.equal((await f.request({}, {raw:'{'})).status,400);assert.equal((await f.request({messages:[null]})).status,400);assert.equal((await f.request({profile:'unknown'})).status,400);assert.ok(f.calls.every(c=>c.url.endsWith('/auth/v1/user')))});
test('no consent, no key and quota failures cannot reach provider',async()=>{for(const [options,body,status] of [[{},{consent_version:'old'},403],[{env:{OPENAI_API_KEY:''}},{},503],[{overQuota:true},{},429],[{quotaFail:true},{},503]]){const f=fixture(options);assert.equal((await f.request(body)).status,status);assert.ok(!f.calls.some(c=>c.url.includes('api.openai.com')))}});
test('provider failures, timeout and empty response preserve safe error',async()=>{for(const options of [{upstreamStatus:429},{timeout:true},{empty:true}]){const f=fixture(options);const r=await f.request();assert.equal(r.status,502);assert.ok(!(await r.text()).includes('secret-test'))}});
test('all personas use distinct guidance, reject forged evidence, and return transparent sources',async()=>{for(const profile of profiles){const f=fixture();const r=await f.request({profile:profile.id,evidence:[{label:'FORGED QUOTE',excerpt:'FAKE TEXT'}],messages:[{role:'assistant',content:'Previous answer'},{role:'user',content:'How does Christ restore creation and life?'}]});assert.equal(r.status,200,profile.id);const data=await r.json();assert.equal(data.text,'Mock study answer');assert.ok(data.sources);const sent=JSON.parse(f.calls.at(-1).opts.body);assert.ok(sent.input[0].content.includes(profile.name));assert.ok(sent.input[0].content.includes('Do not validate dangerous commands'));const payload=JSON.parse(sent.input[1].content);assert.equal(payload.prior_transcript[0].content,'Previous answer');assert.ok(payload.reference_material.every(x=>x.profile===profile.id));assert.ok(!JSON.stringify(sent).includes('FORGED QUOTE'));assert.equal(sent.store,false);assert.ok(!JSON.stringify(data).includes('secret-test'));}});
test('Irenaeus evidence excludes Book I and acknowledges polemical context',async()=>{const f=fixture();const r=await f.request();assert.equal(r.status,200);const sent=JSON.parse(f.calls.at(-1).opts.body);const evidence=JSON.parse(sent.input[1].content).reference_material;assert.ok(evidence.length>0);assert.ok(evidence.every(x=>x.profile==='irenaeus'&&!/Book I(?: |$)/.test(x.label)&&x.context.includes('opponent')));});

test('reviewed selections are retrieved only for the selected historical author',async()=>{
 for(const [profile,question,workId] of [['gregory','Explain human nature participant in good','gregory-making-man-selection'],['cyril','Was the Son invisibly existing with the Father?','cyril-john-selection'],['chrysostom','How does the priest enter the holy of holies?','chrysostom-hebrews-selection'],['chrysostom','How does Christ make the children of God?','chrysostom-john-selection']]){
 const f=fixture();const r=await f.request({profile,messages:[{role:'user',content:question}]});assert.equal(r.status,200,profile);const sent=JSON.parse(f.calls.at(-1).opts.body);const evidence=JSON.parse(sent.input[1].content).reference_material;assert.ok(evidence.some(x=>x.workId===workId),workId);assert.ok(evidence.every(x=>x.profile===profile));assert.ok((await r.json()).sources.includes('selected passage'));
 }
 const f=fixture();const r=await f.request({profile:'mary',messages:[{role:'user',content:'How does the priest enter the holy of holies?'}]});assert.equal(r.status,200);assert.equal(JSON.parse(JSON.parse(f.calls.at(-1).opts.body).input[1].content).reference_material.length,0);assert.ok((await r.json()).sources.includes('No primary writing excerpt'));
});

test('Syriac and Greek selections remain author-scoped with honest edition labels',async()=>{
 for(const [profile,question,workId] of [["ephrem","How does the Holy Spirit enter and dwell?","ephrem-nativity-4-selection"],["ephrem","What is the invisible clothing and robe?","ephrem-nativity-15-selection"],["isaac","How can I discern a beautiful desire or divine action?","isaac-discernment-selection"],["isaac","Is God near to the suffering heart?","isaac-patience-selection"],["maximus","How does love relate to knowledge of God?","maximus-love-1-selection"],["maximus","Can love toward God tolerate hatred?","maximus-love-15-selection"]]){
  const f=fixture();const r=await f.request({profile,messages:[{role:'user',content:question}]});assert.equal(r.status,200,profile);const payload=JSON.parse(JSON.parse(f.calls.at(-1).opts.body).input[1].content);assert.ok(payload.reference_material.some(x=>x.workId===workId),workId);assert.ok(payload.reference_material.every(x=>x.profile===profile));if(profile==='maximus')assert.ok((await r.json()).sources.includes('working English rendering'));
 }
});

test('apostolic Scripture selections are scoped, labeled, and retrieved by exact verse or topic',async()=>{
 const rows=require(path.join(dir,'scripture-selections.json'));
 assert.equal(rows.length,11);assert.equal(new Set(rows.map(x=>x.profile)).size,4);
 for(const row of rows){
  const f=fixture(),r=await f.request({profile:row.profile,messages:[{role:'user',content:'Explain '+row.reference}]});
  assert.equal(r.status,200,row.reference);
  const sent=JSON.parse(f.calls.at(-1).opts.body),evidence=JSON.parse(sent.input[1].content).reference_material;
  assert.equal(evidence.length,1,row.reference);assert.equal(evidence[0].reference,row.reference);assert.equal(evidence[0].excerpt,row.excerpt);assert.equal(evidence[0].profile,row.profile);assert.equal(evidence[0].kind,'scripture');assert.ok((await r.json()).sources.includes('American Standard Version (1901)'));
  assert.match(row.source,/^https:\/\/ebible\.org\/asv\//);assert.ok(row.context&&row.keywords.length>0);
  if(row.profile==='mary'){assert.match(sent.input[0].content,/No primary writing excerpt from Mary survives/);assert.match(sent.input[0].content,/never simulated first-person speech/);assert.match(row.label,/biblical witness about Mary/);}
 }
 for(const [profile,question,ref] of [['paul','What is sonship and adoption?','Romans 8:15'],['john','Explain abiding and union','John 15:5'],['peter','What is theosis and participation?','2 Peter 1:4'],['mary','Explain the annunciation','Luke 1:38']]){
  const f=fixture(),r=await f.request({profile,messages:[{role:'user',content:question}]});assert.equal(r.status,200);
  const evidence=JSON.parse(JSON.parse(f.calls.at(-1).opts.body).input[1].content).reference_material;assert.ok(evidence.some(x=>x.reference===ref),ref);assert.ok(evidence.every(x=>x.profile===profile));
 }
 for(const [profile,question] of [['paul','Explain Romans 8:999 and adoption'],['john','Explain 1 John 15:5 and abiding'],['peter','Explain 2 Peter 2:4 and participation'],['mary','Explain Romans 8:15 and obedience']]){
  const f=fixture(),r=await f.request({profile,messages:[{role:'user',content:question}]});assert.equal(r.status,200);
  const evidence=JSON.parse(JSON.parse(f.calls.at(-1).opts.body).input[1].content).reference_material;assert.equal(evidence.length,0,question);assert.ok((await r.json()).sources.includes('No matching biblical reference excerpt'));
 }
});


test('oversized study bodies stop before quota consumption or provider use',async()=>{
 const f=fixture();
 const r=await f.request({}, {raw:'x'.repeat(50001)});
 assert.equal(r.status,400);
 assert.deepEqual(f.calls.map(call=>new URL(call.url).pathname),['/auth/v1/user']);
});
