const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('recorded narration persists ordered snapshots and refuses inactive seeks',()=>{
 const s=read('src/components/BookAudiobook.tsx').split('export function RecordedPlayer')[1];
 assert.ok(s.includes('recordingWrites.current=recordingWrites.current.catch'));
 assert.ok(s.includes('AsyncStorage.setItem(storageKey,String(saved))'));
 assert.ok(s.includes('Listening position could not be saved.'));
 assert.ok(s.includes('await player.seekTo(saved);if(alive.current)latest.current={time:saved,duration}'));
 assert.ok(s.includes('if(!ready||!focused||!active||seeking.current)return'));
});
test('complete library replacement requires owner confirmation before writing recovery slot',()=>{
 const s=read('src/components/PrivateLibraryProvider.tsx');
 const confirm=s.indexOf("Alert.alert('Replace installed library?'"),cancel=s.indexOf('if(!approved)return;',confirm),write=s.indexOf('file.create({overwrite:true});',cancel),activate=s.indexOf('currentSlot.current=slot;activate(p);',write);
 assert.ok(confirm>=0&&cancel>confirm&&write>cancel&&activate>write);
 assert.ok(s.includes('if(isCompleteBook(privateDeviceBook||bundledBook)||hasTVT)'));
});
