// Read-only structural verification. This does not assess translation quality or upload text.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const {load}=require('./install-private-library.cjs');
const {parseTVTExport}=load(path.join(root,'src/data/privateLibrary.ts'));
function audit(raw){
 const data=JSON.parse(raw),{verses,details}=parseTVTExport(data);
 const rows=Object.values(verses).flatMap(chapters=>Object.values(chapters));
 const records=Object.values(details);
 return {books:Object.keys(verses).length,chapters:rows.length,verses:rows.reduce((n,chapter)=>n+chapter.length,0),headings:records.filter(v=>typeof v.heading==='string'&&v.heading.trim()).length,versesWithRedLetters:records.filter(v=>v.segments.some(s=>s.red===true)).length,versesWithNotes:records.filter(v=>v.notes?.length).length,versesWithCrossReferences:records.filter(v=>v.xrefs?.length).length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),parsed:{verses,details}};
}
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value;}
function same(a,b){return JSON.stringify(canonical(a))===JSON.stringify(canonical(b));}
function compareGenerated(parsed,generated){
 const comparison={};
 for(const [filename,expected] of [['tvt.json',parsed.verses],['tvtDetails.json',parsed.details]]){
  const file=path.join(generated,filename);
  if(!fs.existsSync(file)){comparison[filename]='not generated';continue;}
  try{comparison[filename]=same(JSON.parse(fs.readFileSync(file,'utf8')),expected)?'exact structural match':'different';}
  catch{comparison[filename]='unreadable or invalid JSON';}
 }
 return comparison;
}
function comparisonPassed(comparison){
 return ['tvt.json','tvtDetails.json'].every(filename=>comparison[filename]==='exact structural match');
}
if(require.main===module){
 try{
  const source=path.resolve(process.argv[2]||path.join(root,'private-scripture','TVT-NT.json'));
  const {parsed,...summary}=audit(fs.readFileSync(source,'utf8'));
  const comparison=compareGenerated(parsed,path.join(root,'src/data/generated'));
  const passed=comparisonPassed(comparison);
  console.log(JSON.stringify({...summary,generated:comparison,passed,scope:'Structural checks and exact generated-data comparison only; translation and citation context require human review.'},null,2));
  if(!passed)process.exitCode=1;
 }catch{console.error('TVT audit failed: source unavailable, unreadable or structurally invalid. No source text printed.');process.exitCode=1;}
}
module.exports={audit,same,compareGenerated,comparisonPassed};
