const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const player=fs.readFileSync(path.join(__dirname,'../src/components/BookAudiobook.tsx'),'utf8').split('export function RecordedPlayer(')[1];
test('recorded audio scrubber claims horizontal gestures before main tab navigation',()=>{
 assert.match(player,/const parentGesture=useMainTabGesture\(\)/);
 assert.match(player,/usePanGesture\(\{enabled:canScrub,block:parentGesture\?\?undefined/);
 assert.match(player,/onDeactivate:e=>\{if\(!scrubSession.current\)return;[\s\S]*?if\(!e.canceled\)void seekToTime\(scrubTarget\(e.x\)\)/);
 assert.match(player,/<GestureDetector gesture=\{scrub\}>/);
});
test('scrubbing clamps position, uses saved seek path, and has accessible controls',()=>{
 assert.match(player,/Math.max\(0,Math.min\(duration,seconds\)\)/);
 assert.match(player,/await player.seekTo\(target\)/);
 assert.match(player,/persist\(target\)/);
 assert.match(player,/accessibilityRole="adjustable"/);
 assert.match(player,/formatTime\(displayTime\)/);
 assert.match(player,/function seek\(delta:number\)\{void seekToTime\(time\+delta\);\}/);
});

test('scrubber batches drag frames and holds the released position until native status catches up',()=>{
 assert.match(player,/requestAnimationFrame\(\(\)=>\{/);
 assert.match(player,/cancelAnimationFrame\(scrubFrame.current\)/);
 assert.match(player,/const displayTime=scrubTime\?\?pendingSeek\?\?time/);
 assert.match(player,/Math.abs\(time-pendingSeek\)<=1/);
 assert.ok(player.indexOf('setPendingSeek(target)')<player.indexOf('await player.seekTo(target)'));
 const release=player.slice(player.indexOf('onDeactivate:e=>{if(!scrubSession.current)'),player.indexOf('useEffect(()=>{if(!canScrub)'));
 assert.ok(release.indexOf('seekToTime(scrubTarget(e.x))')<release.indexOf('setScrubTime(null)'));
 assert.match(player,/\(x-8\)\/Math.max\(1,barWidth-16\)/);
});
