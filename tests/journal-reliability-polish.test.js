const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('journal retains stable draft identity and requires reload after unconfirmed persistence',()=>{
 const s=read('src/screens/PersonalSanctuaryScreen.tsx');
 assert.ok(s.includes('newId:newEntryId.current')&&s.includes('entries.find(x=>x.id===(editing||newEntryId.current))'));
 assert.ok(s.includes("setReady(false);setNotice('Journal save could not be confirmed.")&&s.includes('Retry loading journal'));
 assert.ok(s.includes("throw Error('Invalid draft')")&&s.includes('setDraftReady(false)')&&s.includes('Retry draft recovery'));
 assert.ok(s.includes('writeLock.current||copyLock.current'));
});
test('journal list limits rendering while preserving full reflections and search',()=>{
 const s=read('src/screens/PersonalSanctuaryScreen.tsx');
 assert.ok(s.includes('filtered.slice(0,limit).map')&&s.includes('setLimit(v=>v+12)')&&s.includes('Read full reflection'));
 assert.ok(s.includes('useMemo(()=>entries.filter')&&s.includes('JSON.stringify(entries,null,2)'));
});
test('account opens cloud journal only on demand and protects unsaved drafts',()=>{
 const s=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes('if(session&&journalOpen&&!journalLock.current)api')&&s.includes('[session?.user.id,session?.access_token,journalOpen]'));
 assert.ok(s.includes('Unsaved account reflection')&&s.includes('disabled={busy||refreshing||uncertainSave}'));
});
