const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const player=fs.readFileSync(path.join(__dirname,'../src/components/BookAudiobook.tsx'),'utf8').split('export function RecordedPlayer(')[1];
const scrubber=fs.readFileSync(path.join(__dirname,'../src/components/PlaybackScrubber.tsx'),'utf8');
const native=fs.readFileSync(path.join(__dirname,'../src/components/NativeBookPlaylist.tsx'),'utf8');
test('recorded audio scrubber claims horizontal gestures before main tab navigation',()=>{
 assert.match(scrubber,/const parentGesture=useMainTabGesture\(\)/);
 assert.match(scrubber,/usePanGesture\(\{\s*enabled:canScrub,block:parentGesture\?\?undefined/);
 assert.match(scrubber,/onDeactivate:e=>\{\s*if\(!scrubSession.current\)return;[\s\S]*?if\(!e.canceled&&!scrubCanceled.current&&Number.isFinite\(e.x\)\)void seekToTime\(scrubTarget\(e.x\)\)/);
 assert.match(scrubber,/<GestureDetector gesture=\{scrub\}>/);
});
test('scrubbing clamps position, uses saved seek path, and has accessible controls',()=>{
 assert.match(player,/Math.max\(0,Math.min\(duration,seconds\)\)/);
 assert.match(player,/await player.seekTo\(target\)/);
 assert.match(player,/persist\(target\)/);
 assert.match(scrubber,/accessibilityRole="adjustable"/);
 assert.match(scrubber,/formatTime\(displayTime\)/);
 assert.match(scrubber,/function seek\(delta:number\)\{void seekToTime\(time\+delta\);\}/);
});

test('scrubber batches drag frames and holds the released position until native status catches up',()=>{
 assert.match(scrubber,/requestAnimationFrame\(\(\)=>\{/);
 assert.match(scrubber,/cancelAnimationFrame\(scrubFrame.current\)/);
 assert.match(scrubber,/const displayTime=scrubTime\?\?time/);
 assert.match(player,/time=\{pendingSeek\?\?time\}/);
 assert.match(native,/time=\{pendingSeek\?\.index===status.currentIndex\?pendingSeek.seconds:status.currentTime\}/);
 assert.match(player,/Math.abs\(time-pendingSeek\)<=1/);
 assert.ok(player.indexOf('setPendingSeek(target)')<player.indexOf('await player.seekTo(target)'));
 const release=scrubber.slice(scrubber.indexOf('onDeactivate:e=>{'),scrubber.indexOf('useEffect(()=>{scrubSession.current=false'));
 assert.ok(release.includes('seekToTime(scrubTarget(e.x))')&&release.indexOf('seekToTime(scrubTarget(e.x))')<release.indexOf('setScrubTime(null)'));
 assert.match(scrubber,/if\(e.allTouches.length>1\)scrubCanceled.current=true/);
 assert.match(scrubber,/\[canScrub,barWidth,duration\]/);
 assert.match(scrubber,/\(x-8\)\/Math.max\(1,barWidth-16\)/);
});
