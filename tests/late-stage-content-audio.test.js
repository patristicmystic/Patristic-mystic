const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('Temple links distinguish the outer precinct from the inner sanctuary',()=>{
 const w=JSON.parse(read('src/data/ancient-library.json')).find(w=>w.id==='josephus-war');
 assert.ok(w.pages[130].includes('partition made of stone')&&w.pages[131].includes('nothing at all'));
 const s=read('src/screens/SacredSpacesScreen.tsx');
 assert.ok(s.includes('readingPage:station>=4?131:130')&&s.includes('[0,1,4,5].includes(station)')&&s.includes('Jewish War 5.5.5; Leviticus 16'));
});
test('available voice refresh is foreground scoped and preference writes are serialized',()=>{
 const s=read('src/components/NarrationControl.tsx');
 assert.ok(s.includes("if(s==='active')refresh()")&&s.includes('id===revision')&&s.includes('preferenceWrites.current.catch'));
});
test('public narration sample is a dry run without manuscript or billing confirmation',()=>{
 const out=execFileSync(process.execPath,[path.join(root,'scripts/record-book.cjs'),'sample'],{encoding:'utf8'});
 assert.ok(out.includes('Dry run only.')&&out.includes('1 recording(s)'));
});
test('TVT audit compares parsed data exactly while reporting counts rather than text',()=>{
 const {same}=require('../scripts/audit-private-tvt.cjs');
 assert.equal(same({b:1,a:['x']},{a:['x'],b:1}),true);
 assert.equal(same({a:['x']},{a:['y']}),false);
 const s=read('scripts/audit-private-tvt.cjs');assert.ok(s.includes('parseTVTExport(data)')&&s.includes('const {parsed,...summary}=audit')&&s.includes('versesWithRedLetters'));
});

test('TVT audit fails closed for missing, malformed or different generated data and accepts only both exact matches',()=>{
 const {compareGenerated,comparisonPassed}=require('../scripts/audit-private-tvt.cjs');
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pm-tvt-audit-'));
 const parsed={verses:{MAT:{1:[['1','synthetic test']]}},details:{'MAT:1:1':{text:'synthetic test'}}};
 try{
  let comparison=compareGenerated(parsed,dir);
  assert.equal(comparison['tvt.json'],'not generated');
  assert.equal(comparisonPassed(comparison),false);
  fs.writeFileSync(path.join(dir,'tvt.json'),JSON.stringify(parsed.verses));
  assert.equal(comparisonPassed(compareGenerated(parsed,dir)),false);
  fs.writeFileSync(path.join(dir,'tvtDetails.json'),'{bad json');
  comparison=compareGenerated(parsed,dir);
  assert.equal(comparison['tvtDetails.json'],'unreadable or invalid JSON');
  assert.equal(comparisonPassed(comparison),false);
  fs.writeFileSync(path.join(dir,'tvtDetails.json'),'{}');
  assert.equal(comparison['tvt.json'],'exact structural match');
  assert.equal(compareGenerated(parsed,dir)['tvtDetails.json'],'different');
  assert.equal(comparisonPassed(compareGenerated(parsed,dir)),false);
  fs.writeFileSync(path.join(dir,'tvtDetails.json'),JSON.stringify(parsed.details));
  assert.equal(comparisonPassed(compareGenerated(parsed,dir)),true);
  assert.equal(comparisonPassed({}),false);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('TVT audit CLI gates exit status and avoids echoing source parse errors',()=>{
 const s=read('scripts/audit-private-tvt.cjs');
 assert.ok(s.includes('if(!passed)process.exitCode=1'));
 const {spawnSync}=require('node:child_process');
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pm-tvt-invalid-'));
 try{
  const source=path.join(dir,'TVT-NT.json');
  fs.writeFileSync(source,'PRIVATE_TEST_MARKER');
  const run=spawnSync(process.execPath,[path.join(root,'scripts/audit-private-tvt.cjs'),source],{encoding:'utf8'});
  assert.equal(run.status,1);
  assert.match(run.stderr,/TVT audit failed/);
  assert.ok(!run.stderr.includes('PRIVATE_TEST_MARKER')&&!run.stdout.includes('PRIVATE_TEST_MARKER'));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
