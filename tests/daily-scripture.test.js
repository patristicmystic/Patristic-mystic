const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
function load(file){const filename=path.resolve(__dirname,file),mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;const original=mod.require.bind(mod);mod.require=id=>{const p=id.startsWith('.')?path.resolve(path.dirname(filename),id+'.ts'):'';return p&&fs.existsSync(p)?load(p):original(id);};mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);return mod.exports;}
const {dailyScripture,wordOfDay}=load('../src/data/dailyScripture.ts');
const {scriptureCorpus:installed}=load('../src/data/scriptureCorpus.ts');
test('fourteen daily Scripture cards are exact bundled verses with matching edition and valid route',()=>{const corpus=installed,seen=new Set();for(let d=1;d<=14;d++){const v=dailyScripture(new Date(2026,11,d));assert.ok(v.text.trim(),v.label);assert.equal(corpus[v.edition][v.book][v.chapter].find(r=>String(r[0])===v.verse)[1],v.text);seen.add(v.label);}assert.equal(seen.size,installed.TVT?12:14);});
test('all canonical Hour Psalm selections are present in Brenton',()=>{const b=require('../src/data/scriptureLibrary.json').Brenton,ps=Object.keys(b).find(k=>['psa','ps','psalm','psalms'].includes(k.toLowerCase()));for(const n of ['5','89','100','16','24','50','53','54','90','83','84','85','140'])assert.ok(b[ps][n]?.length,n);});

test('Word of the Day uses real installed verses or exact book excerpts, never missing NASB',()=>{for(let d=1;d<=40;d++){const w=wordOfDay(new Date(2026,11,d));assert.ok(w.text.trim());if(w.kind==='scripture'){assert.equal(installed[w.edition][w.book][w.chapter].find(r=>r[0]===w.verse)[1],w.text);}else{const {bundledBook}=load('../src/data/bundledBook.ts');assert.ok(bundledBook.tracks.find(t=>t.id===w.trackId).text.replace(/\s+/g,' ').includes(w.text.replace(/\s+/g,' ')));}}});

test('available Word of the Day sources rotate evenly, including device-installed book excerpts',()=>{
 const {verifiedBookWords}=load('../src/data/dailyScripture.ts');
 const wisdom=require('../src/data/dailyWisdom.json');
 const example=require('./helpers/complete-book-fixture.cjs')(wisdom[0].quote);
 assert.equal(verifiedBookWords({...example,tracks:example.tracks.slice(0,1)}).length,0);
 const words=verifiedBookWords(example);
 assert.ok(words.length>0);
 const sources=new Set([words[0].source,'Septuagint · Brenton']);
 if(installed.TVT)sources.add('TVT');if(installed.NASB&&Object.keys(installed.NASB).length)sources.add('NASB');
 const rotation=Array.from({length:sources.size},(_,i)=>wordOfDay(new Date(2026,11,i+1),words).source);
 assert.equal(new Set(rotation).size,sources.size);
 assert.deepEqual(new Set(rotation),sources);
 assert.equal(verifiedBookWords({...example,tracks:[]}).length,0);
});

test('verified author excerpts invalidate when the source edition changes, including in-place corrections',()=>{const {verifiedBookWords}=load('../src/data/dailyScripture.ts');const q=require('../src/data/dailyWisdom.json')[0].quote;const book=require('./helpers/complete-book-fixture.cjs')(q);const first=verifiedBookWords(book);assert.ok(first.some(w=>w.text===q));assert.equal(verifiedBookWords(book),first);book.tracks=book.tracks.map(t=>({...t,text:t.text.split(q).join('Corrected wording not matching the quotation.')}));assert.ok(!verifiedBookWords(book).some(w=>w.text===q));const replacement=require('./helpers/complete-book-fixture.cjs')(q);assert.ok(verifiedBookWords(replacement).some(w=>w.text===q));});
