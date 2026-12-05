const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'src/data/generated');
fs.mkdirSync(dir,{recursive:true});
const source=path.join(root,'private-scripture','TVT-NT.json');
const bookMap=require('../src/data/scriptureBooks.json');
const canonical=id=>bookMap.aliases[id.toUpperCase()]||id.toUpperCase();
const rows={},details={};
let installed=false;
if(fs.existsSync(source)){
 const data=JSON.parse(fs.readFileSync(source,'utf8'));
 if(data.meta?.abbreviation!=='TVT'||data.books?.length!==27||data.verses?.length!==7953)throw Error('Expected the complete 2026-12-05 TVT export.');
 const ids=new Set(),chapters=new Set(),bookIds=new Set();
 for(const b of data.books){const code=canonical(b.usfm);if(!bookMap.nt.includes(code)||bookIds.has(code))throw Error('Invalid TVT book '+b.usfm);bookIds.add(code);rows[code]={};}
 for(const v of data.verses){
  const code=canonical(data.books.find(b=>b.osis===v.osis)?.usfm||'');
  if(!rows[code]||!Number.isInteger(v.chapter)||v.chapter<1||!Number.isInteger(v.verse)||v.verse<1||typeof v.text!=='string'||!v.text.trim()||v.id!==v.osis+'.'+v.chapter+'.'+v.verse||ids.has(v.id))throw Error('Invalid TVT verse '+v.id);
  ids.add(v.id);chapters.add(code+':'+v.chapter);
  (rows[code][v.chapter]||=[]).push([String(v.verse),v.text]);
  details[code+':'+v.chapter+':'+v.verse]=v;
 }
 if(chapters.size!==260)throw Error('Incomplete TVT chapters');
 for(const b of data.books){const chs=rows[canonical(b.usfm)];if(Object.keys(chs).length!==b.chapters)throw Error('Incomplete book '+b.name);for(let i=1;i<=b.chapters;i++){if(!chs[i])throw Error('Missing chapter');chs[i].sort((a,b)=>Number(a[0])-Number(b[0]));}}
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
const audio=[];
for(const [book,chapters] of Object.entries(rows))for(const [ch,verses] of Object.entries(chapters)){
 const id=book+'-'+ch,relative='../../../private-scripture-audio/'+id+'.mp3',file=path.join(root,'private-scripture-audio',id+'.mp3'),stamp=file+'.text.sha256';
 const hash=crypto.createHash('sha256').update(verses.map(r=>r[1]).join('\n')).digest('hex');
 if(fs.existsSync(file)&&fs.statSync(file).size>1024&&fs.existsSync(stamp)&&fs.readFileSync(stamp,'utf8').trim()===hash)audio.push(JSON.stringify(id)+':require('+JSON.stringify(relative)+')');
}
fs.writeFileSync(path.join(dir,'tvtAudio.ts'),'// Generated from reviewed local recordings. Never commit private audio.\nexport const tvtAudio:Record<string,number>={'+audio.join(',')+'};\n');
console.log('TVT recordings verified against installed text: '+audio.length+'/260');
if(process.argv.includes('--require-tvt-audio')&&audio.length!==260){console.error('Complete TVT recordings are not installed.');process.exitCode=1;}
if(process.argv.includes('--require-tvt')&&!installed){console.error('Private TVT export missing: private-scripture/TVT-NT.json');process.exitCode=1;}
console.log(installed?'Private TVT: 27 books, 260 chapters, 7953 verses.':'TVT not installed in this checkout.');
