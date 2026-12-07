const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('signature narrator auditions are local preview files and never replace production reading narration',()=>{
 const s=read('src/components/SignatureNarratorAuditions.tsx'),settings=read('src/screens/SettingsScreen.tsx');
 assert.ok(settings.includes('<SignatureNarratorAuditions/>'));
 assert.ok(s.includes('https://elevenlabs.io/app/flows/dSrWsY0ttXCydwDfK6dD')&&s.includes('Open ElevenLabs audition')&&!s.includes('suno.com/song/'));
 assert.ok(s.includes('copyToCacheDirectory:true')&&s.includes('useAudioPlayer({uri}')&&s.includes('20*1024*1024'));
 assert.ok(s.includes('speechOwnership.claim(pause)')&&s.includes('speechOwnership.owns(pause)')&&s.includes("if(!focused)pause()")&&s.includes('shouldPlayInBackground:false'));
 assert.ok(s.includes('No voice is approved for Scripture or book narration yet')&&!s.includes('fetch(')&&!s.includes('AsyncStorage'));
});
