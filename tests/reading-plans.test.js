const test=require('node:test'),assert=require('node:assert/strict');
const plans=require('../src/data/readingPlans.json'),lib=require('../src/data/scriptureLibrary.json')['KJV Reference'],books=require('../src/data/scriptureBooks.json');
test('all curated reading-plan references exist in the bundled KJV edition',()=>{assert.equal(plans.length,3);for(const p of plans){assert.equal(p.days.length,7);for(const [code,ch,v] of p.days){const b=books.aliases[code]||code;assert.ok(lib[b]?.[ch]?.some(([n,t])=>String(n)===v&&t.trim()),p.id+' '+code+' '+ch+':'+v);}}});
