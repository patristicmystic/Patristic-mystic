const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('signature narrator auditions are local preview files and never replace production reading narration',()=>{
 const s=read('src/components/SignatureNarratorAuditions.tsx'),settings=read('src/screens/SettingsScreen.tsx');
 assert.ok(settings.includes('<SignatureNarratorAuditions/>'));
 assert.ok(s.includes('0021f07d-f84d-48d9-8b35-3d1875a29a80')&&s.includes('8a27d2b3-0e95-4cb0-9c29-1e5508206da4'));
 assert.ok(s.includes('copyToCacheDirectory:true')&&s.includes('useAudioPlayer({uri}')&&s.includes('20*1024*1024'));
 assert.ok(s.includes('speechOwnership.claim(pause)')&&s.includes('speechOwnership.owns(pause)')&&s.includes("if(!focused)pause()")&&s.includes('shouldPlayInBackground:false'));
 assert.ok(s.includes('No voice is approved for Scripture or book narration yet')&&!s.includes('fetch(')&&!s.includes('AsyncStorage'));
});
