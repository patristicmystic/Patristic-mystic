// Local only. Copy the committed tree and never read working-tree content.
const {execFileSync}=require('node:child_process');
const {mkdtempSync,chmodSync,rmSync}=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {forbidden}=require('./check-private-tracked.cjs');

const legacyArchive='Patristic_Mystic_Independent_V9.zip';
const git=(root,args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024,stdio:['ignore','pipe','pipe']});

function prepareOwnerIosSource(root,ref='HEAD'){
 const commit=git(root,['rev-parse','--verify','--end-of-options',ref+'^{commit}']).toString().trim();
 const entries=git(root,['ls-tree','-r','-z',commit]).toString().split('\0').filter(Boolean);
 for(const entry of entries){
  const tab=entry.indexOf('\t');
  const name=entry.slice(tab+1);
  if(name===legacyArchive)continue;
  if(!/^100(?:644|755) blob /.test(entry)||forbidden(name)||/\.(epub|mp3|m4a|m4b|wav|aiff?|aac|flac|ogg|zip|ipa)$/i.test(name)){
   throw Error('The committed tree contains a path unsuitable for a source-only iOS candidate.');
  }
 }
 const archive=git(root,['archive','--format=tar',commit,'--','.',':(exclude)'+legacyArchive]);
 const directory=mkdtempSync(path.join(os.tmpdir(),'patristic-owner-ios-'));
 try{
  chmodSync(directory,0o700);
  execFileSync('tar',['-xf','-','-C',directory],{input:archive,stdio:['pipe','ignore','pipe']});
 }catch(error){
  rmSync(directory,{recursive:true,force:true});
  throw error;
 }
 return {commit,directory};
}

if(require.main===module){
 try{
  const root=path.resolve(__dirname,'..');
  const {commit,directory}=prepareOwnerIosSource(root,process.argv[2]);
  console.log(commit);
  console.log(directory);
 }catch{
  console.error('Unable to prepare a verified owner iOS source directory. No working-tree files were copied.');
  process.exitCode=1;
 }
}
module.exports={prepareOwnerIosSource};
