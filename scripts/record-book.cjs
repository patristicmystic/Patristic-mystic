// Generate reviewed audio files locally, never from the app or on every playback.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const args=process.argv.slice(2),selected=args.find(a=>!a.startsWith('--'))||'sample',isTVT=args.includes('--tvt');
const dir=path.join(root,isTVT?'private-scripture-audio':'private-book-audio');
const voice=process.env.ELEVENLABS_VOICE_ID,key=process.env.ELEVENLABS_API_KEY;
const fullBook=args.includes('--full-book');
const budgetArg=args.find(a=>a.startsWith('--max-credits='));
const budget=budgetArg?Number(budgetArg.split('=')[1]):0;
if(fullBook&&isTVT)throw Error('--full-book is for book narration only.');
let requestedCredits=0;
async function includedCredits(){
 const res=await fetch('https://api.elevenlabs.io/v1/user/subscription',{headers:{'xi-api-key':key}});
 if(!res.ok)throw Error('Cannot verify included credits (HTTP '+res.status+'). No speech request made.');
 const sub=await res.json();
 if(!Number.isFinite(sub.character_limit)||!Number.isFinite(sub.character_count))throw Error('Cannot verify included credit balance.');
 return Math.max(0,sub.character_limit-sub.character_count);
}
async function guardCredits(text){
 if(!Number.isSafeInteger(budget)||budget<=0)throw Error('Set --max-credits=N to authorize an explicit maximum for this run.');
 const cost=text.length;
 if(requestedCredits+cost>budget)throw Error('Local generation credit budget reached. Resume later with a new explicit budget.');
 if(await includedCredits()<cost)throw Error('Not enough included credits for the next segment. Stopping before speech request; no top-up or overage requested.');
 requestedCredits+=cost;
}
const model='eleven_multilingual_v2';
const split=(text,max=4500)=>{const parts=[];let rest=text.trim();while(rest.length>max){let at=rest.lastIndexOf('\n\n',max);if(at<max/2)at=rest.lastIndexOf('. ',max);if(at<max/2)at=rest.lastIndexOf(' ',max);if(at<1)at=max-1;parts.push(rest.slice(0,at+1).trim());rest=rest.slice(at+1).trim();}if(rest)parts.push(rest);return parts;};
let available;
if(selected==='sample'){available=[];}
else if(isTVT){
 const tvt=JSON.parse(fs.readFileSync(path.join(root,'src/data/generated/tvt.json'),'utf8'));
 if(!tvt)throw Error('Install the private TVT export first.');
 available=Object.entries(tvt).flatMap(([book,chapters])=>Object.entries(chapters).map(([ch,rows])=>({id:book+'-'+ch,text:rows.map(r=>r[1]).join('\n')})));
}else{
 const b=JSON.parse(fs.readFileSync(path.join(root,'src/data/generated/book.json'),'utf8'));
 if(!b)throw Error('Install the complete book first.');
 available=fullBook?b.tracks:b.narrationTrackIds.map(id=>b.tracks.find(t=>t.id===id));
}
const sampleText=isTVT?'May the peace of God fill your heart, and may his light guide your steps.': 'The morning light falls across an open doorway. Read slowly, with clarity and reverence, allowing every sentence to breathe.';
const tracks=selected==='sample'?[{id:'voice-sample',text:sampleText}]:available.filter(t=>selected==='all'||selected===t.id);
if(!tracks.length)throw Error('Choose sample, all, or a narration section ID.');
const chars=tracks.reduce((n,t)=>n+t.text.length,0);
console.log('Requested '+tracks.length+' recording(s), '+chars+' input characters. Provider charges may apply; selected input is sent to ElevenLabs. Full-book mode includes front and back matter.');
if(!args.includes('--confirm-billing')||(selected!=='sample'&&!args.includes('--confirm-private-text'))){console.log('Dry run only. After reviewing pricing/privacy and choosing a voice, add --confirm-billing. For private source text also add --confirm-private-text.');process.exit(0);}
if(!key||!voice)throw Error('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID as private environment variables.');
if(!Number.isSafeInteger(budget)||budget<=0)throw Error('A positive integer --max-credits=N is required for generation. Disable automatic top-ups and usage-based billing in ElevenLabs before running.');
execFileSync('ffmpeg',['-version'],{stdio:'ignore'});fs.mkdirSync(dir,{recursive:true});
(async()=>{for(const t of tracks){
 if(!/^[A-Za-z0-9-]+$/.test(t.id))throw Error('Invalid recording ID');
 const target=path.join(dir,t.id+'.mp3'),textHash=crypto.createHash('sha256').update(t.text).digest('hex'),hash=crypto.createHash('sha256').update(model+'\0'+voice+'\0'+t.text).digest('hex'),stamp=target+'.sha256';
 if(fs.existsSync(target)&&fs.existsSync(stamp)&&fs.readFileSync(stamp,'utf8')===hash&&fs.existsSync(target+'.text.sha256')&&fs.readFileSync(target+'.text.sha256','utf8')===textHash){console.log('Already recorded '+t.id);continue;}
 const work=path.join(dir,'.parts-'+t.id+'-'+hash.slice(0,12));fs.mkdirSync(work,{recursive:true});
 const parts=split(t.text);
 for(let i=0;i<parts.length;i++){
  const part=path.join(work,i+'.mp3');if(fs.existsSync(part)&&fs.statSync(part).size>1024)continue;
  await guardCredits(parts[i]);
  const res=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(voice)+'?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'content-type':'application/json'},body:JSON.stringify({text:parts[i],model_id:model,previous_text:i?parts[i-1].slice(-600):undefined,next_text:i+1<parts.length?parts[i+1].slice(0,600):undefined,voice_settings:{stability:.62,similarity_boost:.78,style:0,use_speaker_boost:true}})});
  if(!res.ok)throw Error('Narration provider returned '+res.status+' for '+t.id+' segment '+(i+1)+'. No automatic paid retry.');
  const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length<1024)throw Error('Empty audio response.');fs.writeFileSync(part,bytes);
 }
 fs.writeFileSync(path.join(work,'concat.txt'),parts.map((_,i)=>"file '"+i+".mp3'").join('\n'));
 const temp=target+'.tmp.mp3';execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',path.join(work,'concat.txt'),'-af','loudnorm=I=-19:TP=-2:LRA=11','-ac','1','-ar','44100','-b:a','96k',temp],{stdio:'inherit'});
 fs.renameSync(temp,target);fs.writeFileSync(stamp,hash);fs.writeFileSync(target+'.text.sha256',textHash);console.log('Recorded '+t.id+'; listen and verify against text before release.');
}execFileSync(process.execPath,[path.join(__dirname,isTVT?'prepare-scripture.cjs':'prepare-book.cjs')],{stdio:'inherit'});})().catch(e=>{console.error(e.message);process.exitCode=1;});
