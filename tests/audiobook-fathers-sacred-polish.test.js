const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('audiobook uses existing passage positions and does not claim measured device speech time',()=>{
 const s=read('src/components/NarrationControl.tsx'),b=read('src/components/BookAudiobook.tsx'),a=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes('stop();savePosition(next);')&&s.includes('Read current passage')&&s.includes('min remaining in this section · estimate'));
 assert.ok(s.includes('splitNarration(text,Math.min(1200,Speech.maxSpeechInputLength||1200))')&&s.includes('Saved by passage, not exact audio time'));
 assert.ok(b.includes("'pm.book.continuous.v1.'+owner")&&b.includes('if(!continuousAudio){setAutoPlay(false);return;}')&&b.includes('source={{uri:epub.installed.coverUri}}'));
 assert.ok(a.includes("'pm.book.continuous.v1.'"));
});
test('Fathers gallery resolves explicit authors and dialogue mounts one selected audio control',()=>{
 const g=read('src/components/FathersGallery.tsx'),s=read('src/screens/ChatWithFathersScreen.tsx');
 assert.ok(g.includes("basilofcaesarea:'Basil the Great'")&&g.includes('normalize(a)===n')&&g.includes("import catalog from '../data/libraryCatalog.json'"));
 assert.ok(!g.includes('key.includes(n)'));
 assert.ok(s.includes('listeningId===msg.id&&<NarrationControl')&&s.includes('RELATED READING · NOT ANSWER CITATIONS')&&s.includes('AI-provided references · verify against primary texts'));
 assert.ok(s.includes('messages.map(msg=>')&&s.includes('onScrollBeginDrag={()=>{nextAnswer.current=null;}}'));
});
test('sacred study location is account scoped and restored without overriding an active choice',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx'),a=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes("'pm.sacred.location.v1.'+owner")&&s.includes('if(!live)return;if(raw)')&&s.includes('if(!touched.current){setSpaceRaw(i);setStationRaw(j);}')&&s.includes('spaces[i].stops.findIndex'));
 assert.ok(s.includes('if(!locationReady)return')&&s.includes('Continue guided study')&&s.includes('nextUnstudied'));
 assert.ok(a.includes("'pm.sacred.location.v1.'")&&s.includes('Schematic floor plan · not to scale.'));
});
