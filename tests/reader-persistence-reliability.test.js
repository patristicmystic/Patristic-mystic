const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/components/BookAudiobook.tsx'),'utf8');
test('failed individual reader storage lookup does not discard surviving saved positions',async()=>{
 const expression=source.match(/Promise\.all\(\[readKey,listenKey,sizeKey,pageKey\]\.map\(key=>AsyncStorage\.getItem\(key\)\.catch\(\(\)=>null\)\)\)/)?.[0];
 assert.ok(expression);
 const read=new Function('AsyncStorage','readKey','listenKey','sizeKey','pageKey','return '+expression);
 const keys=['read','listen','size','page'];
 for(const failed of keys){
  const results=await read({getItem:async key=>{if(key===failed)throw Error('synthetic storage failure');return key+'-saved';}},...keys);
  assert.deepEqual(results,keys.map(key=>key===failed?null:key+'-saved'));
 }
});
test('reader theme and text size wait for restoration and serialize preference writes',()=>{
 assert.ok(source.includes('if(!themeReady)return;setReadingTheme(next)'));
 assert.ok(source.includes('finally(()=>{if(active)setThemeReady(true);})'));
 assert.ok(source.includes('themeWrites.current=themeWrites.current.catch'));
 assert.ok(source.includes('if(!ready)return;const next=Math.min(31,Math.max(15,sizeRef.current+delta))'));
 assert.ok(source.includes('sizeRef.current=next;setSize(next)')&&source.includes('sizeRef.current=n;setSize(n)'));
 assert.ok(source.includes('sizeWrites.current=sizeWrites.current.catch'));
});
test('all listening section changes use one ordered persistence path',()=>{
 assert.equal((source.match(/AsyncStorage\.setItem\(listenKey,/g)||[]).length,1);
 assert.ok(source.includes('listenWrites.current=listenWrites.current.catch'));
 for(const id of ['request.trackId','id','readId'])assert.ok(source.includes('selectListeningSection('+id+');'));
 assert.ok(source.includes('function selectListeningSection(id:string){saveListeningSection(id);restartListeningRun();}'));
 assert.ok(source.includes('if(selectionEpoch.current===playRequest)saveListeningSection(id);'));
 assert.ok(source.includes('saveListeningSection(n);'));
 assert.ok(source.includes("listenKey='pm.book.audio.v2.'+owner"));
});
