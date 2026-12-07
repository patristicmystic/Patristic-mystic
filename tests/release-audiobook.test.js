const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {assess}=require('../scripts/check-release-audiobook.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
test('release coverage requires every core section and reviewed rights for every intended recording',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-audio-release-'));
 try{
  const tracks=Array.from({length:36},(_,i)=>({id:'section-'+i,text:'Synthetic text '+i}));
  const book={edition:'fixture',cover:'fixture',tracks,narrationTrackIds:tracks.slice(0,29).map(t=>t.id)};
  const plan={edition:book.edition,omissions:[{id:'section-35',reason:'Synthetic silent page'}]};
  assert.equal(assess(book,dir,plan).passed,false);
  const reviews={};
  for(const t of tracks.slice(0,35)){
   const audio=Buffer.alloc(2048,1),textSha256=hash(t.text);
   fs.writeFileSync(path.join(dir,t.id+'.mp3'),audio);
   fs.writeFileSync(path.join(dir,t.id+'.mp3.text.sha256'),textSha256);
   reviews[t.id]={approved:true,rightsConfirmed:true,textSha256,audioSha256:hash(audio)};
  }
  const save=()=>fs.writeFileSync(path.join(dir,'reviewed.json'),JSON.stringify(reviews));
  save();assert.equal(assess(book,dir,plan).passed,true);
  assert.equal(assess(book,dir,null).passed,false);
  assert.equal(assess(book,dir,{edition:book.edition,omissions:[{id:'section-0',reason:'Invalid core omission'}]}).passed,false);
  reviews['section-0'].rightsConfirmed=false;save();assert.equal(assess(book,dir,plan).passed,false);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('book voice fallback requires explicit choice and never autoplays synthesized narration',()=>{
 const s=fs.readFileSync(path.join(__dirname,'../src/components/BookAudiobook.tsx'),'utf8');
 assert.match(s,/deviceNarrationId===listenId&&localAudio.ready&&source===undefined/);
 assert.match(s,/source===undefined&&!localAudio.ready/);
 assert.match(s,/deviceNarrationAllowed\?<View/);
 assert.match(s,/autoPlay=\{false\} voiceProfile="book"/);
 assert.match(s,/Use device narration instead/);
});
