const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const filename=path.join(root,'src/data/bookReadingPages.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;m._compile(ts.transpileModule(read('src/data/bookReadingPages.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
const {bookReadingPages,clampBookPage}=m.exports;
test('reflowed reading pages retain all original characters and do not split surrogate pairs',()=>{
 for(const text of ['', 'short text',('A paragraph with Greek πνεῦμα and punctuation.\n\n').repeat(200),'a'.repeat(31)+'😀'+'b'.repeat(100),'x'.repeat(500)]){
  const pages=bookReadingPages(text,32);
  assert.equal(pages.join(''),text);assert.ok(pages.every(p=>p.length<=32&&!/[\uD800-\uDBFF]$/.test(p)&&! /^[\uDC00-\uDFFF]/.test(p)));
 }
 assert.throws(()=>bookReadingPages('text',0));
});
test('restored page is always bounded',()=>{assert.equal(clampBookPage(3,5),3);assert.equal(clampBookPage(10,5),4);assert.equal(clampBookPage(-2,5),0);assert.equal(clampBookPage('3',5),0);assert.equal(clampBookPage(NaN,5),0);});
test('book page swipes and accessible buttons use the same page navigation, with saved position and title',()=>{
 const s=read('src/components/BookAudiobook.tsx'),account=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes('chapterKey={track.id+\':\'+pageIndex} onChapter={moveReadPage}')&&s.includes("()=>moveReadPage(-1),!canPrevious")&&s.includes("()=>moveReadPage(1),!canNext"));
 assert.ok(s.includes("direction<0?bookReadingPages(target.text).length-1:0")&&s.includes("saved?.edition===book.edition")&&s.includes("JSON.stringify({edition:book.edition,id,page})"));
 assert.ok(s.includes("Alberto Carlesimo · {mode==='Read'?'Reader':mode==='Listen'?'Audiobook':'Study guide'}")&&s.includes('Reading page {pageIndex+1} of {pages.length}'));
 assert.ok(account.includes("'pm.book.page.v1.'+id"));
});
