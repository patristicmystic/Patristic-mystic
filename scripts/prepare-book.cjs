const fs=require('node:fs'),path=require('node:path');
const {readReviews,inspectRecording}=require('./narration-review.cjs');
const root=path.resolve(__dirname,'..'),generated=path.join(root,'src/data/generated');
const explicit=process.argv.slice(2).find(a=>!a.startsWith('--'));const exact=path.join(root,'Patristic_Mystic_Complete_Book.json');
const intake=path.join(root,'private-manuscript');
const uploaded=path.join(intake,path.basename(exact));
const candidates=fs.readdirSync(root).filter(n=>/patristic.*\.json$/i.test(n)).map(n=>path.join(root,n));
function complete(file){try{const b=JSON.parse(fs.readFileSync(file,'utf8'));const ids=new Set(b.tracks.map(t=>t.id));return b.format==='pm-audiobook-v1'&&typeof b.title==='string'&&b.title.trim()&&typeof b.edition==='string'&&b.edition.trim()&&b.tracks.length===36&&ids.size===36&&b.tracks.every(t=>typeof t.title==='string'&&t.title.trim()&&typeof t.text==='string'&&t.text.trim())&&b.narrationTrackIds?.length===29&&new Set(b.narrationTrackIds).size===29&&b.narrationTrackIds.every(id=>ids.has(id)&&/^[a-z0-9-]+$/.test(id))&&(b.cover===undefined||typeof b.cover==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(b.cover))&&['title-page','section-1','section-2','section-3','section-4','part-1','part-2','part-3','part-4','part-5','section-10','section-11','section-12','section-13','section-14','section-15','section-16'].every(id=>ids.has(id))&&Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>b.tracks.some(t=>t.id===id&&t.text.length>1000))}catch{return false}}
const source=explicit?path.resolve(explicit):[exact,uploaded,...candidates].find(complete)||exact;
const out=path.join(generated,'book.json'),audioIndex=path.join(generated,'bookAudio.ts');
let b=null;
if(fs.existsSync(source)){
 b=JSON.parse(fs.readFileSync(source,'utf8'));
 if(!complete(source)||b.format!=='pm-audiobook-v1'||!Array.isArray(b.tracks)||(b.cover!==undefined&&!b.cover.startsWith('data:image/jpeg;base64,'))||!Array.isArray(b.narrationTrackIds))throw Error('Invalid complete book package.');
 const ids=new Set(b.tracks.map(t=>t.id));
 if(ids.size!==b.tracks.length||!b.tracks.every(t=>typeof t.title==='string'&&typeof t.text==='string'&&t.text.trim())||!Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>ids.has(id))||!b.narrationTrackIds.every(id=>ids.has(id)))throw Error('The full 19-chapter edition is required.');
}
const epubPath=path.join(intake,'3_EBOOK_Manuscript.epub');
const epubOut=path.join(generated,'bookEpub.json'),coverIndex=path.join(generated,'bookCover.ts');
let epubPayload=null,epubCover=null;
if(b&&fs.existsSync(epubPath)){
 const {load}=require('./install-private-library.cjs');
 const {parseAuthorEpub,EPUB_MAX_BYTES}=load(path.join(root,'src/data/authorEpub.ts'));
 if(fs.statSync(epubPath).size>EPUB_MAX_BYTES)throw Error('Original EPUB exceeds the packaging size limit.');
 const epubBytes=fs.readFileSync(epubPath);
 const edition=parseAuthorEpub(epubBytes);
 if(process.argv.includes('--require-epub')){
  const audit=require('node:child_process').spawnSync('python3',[path.join(__dirname,'audit-manuscript-epub.py'),'--manuscript',source,'--epub',epubPath],{stdio:'inherit'});
  if(audit.status!==0)throw Error('Original EPUB and manuscript text comparison failed.');
 }
 if(edition.title.trim().toLowerCase()!==b.title.trim().toLowerCase())throw Error('EPUB and manuscript book titles differ.');
 epubPayload=epubBytes.toString('base64');
 epubCover=edition.cover;
}
fs.mkdirSync(generated,{recursive:true});
fs.writeFileSync(out,JSON.stringify(b),{mode:0o600});
fs.chmodSync(out,0o600);
if(epubCover)fs.writeFileSync(path.join(generated,'book-cover.jpg'),epubCover,{mode:0o600});
fs.writeFileSync(epubOut,JSON.stringify(epubPayload),{mode:0o600});
fs.writeFileSync(coverIndex,'export const bundledEpubCover: number | undefined = '+(epubPayload?"require('./book-cover.jpg')":"undefined")+';\n');
if(process.argv.includes('--require-epub')&&!epubPayload){console.error('Original EPUB required in private-manuscript/.');process.exitCode=1;}
const dir=path.join(root,'private-book-audio');
const entries=[],reviews=readReviews(dir);
for(const track of b?.tracks||[]){
 const {id}=track;
 if(!/^[a-z0-9-]+$/.test(id))throw Error('Invalid audio section id');
 if(inspectRecording(dir,id,track.text,reviews).status==='reviewed')entries.push(JSON.stringify(id)+':require('+JSON.stringify('../../../private-book-audio/'+id+'.mp3')+')');
}
fs.writeFileSync(audioIndex,'// Generated local media manifest. Never commit author content.\nexport const bookAudio: Record<string,number> = {'+entries.join(',')+'};\n');
const includedIds=new Set(entries.map(entry=>JSON.parse(entry.slice(0,entry.indexOf(':require(')))));
if(process.argv.includes('--require-audio')&&(!b||!b.narrationTrackIds.every(id=>includedIds.has(id)))){console.error('Core narration incomplete.');process.exitCode=1;}
if(process.argv.includes('--require-full-audio')&&(!b||entries.length!==b.tracks.length)){console.error('Full narration required: '+entries.length+' of '+(b?.tracks.length||36)+' reviewed recordings bundled.');process.exitCode=1;}
if(process.argv.includes('--require-book')&&!b){console.error('Complete book package missing. Place the approved Patristic_Mystic_Complete_Book.json in private-manuscript/.');process.exitCode=1;}
console.log(b?'Complete book: '+b.tracks.length+' readable sections; '+entries.length+' recordings bundled.':'No author book file in this checkout. Reader will show an honest unavailable state.');
