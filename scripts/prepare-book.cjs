const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),generated=path.join(root,'src/data/generated');
const explicit=process.argv.slice(2).find(a=>!a.startsWith('--'));const exact=path.join(root,'Patristic_Mystic_Complete_Book.json');
const candidates=fs.readdirSync(root).filter(n=>/patristic.*\.json$/i.test(n)).map(n=>path.join(root,n));
function complete(file){try{const b=JSON.parse(fs.readFileSync(file,'utf8'));return b.format==='pm-audiobook-v1'&&b.tracks?.length===36&&b.narrationTrackIds?.length===29&&b.cover?.startsWith('data:image/jpeg;base64,')&&Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>b.tracks.some(t=>t.id===id&&t.text.length>1000))}catch{return false}}
const source=explicit?path.resolve(explicit):[exact,...candidates].find(complete)||exact;
const out=path.join(generated,'book.json'),audioIndex=path.join(generated,'bookAudio.ts');
fs.mkdirSync(generated,{recursive:true});
if(fs.existsSync(source)){
 const b=JSON.parse(fs.readFileSync(source,'utf8'));
 if(!complete(source)||b.format!=='pm-audiobook-v1'||!Array.isArray(b.tracks)||!b.cover?.startsWith('data:image/jpeg;base64,')||!Array.isArray(b.narrationTrackIds))throw Error('Invalid complete book package.');
 const ids=new Set(b.tracks.map(t=>t.id));
 if(ids.size!==b.tracks.length||!b.tracks.every(t=>typeof t.title==='string'&&typeof t.text==='string'&&t.text.trim())||!Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>ids.has(id))||!b.narrationTrackIds.every(id=>ids.has(id)))throw Error('The full 19-chapter edition is required.');
 fs.writeFileSync(out,JSON.stringify(b));
}else if(!fs.existsSync(out)){fs.writeFileSync(out,'null');}
const b=JSON.parse(fs.readFileSync(out,'utf8'));
const dir=path.join(root,'private-book-audio');
const entries=[];
for(const id of b?.narrationTrackIds||[]){
 if(!/^[a-z0-9-]+$/.test(id))throw Error('Invalid audio section id');
 const file=path.join(dir,id+'.mp3');
 if(fs.existsSync(file)&&fs.statSync(file).size>1024)entries.push(JSON.stringify(id)+':require('+JSON.stringify('../../../private-book-audio/'+id+'.mp3')+')');
}
fs.writeFileSync(audioIndex,'// Generated local media manifest. Never commit author content.\nexport const bookAudio: Record<string,number> = {'+entries.join(',')+'};\n');
if(process.argv.includes('--require-book')&&!b){console.error('Complete book package missing. Upload Patristic_Mystic_Complete_Book.json to the project root.');process.exitCode=1;}
console.log(b?'Complete book: '+b.tracks.length+' readable sections; '+entries.length+' recordings bundled.':'No author book file in this checkout. Reader will show an honest unavailable state.');
