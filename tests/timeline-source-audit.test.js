const test=require('node:test'),assert=require('node:assert/strict');
const lib=require('../src/data/ancient-library.json'),events=require('../src/data/apostolicTimeline.json');
test('expanded timeline opens the matching historical source pages',()=>{
 for(const [id,heading,passage,continuation] of [
 ['clement',/Chapter XXXII\./,/not justified by ourselves/i,/Chapter XXXIII\./],
 ['justin',/Chapter LXV\./,/this food is called among us/i,/Chapter LXVII\./],
 ['diognetus',/what the soul is in the body/i,/what the soul is in the body/i,null]
 ]){
 const entry=events.find(x=>x.id===id),work=lib.find(x=>x.id===entry.workId);
 assert.ok(heading.test(work.pages[entry.page]),id+' opening');
 const reading=work.pages.slice(entry.page,entry.page+(continuation?2:1)).join('\n');
 assert.ok(passage.test(reading),id+' passage');
 if(continuation)assert.ok(continuation.test(reading),id+' continuation');
 assert.ok(entry.certainty);
 }
});
