const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
function load(file){const filename=path.resolve(__dirname,file),mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;const original=mod.require.bind(mod);mod.require=id=>{const p=id.startsWith('.')?path.resolve(path.dirname(filename),id+'.ts'):'';return p&&fs.existsSync(p)?load(p):original(id);};mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);return mod.exports;}
const {parsePrivateLibrary}=load('../src/data/privateLibrary.ts');
function fixture(){
 const ids=['title-page','section-1','section-2','section-3','section-4','part-1','part-2','part-3','part-4','part-5','section-10','section-11','section-12','section-13','section-14','section-15','section-16',...Array.from({length:19},(_,i)=>'chapter-'+(i+1))];
 const book={format:'pm-audiobook-v1',title:'Synthetic test manuscript',edition:'test',cover:'data:image/jpeg;base64,AAAA',tracks:ids.map(id=>({id,title:id,text:'Test fixture. '.repeat(90)})),narrationTrackIds:ids.slice(0,29)};
 const codes=require('../src/data/scriptureBooks.json').nt,counts=[28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
 const books=codes.map((usfm,i)=>({usfm,osis:usfm,chapters:counts[i]}));
 const verses=[];for(const b of books)for(let chapter=1;chapter<=b.chapters;chapter++){const n=verses.length<7830?30:31;for(let verse=1;verse<=n;verse++)verses.push({id:b.osis+'.'+chapter+'.'+verse,osis:b.osis,chapter,verse,text:'Synthetic test verse',segments:[{text:'Synthetic test verse'}]});}
 // Exactly 260 chapters with 30 verses each, then add 153 unique rows.
 for(const v of verses.filter(v=>v.verse===1).slice(0,153)){const verse=31;verses.push({...v,verse,id:v.osis+'.'+v.chapter+'.'+verse});}
 return {format:'pm-private-library-v1',book,tvt:{meta:{abbreviation:'TVT'},books,verses}};
}
test('complete device library validates and preserves original text',()=>{const d=fixture();const p=parsePrivateLibrary(JSON.stringify(d));assert.equal(p.book.tracks.length,36);assert.equal(Object.keys(p.verses).length,27);assert.equal(Object.keys(p.details).length,7953);assert.equal(p.verses.MAT['1'][0][1],d.tvt.verses[0].text);});
test('reject incomplete translation, duplicate IDs and changed formatting',()=>{for(const mutate of [d=>d.tvt.verses.pop(),d=>{d.tvt.verses[1]={...d.tvt.verses[0]}},d=>{d.tvt.verses[0].segments[0].text='Different'}]){const d=fixture();mutate(d);assert.throws(()=>parsePrivateLibrary(JSON.stringify(d)));}});

test('local one-file installer preserves source data and refuses conflicting editions',()=>{
 const os=require('node:os'),{install,splitLibrary}=require('../scripts/install-private-library.cjs');
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'pm-library-'));
 try{
  const d=fixture(),filename=path.join(root,'combined.json');
  fs.writeFileSync(filename,JSON.stringify(d));const result=install(root,filename);
  assert.equal(result.sections,36);assert.equal(result.verses,7953);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'Patristic_Mystic_Complete_Book.json'),'utf8')),d.book);
  const tvtFile=path.join(root,'private-scripture','TVT-NT.json');
  assert.deepEqual(JSON.parse(fs.readFileSync(tvtFile,'utf8')),d.tvt);
  install(root,filename);
  const original=fs.readFileSync(tvtFile,'utf8');d.book.edition='different edition';fs.writeFileSync(filename,JSON.stringify(d));
  assert.throws(()=>install(root,filename),/Existing author content differs/);
  assert.equal(fs.readFileSync(tvtFile,'utf8'),original);
  d.tvt.verses.pop();assert.throws(()=>splitLibrary(JSON.stringify(d)));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('TVT OSIS cross references preserve numbered book names and ranges',()=>{
 const {ntCrossReference}=load('../src/data/scriptureBooks.ts');
 assert.deepEqual(ntCrossReference('1John.1.1-1John.1.2'),{book:'1JO',chapter:'1',verse:'1',label:'1 John 1:1–2'});
 assert.deepEqual(ntCrossReference('John.17.21'),{book:'JOH',chapter:'17',verse:'21',label:'John 17:21'});
 assert.equal(ntCrossReference('Ps.23.1'),null);
 assert.equal(ntCrossReference('invalid'),null);
});

test('TVT structural validator rejects redistributed chapter counts and malformed optional metadata',()=>{const {parseTVTExport}=load('../src/data/privateLibrary.ts');for(const mutate of [d=>{d.tvt.books[0].chapters--;d.tvt.books[1].chapters++;},d=>{d.tvt.verses[0].notes=[null]},d=>{d.tvt.verses[0].xrefs=[{}]},d=>{d.tvt.verses[0].segments=[null]}]){const d=fixture();mutate(d);assert.throws(()=>parseTVTExport(d.tvt));}const d=fixture();assert.equal(Object.keys(parseTVTExport(d.tvt).details).length,7953);});

test('separate private content check rejects missing and malformed sources without writing anything',()=>{
 const {checkSeparate}=require('../scripts/install-private-library.cjs'),os=require('node:os');
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'pm-check-'));
 try{
  assert.throws(()=>checkSeparate(root),/requires both/);
  const d=fixture(),book=path.join(root,'Patristic_Mystic_Complete_Book.json'),tvt=path.join(root,'private-scripture','TVT-NT.json');
  fs.writeFileSync(book,JSON.stringify(d.book));assert.throws(()=>checkSeparate(root),/requires both/);
  fs.mkdirSync(path.dirname(tvt));fs.writeFileSync(tvt,JSON.stringify(d.tvt));
  const original=fs.readFileSync(book,'utf8');
  assert.deepEqual(checkSeparate(root),{sections:36,verses:7953,edition:'test'});
  assert.equal(fs.readFileSync(book,'utf8'),original);
  d.tvt.verses.pop();fs.writeFileSync(tvt,JSON.stringify(d.tvt));assert.throws(()=>checkSeparate(root));
  fs.writeFileSync(tvt,JSON.stringify(fixture().tvt));d.book.tracks.pop();fs.writeFileSync(book,JSON.stringify(d.book));assert.throws(()=>checkSeparate(root));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
