// Local author-only input. Never upload manuscript content to source control.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
function load(filename){
 const m=new Module(filename,module);m.filename=filename;m.paths=module.paths;
 const original=m.require.bind(m);
 m.require=id=>{const p=id.startsWith('.')?path.resolve(path.dirname(filename),id+'.ts'):'';return p&&fs.existsSync(p)?load(p):original(id);};
 m._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
 return m.exports;
}
const {parsePrivateLibrary,parseTVTExport}=load(path.join(root,'src/data/privateLibrary.ts'));
const {parseAudiobook,isCompleteBook}=load(path.join(root,'src/data/audiobook.ts'));
function checkSeparate(directory){
 const name='Patristic_Mystic_Complete_Book.json';
 const canonical=path.join(directory,name);
 const bookPath=fs.existsSync(canonical)?canonical:path.join(directory,'private-manuscript',name);
 const tvtPath=path.join(directory,'private-scripture','TVT-NT.json');
 if(!fs.existsSync(bookPath)||!fs.existsSync(tvtPath))throw Error('Private content check requires both Patristic_Mystic_Complete_Book.json and private-scripture/TVT-NT.json, or a combined library.');
 const book=parseAudiobook(fs.readFileSync(bookPath,'utf8'));
 if(!isCompleteBook(book)||!book.narrationTrackIds.every(id=>/^[a-z0-9-]+$/.test(id)))throw Error('Incomplete manuscript package.');
 const tvt=parseTVTExport(JSON.parse(fs.readFileSync(tvtPath,'utf8')));
 return {sections:book.tracks.length,verses:Object.keys(tvt.details).length,edition:book.edition};
}
function splitLibrary(raw){
 const validated=parsePrivateLibrary(raw),original=JSON.parse(raw);
 return {book:original.book,tvt:original.tvt,sections:validated.book.tracks.length,verses:Object.keys(validated.details).length};
}
function install(root,filename,replace=false){
 const data=splitLibrary(fs.readFileSync(filename,'utf8'));
 const targets=[[path.join(root,'Patristic_Mystic_Complete_Book.json'),data.book],[path.join(root,'private-scripture','TVT-NT.json'),data.tvt]];
 // Validate everything before touching either existing edition.
 for(const [target,value] of targets)if(fs.existsSync(target)&&!replace&&JSON.stringify(JSON.parse(fs.readFileSync(target,'utf8')))!==JSON.stringify(value))throw Error('Existing author content differs: '+path.basename(target)+'. Review editions before using --replace.');
 for(const [target,value] of targets){
  if(fs.existsSync(target)&&JSON.stringify(JSON.parse(fs.readFileSync(target,'utf8')))===JSON.stringify(value))continue;
  fs.mkdirSync(path.dirname(target),{recursive:true});
  const staged=target+'.pending';fs.writeFileSync(staged,JSON.stringify(value),{mode:0o600});fs.renameSync(staged,target);
 }
 return data;
}
if(require.main===module){
 const args=process.argv.slice(2),explicit=args.find(x=>!x.startsWith('--'));
 const expected=path.join(root,'Patristic_Mystic_Private_Library.json');
 const variants=fs.readdirSync(root).filter(x=>/^Patristic_Mystic_Private_Library.*\.json$/i.test(x)).map(x=>path.join(root,x));
 if(!explicit&&!fs.existsSync(expected)&&variants.length>1)throw Error('Several private library editions found. Specify the intended filename.');
 const filename=explicit?path.resolve(explicit):fs.existsSync(expected)?expected:variants[0];
 if(!filename){if(args.includes('--check')){const result=checkSeparate(root);console.log('Structurally validated separate private sources: '+result.sections+' book sections; '+result.verses+' TVT verses. Edition: '+result.edition);}else console.log('No combined library found. Checking separate private source files next.');}
 else {const result=args.includes('--check')?splitLibrary(fs.readFileSync(filename,'utf8')):install(root,filename,args.includes('--replace'));console.log('Structurally validated private library: '+result.sections+' book sections; '+result.verses+' TVT verses.');}
}
module.exports={splitLibrary,install,load,checkSeparate};
