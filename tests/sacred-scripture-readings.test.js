const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function load(file,deps){const m={exports:{}};new Function('module','exports','require',ts.transpileModule(read(file),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(m,m.exports,id=>deps[id]);return m.exports;}
const books=load('src/data/scriptureBooks.ts',{'./scriptureBooks.json':JSON.parse(read('src/data/scriptureBooks.json'))});
const {sacredScriptureReadings}=load('src/data/sacredScriptureReadings.ts',{'./scriptureBooks':books});
test('sacred readings preserve verse and chapter ranges without inventing a Bible link for historical sources',()=>{
 assert.deepEqual(sacredScriptureReadings('Exodus 25:10–22; Leviticus 16'),[{book:'EXO',chapter:'25',verse:'10',label:'Exodus 25:10–22'},{book:'LEV',chapter:'16',verse:'1',label:'Leviticus 16'}]);
 assert.deepEqual(sacredScriptureReadings('1 Kings 6–7; Mishnah Middot 3; 5.1'),[{book:'1KI',chapter:'6',verse:'1',label:'1 Kings 6–7'}]);
 assert.deepEqual(sacredScriptureReadings('Josephus, Jewish War 5.5.5; Genesis 0:1; Luke 2:38–22; Exodus 5–2'),[]);
 const screen=read('src/screens/SacredSpacesScreen.tsx');assert.ok(screen.includes('sacredScriptureReadings(stop.refs)')&&screen.includes('Opens the beginning of the referenced passage'));
});
