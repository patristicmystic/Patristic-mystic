const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('reader appearance is account scoped and does not change manuscript pagination',()=>{
 const s=read('src/components/BookAudiobook.tsx'),a=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes("'pm.book.typography.v1.'+owner")&&s.includes('AsyncStorage.getItem(typographyKey)')&&s.includes('if(!typographyReady)return'));
 assert.ok(s.includes('bookReadingPages(track.text)')&&s.includes('lineHeight:Math.round(size*spacing)')&&s.includes("readingFont==='serif'"));
 assert.ok(a.includes("'pm.book.typography.v1.'"));
});
test('reading page jump is bounded and writes are ordered, not new pagination',()=>{
 const s=read('src/components/BookAudiobook.tsx');
 assert.ok(s.includes('!Number.isSafeInteger(n)||n<1||n>pages.length')&&s.includes("choose(track.id,false,'',n-1)"));
 assert.ok(s.includes('pageWrites.current=pageWrites.current.catch')&&s.includes('AsyncStorage.multiSet([[readKey,id],[pageKey,snapshot]])'));
 assert.ok(s.includes('onChapter={moveReadPage}')&&s.includes('&&!searchOpen&&!pageJump'));
});
test('print reader adds viewport-aware scaling without replacing original images',()=>{
 const s=read('src/components/PrintEditionReader.tsx');
 assert.ok(s.includes("fit==='page'")&&s.includes('(height-330)*WIDTH/HEIGHT')&&s.includes('available||width-48'));
 assert.ok(s.includes('source={{uri:pageUri(slot,page)}} resizeMode="contain"')&&s.includes('aspectRatio:WIDTH/HEIGHT'));
 assert.ok(s.includes('Print settings')&&s.includes('Reinstall print edition'));
});
