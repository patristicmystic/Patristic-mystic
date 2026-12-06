const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('real imported artwork is reused for cover preview with no substitute image',()=>{
 const s=read('src/components/ActualBookCover.tsx');
 assert.ok(s.includes('const chosen=useImportedBookCover(cover)')&&s.includes('saved.override:validCover(cover)?cover:'));
 assert.ok(s.includes('accessibilityLabel="Enlarge official book cover"')&&s.includes('onRequestClose={()=>setPreview(false)}'));
 assert.ok(s.includes('source={{uri:uri!}} resizeMode="contain"')&&s.includes('Close cover'));
});
test('bookshelf preferences and recent ancient readings remain account scoped',()=>{
 const s=read('src/components/UnifiedLibrary.tsx'),a=read('src/screens/AncientLibraryScreen.tsx'),account=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes("'pm.library.view.v1.'+owner")&&s.includes("'pm.ancient.reading.v1.'+owner")&&s.includes('CONTINUE ANCIENT READING'));
 assert.ok(s.includes('page<w.pageCount')&&s.includes('onPress={()=>open(w)}'));
 assert.ok(a.includes('JSON.stringify({positions,saved,font,recent})')&&a.includes('setRecent(old=>old[0]===selected.id?old:'));
 assert.ok(account.includes("'pm.library.view.v1.'")&&account.includes("'pm.book.speech.v2.'+id+'.'")&&account.includes("'pm.print.position.v1.'+id+'.'"));
});
