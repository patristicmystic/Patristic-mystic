const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {inspectRecording,readReviews}=require('../scripts/narration-review.cjs');
const {approve}=require('../scripts/review-narration.cjs');
const {inventory}=require('../scripts/audit-local-narration.cjs');
test('audio stays excluded until explicit review; modified audio or source invalidates approval',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-review-'));const track={id:'chapter-1',text:'Synthetic local test source.'},file=path.join(dir,track.id+'.mp3');
 try{
  assert.equal(inspectRecording(dir,track.id,track.text).status,'missing');
  fs.writeFileSync(file,Buffer.alloc(2048,7));
  assert.equal(inspectRecording(dir,track.id,track.text).status,'textMismatch');
  assert.throws(()=>approve(dir,track,()=>{throw Error('Decode failed');}),/Decode failed/);
  assert.equal(fs.existsSync(path.join(dir,'reviewed.json')),false);
  let called=0;approve(dir,track,p=>{assert.equal(p,file);called++;});assert.equal(called,1);
  assert.equal(readReviews(dir)[track.id].rightsConfirmed,true);
  assert.equal(inspectRecording(dir,track.id,track.text).status,'reviewed');
  assert.equal(inventory([track],dir).passed,true);
  assert.equal(inspectRecording(dir,track.id,track.text+' changed').status,'textMismatch');
  fs.writeFileSync(file,Buffer.alloc(2048,8));assert.equal(inspectRecording(dir,track.id,track.text).status,'unreviewed');
  assert.equal(inventory([track],dir).passed,false);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('release manifests use shared human review gate rather than a text stamp alone',()=>{
 for(const name of ['prepare-book.cjs','prepare-scripture.cjs']){const s=fs.readFileSync(path.join(__dirname,'../scripts',name),'utf8');assert.ok(s.includes("require('./narration-review.cjs')")&&s.includes(".status==='reviewed'"));}
 const s=fs.readFileSync(path.join(__dirname,'../src/components/NarrationControl.tsx'),'utf8');
 assert.ok(s.includes('requestedVoice??voiceId')&&s.includes('preview(false,v.identifier)')&&s.includes('savePrefs(v.identifier,rate)'));
});
