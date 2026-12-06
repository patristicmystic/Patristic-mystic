const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('Temple links distinguish the outer precinct from the inner sanctuary',()=>{
 const w=JSON.parse(read('src/data/ancient-library.json')).find(w=>w.id==='josephus-war');
 assert.ok(w.pages[130].includes('partition made of stone')&&w.pages[131].includes('nothing at all'));
 const s=read('src/screens/SacredSpacesScreen.tsx');
 assert.ok(s.includes('readingPage:station>=4?131:130')&&s.includes('[0,1,4,5].includes(station)')&&s.includes('Jewish War 5.5.5; Leviticus 16'));
});
test('available voice refresh is foreground scoped and preference writes are serialized',()=>{
 const s=read('src/components/NarrationControl.tsx');
 assert.ok(s.includes("if(s==='active')refresh()")&&s.includes('id===revision')&&s.includes('preferenceWrites.current.catch'));
});
test('public narration sample is a dry run without manuscript or billing confirmation',()=>{
 const out=execFileSync(process.execPath,[path.join(root,'scripts/record-book.cjs'),'sample'],{encoding:'utf8'});
 assert.ok(out.includes('Dry run only.')&&out.includes('1 recording(s)'));
});
test('TVT audit compares parsed data exactly while reporting counts rather than text',()=>{
 const {same}=require('../scripts/audit-private-tvt.cjs');
 assert.equal(same({b:1,a:['x']},{a:['x'],b:1}),true);
 assert.equal(same({a:['x']},{a:['y']}),false);
 const s=read('scripts/audit-private-tvt.cjs');assert.ok(s.includes('parseTVTExport(data)')&&s.includes('const {parsed,...summary}=audit')&&s.includes('versesWithRedLetters'));
});
