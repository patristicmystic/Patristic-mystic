const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Bible font preference restores before editing, serializes writes and supports rapid taps',()=>{
 const s=read('src/screens/BibleLibraryScreen.tsx');
 assert.ok(s.includes('sizeRef.current=n;setSize(n)')&&s.includes('sizeRef.current+delta'));
 assert.ok(s.includes('fontWrites.current=fontWrites.current.catch')&&s.includes('if(!sizeReady)return'));
 assert.ok(s.includes('disabled={!sizeReady||size<=16}')&&s.includes('disabled={!sizeReady||size>=32}'));
 assert.ok(s.includes('Unable to save Scripture text size.'));
});
test('Bible comparison and reading controls adapt to narrow and large-text layouts',()=>{
 const s=read('src/screens/BibleLibraryScreen.tsx');
 assert.ok(s.includes('stackedReader=width<360||fontScale>=1.4'));
 assert.ok(s.includes("parallel&&width>=760&&!stackedReader?'row':'column'"));
 assert.ok(s.includes("flexDirection:stackedReader?'column':'row'"));
 assert.ok(s.includes('showVerseNumber={false}')&&s.includes('onChapter={moveChapter}'));
});
test('manuscript appearance controls reflow and audiobook uses original cover with responsive sizing',()=>{
 const s=read('src/components/BookAudiobook.tsx');
 assert.ok(s.includes('listeningCoverWidth=Math.min(224,width*.48)'));
 assert.ok(s.includes('source={{uri:epub.installed.coverUri}}')&&s.includes('width={listeningCoverWidth}'));
 assert.ok(s.includes("flexBasis:stackedReader?'100%':'45%'")&&s.includes("flexBasis:stackedReader?'100%':'28%'"));
 assert.ok(s.includes("active={focused&&mode==='Listen'}"));
 assert.ok(s.includes("source!==undefined?'Recorded audiobook'"));
 assert.ok(s.includes("deviceNarrationAllowed?'Device narration · optional':'Recording unavailable'"));
});
