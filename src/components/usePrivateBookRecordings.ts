import {useEffect,useRef,useState} from 'react';
import {Alert,Platform} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {File,FileMode,Paths} from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {narrationStorageIdentity,type Audiobook} from '../data/audiobook';
import {MAX_RECORDING_BYTES,pickedRecordingId,readLocalRecordings,recordingInventory,recordingRevisionKey,type LocalRecording} from '../data/privateBookRecordings';

// Private device imports are separate from the release-reviewed bundled manifest.
// No network requests, cloud uploads, or changes to EPUB/TVT data.
import {audiobookZipIndex,extractAudiobookEntry,resolveArchiveLength} from '../data/audiobookZip';
const locks=new Set<string>();
function existingSources(rows:Record<string,LocalRecording>){
 const sources:Record<string,string>={};
 for(const [id,row] of Object.entries(rows)){try{const f=new File(Paths.document,row.filename);if(f.exists){const h=f.open(FileMode.ReadOnly);try{if(h.size===row.size||(h.size===null&&f.size===row.size))sources[id]=f.uri;}finally{h.close();}}}catch{}}
 return sources;
}
export function usePrivateBookRecordings(book:Audiobook,owner:string){
 const key='pm.book.local.audio.v1.'+encodeURIComponent(owner);
 const [sources,setSources]=useState<Record<string,string>>({}),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [attempt,setAttempt]=useState(0),[registeredIds,setRegisteredIds]=useState<string[]>([]),[inventoryFailed,setInventoryFailed]=useState(false);
 const alive=useRef(true),epoch=useRef(0);
 useEffect(()=>{
  alive.current=true;setReady(false);setBusy(false);setSources({});setNotice('');setRegisteredIds([]);setInventoryFailed(false);
  let live=true;
  void AsyncStorage.getItem(key).then(raw=>{
   if(!live)return;
   const rows=readLocalRecordings(raw,book),available=existingSources(rows);
   setSources(available);setRegisteredIds(Object.keys(rows));
  }).catch(()=>{if(live){setInventoryFailed(true);setNotice('Saved audio inventory could not be read. No recordings were replaced.');}}).finally(()=>{if(live)setReady(true);});
  return()=>{live=false;alive.current=false;epoch.current++;};
 },[key,book,attempt]);
 function recheck(){if(ready&&!locks.has(key))setAttempt(value=>value+1);}
 async function install(){
  if(Platform.OS==='web'){Alert.alert('Private audiobook','Import recordings using the iPhone or iPad app.');return;}
  if(!ready||locks.has(key))return;locks.add(key);setBusy(true);setNotice('');
  const staged:File[]=[];let committed=false;let archive:ReturnType<File['open']>|undefined;
  const startEpoch=epoch.current,active=()=>alive.current&&epoch.current===startEpoch;
  try{
   const picked=await DocumentPicker.getDocumentAsync({type:'*/*',multiple:true,copyToCacheDirectory:true});
   if(picked.canceled||!active())return;
   const files=picked.assets||[];if(!files.length||files.length>book.tracks.length)throw Error('Select the prepared audiobook ZIP or named MP3 files.');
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
   const inventory=recordingInventory(raw);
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
    const identity=narrationStorageIdentity(book.edition,track);
    next[id]={identity,filename,size};
    inventory[recordingRevisionKey(identity)]=next[id];
    if(active())setNotice('Importing '+(++imported)+' of '+selected.size+' recordings…');
    await new Promise<void>(resolve=>setTimeout(resolve,0));
   }
   if(!active())throw Error('Import was interrupted.');
   const snapshot=JSON.stringify(inventory);
   await AsyncStorage.setItem(key,snapshot);committed=true;
   if(active()){
    const available=existingSources(next);
    setSources(available);setRegisteredIds(Object.keys(next));
    setNotice(selected.size+' recording(s) imported. Listen to check chapter alignment and quality before distribution.');
   }
   // Delete superseded files only after the replacement inventory is committed.
   for(const id of selected.keys()){const old=prior[id];if(old&&old.filename!==next[id].filename&&!Object.values(inventory).some(row=>row&&typeof row==='object'&&'filename' in row&&row.filename===old.filename)){try{const f=new File(Paths.document,old.filename);if(f.exists)f.delete();}catch{}}}
  }catch(e){if(active())setNotice(e instanceof Error?e.message:'Unable to import recordings.');}
  finally{try{archive?.close();}catch{}if(!committed)for(const f of staged){try{if(f.exists)f.delete();}catch{}}locks.delete(key);if(active())setBusy(false);}
 }
 return {sources,ready,busy,notice,registeredIds,inventoryFailed,install,recheck};
}
