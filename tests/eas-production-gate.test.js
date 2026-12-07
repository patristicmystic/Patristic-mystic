const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawnSync}=require('node:child_process');

test('direct EAS production fails closed and invokes the existing private media gate',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pm-eas-gate-'));
 try{
  const npm=path.join(dir,'npm.cjs');
  fs.writeFileSync(npm,"console.log(process.argv.slice(2).join(' ')); process.exit(7);");
  const hook=path.join(__dirname,'../scripts/check-eas-production.cjs');
  assert.equal(require('../package.json').scripts['eas-build-post-install'],'node scripts/check-eas-production.cjs');
  const run=(profile,cli)=>spawnSync(process.execPath,[hook],{env:{...process.env,EAS_BUILD_PROFILE:profile,npm_execpath:cli},encoding:'utf8'});
  const production=run('production',npm);
  assert.equal(production.status,7);
  assert.equal(production.stdout.trim(),'run audio:release-check');
  assert.equal(run('production','').status,1);
  for(const profile of ['preview','simulator']){
   const result=run(profile,npm);
   assert.equal(result.status,0);
   assert.equal(result.stdout,'');
  }
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
