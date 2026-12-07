const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
function load(book,recordings){
 const filename=path.join(__dirname,'../src/data/bundledBook.ts'),m=new Module(filename,module);
 m.filename=filename;m.paths=module.paths;
 m.require=id=>{if(id==='./generated/book.json')return {__esModule:true,default:book};if(id==='./generated/bookAudio')return {bookAudio:recordings};if(id==='./audiobook')return {isCompleteBook:()=>true};throw Error('Unexpected import '+id);};
 m._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
 return m.exports;
}
const makeBook=()=>({edition:'test edition',tracks:['title-page','section-1','chapter-1','section-2','chapter-2'].map(id=>({id,text:id})),narrationTrackIds:['chapter-1','chapter-2']});
test('additional reviewed recordings remain accessible when a title page has no audio',()=>{
 const book=makeBook(),m=load(book,{'section-1':0,'chapter-1':1,'section-2':2,'chapter-2':3});
 assert.deepEqual(m.narrativeIds(book),['section-1','chapter-1','section-2','chapter-2']);
 const imported=makeBook();
 assert.deepEqual(m.narrativeIds(imported),['section-1','chapter-1','section-2','chapter-2']);
 assert.equal(m.bundledRecording(imported,imported.tracks[1]),0);
 imported.tracks[1].text='Changed manuscript text';
 assert.deepEqual(m.narrativeIds(imported),['chapter-1','section-2','chapter-2']);
 imported.edition='other edition';
 assert.deepEqual(m.narrativeIds(imported),['chapter-1','chapter-2']);
});
test('unreviewed extra sections stay excluded, while core text remains accessible',()=>{
 const book=makeBook(),m=load(book,{'section-2':2});
 assert.deepEqual(m.narrativeIds(book),['chapter-1','section-2','chapter-2']);
});
