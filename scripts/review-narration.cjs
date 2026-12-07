// Approve one locally supplied recording only after a human has listened to the
// complete file against the exact source and confirmed distribution rights.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {readTracks}=require('./audit-local-narration.cjs');
const root=path.resolve(__dirname,'..');
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
function approve(dir,track,decode){
 if(!track||typeof track.id!=='string'||!/^[A-Za-z0-9-]+$/.test(track.id)||typeof track.text!=='string'||!track.text.trim())throw Error('Invalid source track.');
 const file=path.join(dir,track.id+'.mp3'),stat=fs.lstatSync(file);
 if(!stat.isFile()||stat.size<=1024)throw Error('Recording missing or invalid.');
 const audioSha256=sha(fs.readFileSync(file)),textSha256=sha(track.text),stamp=file+'.text.sha256',reviewFile=path.join(dir,'reviewed.json');
 // Refuse malformed review files instead of destroying previous approvals.
 const reviews=fs.existsSync(reviewFile)?JSON.parse(fs.readFileSync(reviewFile,'utf8')):{};
 if(!reviews||typeof reviews!=='object'||Array.isArray(reviews))throw Error('Review inventory is invalid.');
 decode(file);
 if(audioSha256!==sha(fs.readFileSync(file)))throw Error('Recording changed during review.');
 const entry={approved:true,textSha256,audioSha256,reviewedAt:new Date().toISOString(),rightsConfirmed:true};
 // Write the review last. A failed/interrupted write cannot authorize new audio.
 fs.writeFileSync(stamp,textSha256);
 const temp=reviewFile+'.tmp';fs.writeFileSync(temp,JSON.stringify({...reviews,[track.id]:entry},null,2)+'\n');fs.renameSync(temp,reviewFile);
 return entry;
}
if(require.main===module){
 try{
  const [kind,id,...flags]=process.argv.slice(2);
  if(!['book','tvt'].includes(kind)||!id||!(/^[A-Za-z0-9-]+$/.test(id)))throw Error('Usage: npm run audio:review -- book chapter-1');
  const track=readTracks(root,kind,kind==='book').find(t=>t.id===id);if(!track)throw Error('Unknown source track.');
  const dir=path.join(root,kind==='book'?'private-book-audio':'private-scripture-audio'),file=path.join(dir,id+'.mp3');
  if(!fs.existsSync(file))throw Error('Place the licensed recording in '+path.relative(root,file)+' first.');
  if(!flags.includes('--confirm-listened')||!flags.includes('--confirm-rights')){console.log('Dry run: '+kind+' / '+id+'. Listen to the entire recording against the exact local source and verify distribution rights. Then repeat with --confirm-listened --confirm-rights. No approval written.');}
  else{
   approve(dir,track,file=>execFileSync('ffmpeg',['-v','error','-xerror','-i',file,'-map','0:a:0','-f','null','-'],{stdio:'ignore'}));
   console.log('Human review recorded for '+id+'. Run npm run postinstall to update the local audio manifest. No private content transmitted.');
  }
 }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={approve};
