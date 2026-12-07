const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
const stages=json('src/data/sonshipPath.json'),lessons=json('src/data/studyPaths.json');
test('eight existing Sonship stage identities remain stable and all related studies exist',()=>{
 assert.deepEqual(stages.map(s=>s.id),['creation','temple','last-adam','adoption','union','participation','priesthood','glory']);
 for(const s of stages){assert.ok(s.context.trim().length>80,s.id);assert.ok(s.related.length>0,s.id);assert.equal(new Set(s.related).size,s.related.length);for(const id of s.related)assert.ok(lessons.some(l=>l.id===id),s.id+': '+id);}
 assert.ok(stages.find(s=>s.id==='union').related.includes('discernment'));assert.ok(stages.find(s=>s.id==='union').related.includes('prayer'));
});
test('each formation stage has a real bundled biblical passage in its named edition',()=>{
 const corpus=json('src/data/scriptureLibrary.json'),books=json('src/data/scriptureBooks.json');
 for(const s of stages)for(const [label,code,chapter,edition] of s.refs){
  assert.ok(['Brenton','KJV Reference'].includes(edition));const canonical=id=>books.aliases[id.toUpperCase()]||id.toUpperCase();
  const library=corpus[edition],book=Object.keys(library).find(k=>canonical(k)===canonical(code));assert.ok(book,label);
  const rows=library[book][chapter];assert.ok(Array.isArray(rows)&&rows.length,label);
  const match=label.match(/:(\d+)(?:–(\d+))?$/);assert.ok(match,label);
  for(const n of [match[1],match[2]||match[1]])assert.ok(rows.some(r=>String(r[0])===n&&typeof r[1]==='string'&&r[1].trim()),label+' verse '+n);
 }
});
test('formation UI labels editorial material and offers prayer and study without marking stages complete automatically',()=>{
 const s=read('src/screens/StudyPathScreen.tsx');
 assert.ok(s.includes("label('READ IN CONTEXT')")&&s.includes('body(stage.context)')&&s.includes('Editorial biblical study notes.'));
 assert.ok(s.includes("navigation.navigate('SecretPlace')")&&s.includes("navigation.navigate('PersonalSanctuary')")&&s.includes('stage.related.map')&&s.includes('open(related.id)'));
 assert.ok(s.includes('Original devotional prayer, not an ancient quotation.')&&s.includes('onPress={()=>void complete()}'));
});

test('related Fathers selections are distinct from the original suggested reading and resolve to exact loci',()=>{const links=json('src/data/formationSourceLinks.json'),works=json('src/data/ancient-selections.json');for(const [kind,map] of Object.entries(links.companions)){const ids=(kind==='stages'?stages:lessons).map(x=>x.id);for(const [id,entries] of Object.entries(map)){assert.ok(ids.includes(id));for(const e of entries){const w=works.find(x=>x.id===e.workId);assert.ok(w?.pages[e.page],e.workId);assert.ok(w.pageReferences[e.page]&&e.section&&e.title);if(e.workId.startsWith('maximus'))assert.match(e.title,/working rendering/);}}}const s=read('src/screens/StudyPathScreen.tsx');assert.ok(s.includes('Related selected passage')&&s.includes('traditional attribution of the Mystagogical Catecheses'));assert.equal((s.match(/\{companionReadings\(\)\}/g)||[]).length,2);assert.ok(s.includes('Retry saved progress')&&s.includes('Saved progress is protected'));});
