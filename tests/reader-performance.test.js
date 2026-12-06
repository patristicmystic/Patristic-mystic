const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('book reader defers searches, withholds stale results and reuses paragraph parsing',()=>{
 const s=read('src/components/BookAudiobook.tsx');assert.ok(s.includes('deferredQuery=useDeferredValue(query)')&&s.includes('query!==deferredQuery')&&s.includes('!searchPending&&hits.map')&&s.includes('if(!searchPending)choose(id,false,deferredQuery.trim())'));assert.ok(s.includes('const paragraphs=useMemo(')&&s.includes('{paragraphs.map'));
 const c=read('src/screens/BookCompanionScreen.tsx');assert.ok(c.includes('if(selected===null)return;')&&c.includes('const verified=React.useMemo(()=>item?verifiedBookWords')&&c.includes('onReaderJump={jumpToReader}'));
});
test('Greek morphology lookup occurs on selection and requires full contextual alignment',()=>{
 const s=read('src/components/GreekStudyVerse.tsx'),a=s.indexOf('function contextualTag(index:number)'),b=s.indexOf('let position=0;',a);
 assert.ok(a>=0&&b>a);const guard=s.slice(a,b);assert.ok(guard.includes("if(String(edition)!=='Greek NT')return undefined;")&&guard.includes('tagged.length===words.length')&&guard.includes('tagged.every((t,i)=>t[0]===words[i])'));assert.equal((s.match(/morphologyIndex\(\)\[reference\]/g)||[]).length,1);assert.ok(s.includes('onPress={()=>{\n       const tag=contextualTag(index);'));
});
test('installed book artwork supports verified override and deduplicates local cache writes',()=>{
 const s=read('src/components/ActualBookCover.tsx');assert.ok(s.includes('React.memo(ActualBookCover)')&&s.includes('AsyncStorage.getItem(overrideKey)')&&s.includes('if(existing)return existing')&&s.includes('pending.set(uri,job)')&&s.includes('if(!info.exists||info.isDirectory||info.size!==size)'));
});
