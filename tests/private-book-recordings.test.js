const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const root=path.resolve(__dirname,'..');
function load(p){const filename=path.join(root,p),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;m.require=id=>id==='./audiobook'?load('src/data/audiobook.ts'):require(id);m._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);return m.exports;}
const {pickedRecordingId,orderedRecordedSections,readLocalRecordings,recordingInventory,recordingRevisionKey,MAX_RECORDING_BYTES}=load('src/data/privateBookRecordings.ts');
const {narrationStorageIdentity}=load('src/data/audiobook.ts');
const book={edition:'test',tracks:['title-page','section-1','chapter-1','chapter-2'].map(id=>({id,title:id,text:'Test '+id}))};
test('private recording names must match manuscript IDs exactly, without paths',()=>{assert.equal(pickedRecordingId('chapter-1.mp3',book.tracks),'chapter-1');assert.equal(pickedRecordingId('CHAPTER-2.MP3',book.tracks),'chapter-2');for(const n of ['../chapter-1.mp3','chapter-1 (1).mp3','unknown.mp3','chapter-1.wav'])assert.equal(pickedRecordingId(n,book.tracks),null);});
test('device recordings add optional sections in original order',()=>{assert.deepEqual(orderedRecordedSections(book.tracks,['chapter-2','chapter-1'],['section-1','unknown']),['section-1','chapter-1','chapter-2']);});
test('local recording inventory rejects changed text, invalid paths, sizes and unknown sections',()=>{const t=book.tracks[2],identity=narrationStorageIdentity(book.edition,t),row={identity,filename:'pm-local-audio-123-chapter-1.mp3',size:2048};const parse=x=>readLocalRecordings(JSON.stringify({'chapter-1':x,unknown:x}),book);assert.deepEqual(parse(row),{'chapter-1':row});for(const x of [{...row,identity:'wrong'},{...row,filename:'../secret.mp3'},{...row,size:MAX_RECORDING_BYTES+1},{...row,size:0}])assert.deepEqual(parse(x),{});assert.deepEqual(readLocalRecordings(JSON.stringify({'chapter-1':row}),{...book,edition:'different'}),{});});
test('import stays on device and uses existing player with EPUB cover',()=>{const s=fs.readFileSync(path.join(root,'src/components/BookAudiobook.tsx'),'utf8'),h=fs.readFileSync(path.join(root,'src/components/usePrivateBookRecordings.ts'),'utf8');assert.ok(s.includes('localSource??(track.id===listenId?bundledRecording(book,track):undefined)')&&s.includes('source:number|string')&&s.includes('epub.installed.coverUri'));assert.ok(h.includes('input.copy(output)')&&h.includes('copyToCacheDirectory:true')&&!h.includes('fetch('));assert.ok(h.indexOf('await AsyncStorage.setItem(key,snapshot)')<h.indexOf('Delete superseded files'));});

test('importing a revised chapter preserves the original inventory and restores each edition independently',()=>{
 const priorTrack=book.tracks[2];
 const revised={...book,tracks:book.tracks.map(track=>track===priorTrack?{...track,text:track.text+' revised'}:track)};
 const previous={identity:narrationStorageIdentity(book.edition,priorTrack),filename:'pm-local-audio-original-chapter-1.mp3',size:2048};
 const current={identity:narrationStorageIdentity(revised.edition,revised.tracks[2]),filename:'pm-local-audio-revised-chapter-1.mp3',size:4096};
 const inventory=recordingInventory(JSON.stringify({'chapter-1':previous}));
 assert.deepEqual(readLocalRecordings(JSON.stringify(inventory),revised),{});
 inventory[recordingRevisionKey(current.identity)]=current;
 const saved=JSON.stringify(inventory);
 assert.deepEqual(readLocalRecordings(saved,book),{'chapter-1':previous});
 assert.deepEqual(readLocalRecordings(saved,revised),{'chapter-1':current});
 assert.throws(()=>recordingInventory('[]'),/Invalid local audiobook inventory/);
});
test('external listening requests wait for local inventory and do not replace reading progress',()=>{
 const s=fs.readFileSync(path.join(root,'src/components/BookAudiobook.tsx'),'utf8');
 assert.ok(s.indexOf("if(request.mode==='Listen'&&!localAudio.ready)return;")<s.indexOf('handled.current=request.id;'));
 assert.match(s,/shouldPlay=!!request.play&&\(!request.trackId\|\|sectionAvailable\)/);
 assert.match(s,/\}else\{\s+if\(request.trackId&&book.tracks.some\(t=>t.id===request.trackId\)\)saveReadPage/);
});
