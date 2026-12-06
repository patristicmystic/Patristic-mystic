// Local, read-only recording inventory and human review gate. No provider calls.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
function inventory(tracks,dir){
 const ids=new Set();
 const result={expected:tracks.length,missing:0,invalid:0,textMismatch:0,matched:0,reviewed:0,unreviewed:0};
 let reviews={};
 try{const raw=JSON.parse(fs.readFileSync(path.join(dir,'reviewed.json'),'utf8'));if(raw&&typeof raw==='object'&&!Array.isArray(raw))reviews=raw;}catch{}
 for(const t of tracks){
  if(!t||typeof t.id!=='string'||!/^[A-Za-z0-9-]+$/.test(t.id)||ids.has(t.id)||typeof t.text!=='string'||!t.text.trim())throw Error('Invalid narration inventory');
  ids.add(t.id);
  const file=path.join(dir,t.id+'.mp3');
  if(!fs.existsSync(file)){result.missing++;continue;}
  if(!fs.statSync(file).isFile()||fs.statSync(file).size<=1024){result.invalid++;continue;}
  const expected=sha(t.text);let stamp='';
  try{stamp=fs.readFileSync(file+'.text.sha256','utf8').trim();}catch{}
  if(stamp!==expected){result.textMismatch++;continue;}
  result.matched++;
  const review=Object.prototype.hasOwnProperty.call(reviews,t.id)?reviews[t.id]:null;
  if(review?.textSha256===expected&&review?.audioSha256===sha(fs.readFileSync(file))&&review?.approved===true)result.reviewed++;
  else result.unreviewed++;
 }
 return {...result,passed:result.expected>0&&result.reviewed===result.expected};
}
function readTracks(root,kind){
 const generated=path.join(root,'src/data/generated');
 if(kind==='book'){
  const b=JSON.parse(fs.readFileSync(path.join(generated,'book.json'),'utf8'));
  if(!b||!Array.isArray(b.tracks)||!Array.isArray(b.narrationTrackIds)||b.narrationTrackIds.length!==29)throw Error('Complete book required');
  return b.narrationTrackIds.map(id=>b.tracks.find(t=>t.id===id));
 }
 const tvt=JSON.parse(fs.readFileSync(path.join(generated,'tvt.json'),'utf8'));
 if(!tvt||Object.keys(tvt).length!==27)throw Error('Complete TVT required');
 const tracks=Object.entries(tvt).flatMap(([book,chapters])=>Object.entries(chapters).map(([ch,rows])=>({id:book+'-'+ch,text:rows.map(r=>r[1]).join('\n')})));
 if(tracks.length!==260)throw Error('Complete TVT required');
 return tracks;
}
if(require.main===module){
 try{
  const kind=process.argv[2]||'book';if(!['book','tvt'].includes(kind))throw Error('Invalid kind');
  const result=inventory(readTracks(root,kind),path.join(root,kind==='book'?'private-book-audio':'private-scripture-audio'));
  console.log(JSON.stringify({kind,...result,scope:'Text stamps and explicit review records bound to audio bytes; does not independently listen, decode or certify narration.'},null,2));
  if(!result.passed)process.exitCode=1;
 }catch{console.error('Narration audit failed: complete local source or review inventory unavailable. No private content printed.');process.exitCode=1;}
}
module.exports={inventory,readTracks};
