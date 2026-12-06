import {File} from 'expo-file-system';
import {getInfoAsync,readAsStringAsync} from 'expo-file-system/legacy';
// The document picker supplies a local cached URI. Never fetch or upload private content.
export async function readPickedJson(asset:{uri:string;size?:number},limit:number):Promise<string>{
 if(!asset.uri||!/^file:\/\//i.test(asset.uri))throw Error('Choose a downloaded file in the Files app.');
 if(typeof asset.size==='number'&&asset.size>limit)throw Error('The selected file is too large.');
 let raw:string;
 try{
  const file=new File(asset.uri);
  if(file.size>limit)throw Error('SIZE_LIMIT');
  raw=await file.text();
 }catch(e){
  if(e instanceof Error&&e.message==='SIZE_LIMIT')throw Error('The selected file is too large.');
  // Older iOS file-provider paths can behave differently in the modern File API.
  const info=await getInfoAsync(asset.uri).catch(()=>null);
  if(!info||!info.exists||info.isDirectory)throw Error('Could not read this file. Download it to On My iPhone in Files, then select it again.');
  if(info.size>limit)throw Error('The selected file is too large.');
  try{raw=await readAsStringAsync(asset.uri);}catch{throw Error('Could not read this file. Download it to On My iPhone in Files, then select it again.');}
 }
 if(raw.length>limit)throw Error('The selected file is too large.');
 return raw.replace(/^\uFEFF/,'');
}
