const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const m={exports:{}};
new Function('module','exports',ts.transpileModule(read('src/data/historicalCitation.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
test('bundled quote checks reuse immutable source identities without trusting other source arrays',()=>{
 const {verifiedBundledDailyFatherWords:cached,verifiedDailyFatherWords:direct}=m.exports;
 const words=[{father:{workId:'a',page:0,quote:'Fixture quotation'}},{father:{workId:'a',page:0,quote:'missing'}}],library=[{id:'a',pages:['Fixture quotation in context']}];
 const first=cached(words,library);
 assert.equal(first.size,1);assert.equal(cached(words,library),first);
 assert.equal(cached(words,[{id:'a',pages:['different edition']}]).size,0);
 assert.notEqual(direct(words,library),first);
 assert.equal(cached([...words],library).size,1);
});
test('Account exposes clear settings hierarchy and limits journal rendering while keeping full reflections',()=>{
 const s=read('src/screens/MinistryScreens.tsx');
 for(const title of ['Appearance','Account and profile','Reading synchronization','Account journal'])assert.ok(s.includes('<AccountSection title="'+title+'"'));assert.ok(s.includes("screen:'Settings'")&&s.includes("screen:'Shop'"));
 assert.ok(s.includes('entries.slice(0,entryLimit).map')&&s.includes('setEntryLimit(v=>v+12)')&&s.includes('Read full reflection'));
 assert.ok(s.includes('verifiedJournalRows(x,session.user.id)')&&s.includes('verifiedJournalDeletion(deleted,session.user.id,e.id)'));
});
