const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const filename=path.resolve(__dirname,'../src/services/speechOwnership.ts'),mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {createSpeechOwnership}=mod.exports;
test('claiming a speech owner terminates without recursive overflow; replacement cannot be released by stale owner',()=>{const a=createSpeechOwnership();let calls=0;const first=()=>{calls++;a.release(first)};const second=()=>{calls++;a.release(second)};a.claim(first);a.claim(first);assert.equal(calls,0);a.claim(second);assert.equal(calls,1);assert.ok(a.owns(second));assert.equal(a.release(first),false);assert.equal(a.release(second),true);assert.equal(a.release(second),false);});
test('launch uses one native driver animation with no worklet callback',()=>{const s=fs.readFileSync(path.resolve(__dirname,'../src/components/DoorLaunch.tsx'),'utf8');assert.match(s,/useNativeDriver:true/);assert.doesNotMatch(s,/useAnimatedStyle|runOnJS/);});

test('recorded playback and device speech share a single playback owner',()=>{
 const a=createSpeechOwnership();let recorded=false,spoken=false;
 const stopRecording=()=>{recorded=false;a.release(stopRecording)};
 const stopSpeaking=()=>{spoken=false;a.release(stopSpeaking)};
 a.claim(stopRecording);recorded=true;a.claim(stopSpeaking);spoken=true;
 assert.equal(recorded,false);assert.equal(spoken,true);
 a.claim(stopRecording);recorded=true;assert.equal(spoken,false);
 assert.equal(a.release(stopSpeaking),false);assert.ok(a.owns(stopRecording));
});
test('natural voice selection favors premium, preserves manual choice and matches language',()=>{
 const f=path.resolve(__dirname,'../src/services/narratorVoices.ts'),m=new Module(f,module);m.filename=f;m.paths=module.paths;m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,f);
 const {rankNarrators,selectNarrator}=m.exports;
 const voices=[{identifier:'default',name:'Default',language:'en-US',quality:'Default'},{identifier:'premium',name:'Natural Premium',language:'en-GB',quality:'Enhanced'},{identifier:'novelty',name:'Bells',language:'en-US',quality:'Enhanced'},{identifier:'greek',name:'Greek',language:'el-GR',quality:'Enhanced'},{identifier:'enhanced',name:'Natural Enhanced',language:'en_US',quality:'Enhanced'}];
 assert.equal(rankNarrators(voices,'en-US')[0].identifier,'enhanced');
 assert.equal(selectNarrator(voices,'en-US','default').identifier,'default');
 assert.equal(selectNarrator(voices,'el-GR','premium').identifier,'greek');
 assert.equal(rankNarrators(voices,'en-US').at(-1).identifier,'novelty');
 assert.equal(selectNarrator(voices,'fr-FR',''),undefined);
});
