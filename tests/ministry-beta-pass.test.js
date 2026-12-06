const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {load}=require('../scripts/install-private-library.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('teaching catalog deduplicates source IDs, rejects invalid URLs and preserves existing reviewed fallback',()=>{
 const {mergeTeachingCatalog,parseSavedTeachings,teachingSavedKey}=load(path.join(root,'src/data/teachingCatalog.ts'));
 const entry={id:'a',title:'A teaching',pillar:'Sonship',youtube_url:'https://www.youtube.com/watch?v=kenfvG38lcI',description:'',featured:true};
 const remote=[entry,{...entry,id:'b',youtube_url:'https://youtu.be/kenfvG38lcI'},{...entry,id:'bad',youtube_url:'https://example.com/watch?v=kenfvG38lcI'},{...entry,id:'c',youtube_url:'https://youtu.be/XAXiPjgSlgE',description:null}];
 assert.equal(mergeTeachingCatalog(remote,[entry]).length,2);assert.equal(mergeTeachingCatalog(remote,[entry])[1].description,'');
 assert.deepEqual(parseSavedTeachings('["kenfvG38lcI","kenfvG38lcI",null]'),['kenfvG38lcI']);assert.notEqual(teachingSavedKey('a'),teachingSavedKey('b'));assert.throws(()=>parseSavedTeachings('{}'));
});
test('new Wisdom excerpts and daily featured quotations match the exact installed source pages',()=>{
 const works=require('../src/data/ancient-library.json'),reviewed=require('../src/data/reviewedWisdom.json'),{dailyWords}=load(path.join(root,'src/data/patristicMysticWord.ts'));const norm=s=>s.replace(/\s+/g,' ').trim();
 assert.equal(new Set(reviewed.map(r=>r.id)).size,reviewed.length);
 for(const r of [...reviewed,...dailyWords.map(w=>({...w.father,text:w.father.quote}))]){const w=works.find(w=>w.id===r.workId);assert.ok(w,r.workId);assert.equal(w.author,r.author);assert.ok(norm(w.pages[r.page]).includes(norm(r.text)),r.reference);}
});
test('community client accepts only scoped memberships, approved or own posts, and bounded submissions',()=>{
 const {parseMemberships,parseFeed,createPostInput}=load(path.join(root,'src/data/communityBeta.ts'));
 const owner='00000000-0000-0000-0000-000000000001',other='00000000-0000-0000-0000-000000000002',id='00000000-0000-0000-0000-000000000003';
 assert.deepEqual(parseMemberships([{user_id:owner,circle_id:'prayer',active:true},{user_id:other,circle_id:'sonship',active:true},{user_id:owner,circle_id:'temple',active:false}],owner),['prayer']);
 const post={id,circle_id:'prayer',author_id:other,kind:'prayer',body:'Pray for me.',status:'approved',created_at:'2026-12-06T00:00:00Z'};
 assert.deepEqual(parseFeed([post,post,{...post,id:owner,status:'pending'}],'prayer',owner),[post]);
 assert.equal(parseFeed([{...post,author_id:owner,status:'pending'}],'prayer',owner).length,1);
 assert.deepEqual(createPostInput('prayer','prayer','  Pray for me.  '),{circle_id:'prayer',kind:'prayer',body:'Pray for me.'});
 assert.throws(()=>createPostInput('prayer','discussion',' '));assert.throws(()=>createPostInput('temple','testimony','x'.repeat(1501)));
});
test('community is explicitly feature gated and schema draft restricts moderation fields',()=>{
 const s=read('src/data/communityBeta.ts'),ui=read('src/screens/CommunityScreen.tsx'),sql=read('docs/community-beta-schema.sql');
 assert.ok(s.includes("EXPO_PUBLIC_COMMUNITY_BETA==='1'"));assert.ok(ui.includes('communityBetaEnabled&&'));
 for(const name of ['memberships','posts','blocks','reports'])assert.ok(sql.includes('alter table public.pm_circle_'+name+' enable row level security'));
 assert.ok(sql.includes('grant insert(circle_id,kind,body)'));assert.ok(sql.includes("status='pending'"));assert.ok(!/grant[^;]*\bupdate\b/i.test(sql));assert.ok(!/security\s+definer/i.test(sql));
});
