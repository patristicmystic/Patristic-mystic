const test=require('node:test'),assert=require('node:assert/strict');
const {forbidden,inspect}=require('../scripts/check-private-tracked.cjs');
test('tracked path preflight rejects private content and likely credential files',()=>{
 const denied=['.env','config/.env.production','private-scripture/TVT-NT.json','private-book-audio/chapter-1.mp3','private-scripture-audio/MAT-1.mp3','src/data/generated/book.json','Patristic_Mystic_Private_Library (2).json','TVT-NT-simple.json','Patristic_Mystic_Complete_Book.json.pending','keys/service-role.json','ios/cert.p12','android/release.jks'];
 assert.deepEqual(inspect(denied),denied);
 for(const allowed of ['.env.example','config/.env.example','src/data/scriptureBooks.json','assets/images/original-door.webp','docs/RELEASE-ACCEPTANCE-2026-12-06.md','scripts/prepare-book.cjs'])assert.equal(forbidden(allowed),false);
});
