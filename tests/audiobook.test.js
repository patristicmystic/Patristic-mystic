const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),Module=require('node:module'),path=require('node:path');
const filename=path.resolve(__dirname,'../src/data/audiobook.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;m._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {parseAudiobook,splitNarration}=m.exports;
test('private import validates structure and prevents duplicate chapters',()=>{const b={format:'pm-audiobook-v1',title:'Private book',edition:'Preview',tracks:[{id:'1',title:'Chapter one',text:'First paragraph.'}]};assert.deepEqual(parseAudiobook(JSON.stringify(b)),b);b.tracks.push(b.tracks[0]);assert.throws(()=>parseAudiobook(JSON.stringify(b)));});
test('narration splits long text into bounded segments without losing words',()=>{const t='A long sentence. '.repeat(250).trim();const chunks=splitNarration(t,100);assert.ok(chunks.every(x=>x.length<=100));assert.equal(chunks.join(' '),t);});

test('import retains the supplied original JPEG cover and rejects non-image URIs',()=>{const b={format:'pm-audiobook-v1',title:'Book',edition:'Private',cover:'data:image/jpeg;base64,/9j/AA==',tracks:[{id:'1',title:'One',text:'Text.'}]};assert.deepEqual(parseAudiobook(JSON.stringify(b)),b);b.cover='https://example.com/cover.jpg';assert.throws(()=>parseAudiobook(JSON.stringify(b)));});

test('recorded player resets completed tracks and saves successful paused seeks without periodic writes during seek',()=>{
 const s=fs.readFileSync(path.resolve(__dirname,'../src/components/BookAudiobook.tsx'),'utf8').split('export function RecordedPlayer')[1];
 assert.ok(s.includes('v.duration<=0||seeking.current')&&s.includes('completed.current||t>=v.duration-.5?0')&&s.includes('restored.current=true;last.current=Date.now()'));
 const seek=s.slice(s.indexOf('async function seekToTime('),s.indexOf('function seek(delta:'));
 assert.ok(seek.includes('if(!ready||!focused||!active||seeking.current)return')&&seek.includes('await player.seekTo(target)')&&seek.includes('latest.current={time:target,duration}')&&seek.includes('persist(target)')&&seek.includes('finally{seeking.current=false;}'));
 assert.ok(seek.indexOf('await player.seekTo(target)')<seek.indexOf('persist(target)'));
});

test('complete manuscript text is readable without inventing a cover; incomplete text is rejected',()=>{const ids=['title-page','section-1','section-2','section-3','section-4','part-1','part-2','part-3','part-4','part-5',...Array.from({length:19},(_,i)=>'chapter-'+(i+1)),'section-10','section-11','section-12','section-13','section-14','section-15','section-16'];const b={format:'pm-audiobook-v1',title:'Synthetic',edition:'Private text-only preview',tracks:ids.map(id=>({id,title:id,text:'Fixture text. '.repeat(100)})),narrationTrackIds:ids.filter(id=>id.startsWith('part-')||id.startsWith('chapter-')||['section-2','section-3','section-4','section-10','section-11'].includes(id))};assert.equal(b.tracks.length,36);assert.equal(b.narrationTrackIds.length,29);assert.equal(m.exports.isCompleteBook(parseAudiobook(JSON.stringify(b))),true);b.tracks.pop();assert.equal(m.exports.isCompleteBook(parseAudiobook(JSON.stringify(b))),false);});
