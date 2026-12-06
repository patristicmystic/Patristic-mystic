// Shared release gate for local author recordings; never sends data anywhere.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
function readReviews(dir){
 try{const x=JSON.parse(fs.readFileSync(path.join(dir,'reviewed.json'),'utf8'));return x&&typeof x==='object'&&!Array.isArray(x)?x:{};}catch{return {};}
}
function inspectRecording(dir,id,text,reviews=readReviews(dir)){
 if(typeof id!=='string'||!/^[A-Za-z0-9-]+$/.test(id)||typeof text!=='string'||!text.trim())throw Error('Invalid recording input');
 const file=path.join(dir,id+'.mp3'),textSha256=sha(text);
 try{
  if(!fs.existsSync(file))return {status:'missing'};
  const stat=fs.lstatSync(file);if(!stat.isFile()||stat.size<=1024)return {status:'invalid'};
  let stamp='';try{stamp=fs.readFileSync(file+'.text.sha256','utf8').trim();}catch{}
  if(stamp!==textSha256)return {status:'textMismatch'};
  const audioSha256=sha(fs.readFileSync(file)),review=Object.prototype.hasOwnProperty.call(reviews,id)?reviews[id]:null;
  return {status:review?.approved===true&&review.textSha256===textSha256&&review.audioSha256===audioSha256?'reviewed':'unreviewed',textSha256,audioSha256};
 }catch{return {status:'invalid'};}
}
module.exports={readReviews,inspectRecording};
