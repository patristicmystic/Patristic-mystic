const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {audit}=require('../scripts/audit-private-book.cjs');
const ids=['title-page','section-1','section-2','section-3','section-4','part-1','part-2','part-3','part-4','part-5','section-10','section-11','section-12','section-13','section-14','section-15','section-16',...Array.from({length:19},(_,i)=>'chapter-'+(i+1)),'additional-section'];
const fixture=()=>({format:'pm-audiobook-v1',title:'Fixture only',edition:'synthetic',tracks:ids.map(id=>({id,title:id,text:'Synthetic content. '.repeat(60)})),narrationTrackIds:ids.slice(0,29)});
test('private book audit accepts only exact complete parsed packages',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-book-audit-')),file=path.join(dir,'book.json'),book=fixture(),raw=JSON.stringify(book);
 try{
  let r=audit(raw,file);assert.equal(r.passed,false);assert.equal(r.generated,'not generated');
  fs.writeFileSync(file,'null');assert.equal(audit(raw,file).passed,false);
  fs.writeFileSync(file,raw);r=audit(raw,file);assert.equal(r.passed,true);assert.equal(r.sections,36);assert.equal(r.chapters,19);assert.equal(r.narrationSections,29);
  assert.ok(!JSON.stringify(r).includes('Synthetic content'));
  const changed=fixture();changed.tracks[0].text+=' Changed';fs.writeFileSync(file,JSON.stringify(changed));assert.equal(audit(raw,file).generated,'different');
  changed.tracks[0].text=book.tracks[0].text;changed.cover='data:image/jpeg;base64,AAAA';fs.writeFileSync(file,JSON.stringify(changed));assert.equal(audit(raw,file).passed,false);
  fs.writeFileSync(file,JSON.stringify({...book,tracks:book.tracks.slice(1)}));assert.equal(audit(raw,file).passed,false);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('private book audit CLI fails closed without printing private input',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-book-invalid-')),file=path.join(dir,'invalid.json');
 try{fs.writeFileSync(file,'PRIVATE_BOOK_MARKER');const result=require('node:child_process').spawnSync(process.execPath,[path.resolve(__dirname,'../scripts/audit-private-book.cjs'),file],{encoding:'utf8'});assert.equal(result.status,1);assert.match(result.stderr,/Book audit failed/);assert.ok(!(result.stdout+result.stderr).includes('PRIVATE_BOOK_MARKER'));}
 finally{fs.rmSync(dir,{recursive:true,force:true});}
});
