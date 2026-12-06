const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('ebook opens in focus mode and protects original saved position during failed restoration',()=>{
 const s=read('src/components/EpubLibrary.tsx'),h=read('src/data/ebookHtml.ts');
 assert.ok(s.includes('[quiet,setQuiet]=useState(true)')&&s.includes("quiet?'Tools':'Aa'"));
 assert.ok(s.includes('Promise.allSettled([AsyncStorage.getItem(key),AsyncStorage.getItem(prefs)])')&&s.includes('if(!positionRestored.current)return;'));
 assert.ok(s.includes('appearanceWrites.current=appearanceWrites.current.catch'));
 assert.ok(h.includes('function init(){if(initialized)return;')&&h.includes('Date.now()-lastTurn<240'));
});
test('readers prioritize text with optional tools and Greek study preserves original verse identifier',()=>{
 const b=read('src/components/BookAudiobook.tsx'),s=read('src/screens/BibleLibraryScreen.tsx');
 assert.ok(b.includes("setQuietReading(next==='Read')")&&b.includes('fontSize:pageIndex===0?28:17')&&b.includes('Listening options'));
 assert.ok(s.includes('selectable={!chapterSwipeEnabled}')&&s.includes("verseSection('greek','Original Greek'"));
 assert.ok(s.includes('No English-to-Greek word alignment is assumed.')&&s.includes("onChapter={moveChapter}"));
});
test('device speech speed changes apply to subsequent passages without stopping playback',()=>{
 const s=read('src/components/NarrationControl.tsx');
 const fn=s.slice(s.indexOf('function changeSpeed('),s.indexOf('const selectedVoice='));
 assert.ok(fn.includes('rateRef.current+delta*.05')&&fn.includes('savePrefs(voiceId,next)')&&!fn.includes('stop()'));
 assert.ok(s.includes('rate:rateRef.current,pitch:1')&&s.includes('Speed changes at the next passage.')&&s.includes('Faster playback'));
});
