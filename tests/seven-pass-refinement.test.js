const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
// Execute the actual TypeScript parser with Node, using the installed compiler.
const file=path.join(root,'src/data/scriptureBooks.ts');
const parsed=new Module(file,module);parsed.filename=file;parsed.paths=module.paths;
parsed._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,file);
const {studyReferences}=parsed.exports;
test('study references retain numbered books and shorthand ranges',()=>{
 assert.deepEqual(studyReferences('Hebrews 9:11–14; 10:19–25'),[{book:'HEB',chapter:'9',verse:'11',endVerse:'14'},{book:'HEB',chapter:'10',verse:'19',endVerse:'25'}]);
 assert.deepEqual(studyReferences('Read 1 Corinthians 3:16–17; 6:19–20').map(r=>[r.book,r.chapter,r.verse,r.endVerse]),[['1CO','3','16','17'],['1CO','6','19','20']]);
 assert.deepEqual(studyReferences('What about 2 Peter 1:4 and John 17:23?').map(r=>r.book),['2PE','JOH']);
 assert.deepEqual(studyReferences('3:16; Unknown 1:2; 4:5'),[]);
 assert.deepEqual(studyReferences('John 0:1; John 1:0; John 2:8–3'),[]);
});
test('all current curriculum references resolve without dropping shorthand',()=>{
 for(const lesson of require('../src/data/studyPaths.json'))assert.equal(studyReferences(lesson.reading).length,lesson.reading.split(';').length,lesson.id);
 for(const stage of require('../src/data/sonshipPath.json'))for(const [label,book,chapter] of stage.refs){const r=studyReferences(label)[0];assert.ok(r,label);assert.equal(parsed.exports.canonicalBook(r.book),parsed.exports.canonicalBook(book),label);assert.equal(r.chapter,chapter,label);}
});
test('formation, accessibility, local evidence and book-source gates are connected',()=>{
 const formation=read('src/screens/StudyPathScreen.tsx'),encounter=read('src/components/DailyEncounter.tsx'),study=read('src/services/local-study.ts'),book=read('src/screens/BookCompanionScreen.tsx');
 assert.ok(formation.includes('studyReferences(lesson.reading)')&&formation.includes('CONTINUE YOUR FORMATION')&&formation.includes('Original devotional prayer'));
 assert.ok(encounter.includes("fontScale>1.3||width<350")&&encounter.includes("['Scripture','Reflect','Study','Prayer']"));
 assert.ok(study.includes("studyReferences(previous.slice(-1).join(' '))"));
 assert.ok(book.includes('verifiedBookWords(sourceBook)')&&!book.includes('wisdom.filter'));
 assert.ok(read('src/data/dailyScripture.ts').includes('if(!isCompleteBook(book))return []'));
 assert.ok(read('src/data/patristicMysticWord.ts').includes('if(!isCompleteBook(book)||!quote)'));
});

test('every formation verse range exists in the installed public reference editions',()=>{
 const corpus=require('../src/data/scriptureLibrary.json'),{resolveBook,isNewTestament}=parsed.exports;
 const refs=[...require('../src/data/studyPaths.json').flatMap(x=>studyReferences(x.reading)),...require('../src/data/sonshipPath.json').flatMap(x=>x.refs.flatMap(r=>studyReferences(r[0])))];
 assert.equal(refs.length,47);
 for(const r of refs){
  const edition=isNewTestament(r.book)?'KJV Reference':'Brenton',books=corpus[edition],book=resolveBook(books,r.book),rows=book?books[book]?.[r.chapter]:null;
  assert.ok(rows?.length,edition+' '+r.book+' '+r.chapter);
  for(let v=Number(r.verse);v<=Number(r.endVerse);v++)assert.ok(rows.some(row=>String(row[0])===String(v)&&typeof row[1]==='string'&&row[1].trim()),edition+' '+r.book+' '+r.chapter+':'+v);
 }
});
