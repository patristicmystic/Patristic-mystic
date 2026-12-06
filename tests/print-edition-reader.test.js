const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const print=read('src/components/PrintEditionReader.tsx'),shelf=read('src/components/BookAudiobook.tsx');
test('print edition is independent of manuscript install and uses the real page count',()=>{
 assert.ok(print.includes('COUNT=294')&&print.includes("p.pages.length!==COUNT"));
 assert.equal((shelf.match(/Original print edition · 294 pages/g)||[]).length,2);
 assert.ok(shelf.includes('<PrintEditionReader owner={owner}'));
 assert.ok(print.includes('ChapterSwipeRow enabled={ready&&focused')&&print.includes('direction=>move(pageRef.current+direction,true)'));
});
test('print import verifies every page before changing active slot',()=>{
 const install=print.slice(print.indexOf('async function install()'),print.indexOf('const action='));
 assert.ok(install.includes("target=old==='a'?'b':'a'"));
 assert.ok(install.includes('info.size!==expectedBytes'));
 assert.ok(install.indexOf('await writeAsStringAsync(manifest(target)')<install.indexOf('await AsyncStorage.setItem(SLOT_KEY,target)'));
 assert.ok(install.includes('if(target&&!committed)')&&install.includes('installationActive'));
});
test('print reading positions are scoped to account and source edition',()=>{
 assert.ok(print.includes("'pm.print.position.v1.'+owner+'.'+SOURCE"));
 assert.ok(print.includes('AsyncStorage.setItem(positionKey,String(next))'));
 assert.ok(print.includes('Math.min(COUNT,Math.trunc(n))'));
 assert.ok(print.includes("['19 · The City with No Temple',246]")&&print.includes("['Torn Veil Ministries',294]"));
});
