const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p));
test('formation navigation actions target registered screens',()=>{
 const rootNavigator=read('src/navigation/RootNavigator.tsx'),registered=new Set([...rootNavigator.matchAll(/<(?:Stack|Tab)\.Screen\s+name="([^"]+)"/g)].map(m=>m[1]));
 for(const file of ['src/screens/StudyPathScreen.tsx','src/screens/SecretPlaceScreen.tsx']){
  const screen=read(file);
  for(const match of screen.matchAll(/navigation\.(?:navigate|push)\('([^']+)'/g))assert.ok(registered.has(match[1]),file+' missing route '+match[1]);
 }
 for(const route of ['Home','BibleTab','BookTab','Liturgy','ChatWithFathers','AccountTab'])assert.ok(registered.has(route),route);
});
test('formation source links resolve to actual nonempty offline reading pages',()=>{
 const links=json('src/data/formationSourceLinks.json'),stages=json('src/data/sonshipPath.json'),lessons=json('src/data/studyPaths.json');
 const works=new Map([...json('src/data/ancient-library.json'),...json('src/data/ancient-selections.json')].map(w=>[w.id,w]));
 for(const stage of stages)assert.ok(links.stages[stage.id],stage.id);
 for(const [kind,list] of [['stages',stages],['lessons',lessons]])for(const [id,link] of Object.entries(links[kind])){
  assert.ok(list.some(x=>x.id===id),id);
  assert.ok(Number.isInteger(link.page)&&link.page>=0&&typeof link.section==='string'&&link.section.trim(),id);
  const page=works.get(link.workId)?.pages[link.page];assert.ok(typeof page==='string'&&page.trim(),id+' '+link.workId);
 }
});
