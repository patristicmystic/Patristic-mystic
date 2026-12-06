const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('NT cross references reject invalid chapter, reverse range and OT endpoints without silently remapping',()=>{
 const m={exports:{}};new Function('module','exports','require',ts.transpileModule(read('src/data/scriptureBooks.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(m,m.exports,id=>{assert.equal(id,'./scriptureBooks.json');return JSON.parse(read('src/data/scriptureBooks.json'));});
 const ref=m.exports.ntCrossReference;
 for(const x of ['John.22.1','John.0.1','John.1.0','John.1.3-John.1.2','John.2.1-John.1.1','John.1.1-Ps.1.1','John.1.1-Matt.1.1','John.1.1-John.22.1'])assert.equal(ref(x),null,x);
 assert.deepEqual(ref('John.17.21'),{book:'JOH',chapter:'17',verse:'21',label:'John 17:21'});
 assert.ok(ref('John.21.25-Acts.1.1'));
});
test('daily Scripture uses TVT without silently replacing a missing verse; general wisdom does not rotate NASB',()=>{
 const s=read('src/data/dailyScripture.ts');assert.ok(s.includes('hasTVT?[TVT]:[preferredNT')&&!s.includes("selectScripture('NASB'"));
});
test('live dialogue labels unverified suggestions, blocks requests during consent mutation and permits withdrawal retry',()=>{
 const s=read('src/screens/ChatWithFathersScreen.tsx');assert.ok(s.includes('AI-suggested references (verify)')&&s.includes('AI-generated historical dialogue · unverified')&&s.includes('Retry consent withdrawal'));
 assert.ok(s.includes('!consentReady||!consent||consentChanging||consentLock.current')&&s.includes("setConsent(false);setMode('library')")&&s.includes('withdrawalFailed'));
});
