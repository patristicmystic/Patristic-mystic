const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const filename=path.resolve(__dirname,'../src/services/edgeBackGesture.ts'),mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {canStartEdgeBack,shouldFinishEdgeBack}=mod.exports;
const drag=(patch={})=>({x0:12,dx:65,dy:8,vx:.6,numberActiveTouches:1,...patch});
test('edge back accepts intentional right swipes, including landscape safe area',()=>{
 assert.ok(canStartEdgeBack(drag()));assert.ok(shouldFinishEdgeBack(drag()));
 assert.ok(canStartEdgeBack(drag({x0:55}),40));assert.ok(!canStartEdgeBack(drag({x0:55}),0));
});
test('ordinary scrolling, taps, pinches, center drags and left swipes are not back gestures',()=>{
 for(const patch of [{x0:150},{dx:0},{dy:90},{dx:-65},{numberActiveTouches:2}])assert.equal(canStartEdgeBack(drag(patch)),false);
 assert.equal(shouldFinishEdgeBack(drag({dx:20})),false);
 assert.equal(shouldFinishEdgeBack(drag({dy:90})),false);
 assert.ok(shouldFinishEdgeBack(drag({dx:36,vx:.8})));
});
