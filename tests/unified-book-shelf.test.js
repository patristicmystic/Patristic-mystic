const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),json=p=>JSON.parse(read(p));
test('unified book shelf includes every existing historical work and accurately labeled selection',()=>{
 const catalog=json('src/data/libraryCatalog.json'),works=json('src/data/ancient-library.json'),selections=json('src/data/ancient-selections.json');
 assert.equal(catalog.length,works.length+selections.length);assert.equal(new Set(catalog.map(w=>w.id)).size,catalog.length);
 for(const [list,selection] of [[works,false],[selections,true]])for(const w of list){const row=catalog.find(x=>x.id===w.id);assert.deepEqual(row,{id:w.id,author:w.author,title:w.title,collection:w.collection||'Christian',edition:w.edition,pageCount:w.pages.length,selection});}
});
test('book shelf remains available without author import and links to offline reading with resume',()=>{
 const shelf=read('src/components/UnifiedLibrary.tsx'),book=read('src/components/BookAudiobook.tsx'),reader=read('src/screens/AncientLibraryScreen.tsx');
 assert.equal((book.match(/<UnifiedLibrary\/>/g)||[]).length,2);
 assert.ok(shelf.includes("resume:true,openRequest:Date.now()")&&shelf.includes("navigation.navigate('Home',{screen:'AncientLibrary',params})")&&shelf.includes("w.selection?'Selected passage':'Collected text'"));
 assert.ok(reader.includes('positionsRef.current[work.id]??0')&&reader.includes('route?.params?.openRequest')&&reader.includes('<ChapterSwipeRow enabled={focused}'));
});
