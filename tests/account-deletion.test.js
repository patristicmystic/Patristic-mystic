const {test}=require('node:test');
const assert=require('node:assert/strict');
const id='11111111-1111-4111-8111-111111111111';
const other='22222222-2222-4222-8222-222222222222';
const req=(body,auth='Bearer member')=>new Request('https://test.invalid',{method:'POST',headers:auth?{Authorization:auth}:{},body:JSON.stringify(body)});
async function setup({wrong=false,mismatch=false,removeFails=false,revokeFails=false}={}){
 const {createDeleteAccountHandler}=await import('../supabase/functions/delete-account/handler.mjs');
 const calls=[];
 const handler=createDeleteAccountHandler({url:'https://example.invalid',anonKey:'anon',serviceKey:'server-secret',fetcher:async(url,options)=>{
  const path=url.replace('https://example.invalid','');
  calls.push({path,options});
  const response=(status,body)=>new Response(JSON.stringify(body),{status});
  if(path==='/auth/v1/user')return response(200,{id,email:'test@example.invalid'});
  if(path.startsWith('/auth/v1/token'))return wrong?response(400,{}):response(200,{access_token:'fresh',user:{id:mismatch?other:id}});
  if(path.startsWith('/auth/v1/logout'))return response(revokeFails?500:200,{});
  if(path.startsWith('/storage/'))return response(removeFails?500:200,[]);
  if(path.startsWith('/auth/v1/admin/users/'))return response(200,{});
  throw new Error('Unexpected request');
 }});
 return {handler,calls};
}
test('deletion requires a signed-in user and explicit confirmation',async()=>{
 const {handler,calls}=await setup();
 assert.equal((await handler(req({password:'password',confirmation:'DELETE'},''))).status,401);
 assert.equal((await handler(req({password:'password',confirmation:'no'}))).status,400);
 assert.equal(calls.length,0);
});
test('wrong password or mismatched identity cannot delete anything',async()=>{
 for(const flags of [{wrong:true},{mismatch:true}]){
  const {handler,calls}=await setup(flags);
  assert.equal((await handler(req({password:'password',confirmation:'DELETE'}))).status,403);
  assert.equal(calls.length,2);
 }
});
test('deletes only authenticated identity, not caller-supplied ID',async()=>{
 const {handler,calls}=await setup();
 const r=await handler(req({password:'password',confirmation:'DELETE',user_id:other}));
 assert.equal(r.status,200);
 assert.deepEqual(await r.json(),{deleted:true});
 assert.deepEqual(calls.map(c=>c.path),['/auth/v1/user','/auth/v1/token?grant_type=password','/auth/v1/logout?scope=global','/storage/v1/object/profile-photos','/auth/v1/admin/users/'+id]);
 assert.deepEqual(JSON.parse(calls[3].options.body),{prefixes:[id+'/avatar.jpg']});
 assert.equal(calls[4].options.headers.Authorization,'Bearer server-secret');
});
test('failed revocation or storage removal stops deletion',async()=>{
 for(const flags of [{revokeFails:true},{removeFails:true}]){
  const {handler,calls}=await setup(flags);
  assert.equal((await handler(req({password:'password',confirmation:'DELETE'}))).status,503);
  assert.equal(calls.some(c=>c.path.includes('/admin/users/')),false);
 }
});
