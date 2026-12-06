const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
function load(filename){filename=path.resolve(filename);const mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;const original=mod.require.bind(mod);mod.require=id=>{const p=id.startsWith('.')?path.resolve(path.dirname(filename),id+'.ts'):'';return p&&fs.existsSync(p)?load(p):original(id);};mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);return mod.exports;}
const {dailyWords,localDayKey,patristicMysticWord,findDailyWordTrack}=load(path.resolve(__dirname,'../src/data/patristicMysticWord.ts'));
const library=require('../src/data/ancient-library.json');
const norm=t=>t.replace(/\s+/g,' ').trim();
test('each Patristic Mystic Word links to its exact primary-source excerpt',()=>{
 for(const word of dailyWords){
  const work=library.find(w=>w.id===word.father.workId);
  assert.ok(work,word.title);assert.ok(Number.isInteger(word.father.page)&&word.father.page>=0&&word.father.page<work.pages.length,word.title);
  assert.ok(norm(work.pages[word.father.page]).includes(norm(word.father.quote)),word.title+' quotation absent from cited page');
  for(const field of ['bookQuote','chapter','why','practice','prayer'])assert.ok(word[field].trim(),word.title+' '+field);
 }
});
test('daily word is stable during the local day and rotates through the curated entries',()=>{
 const titles=new Set();
 for(let i=0;i<dailyWords.length;i++){
  const morning=new Date(2026,11,1+i,0,1),evening=new Date(2026,11,1+i,23,59);
  assert.equal(localDayKey(morning),localDayKey(evening));assert.equal(patristicMysticWord(morning).title,patristicMysticWord(evening).title);titles.add(patristicMysticWord(morning).title);
 }
 assert.equal(titles.size,dailyWords.length);
 assert.equal(localDayKey(new Date(2026,0,2)),'2026-01-02');
});

test('daily word opens only a chapter containing the actual quotation',()=>{
 const word=dailyWords[0],fixture=require('./helpers/complete-book-fixture.cjs'),book=fixture('Before '+word.bookQuote.replace(/ /g,'  \n')+' after');
 assert.equal(findDailyWordTrack(book,word),'chapter-1');
 assert.equal(findDailyWordTrack(fixture('Unrelated text'),word),undefined);
 assert.equal(findDailyWordTrack({...book,tracks:book.tracks.slice(0,1)},word),undefined);
 assert.equal(findDailyWordTrack(null,word),undefined);
});
