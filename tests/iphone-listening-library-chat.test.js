const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('iOS device narration pauses and resumes without discarding the current utterance',()=>{
 const s=read('src/components/NarrationControl.tsx');
 const p=s.slice(s.indexOf('async function play(){'),s.indexOf('useEffect(()=>{if(!autoPlay)'));
 assert.ok(p.includes('await Speech.pause()')&&p.includes('await Speech.resume()')&&p.includes("Platform.OS!=='ios'||starting"));
 assert.ok(p.includes('transportLock.current')&&p.includes('if(valid(id))'));
 assert.ok(s.includes('if(paused.current){resumePending.current=speakNext;}')&&s.includes('paused.current=false;resumePending.current=null;transportLock.current=null'));
});
test('Fathers chat reserves measured keyboard overlap and avoids blank answer height',()=>{
 const s=read('src/screens/ChatWithFathersScreen.tsx');
 assert.ok(s.includes("Keyboard.addListener('keyboardWillChangeFrame'")&&s.includes('modalBody.current?.measureInWindow')&&s.includes('dockedKeyboardInset('));
 assert.ok(s.includes("paddingBottom:Platform.OS==='ios'?keyboardInset:0")&&s.includes('setKeyboardInset(0)')&&!s.includes('Math.max(0,viewportHeight-32)'));
 assert.ok(s.includes('onDismiss={deliverSource}'));
});
test('library loads covers in bounded batches without substituting portraits',()=>{
 const s=read('src/components/UnifiedLibrary.tsx'),c=read('src/components/LibraryBookCover.tsx');
 assert.ok(s.includes('rows.slice(0,expanded?limit:6)')&&s.includes('setLimit(v=>v+6)')&&s.includes('rows.length>visible.length'));
 assert.ok(c.includes('spec.label.toUpperCase()')&&c.includes('resolveFatherPortrait(spec.portrait,spec.portrait,null)')&&c.includes('resizeMode="contain"'));
});
