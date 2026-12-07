import {useEffect,useRef,useState} from 'react';
import {Alert,Platform} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {narrationStorageIdentity,type Audiobook} from '../data/audiobook';
import {MAX_RECORDING_BYTES,pickedRecordingId,readLocalRecordings,type LocalRecording} from '../data/privateBookRecordings';

// Private device imports are separate from the release-reviewed bundled manifest.
// No network requests, cloud uploads, or changes to EPUB/TVT data.
const locks=new Set<string>();
function existingSources(rows:Record<string,LocalRecording>){
 const sources:Record<string,string>={};
 for(const [id,row] of Object.entries(rows)){try{const f=new File(Paths.document,row.filename);if(f.exists&&f.size===row.size)sources[id]=f.uri;}catch{}}
 return sources;
}
export function usePrivateBookRecordings(book:Audiobook,owner:string){
 const key='pm.book.local.audio.v1.'+encodeURIComponent(owner);
 const [sources,setSources]=useState<Record<string,string>>({}),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const alive=useRef(true);
 useEffect(()=>{alive.current=true;setReady(false);let live=true;void AsyncStorage.getItem(key).then(raw=>{if(live)setSources(existingSources(readLocalRecordings(raw,book)));}).catch(()=>{if(live)setNotice('Saved audio inventory could not be read. No recordings were replaced.');}).finally(()=>{if(live)setReady(true);});return()=>{live=false;alive.current=false;};},[key,book]);
 async function install(){
  if(Platform.OS==='web'){Alert.alert('Private audiobook','Import recordings using the iPhone or iPad app.');return;}
  if(!ready||locks.has(key))return;locks.add(key);setBusy(true);setNotice('');
  const staged:File[]=[];let committed=false;
  try{
   const picked=await DocumentPicker.getDocumentAsync({type:'*/*',multiple:true,copyToCacheDirectory:true});
   if(picked.canceled||!alive.current)return;
   const files=picked.assets||[];if(!files.length||files.length>book.tracks.length)throw Error('Select only the named audiobook MP3 files.');
   const raw=await AsyncStorage.getItem(key),prior=readLocalRecordings(raw,book);
   const selected=new Map<string,{input:File;size:number}>();
   for(const a of files){
    const id=pickedRecordingId(a.name,book.tracks);
    if(!id||selected.has(id)||!/^file:\/\//i.test(a.uri))throw Error('Use the original, uniquely named chapter MP3 files. Unmatched file: '+a.name);
    const input=new File(a.uri),size=input.size;
    if(!input.exists||!Number.isSafeInteger(size)||size<=1024||size>MAX_RECORDING_BYTES)throw Error('Unreadable or oversized audio: '+a.name);
    selected.set(id,{input,size});
   }
   if([...selected.keys()].some(id=>prior[id])){
    const confirmed=await new Promise<boolean>(resolve=>Alert.alert('Replace selected recordings?','Only the selected audio sections will be replaced. Your ebook and reading progress stay unchanged.',[{text:'Cancel',style:'cancel',onPress:()=>resolve(false)},{text:'Replace',onPress:()=>resolve(true)}],{cancelable:false}));
    if(!confirmed)return;
   }
   const next={...prior};
   for(const [id,{input,size}] of selected){
    if(!alive.current)throw Error('Import was interrupted.');
    const track=book.tracks.find(t=>t.id===id)!;
    const filename='pm-local-audio-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+id+'.mp3';
    const output=new File(Paths.document,filename);
    if(output.exists)throw Error('Audio staging conflict.');
    staged.push(output);input.copy(output);
    if(!output.exists||output.size!==size)throw Error('Audio copy could not be verified: '+id);
    next[id]={identity:narrationStorageIdentity(book.edition,track),filename,size};
    await new Promise<void>(resolve=>setTimeout(resolve,0));
   }
   if(!alive.current)throw Error('Import was interrupted.');
   const snapshot=JSON.stringify(next);
   await AsyncStorage.setItem(key,snapshot);committed=true;
   if(alive.current){setSources(existingSources(next));setNotice(selected.size+' recording(s) imported. Listen to check chapter alignment and quality before distribution.');}
   // Delete superseded files only after the replacement inventory is committed.
   for(const id of selected.keys()){const old=prior[id];if(old&&old.filename!==next[id].filename&&!Object.values(next).some(row=>row.filename===old.filename)){try{const f=new File(Paths.document,old.filename);if(f.exists)f.delete();}catch{}}}
  }catch(e){if(alive.current)setNotice(e instanceof Error?e.message:'Unable to import recordings.');}
  finally{if(!committed)for(const f of staged){try{if(f.exists)f.delete();}catch{}}locks.delete(key);if(alive.current)setBusy(false);}
 }
 return {sources,ready,busy,notice,install};
}
