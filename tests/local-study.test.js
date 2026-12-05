const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const Module=require('node:module');
function loadTs(file){
 const absolute=path.resolve(__dirname,file);
 const output=ts.transpileModule(fs.readFileSync(absolute,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const mod=new Module(absolute,module);mod.filename=absolute;mod.paths=module.paths;
 const nativeRequire=mod.require.bind(mod);
 mod.require=id=>{const p=id.startsWith('.')?path.resolve(path.dirname(absolute),id+'.ts'):'';return p&&fs.existsSync(p)?loadTs(p):nativeRequire(id);};
 mod._compile(output,absolute);return mod.exports;
}
const {collectStudyEvidence,localStudy}=loadTs('../src/services/local-study.ts');
const {preferredNT}=loadTs('../src/data/scriptureCorpus.ts');
test('offline lookup returns real exact verse references for Romans 8:14 and John 8:12',()=>{
 for(const [q,ref] of [['Explain Romans 8:14','Romans 8:14'],['John 8:12','John 8:12']]){
  const rows=collectStudyEvidence(q,'paul',undefined,[]);
  assert.ok(rows.some(x=>x.label.startsWith(ref+' ')&&x.excerpt.trim().length>0),ref);
 }
});
test('offline topical retrieval explicitly distinguishes other Scripture from missing author sources',()=>{
 const answer=localStudy('How does Christ restore Adam?','irenaeus','Irenaeus',[]);
 assert.ok(answer.text.includes('selected teacher')||answer.text.includes('selected teacher’s writings'));
 assert.ok(answer.sources&&answer.sources.includes('Greek NT'));
 assert.ok(answer.links?.some(x=>x.kind==='scripture'&&x.verse&&x.edition===preferredNT));
 const missing=localStudy('How do I grow in mercy?','isaac','Isaac of Nineveh',[]);
 assert.ok(missing.text.includes('No matching primary writing'));
 assert.ok(missing.links?.some(x=>x.kind==='scripture'));
 assert.ok(missing.sources&&missing.sources.includes('Greek NT'));
});

test('Paul sonship study recognizes his letters and separates editorial explanation from quotation',()=>{const answer=localStudy('How do I live as a son of God?','paul','Paul',[]);assert.ok(answer.text.includes('editorial study synthesis'));assert.ok(answer.text.includes('Pauline letter'));assert.ok(answer.text.includes('Romans 8:15'));assert.ok(!answer.text.includes('No matching primary writing'));});

test('offline temple and union answers include labeled interpretation rather than only retrieval',()=>{for(const q of ['What does temple priesthood mean?','What is divine participation?']){const a=localStudy(q,'john',undefined,[]);assert.ok(a.text.includes('Editorial study synthesis'));assert.ok(a.links?.some(x=>x.kind==='scripture'));}});
