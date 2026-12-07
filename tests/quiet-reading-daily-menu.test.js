const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('daily Scripture uses installed TVT for every in-app daily reference, while public widgets stay on public editions',()=>{
 const refs=[['JHN','8','12'],['ROM','8','14'],['GAL','4','6'],['2CO','3','18'],['2PE','1','4'],['JHN','17','23'],['EPH','2','22'],['1CO','3','16'],['HEB','10','19'],['1JN','3','1'],['JHN','15','4'],['ROM','8','15']];
 const nt={};for(const [b,c,v] of refs){nt[b]??={};nt[b][c]??=[];nt[b][c].push([v,'Synthetic TVT fixture '+b+' '+c+':'+v]);}
 const pub=Object.fromEntries(Object.entries(nt).map(([b,chapters])=>[b,Object.fromEntries(Object.entries(chapters).map(([c,rows])=>[c,rows.map(([v])=>[v,'Public fixture'])]))]));
 const filename=path.join(__dirname,'../src/data/dailyScripture.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;const original=m.require.bind(m);
 m.require=id=>id==='./scriptureCorpus'?{scriptureCorpus:{TVT:nt,'KJV Reference':pub,Brenton:{EXO:{25:[['8','Public OT']]},GEN:{1:[['26','Public OT']]}}},preferredNT:'TVT',TVT:'TVT',hasTVT:true}:id==='./scriptureBooks'?{resolveBook:(library,code)=>library[code]?code:undefined,bibleBookName:b=>b}:id==='./bundledBook'?{bundledBook:null,privateDeviceBook:null,isCompleteBook:()=>false}:original(id);
 m._compile(ts.transpileModule(read('src/data/dailyScripture.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
 const seen=new Set();for(let d=1;d<=60;d++){const date=new Date(2026,11,d),v=m.exports.dailyScripture(date),widget=m.exports.dailyScripture(date,true);assert.equal(v.edition,'TVT');assert.ok(v.text.startsWith('Synthetic TVT fixture'));assert.notEqual(widget.edition,'TVT');assert.ok(widget.text);seen.add(v.label);}assert.equal(seen.size,12);
});
test('drawer keeps priority destinations and Settings visible and discloses remaining routes',()=>{
 const s=read('src/components/SanctuaryDrawer.tsx');
 assert.ok(s.includes('primary.map(')&&s.includes("menuRow({title:'Settings',route:'Settings'})")&&s.includes("title:'Patristic Wisdom',route:'PatristicWisdom'"));
 for(const route of ['BibleTab','Liturgy','Journey','ChatWithFathers','SacredSpaces','PersonalSanctuary','Teachings','Shop','AncientLibrary','Psalter','Admin','ResearchLibrary'])assert.ok(s.includes("route:'"+route+"'"),route);
 assert.ok(s.includes('More collections')&&s.includes('accessibilityState={{expanded:more}}')&&s.includes('more&&additionalGroups.map('));
});
test('quiet Scripture reading retains chapter swipe and gives footnotes direct entry',()=>{
 const s=read('src/screens/BibleLibraryScreen.tsx');
 assert.ok(s.includes('backgroundColor:readingInk.page')&&s.includes('readingInk.text')&&s.includes('onChapter={moveChapter}'));
 assert.ok(s.includes("()=>selectVerse(r,'translation')")&&s.includes('tool?[tool]:[]')&&s.includes('Edition sources & credits'));
});
