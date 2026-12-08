const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Module=require('node:module');
const ts=require('typescript');

const filename=path.resolve(__dirname,'../src/data/bookPlaybackQueue.ts');
const script=new Module(filename,module);
script._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {bookPlaybackQueue,bookRecordingKey,readBookPlaybackPreferences,savedBookSeconds,updateBookQueue}=script.exports;

test('native book queue mixes bundled and imported recordings in order and stops at an unavailable section',()=>{
 const track=(id,source)=>({id,title:id,source,storageKey:bookRecordingKey('reader','edition.'+id,typeof source==='string'?source:undefined)});
 const recordings={intro:track('intro',0),'chapter-1':track('chapter-1','file:///private/chapter-1.mp3'),'chapter-3':track('chapter-3',2)};
 const order=['intro','chapter-1','chapter-2','chapter-3'];
 assert.deepEqual(bookPlaybackQueue(order,'intro',id=>recordings[id]),[recordings.intro,recordings['chapter-1']]);
 assert.deepEqual(bookPlaybackQueue(order,'chapter-3',id=>recordings[id]),[recordings['chapter-3']]);
 assert.deepEqual(bookPlaybackQueue(order,'chapter-2',id=>recordings[id]),[]);
 assert.deepEqual(bookPlaybackQueue(order,'unknown',id=>recordings[id]),[]);
 assert.equal(recordings.intro.storageKey,'pm.book.recording.v3.reader.edition.intro');
 assert.equal(recordings['chapter-1'].storageKey,'pm.book.recording.v3.reader.edition.chapter-1.chapter-1.mp3');
});

test('Auto-next and the sleep boundary change upcoming native items without touching the active item',()=>{
 const sources=['first','second','third','fourth'].map(uri=>({uri:'file:///'+uri+'.mp3'}));
 const native=[...sources];
 const player={currentIndex:1,get trackCount(){return native.length;},remove(index){native.splice(index,1);},add(source){native.push(source);}};
 updateBookQueue(player,sources,false);
 assert.deepEqual(native,sources.slice(0,2));
 assert.equal(native[player.currentIndex],sources[1]);
 updateBookQueue(player,sources,true);
 assert.deepEqual(native,sources);
 updateBookQueue(player,sources,false);
 assert.throws(()=>updateBookQueue(player,[...sources.slice(0,3),{}],true),/unavailable/);
 assert.deepEqual(native,sources.slice(0,2));
});

test('native resume validates previous single-track saved offsets',()=>{
 assert.equal(savedBookSeconds('26.25',70),26.25);
 for(const raw of [null,'x','-1','Infinity','70','69.75'])assert.equal(savedBookSeconds(raw,70),0);
});

test('saved audiobook preferences restore only supported rates and explicit background consent',()=>{
 assert.deepEqual(readBookPlaybackPreferences('{"rate":1.5,"background":true}'),{rate:1.5,background:true});
 assert.deepEqual(readBookPlaybackPreferences('{"rate":8,"background":"true"}'),{rate:1,background:false});
 for(const invalid of [null,'{','null','[]']){
  assert.deepEqual(readBookPlaybackPreferences(invalid),{rate:1,background:false});
 }
});
