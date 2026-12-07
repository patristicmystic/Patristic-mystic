const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8');

test('preview aliases keep generated content on localhost',()=>{
 const {scripts}=require('../package.json');
 for(const name of ['preview:private','preview:device','preview:acceptance']){
  assert.match(scripts[name],/expo start --go --localhost\b/);
  assert.doesNotMatch(scripts[name],/--tunnel|--lan/);
 }
});

test('returning from the lock screen goes through the same chapter transition as playback status',()=>{
 const player=read('src/components/NativeBookPlaylist.tsx');
 const sync=player.slice(player.indexOf('const syncChapter='),player.indexOf("const change=AppState"));
 for(const expression of ['ended.current=false','seekRevision.current++','setPendingSeek(null)','onTrackChange(track.id)'])assert.ok(sync.includes(expression));
 assert.match(player,/const change=AppState[\s\S]*?syncChapter\(snapshot\)/);
 assert.match(player,/if\(syncChapter\(snapshot\)\)\{/);
});

test('keyboard frame updates retain the pending Fathers answer while Community can retry failed reads',()=>{
 const chat=read('src/screens/ChatWithFathersScreen.tsx');
 const keyboard=chat.slice(chat.indexOf("const update=(e:import('react-native').KeyboardEvent"),chat.indexOf('const show=Keyboard.addListener'));
 assert.doesNotMatch(keyboard,/nextAnswer.current=null/);
 assert.match(chat,/if\(!keyboardOpen\)positionNewAnswer\(\)/);
 assert.match(chat,/handleClearChat = \(\) => \{\s*if\(inFlight.current\)return/);
 const circles=read('src/screens/CommunityScreen.tsx');
 assert.match(circles,/\[owner,retry\]/);
 assert.match(circles,/Retry saved interests/);
 assert.match(circles,/if\(!ready\|\|lock.current\)return/);
});
