const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const shelf=read('src/components/BookAudiobook.tsx'),provider=read('src/components/PrivateLibraryProvider.tsx');
test('replacement is offered on the installed shelf and asks for approval before saving',()=>{
 assert.ok(shelf.includes("Replace book edition from Files"));
 const start=shelf.indexOf('async function install()'),end=shelf.indexOf('if(!book&&showStudy)',start),install=shelf.slice(start,end);
 assert.ok(install.indexOf("Alert.alert('Replace installed book?'")<install.indexOf('await saveDeviceBook(parsed)'));
 assert.ok(install.indexOf("if(book)throw Error('The replacement could not be saved")<install.indexOf('await AsyncStorage.setItem(sharedKey'));
 assert.ok(install.indexOf('await saveDeviceBook(parsed)')<install.indexOf('setPrivateDeviceBook(parsed)'));
 assert.ok(shelf.includes('if(raw!==JSON.stringify(parsed))'));
 assert.ok(shelf.includes('<CompleteBook key={revision}'));
});
test('startup restores the newest standalone author edition without replacing TVT',()=>{
 const startup=provider.slice(provider.indexOf('useEffect(()=>'),provider.indexOf('async function install(kind:'));
 assert.ok(startup.includes('activate(p)')&&startup.includes('combinedTime=file.modificationTime||0'));
 assert.ok(startup.includes("['pm-complete-book-v2.json','pm-complete-book-v2.backup.json']"));
 assert.ok(!startup.includes('pending.json'));
 assert.ok(startup.includes('(file.modificationTime||0)<=combinedTime'));
 assert.ok(startup.includes('if(isCompleteBook(book)){setPrivateDeviceBook(book);break;}'));
});
test('reader appearance is local to account and page content; existing swipe remains',()=>{
 assert.ok(shelf.includes("['app','paper','sepia','night']"));
 assert.ok(shelf.includes("const themeKey='pm.book.theme.v1.'+owner"));
 assert.ok(shelf.includes('AsyncStorage.setItem(themeKey,next)')&&shelf.includes('AsyncStorage.getItem(themeKey)'));
 assert.ok(shelf.includes('backgroundColor:ink.background')&&shelf.includes('color:ink.text,fontSize:size'));
 assert.ok(shelf.includes('onChapter={moveReadPage}')&&shelf.includes('through the manuscript'));
});
