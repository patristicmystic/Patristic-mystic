const test=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
const filename=path.resolve(__dirname,'../src/data/patristicResearch.ts');
const mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;
mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,filename);
const {scriptureOfDay,researchQuestion}=mod.exports;
test('daily Scripture rotates and every selected verse is a real bundled verse',()=>{
 const labels=new Set();for(let i=1;i<=12;i++){const v=scriptureOfDay(new Date(2026,11,i));assert.ok(v.text.trim(),v.label);labels.add(v.label);}assert.equal(labels.size,12);
});
test('sonship research returns Scripture and actual ancient writings',()=>{
 const result=researchQuestion('What is sonship and adoption?','irenaeus');assert.ok(result.verses.some(v=>v.label==='Romans 8:15'));assert.ok(result.excerpts.length);assert.ok(result.excerpts.every(e=>e.workId&&e.text&&e.edition));
});
test('explicit numbered book references do not also select the unnumbered book',()=>{
 const result=researchQuestion('Explain 1 John 3:1','john');assert.equal(result.verses[0].label,'1 John 3:1');assert.ok(!result.verses.some(v=>v.label==='John 3:1'));
});
