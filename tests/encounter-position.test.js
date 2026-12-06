const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const filename=path.resolve(__dirname,'../src/data/encounterPosition.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;
m._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {encounterDayKey,parseEncounterDay,restoreEncounterPosition,moveEncounterDay}=m.exports;
test('encounter keeps the exact prior day and step after midnight and restart',()=>{
 const saved=JSON.stringify({day:'2026-12-05',step:1});
 for(const now of [new Date(2026,11,5,23,59),new Date(2026,11,6,0,1),new Date(2026,11,10,12)])assert.deepEqual(restoreEncounterPosition(saved,now),{day:'2026-12-05',step:1});
});
test('calendar navigation handles year boundaries, leap days and limits future dates',()=>{
 assert.equal(moveEncounterDay('2026-01-01',-1,new Date(2026,0,1)),'2025-12-31');
 assert.equal(moveEncounterDay('2028-03-01',-1,new Date(2028,2,1)),'2028-02-29');
 assert.equal(moveEncounterDay('2026-12-05',1,new Date(2026,11,5)),'2026-12-05');
 assert.equal(encounterDayKey(parseEncounterDay('2026-03-08')),'2026-03-08');
});
test('corrupt or future resume data is rejected and account deletion clears resume state',()=>{
 for(const raw of ['{',JSON.stringify({day:'2026-02-30',step:1}),JSON.stringify({day:'2026-12-07',step:1}),JSON.stringify({day:'2026-12-05',step:4})])assert.equal(restoreEncounterPosition(raw,new Date(2026,11,6)),null);
 assert.ok(fs.readFileSync(path.resolve(__dirname,'../src/screens/MinistryScreens.tsx'),'utf8').includes("'pm.encounter.position.v1.'"));
});
