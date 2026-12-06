const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('official cover preferences restore independently and preview only mounts on demand',()=>{
 const s=read('src/components/ActualBookCover.tsx');
 assert.ok(s.includes('[overrideKey,deviceBookCoverKey,bookCoverKey(owner)].map(key=>AsyncStorage.getItem(key).catch(()=>null))'));
 assert.ok(s.includes('usable&&preview&&<Modal')&&s.includes('Math.max(1,Math.min(screenWidth-36'));
 assert.ok(s.includes('Official cover of A House Not Made With Hands'));
});
test('historical artwork falls back by source identity without cropping or substituting a different witness',()=>{
 const w=read('src/components/WitnessPortrait.tsx'),b=read('src/components/LibraryBookCover.tsx');
 for(const s of [w,b])assert.ok(s.includes('source&&failedSource!==source')&&s.includes('setFailedSource(source)')&&s.includes('resizeMode="contain"'));
 assert.ok(w.includes('ambiguous?undefined:resolveFatherPortrait(id,name,null)')&&b.includes('spec.monogram'));
});
