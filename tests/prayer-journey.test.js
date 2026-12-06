const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const filename=path.resolve(__dirname,'../src/data/prayerJourney.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;
m._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {psalterRanges,prayerSteps,validPsalterPosition,nextPsalterPosition}=m.exports;
test('twenty Psalter sessions cover every LXX Psalm 1–150 exactly once with bundled text',()=>{
 const psalms=require('../src/data/scriptureLibrary.json').Brenton.PSA;
 const numbers=psalterRanges.flatMap(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i));
 assert.equal(psalterRanges.length,20);assert.deepEqual(numbers,Array.from({length:150},(_,i)=>i+1));
 for(const n of numbers)assert.ok(psalms[n]?.length,'Missing Psalm '+n);
});
test('Psalter progress is bounded and advances only one session',()=>{
 for(const bad of [null,-1,21,1.2,'2',NaN])assert.equal(validPsalterPosition(bad),0);
 assert.equal(nextPsalterPosition(0),1);assert.equal(nextPsalterPosition(19),20);assert.equal(nextPsalterPosition(20),20);
});
test('guided prayer is a five-stage devotional rather than a purported canonical office',()=>{
 assert.deepEqual(prayerSteps.map(p=>p.label),['Stillness','Thanksgiving','Scripture','Intercession','Closing prayer']);
 assert.ok(prayerSteps.every(p=>p.prompt.trim()));
 assert.ok(fs.readFileSync('src/components/PrayerJourney.tsx','utf8').includes('not a canonical prayer office'));
});
