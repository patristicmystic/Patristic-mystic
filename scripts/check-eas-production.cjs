// Run the same private-media gate when EAS is invoked without the npm build aliases.
if(process.env.EAS_BUILD_PROFILE==='production'){
 const {spawnSync}=require('node:child_process');
 const npm=process.env.npm_execpath;
 if(!npm){
  console.error('Unable to run the production audiobook gate.');
  process.exitCode=1;
 }else{
  const result=spawnSync(process.execPath,[npm,'run','audio:release-check'],{stdio:'inherit'});
  process.exitCode=result.status??1;
 }
}
