import {useEffect,useRef,useState} from 'react';
import {Alert,Platform} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {File,FileMode,Paths} from 'expo-file-system';
import {fetch as expoFetch} from 'expo/fetch';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {narrationStorageIdentity,type Audiobook} from '../data/audiobook';
import {MAX_RECORDING_BYTES,pickedRecordingId,readLocalRecordings,type LocalRecording} from '../data/privateBookRecordings';

// Private device imports are separate from the release-reviewed bundled manifest.
// Local files or an explicitly configured, development-only private Codespaces transfer.
// Never upload recordings or change EPUB/TVT data.
import {audiobookZipIndex,extractAudiobookEntry,resolveArchiveLength,MAX_ARCHIVE_BYTES} from '../data/audiobookZip';
const locks=new Set<string>();
type ImportAsset={uri:string;name:string;size?:number};
function privatePreviewOrigin():string|null{
 const origin=process.env.EXPO_PUBLIC_PM_AUDIO_ORIGIN;
 return __DEV__&&Platform.OS==='ios'&&typeof origin==='string'&&/^https:\/\/[a-z0-9-]+-8767\.app\.github\.dev$/.test(origin)?origin:null;
}
function chooseImport(origin:string|null):Promise<'files'|'codespace'|null>{
 if(!origin)return Promise.resolve('files');
 return new Promise(resolve=>Alert.alert('Import audiobook','Import all 35 existing recordings directly from your private development Codespace, or choose local files.',[
  {text:'Cancel',style:'cancel',onPress:()=>resolve(null)},
  {text:'Files',onPress:()=>resolve('files')},
  {text:'Import all 35',onPress:()=>resolve('codespace')}
 ],{cancelable:true,onDismiss:()=>resolve(null)}));
}
function requestPrivateToken():Promise<string|null>{
 return new Promise(resolve=>Alert.prompt('Private Codespaces access','Paste your current Codespaces access token here, only on your own device. Never send it in chat. It is used once for this private transfer and is not saved.',[
  {text:'Cancel',style:'cancel',onPress:()=>resolve(null)},
  {text:'Import',onPress:(value?:string)=>resolve(value?.trim()||null)}
 ],'secure-text'));
}
async function downloadPrivateArchive(origin:string,token:string,output:File,signal:AbortSignal,progress:(message:string)=>void):Promise<ImportAsset>{
 if(!/^[A-Za-z0-9_\-]{20,512}$/.test(token))throw Error('Invalid Codespaces access token.');
 let response:Awaited<ReturnType<typeof expoFetch>>;
 try{
  response=await expoFetch(origin+'/pm-audiobook.zip',{headers:{'X-Github-Token':token,'X-PM-Transfer':token},redirect:'error',signal});
 }catch{throw Error('Private transfer connection failed. Verify that the Codespace is running, port 8767 is private, and the access token is current.');}
 if(response.status!==200||!response.headers.get('content-type')?.toLowerCase().startsWith('application/zip')||!response.body)throw Error('Private transfer was denied or did not return the audiobook ZIP.');
 const rawLength=response.headers.get('content-length'),length=rawLength===null?null:Number(rawLength);
 if(length!==null)resolveArchiveLength(length,undefined,undefined);
 await output.create();
 const handle=output.open(FileMode.WriteOnly),reader=response.body.getReader();
 let written=0,shown=-Infinity;
 try{
  while(true){
   if(signal.aborted)throw Error('Private transfer was interrupted.');
   const {done,value}=await reader.read();
   if(done)break;
   if(!value?.length)continue;
   if(written+value.length>MAX_ARCHIVE_BYTES||(length!==null&&written+value.length>length))throw Error('Private transfer exceeded the expected archive size.');
   await handle.writeBytes(value);written+=value.length;
   if(written-shown>=4*1048576){shown=written;progress('Downloading audiobook: '+(written/1048576).toFixed(0)+' MiB'+(length!==null?' / '+(length/1048576).toFixed(0)+' MiB':'')+'…');}
  }
 }catch{throw Error('Private audiobook download was interrupted or could not be written. Existing recordings were not replaced.');}
 finally{handle.close();reader.releaseLock();}
 if(length!==null&&written!==length)throw Error('Private transfer was incomplete. Existing recordings were not replaced.');
 resolveArchiveLength(written,undefined,undefined);
 return {uri:output.uri,name:'pm-audiobook.zip',size:written};
}
function existingSources(rows:Record<string,LocalRecording>){
 const sources:Record<string,string>={};
 for(const [id,row] of Object.entries(rows)){try{const f=new File(Paths.document,row.filename);if(f.exists){const h=f.open(FileMode.ReadOnly);try{if(h.size===row.size||(h.size===null&&f.size===row.size))sources[id]=f.uri;}finally{h.close();}}}catch{}}
 return sources;
}
export function usePrivateBookRecordings(book:Audiobook,owner:string){
 const key='pm.book.local.audio.v1.'+encodeURIComponent(owner);
 const [sources,setSources]=useState<Record<string,string>>({}),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const alive=useRef(true),epoch=useRef(0),downloadAbort=useRef<AbortController|null>(null);
 useEffect(()=>{alive.current=true;setReady(false);let live=true;void AsyncStorage.getItem(key).then(raw=>{if(live)setSources(existingSources(readLocalRecordings(raw,book)));}).catch(()=>{if(live)setNotice('Saved audio inventory could not be read. No recordings were replaced.');}).finally(()=>{if(live)setReady(true);});return()=>{live=false;alive.current=false;epoch.current++;downloadAbort.current?.abort();};},[key,book]);
 async function install(){
  if(Platform.OS==='web'){Alert.alert('Private audiobook','Import recordings using the iPhone or iPad app.');return;}
  if(!ready||locks.has(key))return;locks.add(key);setBusy(true);setNotice('');
  const staged:File[]=[];let committed=false;let archive:ReturnType<File['open']>|undefined;let downloaded:File|undefined;let controller:AbortController|undefined;
  const startEpoch=epoch.current,active=()=>alive.current&&epoch.current===startEpoch;
  try{
   const origin=privatePreviewOrigin(),mode=await chooseImport(origin);
   if(!mode||!active())return;
   let files:ImportAsset[];
   if(mode==='codespace'&&origin){
    const token=await requestPrivateToken();
    if(!token||!active())return;
    controller=new AbortController();downloadAbort.current=controller;
    downloaded=new File(Paths.cache,'pm-private-audio-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'.zip');
    setNotice('Connecting to your private Codespace…');
    files=[await downloadPrivateArchive(origin,token,downloaded,controller.signal,message=>{if(active())setNotice(message);})];
    if(!active())return;
   }else{
    const picked=await DocumentPicker.getDocumentAsync({type:'*/*',multiple:true,copyToCacheDirectory:true});
    if(picked.canceled||!active())return;
    files=picked.assets||[];
   }
   if(!files.length||files.length>book.tracks.length)throw Error('Select the prepared audiobook ZIP or named MP3 files.');
   const raw=await AsyncStorage.getItem(key),prior=readLocalRecordings(raw,book);
   const selected=new Map<string,{size:number;write:(output:File)=>Promise<void>}>();
   if(files.length===1&&/\.zip$/i.test(files[0].name)){
    const a=files[0];if(!/^file:\/\//i.test(a.uri))throw Error('Download the ZIP to Files first.');
    const input=new File(a.uri);if(!input.exists)throw Error('Audiobook archive is unavailable.');
    const handle=input.open(FileMode.ReadOnly);archive=handle;
    const read=async(offset:number,length:number)=>{handle.offset=offset;return await handle.readBytes(length);};
    const length=resolveArchiveLength(handle.size,input.size,a.size);
    if(active())setNotice('Checking '+a.name+' ('+(length/1048576).toFixed(1)+' MiB)…');
    const entries=await audiobookZipIndex(read,length,book.tracks);
    if(mode==='codespace'&&(entries.length!==35||!Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>entries.some(e=>e.id===id))))throw Error('The private archive must contain all 35 prepared recordings, including chapters 1–19.');
    for(const e of entries)selected.set(e.id,{size:e.size,write:async output=>{
     await output.create();const dest=output.open(FileMode.WriteOnly);
     try{await extractAudiobookEntry(read,e,async data=>{await dest.writeBytes(data);},active);}
     finally{dest.close();}
    }});
   }else{
   for(const a of files){
    const id=pickedRecordingId(a.name,book.tracks);
    if(!id||selected.has(id)||!/^file:\/\//i.test(a.uri))throw Error('Use the original, uniquely named chapter MP3 files. Unmatched file: '+a.name);
    const input=new File(a.uri),size=input.size;
    if(!input.exists||!Number.isSafeInteger(size)||size<=1024||size>MAX_RECORDING_BYTES)throw Error('Unreadable or oversized audio: '+a.name);
    selected.set(id,{size,write:async output=>{await input.copy(output);}});
   }}
   if([...selected.keys()].some(id=>prior[id])){
    const confirmed=await new Promise<boolean>(resolve=>Alert.alert('Replace selected recordings?','Only the selected audio sections will be replaced. Your ebook and reading progress stay unchanged.',[{text:'Cancel',style:'cancel',onPress:()=>resolve(false)},{text:'Replace',onPress:()=>resolve(true)}],{cancelable:false}));
    if(!confirmed||!active())return;
   }
   const next={...prior};
   let imported=0;
   for(const [id,{write,size}] of selected){
    if(!active())throw Error('Import was interrupted.');
    const track=book.tracks.find(t=>t.id===id)!;
    const filename='pm-local-audio-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+id+'.mp3';
    const output=new File(Paths.document,filename);
    if(output.exists)throw Error('Audio staging conflict.');
    staged.push(output);await write(output);
    if(!output.exists)throw Error('Audio copy could not be verified: '+id);
    const verification=output.open(FileMode.ReadOnly);let actual:number|null;try{actual=verification.size;}finally{verification.close();}
    if(actual!==size&&!(actual===null&&output.size===size))throw Error('Audio copy could not be verified: '+id+' (expected '+size+' bytes, found '+actual+').');
    next[id]={identity:narrationStorageIdentity(book.edition,track),filename,size};
    if(active())setNotice('Importing '+(++imported)+' of '+selected.size+' recordings…');
    await new Promise<void>(resolve=>setTimeout(resolve,0));
   }
   if(!active())throw Error('Import was interrupted.');
   const snapshot=JSON.stringify(next);
   await AsyncStorage.setItem(key,snapshot);committed=true;
   if(active()){setSources(existingSources(next));setNotice(selected.size+' recording(s) imported. Listen to check chapter alignment and quality before distribution.');}
   // Delete superseded files only after the replacement inventory is committed.
   for(const id of selected.keys()){const old=prior[id];if(old&&old.filename!==next[id].filename&&!Object.values(next).some(row=>row.filename===old.filename)){try{const f=new File(Paths.document,old.filename);if(f.exists)f.delete();}catch{}}}
  }catch(e){if(active())setNotice(e instanceof Error?e.message:'Unable to import recordings.');}
  finally{controller?.abort();if(downloadAbort.current===controller)downloadAbort.current=null;try{archive?.close();}catch{}try{if(downloaded?.exists)downloaded.delete();}catch{}if(!committed)for(const f of staged){try{if(f.exists)f.delete();}catch{}}locks.delete(key);if(active())setBusy(false);}
 }
 return {sources,ready,busy,notice,install};
}
