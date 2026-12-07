// Read-only release readiness. Does not approve, copy, upload, or regenerate audio.
const fs=require('node:fs'),path=require('node:path');
const {inspectRecording,readReviews}=require('./narration-review.cjs');
const root=path.resolve(__dirname,'..');
function assess(book,dir,plan){
 if(!book||book.tracks?.length!==36||book.narrationTrackIds?.length!==29)throw Error('Complete 36-section manuscript required.');
 const ids=new Set(book.tracks.map(t=>t.id)),core=new Set(book.narrationTrackIds);
 if(ids.size!==36||core.size!==29||[...core].some(id=>!ids.has(id)))throw Error('Invalid manuscript inventory.');
 const omissions=plan?.edition===book.edition&&Array.isArray(plan.omissions)?plan.omissions:[];
 const omitted=new Set(),errors=[];
 if(!plan||plan.edition!==book.edition||!Array.isArray(plan.omissions))errors.push('Missing edition-specific coverage plan.');
 for(const row of omissions){
  if(!row||!ids.has(row.id)||core.has(row.id)||omitted.has(row.id)||typeof row.reason!=='string'||!row.reason.trim()){errors.push('Invalid intentional omission.');continue;}
  omitted.add(row.id);
 }
 if(!book.cover)errors.push('Original cover required.');
 const reviews=readReviews(dir),sections=[];let bytes=0;
 for(const track of book.tracks){
  const inspection=inspectRecording(dir,track.id,track.text,reviews);
  const review=Object.prototype.hasOwnProperty.call(reviews,track.id)?reviews[track.id]:null;
  if(omitted.has(track.id)){
   if(inspection.status!=='missing')errors.push('Omitted section has a recording: '+track.id);
   sections.push({id:track.id,status:'intentional omission'});continue;
  }
  const approved=inspection.status==='reviewed'&&review?.rightsConfirmed===true;
  const status=approved?'ready':inspection.status==='reviewed'?'rights unconfirmed':inspection.status;
  if(!approved)errors.push(track.id+': '+status);
  else bytes+=fs.statSync(path.join(dir,track.id+'.mp3')).size;
  sections.push({id:track.id,status});
 }
 return {passed:errors.length===0,sections,bytes,errors};
}
if(require.main===module){
 try{
  const book=JSON.parse(fs.readFileSync(path.join(root,'src/data/generated/book.json'),'utf8'));
  const dir=path.join(root,'private-book-audio');
  const file=path.join(dir,'release-coverage.json');
  const plan=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null;
  const report=assess(book,dir,plan);
  const config=JSON.parse(fs.readFileSync(path.join(root,'app.json'),'utf8')).expo;
  if(!config.plugins?.some(p=>Array.isArray(p)&&p[0]==='expo-audio'&&p[1]?.enableBackgroundPlayback===true)){report.errors.push('Native background playback configuration missing.');report.passed=false;}
  console.log(JSON.stringify(report,null,2));
  if(!report.passed)process.exitCode=1;
 }catch(e){console.error('Release audiobook check failed: '+e.message);process.exitCode=1;}
}
module.exports={assess};
