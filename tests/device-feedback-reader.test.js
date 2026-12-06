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
 assert.ok(!s.includes('Animated.timing(arrival')&&s.includes('duration:620,')&&s.includes('duration:280,')&&s.includes('setTimeout(finish,1600)'));
});

test('Scripture body has chapter gesture, verse tools open the requested section and chapter move returns to top',()=>{const s=read('src/screens/BibleLibraryScreen.tsx');assert.ok(s.includes('<ChapterSwipeRow enabled={chapterSwipeEnabled} chapterKey={chapterKey} onChapter={moveChapter} onLayout='));assert.ok(s.includes("setVerseTools(tool?[tool]:[]);setActiveVerse(r)")&&s.includes("selectVerse(r,'translation')")&&s.includes('Highlight saved on this device.'));assert.ok(s.includes('readerScroll.current?.scrollTo({y:0,animated:false});setChapter(target)'));});
test('book reading and narration keep independent chapter positions and display imported edition',()=>{const s=read('src/components/BookAudiobook.tsx');const switchMode=s.slice(s.indexOf('function switchReading(next:Mode)'),s.indexOf('function backToLibrary()'));assert.ok(switchMode.includes('setMode(next);')&&!switchMode.includes('setReadId(')&&!switchMode.includes('setListenId(')&&s.includes("readKey='pm.book.reader.v2.'+owner,listenKey='pm.book.audio.v2.'+owner")&&s.includes('Alberto Carlesimo · {book.edition}'));const a=read('src/data/audiobook.ts');assert.ok(a.includes('return !!book&&book.tracks.length===36'));});
test('account journal reports failed saves and makes local writing directly accessible',()=>{const s=read('src/screens/MinistryScreens.tsx'),j=read('src/screens/PersonalSanctuaryScreen.tsx');assert.ok(s.includes('journalLock.current=true')&&s.includes('Account save not confirmed. Your draft is retained.')&&s.includes('Your device journal works offline. Account copies are stored separately.')&&s.includes('Open private journal'));assert.ok(j.includes("setFilter('All');setQuery('');setNotice('Journal entry saved on this device.')"));});

test('book scroll restoration is owner and section scoped and avoids saving stale offsets during asynchronous restore',()=>{const s=read('src/components/useBookScrollPosition.ts'),book=read('src/components/BookAudiobook.tsx'),screen=read('src/screens/BookCompanionScreen.tsx'),account=read('src/screens/MinistryScreens.tsx');assert.ok(s.includes("'pm.book.offset.v1.'+owner+'.'+id")&&s.includes('if(current.current!==p||p.desired!==undefined)return')&&s.includes('if(!p?.ready)return')&&s.includes('cancelAnimationFrame(p.frame)'));assert.ok(book.includes("mode!=='Read'||contents||searchOpen||!onReadPosition")&&book.includes("track.id+'.'+track.text.length+'.'+size"));assert.ok(screen.includes('onScroll={readerPosition.onScroll}')&&screen.includes('onReadPosition={readerPosition.register}'));assert.ok(account.includes("key.startsWith('pm.book.offset.v1.'+id+'.')"));});
