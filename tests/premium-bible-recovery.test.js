const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'..','src/screens/BibleLibraryScreen.tsx'),'utf8');
test('reading-first Bible toolbar preserves direct passage, edition, search, audio and appearance access',()=>{
 const header=s.slice(s.indexOf('return <NativeView {...readerEdge}'),s.indexOf('{!!readingError'));
 for(const control of ['Choose passage, ','Choose Bible edition, ','Search Scripture','Listen to chapter','Reading tools and appearance'])assert.ok(header.includes(control));
 assert.ok(header.includes("changeMode('Study')")&&header.includes('setListeningOpen(v=>!v)')&&header.includes('PrivateLibraryImport compact tvtOnly'));
 assert.ok(!header.includes('Previous chapter')&&!header.includes('Next chapter'));
 assert.ok(s.includes('{listeningOpen&&<>')&&s.includes('onNext={finishChapter}'));
});
test('default chapter presentation is borderless and retains annotated source text, verse targets and chapter gestures',()=>{
 assert.ok(s.includes('backgroundColor:readingInk.page,borderWidth:0,borderRadius:0'));
 assert.ok(s.includes('readingSettings&&focusReading&&!plansOpen&&<NativeText'));
 assert.ok(s.includes('detail.segments.map')&&s.includes("selectVerse(r,'translation')")&&s.includes('seg.red?'));
 assert.ok(s.includes("accessibilityLabel={'Open verse '+number}")&&s.includes('minWidth:44,minHeight:44'));
 assert.ok(s.includes('onChapter={moveChapter}')&&s.includes('accessibilityLabel="Previous chapter"')&&s.includes('accessibilityLabel="Next chapter"'));
});
