const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const mod={exports:{}};
new Function('module','exports',ts.transpileModule(read('src/data/audiobook.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod,mod.exports);
const {narrationStorageIdentity}=mod.exports;
test('narration identity changes with edition, track or same-length edited text',()=>{
 const track={id:'chapter-1',title:'Chapter',text:'The Word became flesh.'};
 const base=narrationStorageIdentity('2026',track);
 assert.equal(base,narrationStorageIdentity('2026',{...track}));
 assert.notEqual(base,narrationStorageIdentity('2027',track));
 assert.notEqual(base,narrationStorageIdentity('2026',{...track,id:'chapter-2'}));
 assert.notEqual(base,narrationStorageIdentity('2026',{...track,text:'The Word became fresh.'}));
});
test('both readers use motion-aware transitions without replacing swipe handlers',()=>{
 const t=read('src/components/ReadingPageTransition.tsx'),book=read('src/components/BookAudiobook.tsx'),print=read('src/components/PrintEditionReader.tsx');
 assert.ok(t.includes('isReduceMotionEnabled')&&t.includes('reduceMotionChanged')&&t.includes('useNativeDriver:true'));
 assert.ok(t.includes('if(previous.current===pageKey)return'));
 for(const s of [book,print])assert.ok(s.includes('<ChapterSwipeRow')&&s.includes('<ReadingPageTransition'));
 assert.ok(book.includes("link('Focus'")&&book.includes("link('Tools'"));
 assert.ok(book.includes("link('Listen to section',listenToCurrentSection)")&&book.includes("link('Read this section',readListeningSection)"));
 assert.ok(book.includes("'pm.book.speech.v2.'+owner+'.'+audioIdentity")&&book.includes("bookRecordingKey(owner,audioIdentity,localSource)")&&read("src/data/bookPlaybackQueue.ts").includes("'pm.book.recording.v3.' + owner + '.' + identity"));
});
