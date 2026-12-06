const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
function load(p,deps){const m={exports:{}};new Function('module','exports','require',ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(m,m.exports,id=>{if(Object.prototype.hasOwnProperty.call(deps,id))return deps[id];throw Error('Unexpected test import '+id);});return m.exports;}
const books=load('src/data/scriptureBooks.ts',{'./scriptureBooks.json':JSON.parse(read('src/data/scriptureBooks.json'))});
const greek={ROM:{'8':[['15','πνεῦμα υἱοθεσίας']]},EPH:{'2':[['8','χάριτι']]},PHI:{'3':[['21','σῶμα']]}};
const study=load('src/services/local-study.ts',{'../data/scriptureBooks':books,'../data/scriptureCorpus':{scriptureCorpus:{'Greek NT':greek,Brenton:{},TVT:{ROM:{'8':[['15','Fixture English text']]}}},preferredNT:'TVT'},'../data/ignatiusReviewed.json':[],'../data/ancient-library.json':[],'../data/ancient-selections.json':[]});
test('explicit Scripture requests do not get silently replaced by unrelated topical verses',()=>{
 const missing=study.localStudy('Explain sonship in Romans 8:999','paul',undefined,[]);
 assert.ok(missing.text.includes('No requested verse was found'));assert.ok(!missing.links?.some(x=>x.kind==='scripture'));
 const found=study.collectStudyEvidence('Explain sonship in Romans 8:15','paul',undefined,[]);
 assert.equal(found.filter(x=>x.link?.kind==='scripture').length,1);
 assert.equal(found[0].link.edition,'TVT');assert.ok(found[0].excerpt.includes('Fixture English text'));
});
test('Pauline evidence differentiates undisputed letters and debated attribution',()=>{
 assert.ok(study.collectStudyEvidence('Ephesians 2:8','paul',undefined,[])[0].label.includes('authorship debated'));
 assert.ok(study.collectStudyEvidence('Philippians 3:21','paul',undefined,[])[0].label.includes('Pauline letter (Greek NT)'));
});
test('bibliographic links use the catalog, preserve selections and avoid loading full corpora for navigation',()=>{
 const s=read('src/data/FatherReading.ts');
 assert.ok(s.includes("'letter to the ephesians':'ignatius-eph'")&&s.includes('Selected passage available')&&s.includes('Open full source online'));
 assert.ok(s.includes("import catalog from './libraryCatalog.json'")&&!s.includes("require('./ancient-library.json')"));
});
