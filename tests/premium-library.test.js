const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('featured library retains actual cover, book modes and private import controls',()=>{
 const s=read('src/components/BookAudiobook.tsx');
 for(const term of ['TEXT EDITION & STUDY TOOLS','Library settings','<EpubFeaturedBook library={epub}',"switchReading('Read')","switchReading('Listen')","switchReading('Study')",'onPrint={onOpenPrint}','<BookCoverImport/>','onReplace,replacing','setSavedOnly(true)','open:openSearch'])assert.ok(s.includes(term),term);
 assert.ok(read('src/components/EpubLibrary.tsx').includes('actualWidth>=520&&fontScale<=1.2'));
});
test('ancient collection preserves catalog IDs, source labels and resumable navigation in both layouts',()=>{
 const s=read('src/components/UnifiedLibrary.tsx'),catalog=JSON.parse(read('src/data/libraryCatalog.json'));
 assert.equal(new Set(catalog.map(w=>w.id)).size,catalog.length);
 assert.ok(s.includes("workId:work.id,collection:work.collection,resume:true")&&s.includes("navigation.navigate('AncientLibrary',params)"));
 assert.ok(s.includes('layout===\'shelf\'&&available>=290&&fontScale<=1.25')&&s.includes('!pending&&<View'));
 assert.ok(s.includes("w.selection?'Selected passage':'Collected text'")&&s.includes('are not original covers'));
});
