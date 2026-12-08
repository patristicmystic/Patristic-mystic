const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('missing TVT has a direct visible importer that preserves the book',()=>{
 const bible=read('src/screens/BibleLibraryScreen.tsx'),provider=read('src/components/PrivateLibraryProvider.tsx');
 assert.ok(bible.includes('TVT is not installed on this device')&&bible.includes('<PrivateLibraryImport compact tvtOnly/>'));
 const branch=provider.slice(provider.indexOf("if(kind==='tvt')"),provider.indexOf('let p:PrivateLibrary;try'));
 assert.ok(branch.includes('parseTVTExport(JSON.parse(raw))')&&branch.includes('if(await file.text()!==raw)')&&branch.includes('installPrivateTVT(parsed.verses,parsed.details)'));
 assert.ok(!branch.includes('setPrivateDeviceBook')&&!branch.includes('activate(p)'));
});
test('Today keeps secondary content collapsed while retaining direct Scripture and menu access',()=>{
 const s=read('src/screens/TodayDashboard.tsx'),body=s.slice(s.indexOf('return <GestureDetector'));
 assert.ok(body.includes('accessibilityLabel="Open sanctuary menu"')&&body.includes('title="Scripture" detail={last?.label||readingLabel}')&&body.includes('studyReference:readingParams'));
 assert.ok(body.indexOf('More from your sanctuary')<body.indexOf('{moreToday&&<>'));
 assert.ok(body.indexOf('{moreToday&&<>')<body.indexOf("heading('Listen & grow')"));
});
test('Bible restoration cannot overwrite an active reader choice and writes are ordered',()=>{
 const s=read('src/screens/BibleLibraryScreen.tsx');
 assert.ok(s.includes('!requestedRef.current&&!readerTouched.current')&&s.includes('readerTouched.current=true'));
 assert.ok(s.includes('readingWrites.current=readingWrites.current.catch')&&s.includes('if(!restored||!focused||selecting||authorStudio)return;'));
 assert.ok(s.includes('Retry saved reading position')&&s.includes('setRestored(false);setReadingError'));
});
