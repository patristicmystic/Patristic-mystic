const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),ts=require('typescript');
test('populated TVT metadata with explicit nulls typechecks without bypassing validation',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-tvt-types-'));
 try{
  const src=path.join(dir,'scriptureCorpus.ts');
  fs.copyFileSync(path.resolve(__dirname,'../src/data/scriptureCorpus.ts'),src);
  fs.mkdirSync(path.join(dir,'generated'));
  const write=(name,value)=>fs.writeFileSync(path.join(dir,name),JSON.stringify(value));
  write('scriptureLibrary.json',{});write('generated/tvt.json',{MAT:{'1':[['1','Synthetic fixture']]}});
  write('generated/nasb.json',null);write('generated/nasbCredit.json','');
  write('generated/tvtDetails.json',{'MAT:1:1':{heading:null,paragraph_start:false,passage_note:null,segments:[{text:'Synthetic fixture',red:false,italic:false,ot_quote:false,note:null}],notes:null,xrefs:[],xrefs_display:null},'MAT:1:2':{heading:'Fixture heading',passage_note:'Fixture note',segments:[{text:'Fixture'}],notes:[{key:'a',text:'Fixture footnote',text_markdown:null}],xrefs:['Matt.1.1'],xrefs_display:'Matthew 1:1'}});
  fs.writeFileSync(path.join(dir,'scriptureBooks.ts'),'export const canonicalBook=(book:string)=>book;');
  const program=ts.createProgram([src],{strict:true,noEmit:true,skipLibCheck:true,resolveJsonModule:true,esModuleInterop:true,target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:[]});
  const errors=ts.getPreEmitDiagnostics(program).filter(d=>d.category===ts.DiagnosticCategory.Error);
  assert.equal(errors.length,0,errors.map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')).join('\n'));
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
