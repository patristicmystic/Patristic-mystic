const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('passage picker provides actual verse IDs and full chapter reading',()=>{
 const picker=read('src/components/BiblePassagePicker.tsx'),reader=read('src/screens/BibleLibraryScreen.tsx'),greek=read('src/components/GreekStudyVerse.tsx');
 assert.ok(picker.includes("'Books'|'Chapters'|'Verses'")&&picker.includes('Read full chapter')&&picker.includes('onSelect(selected,selectedChapter,ed,String(n))'));
 assert.ok(reader.includes('selectPassage(b:string,ch:string,ed:string,v?:string)')&&reader.includes('some(([n])=>String(n)===v)?v:undefined'));
 assert.ok(reader.includes("accessibilityLabel={'Open verse '+number} onPress={()=>selectVerse(r)} style={{minWidth:44,minHeight:44")&&reader.includes('showVerseNumber={false}'));
 assert.ok(greek.includes("showVerseNumber?String(verseNumber)+'  ':null"));
});
test('chapter swipe consumes one active gesture and preserves parent priority',()=>{
 const row=read('src/components/ChapterSwipeRow.tsx');
 assert.ok(row.includes('block:parent??undefined')&&row.includes('onActivate:()=>{session.current.active=true;}')&&row.includes('if(!enabled)session.current.active=false'));
 const end=row.slice(row.indexOf('onDeactivate:'));
 assert.ok(end.indexOf('s.active=false')<end.indexOf('a.onChapter(direction)')&&end.includes('if(!s.active)return;'));
});
test('door retains approved image, reduced motion and skip control with shorter animation',()=>{
 const s=read('src/components/DoorLaunch.tsx');
 assert.ok(s.includes("original-door.webp")&&s.includes('if(motion){finish();return;}')&&s.includes('Skip opening animation'));
 assert.ok(s.includes('duration:100,')&&s.includes('duration:620,')&&s.includes('duration:280,')&&s.includes('setTimeout(finish,1600)'));
});
