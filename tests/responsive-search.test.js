const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const filename=path.resolve(__dirname,'../src/data/editionTextSearch.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;m._compile(ts.transpileModule(read('src/data/editionTextSearch.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
const {searchEditionText}=m.exports;
test('cooperative Scripture search keeps original text, order, edition and 60-result bound',async()=>{
 const corpus={ROM:{'1':Array.from({length:100},(_,i)=>[String(i+1),'Χάρις and Grace '+i])},GAL:{'1':[['1','grace']]}};
 const matches=await searchEditionText('Greek NT',corpus,'χαρισ');
 assert.equal(matches.length,60);assert.equal(matches[0].text,'Χάρις and Grace 0');assert.equal(matches[59].number,'60');assert.equal(matches[0].edition,'Greek NT');
 assert.deepEqual(await searchEditionText('Greek NT',corpus,'  '),[]);
});
test('a long offline search yields between batches and can discard stale work',async()=>{
 const corpus={ROM:{'1':Array.from({length:1500},(_,i)=>[String(i+1),i===1499?'rare match':'unrelated'])}};
 let yields=0;
 const hits=await searchEditionText('TVT',corpus,'rare',()=>false,async()=>{yields++});
 assert.ok(yields>=5);assert.equal(hits[0].number,'1500');
 let cancelled=false;const stale=await searchEditionText('TVT',corpus,'rare',()=>cancelled,async()=>{cancelled=true});assert.equal(stale,null);
});
test('approved UI keeps stable animation objects and defers full book excerpt matching',()=>{
 const tab=read('src/navigation/GlassTabBar.tsx'),home=read('src/screens/TodayDashboard.tsx'),bible=read('src/screens/BibleLibraryScreen.tsx');
 assert.match(tab,/const lens=useSharedValue\(/);
 assert.match(tab,/usePanGesture\(\{[\s\S]*?runOnJS:false/);
 assert.match(tab,/useAnimatedStyle\(\(\)=>\(\{transform:\[\{translateX:lens\.get\(\)\*slot/);
 assert.doesNotMatch(tab,/PanResponder|setHover/);
 assert.match(home,/wordOpen\?findDailyWordTrack\(activeBook,activeWord\):undefined/);
 assert.match(bible,/searchGeneration\.current\+\+/);assert.match(bible,/await searchEditionText\(edition,metadata\(edition\),input,cancelled\)/);
});
