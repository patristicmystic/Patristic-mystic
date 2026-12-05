const {test}=require('node:test');
const assert=require('node:assert/strict');
const books=require('../src/data/scriptureBooks.json');
const library=require('../src/data/scriptureLibrary.json');
test('every installed book has a human-readable title',()=>{
 for(const [edition,items] of Object.entries(library))
  for(const id of Object.keys(items))
   assert.ok(books.labels[id],edition+' missing label '+id);
});
test('New Testament picker exposes all 27 books and only those books',()=>{
 assert.equal(books.nt.length,27);
 assert.deepEqual(books.nt,Object.keys(library['Greek NT']));
 assert.equal(Object.keys(library['KJV Reference']).filter(id=>books.nt.includes(id)).length,27);
 for(const id of Object.keys(library.Brenton))assert.ok(!books.nt.includes(id));
 assert.equal(Object.values(library['Greek NT']).reduce((n,v)=>n+Object.keys(v).length,0),260);
});
test('common alternate references resolve to actual installed identifiers',()=>{
 for(const [alias,id] of Object.entries({JHN:'JOH',MRK:'MAR',PHP:'PHI',JAS:'JAM','1JN':'1JO','2JN':'2JO','3JN':'3JO',EZK:'EZE',SNG:'SOL'})){
  assert.equal(books.aliases[alias],id);
  assert.ok(library['KJV Reference'][id],id);
 }
});
