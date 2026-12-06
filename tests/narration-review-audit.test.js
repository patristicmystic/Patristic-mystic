const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {inventory}=require('../scripts/audit-local-narration.cjs');
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
test('narration audit separates missing, invalid, stale, matched and reviewed audio',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-audio-review-')),tracks=['missing','invalid','stale','valid','reviewed'].map(id=>({id,text:'Synthetic '+id})),audio=Buffer.alloc(2048,31);
 try{
  fs.writeFileSync(path.join(dir,'invalid.mp3'),'tiny');
  for(const t of tracks.slice(2)){const f=path.join(dir,t.id+'.mp3');fs.writeFileSync(f,audio);fs.writeFileSync(f+'.text.sha256',t.id==='stale'?sha('previous'):sha(t.text));}
  fs.writeFileSync(path.join(dir,'reviewed.json'),JSON.stringify({reviewed:{approved:true,textSha256:sha(tracks[4].text),audioSha256:sha(audio)}}));
  assert.deepEqual(inventory(tracks,dir),{expected:5,missing:1,invalid:1,textMismatch:1,matched:2,reviewed:1,unreviewed:1,passed:false});
  assert.equal(inventory([tracks[4]],dir).passed,true);
  fs.appendFileSync(path.join(dir,'reviewed.mp3'),Buffer.from('changed'));
  assert.equal(inventory([tracks[4]],dir).passed,false);
  assert.equal(inventory([],dir).passed,false);
  assert.throws(()=>inventory([{id:'../outside',text:'fixture'}],dir));
  assert.throws(()=>inventory([tracks[4],tracks[4]],dir));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('narration approval is tied to the exact current text and audio bytes',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-audio-approval-')),t={id:'one',text:'synthetic source'},audio=Buffer.alloc(2048,19);
 try{
  const f=path.join(dir,'one.mp3');fs.writeFileSync(f,audio);fs.writeFileSync(f+'.text.sha256',sha(t.text));
  const review={approved:true,textSha256:sha(t.text),audioSha256:sha(audio)};
  for(const v of [{...review,approved:false},{...review,textSha256:sha('old')},{...review,audioSha256:sha('old')}]){fs.writeFileSync(path.join(dir,'reviewed.json'),JSON.stringify({one:v}));assert.equal(inventory([t],dir).passed,false);}
  fs.writeFileSync(path.join(dir,'reviewed.json'),JSON.stringify({one:review}));assert.equal(inventory([t],dir).passed,true);
  assert.equal(inventory([{...t,text:'revised text'}],dir).textMismatch,1);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
