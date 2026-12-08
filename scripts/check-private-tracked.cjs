// Inspect tracked paths only. Never print file contents or secret values.
const {execFileSync}=require('node:child_process'),path=require('node:path');
function forbidden(name){
 const n=name.replace(/\\/g,'/').toLowerCase();
 return /(^|\/)codex-status\.md$/.test(n)||
 /(^|\/)\.env(?:\.[^/]+)?$/.test(n)&&!n.endsWith('/.env.example')&&n!=='.env.example'||
 /^(?:src\/data\/generated\/|private-scripture\/|private-book-audio\/|private-manuscript\/|private-scripture-audio\/)/.test(n)||
 /^(?:patristic_mystic_(?:private_library|complete_book|private_content)|tvt-nt).*\.(?:json|zip|sqlite|csv|epub|pdf)(?:\.pending)?$/.test(n)||
 /(^|\/)(?:service[-_]?role|service[-_]?account|credentials)\.json$/.test(n)||
 /\.(?:p12|pfx|jks|keystore|mobileprovision|p8|pem|key)$/.test(n);
}
function inspect(names){return names.filter(forbidden);}
if(require.main===module){
 try{
  const names=execFileSync('git',['ls-files','-z'],{cwd:path.resolve(__dirname,'..'),encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(Boolean);
  const findings=inspect(names);
  if(findings.length){console.error('Private tracked-path check failed: '+findings.length+' prohibited path(s). Inspect git ls-files locally; no names or content printed.');process.exitCode=1;}
  else console.log('No prohibited tracked private-content or credential filenames found. This is not a full secret scan or bundle audit.');
 }catch{console.error('Unable to inspect tracked paths.');process.exitCode=1;}
}
module.exports={forbidden,inspect};
