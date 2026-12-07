const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
function load(relative){const filename=path.resolve(__dirname,'..',relative),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;const original=m.require.bind(m);m.require=id=>{const p=id.startsWith('.')?path.resolve(path.dirname(filename),id+'.ts'):'';return p&&fs.existsSync(p)?load(path.relative(path.resolve(__dirname,'..'),p)):original(id);};m._compile(ts.transpileModule(read(relative),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);return m.exports;}
const {containsHistoricalQuote,historicalCitation,annotateHistoricalWork}=load('src/data/historicalCitation.ts');
const {dailyWords}=load('src/data/patristicMysticWord.ts');
const reviewed=JSON.parse(read('src/data/reviewedWisdom.json')),library=JSON.parse(read('src/data/ancient-library.json')),selections=JSON.parse(read('src/data/ancient-selections.json'));
const works=new Map(library.map(w=>[w.id,w]));
test('all distinct reviewed and daily Father excerpts match the exact bundled work and page',()=>{const entries=[...reviewed.map(w=>({...w,quote:w.text})),...new Map(dailyWords.map(w=>[w.father.workId+':'+w.father.quote,w.father])).values()];assert.equal(entries.length,16);for(const q of entries){assert.ok(containsHistoricalQuote(works.get(q.workId),q.page,q.quote),q.reference);assert.equal(containsHistoricalQuote(works.get(q.workId),-1,q.quote),false);assert.equal(containsHistoricalQuote(works.get(q.workId),q.page,'Invented quotation not in this source.'),false);}assert.equal(containsHistoricalQuote(undefined,0,'text'),false);});
test('timeline opens actual primary chapter headings, not just later reading pages',()=>{const timeline=JSON.parse(read('src/data/apostolicTimeline.json'));for(const [id,heading] of [['clement','Chapter XXXII.'],['justin','Chapter LXV.']]){const e=timeline.find(x=>x.id===id);assert.ok(e.page>0);assert.ok(works.get(e.workId).pages[e.page].includes(heading));}for(const e of timeline.filter(x=>x.workId)){assert.ok(works.get(e.workId)?.pages[e.page],e.id);}});
test('selected passages have individual primary loci in shared citations, not app page numbers alone',()=>{assert.equal(selections.reduce((n,w)=>n+w.pages.length,0),13);for(const w of selections){assert.equal(w.pageReferences.length,w.pages.length);w.pages.forEach((_,i)=>{const c=historicalCitation(w,i);assert.ok(c.includes(w.pageReferences[i])&&c.includes(w.edition)&&c.includes(w.source));});}const c=selections.find(w=>w.id==='cyril-jerusalem-chrism-selection');assert.notEqual(c.pageReferences[0],c.pageReferences[1]);});
test('attribution cautions preserve original texts and distinguish historical testimony from Scripture',()=>{for(const id of ['clement','diognetus','ignatius-eph','ignatius-rom','ignatius-smy','josephus-antiquities','josephus-war','josephus-apion','philo-creation']){const original=works.get(id),w=annotateHistoricalWork(original);assert.equal(w.pages,original.pages);assert.equal(w.id,original.id);assert.equal(w.source,original.source);assert.ok(w.note.length>original.note.length);}assert.match(annotateHistoricalWork(works.get('clement')).author,/traditional attribution/);assert.match(annotateHistoricalWork(works.get('ignatius-eph')).note,/middle recension/);assert.match(annotateHistoricalWork(works.get('josephus-antiquities')).note,/not Christian Scripture/);});
test('wisdom cards enforce source match and reader shares precise loci',()=>{const w=read('src/screens/PatristicWisdomScreen.tsx'),r=read('src/screens/AncientLibraryScreen.tsx');assert.ok(w.includes('containsHistoricalQuote(works.get(f.workId),f.page,f.quote)')&&w.includes('containsHistoricalQuote(works.get(w.workId),w.page,w.text)'));assert.ok(w.includes('w.pageReferences?.[page]'));assert.equal((r.match(/historicalCitation\(selected,page\)/g)||[]).length,2);});

test('daily devotional verification accepts exact page excerpts and fails closed for missing or altered sources',()=>{
 const {verifiedDailyFatherWords}=load('src/data/historicalCitation.ts');
 const verified=verifiedDailyFatherWords(dailyWords,library);
 assert.equal(verified.size,dailyWords.length);
 const original=dailyWords[0],wrongPage={...original,father:{...original.father,page:-1}},wrongWork={...original,father:{...original.father,workId:'missing-source'}},wrongQuote={...original,father:{...original.father,quote:'Invented quotation not in this source.'}},blank={...original,father:{...original.father,quote:'  '}};
 const filtered=verifiedDailyFatherWords([original,wrongPage,wrongWork,wrongQuote,blank],library);
 assert.deepEqual([...filtered],[original]);
 assert.equal(verifiedDailyFatherWords(dailyWords,[]).size,0);
});
test('Today gates the visible quotation, modal, and historical link and defers loading the source corpus',()=>{
 const s=read('src/screens/TodayDashboard.tsx');
 assert.match(s,/setTimeout\(\(\)=>\{try\{setVerifiedWords\(verifiedDailyFatherWords\(dailyWords,require\('\.\.\/data\/ancient-library\.json'\)/);
 assert.match(s,/return\(\)=>clearTimeout\(timer\)/);
 assert.ok(s.includes('tipVerified&&[tip].map'));
 assert.ok(s.includes('focused&&wordOpen&&!drawerOpen&&activeWordVerified'));
 assert.ok(s.includes('function readTipFather(){if(!activeWordVerified)return;'));
 assert.ok(s.includes('if(!verifiedWords?.has(w))return;'));
 assert.ok(s.includes('setVerifiedWords(new Set<DailyWord>())'));
});
