const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
test('recorded playback uses Expo rate method instead of property assignment and reapplies chosen rate on resume',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../src/components/BookAudiobook.tsx'),'utf8').split('export function RecordedPlayer(')[1];
 assert.ok(source);
 assert.match(source,/player\.setPlaybackRate\(next,'high'\);rateRef\.current=next;setRate\(next\)/);
 assert.match(source,/player\.play\(\);try\{player\.setPlaybackRate\(rateRef\.current,'high'\)/);
 assert.doesNotMatch(source,/player\.playbackRate\s*=/);
 assert.match(source,/small\(rate\+'×',changeRate\)/);
});
