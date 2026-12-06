const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {readReviews,inspectRecording}=require('./narration-review.cjs');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'src/data/generated');
fs.mkdirSync(dir,{recursive:true});
const source=path.join(root,'private-scripture','TVT-NT.json');
const bookMap=require('../src/data/scriptureBooks.json');
const canonical=id=>bookMap.aliases[id.toUpperCase()]||id.toUpperCase();
const rows={},details={};
let installed=false;
if(fs.existsSync(source)){
 const {load}=require('./install-private-library.cjs');
 const {parseTVTExport}=load(path.join(root,'src/data/privateLibrary.ts'));
 const validated=parseTVTExport(JSON.parse(fs.readFileSync(source,'utf8')));
 Object.assign(rows,validated.verses);Object.assign(details,validated.details);
 installed=true;
}
const nasbPath=path.join(root,'private-scripture','NASB-2020.json');
let nasb=null,nasbCredit='';
if(fs.existsSync(nasbPath)){
 const n=JSON.parse(fs.readFileSync(nasbPath,'utf8'));
 if(n.edition!=='NASB 2020'||typeof n.credit!=='string'||!n.credit.trim()||!n.books||typeof n.books!=='object'||Array.isArray(n.books))throw Error('NASB requires an authorized offline edition with attribution.');
 nasb={};nasbCredit=n.credit;
 for(const [id,chs] of Object.entries(n.books)){
  const code=canonical(id);
  if(!bookMap.labels[code]||nasb[code]||!chs||typeof chs!=='object'||Array.isArray(chs))throw Error('Invalid NASB book');
  nasb[code]={};
  for(const [ch,verses] of Object.entries(chs)){
   if(!/^[1-9][0-9]*$/.test(ch)||!Array.isArray(verses)||!verses.length)throw Error('Invalid NASB chapter');
   const ids=new Set();
   nasb[code][ch]=verses.map(r=>{if(!Array.isArray(r)||r.length!==2||!/^\d+$/.test(String(r[0]))||ids.has(String(r[0]))||typeof r[1]!=='string'||!r[1].trim())throw Error('Invalid NASB verse');ids.add(String(r[0]));return [String(r[0]),r[1]];});
  }
 }
}
fs.writeFileSync(path.join(dir,'nasb.json'),JSON.stringify(nasb));
fs.writeFileSync(path.join(dir,'nasbCredit.json'),JSON.stringify(nasbCredit));
fs.writeFileSync(path.join(dir,'tvt.json'),JSON.stringify(installed?rows:null));
fs.writeFileSync(path.join(dir,'tvtDetails.json'),JSON.stringify(details));
const audio=[],audioDir=path.join(root,'private-scripture-audio'),reviews=readReviews(audioDir);
for(const [book,chapters] of Object.entries(rows))for(const [ch,verses] of Object.entries(chapters)){
 const id=book+'-'+ch,relative='../../../private-scripture-audio/'+id+'.mp3',file=path.join(root,'private-scripture-audio',id+'.mp3'),stamp=file+'.text.sha256';
 const hash=crypto.createHash('sha256').update(verses.map(r=>r[1]).join('\n')).digest('hex');
 if(inspectRecording(audioDir,id,verses.map(r=>r[1]).join('\n'),reviews).status==='reviewed')audio.push(JSON.stringify(id)+':require('+JSON.stringify(relative)+')');
}
fs.writeFileSync(path.join(dir,'tvtAudio.ts'),'// Generated from reviewed local recordings. Never commit private audio.\nexport const tvtAudio:Record<string,number>={'+audio.join(',')+'};\n');
console.log('TVT recordings reviewed and matched to installed text: '+audio.length+'/260');
if(process.argv.includes('--require-tvt-audio')&&audio.length!==260){console.error('Complete TVT recordings are not installed.');process.exitCode=1;}
if(process.argv.includes('--require-tvt')&&!installed){console.error('Private TVT export missing: private-scripture/TVT-NT.json');process.exitCode=1;}
console.log(installed?'Private TVT: 27 books, 260 chapters, 7953 verses.':'TVT not installed in this checkout.');
