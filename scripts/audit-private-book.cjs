// Read-only exact package comparison. Never print or transmit manuscript text.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const {load}=require('./install-private-library.cjs');
const {parseAudiobook,isCompleteBook}=load(path.join(root,'src/data/audiobook.ts'));
function checkedBook(raw){
 const book=parseAudiobook(raw);
 if(!isCompleteBook(book)||!book.narrationTrackIds.every(id=>/^[a-z0-9-]+$/.test(id)))throw Error('Incomplete manuscript');
 return book;
}
function audit(raw,generated){
 const book=checkedBook(raw);
 let comparison='not generated';
 if(fs.existsSync(generated)){
  try{
   const installed=checkedBook(fs.readFileSync(generated,'utf8'));
   comparison=JSON.stringify(book)===JSON.stringify(installed)?'exact parsed package match':'different';
  }catch{comparison='unreadable or invalid package';}
 }
 return {sections:book.tracks.length,chapters:book.tracks.filter(t=>/^chapter-\d+$/.test(t.id)).length,narrationSections:book.narrationTrackIds.length,coverIncluded:!!book.cover,sha256:crypto.createHash('sha256').update(raw).digest('hex'),generated:comparison,passed:comparison==='exact parsed package match',scope:'Checks parsed JSON package, not fidelity to the original EPUB or printed book, nor narration quality.'};
}
if(require.main===module){
 try{
  const canonical=path.join(root,'Patristic_Mystic_Complete_Book.json');
  const source=path.resolve(process.argv[2]||(fs.existsSync(canonical)?canonical:path.join(root,'private-manuscript',path.basename(canonical))));
  const result=audit(fs.readFileSync(source,'utf8'),path.join(root,'src/data/generated/book.json'));
  console.log(JSON.stringify(result,null,2));
  if(!result.passed)process.exitCode=1;
 }catch{console.error('Book audit failed: source unavailable, unreadable or incomplete. No manuscript text printed.');process.exitCode=1;}
}
module.exports={audit,checkedBook};
