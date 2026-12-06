const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('book shelf always uses actual artwork component, including when imported book has no embedded cover',()=>{
 const s=read('src/components/BookAudiobook.tsx');
 assert.ok(s.includes('<EpubFeaturedBook library={epub} owner={owner} legacyCover={book.cover}'));assert.ok(read('src/components/EpubLibrary.tsx').includes('source={{uri:installed.coverUri}}'));
 assert.ok(!s.includes('{book.cover?<ActualBookCover'));
 assert.equal((s.match(/<BookCoverImport\/>/g)||[]).length,2);
});
test('cover restoration is independent of manuscript and uses validated local images',()=>{
 const s=read('src/components/ActualBookCover.tsx');
 assert.ok(s.includes('[overrideKey,deviceBookCoverKey,bookCoverKey(owner)].map(key=>AsyncStorage.getItem(key).catch(()=>null))'));
 assert.ok(s.includes('Paths.cache')&&s.includes('EncodingType.Base64')&&s.includes('Image.getSize(uri'));
 const install=s.slice(s.indexOf('async function install()'));
 assert.ok(install.indexOf('Image.getSize(uri')<install.indexOf('AsyncStorage.setItem(overrideKey,next)'));
 assert.ok(install.includes('subscribers.forEach(notify=>notify(next))')&&!install.includes('setPrivateDeviceBook'));
 assert.ok(s.includes('resizeMode="contain"')&&s.includes('Cover unavailable'));
});
