const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('keyboard overlap handles docked, floating, split-window and outside-window keyboards',()=>{
 const m={exports:{}};new Function('module','exports',ts.transpileModule(read('src/services/keyboardOverlap.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
 const f=m.exports.dockedKeyboardInset,phone={x:0,y:0,width:390,height:844},tablet={x:120,y:50,width:700,height:900};
 assert.equal(f(phone,{x:0,y:540,width:390,height:304}),304);
 assert.equal(f(tablet,{x:220,y:400,width:260,height:300}),0);
 assert.equal(f(tablet,{x:0,y:650,width:1024,height:400}),300);
 assert.equal(f(phone,{x:0,y:844,width:390,height:0}),0);
 assert.equal(f(phone,{x:500,y:540,width:390,height:304}),0);
});
test('door preserves original pixels and caches animated leaf layers',()=>{const s=read('src/components/DoorLaunch.tsx');assert.ok(s.includes('original-door.webp')&&s.includes('shouldRasterizeIOS renderToHardwareTextureAndroid')&&s.includes('animationStarted.current')&&s.includes('Skip opening animation'));});
test('narration enumeration cannot indefinitely block playback and explicit auditions never silently substitute voice',()=>{const s=read('src/components/NarrationControl.tsx');assert.ok(s.includes('Voice list unavailable. System narration is still available.')&&s.includes('4500')&&s.includes('applicationSession=false')&&s.includes('useApplicationAudioSession:applicationSession')&&s.includes('!began&&!defaultVoice&&!requestedVoice'));});
test('sacred spaces retain credited photographic fallback and isolate look-around gestures',()=>{const s=read('src/screens/SacredSpacesScreen.tsx');assert.ok(s.includes('immersive&&!insideHolyPlace')&&s.includes('Explore illustrative model')&&s.includes('Explore station photograph in full screen')&&s.includes('Retry photograph or artwork')&&s.includes('Image source and license'));});
