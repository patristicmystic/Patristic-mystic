const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const m={exports:{}};
new Function('module','exports',ts.transpileModule(read('src/services/accountJournal.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
const {verifiedJournalRows,verifiedJournalDeletion}=m.exports;
const row={id:'reflection-1',user_id:'owner-a',kind:'study',title:'Synthetic title',body:'Synthetic body'};
test('account journal refuses other-owner, malformed and duplicate response rows',()=>{
 assert.deepEqual(verifiedJournalRows([row],'owner-a'),[row]);
 assert.deepEqual(verifiedJournalRows([],'owner-a'),[]);
 for(const invalid of [null,{},[null],[{...row,user_id:'owner-b'}],[{...row,body:null}],[row,row],[{...row,id:''}]])assert.throws(()=>verifiedJournalRows(invalid,'owner-a'));
 assert.throws(()=>verifiedJournalRows([row],''));
});
test('account journal deletion requires exactly one confirmed owned row with requested ID',()=>{
 assert.equal(verifiedJournalDeletion([row],'owner-a',row.id),true);
 for(const value of [null,[],[row,{...row,id:'other'}],[{...row,user_id:'owner-b'}],[{...row,id:'other'}]])assert.equal(verifiedJournalDeletion(value,'owner-a',row.id),false);
});
test('cloud journal screens verify rows and guard stale owner actions',()=>{
 const s=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes('setEntries(verifiedJournalRows(x,session.user.id))'));
 assert.ok(s.includes('if(!verifiedJournalDeletion(deleted,session.user.id,e.id))'));
 assert.ok(s.includes('if(journalLock.current||activeUserId()!==session.user.id)return'));
 assert.ok(s.includes('Account deletion of this reflection was not confirmed.'));
});
