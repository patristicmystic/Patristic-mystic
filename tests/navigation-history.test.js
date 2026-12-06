const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const filename=path.resolve(__dirname,'../src/navigation/visitHistory.ts'),mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {recordVisit}=mod.exports;
const keys=['Today','Bible','Prayer','Fathers','Book','Account'];
test('back history retains repeated visits in strict reverse chronological order',()=>{
 let history=[];
 for(const key of ['Today','Bible','Prayer','Bible','Fathers'])history=recordVisit(history,key,keys);
 assert.deepEqual(history.map(x=>x.key),['Today','Bible','Prayer','Bible','Fathers']);
 assert.deepEqual(history.map(x=>x.key).reverse(),['Fathers','Bible','Prayer','Bible','Today']);
});
test('reselecting the current destination does not add a fake visit',()=>{
 let h=recordVisit([], 'Today',keys);h=recordVisit(h,'Bible',keys);h=recordVisit(h,'Bible',keys);
 assert.deepEqual(h.map(x=>x.key),['Today','Bible']);
});
test('unavailable routes are removed without introducing adjacent duplicates',()=>{
 const h=['Today','Bible','obsolete','Bible'].map(key=>({type:'route',key}));
 assert.deepEqual(recordVisit(h,'Fathers',keys).map(x=>x.key),['Today','Bible','Fathers']);
});
