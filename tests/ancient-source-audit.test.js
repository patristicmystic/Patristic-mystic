const test=require('node:test');
const assert=require('node:assert/strict');
const works=require('../src/data/ancient-library.json');
const selections=require('../src/data/ancient-selections.json');
test('installed ancient source catalog has unique IDs, metadata and nonempty text',()=>{const all=[...works,...selections];assert.equal(new Set(all.map(w=>w.id)).size,all.length);for(const w of all){for(const field of ['id','author','title','edition','source','note'])assert.ok(typeof w[field]==='string'&&w[field].trim(),w.id+': '+field);assert.match(w.source,/^https?:\/\//);assert.ok(Array.isArray(w.pages)&&w.pages.length>0);assert.ok(w.pages.every(p=>typeof p==='string'&&p.trim().length>0),w.id);}});
test('new selections are explicitly labeled and short, not complete works',()=>{assert.equal(selections.length,12);for(const w of selections){assert.match(w.title,/selected passage/i);assert.match(w.note,/(?:selected passage|short excerpts|selected sentence) only/i);assert.ok(w.pages.length>=1&&w.pages.length<=2);assert.ok(w.pages.join(' ').split(/\s+/).length<=25,w.id);}});
