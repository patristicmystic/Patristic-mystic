const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const m={exports:{}};new Function('module','exports',ts.transpileModule(read('src/data/libraryCoverSpec.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
const {libraryCoverSpec}=m.exports,catalog=JSON.parse(read('src/data/libraryCatalog.json'));
test('all 26 works have coherent cover specifications; named icons are exact and ambiguous authors use symbols',()=>{
 assert.equal(catalog.length,26);
 const icons={'Ignatius of Antioch':'ignatius','Irenaeus':'irenaeus','Athanasius':'athanasius','Basil the Great':'basil','John Chrysostom':'chrysostom'};
 for(const w of catalog){const spec=libraryCoverSpec(w.author,w.collection);assert.match(spec.background,/^#[0-9A-Fa-f]{6}$/);assert.match(spec.ink,/^#[0-9A-Fa-f]{6}$/);assert.equal(spec.portrait,icons[w.author],w.author);assert.ok(spec.label);}
 assert.equal(libraryCoverSpec('Cyril of Jerusalem (traditional attribution)').portrait,undefined);
 assert.equal(libraryCoverSpec('Gregory of Nyssa').portrait,undefined);
 assert.equal(libraryCoverSpec('Anonymous').monogram,'');
 assert.equal(libraryCoverSpec('Clement of Rome (traditional attribution)').monogram,'CR');
 assert.equal(libraryCoverSpec('toString').portrait,undefined);
});
test('shelf, recent works, saved pages and browse list use the reusable offline cover',()=>{
 const s=read('src/components/UnifiedLibrary.tsx'),a=read('src/screens/AncientLibraryScreen.tsx'),c=read('src/components/LibraryBookCover.tsx'),e=read('src/components/EpubLibrary.tsx');
 assert.equal((s.match(/<LibraryBookCover /g)||[]).length,2);
 assert.equal((a.match(/<LibraryBookCover /g)||[]).length,2);
 assert.ok(c.includes('resolveFatherPortrait(spec.portrait,spec.portrait,null)')&&c.includes('onError={()=>setFailedSource(source)}')&&c.includes('source&&failedSource!==source')&&c.includes('spec.monogram'));
 assert.ok(!c.includes('https://')&&!c.includes('fetch('));
 assert.ok(e.includes('source={{uri:installed.coverUri}}')&&s.includes("w.selection?'Selected passage':'Collected text'"));
});
