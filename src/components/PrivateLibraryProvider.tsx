import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {View,Text,Pressable,Alert,ActivityIndicator} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import {readPickedJson} from '../services/read-picked-json';
import {parseAudiobook} from '../data/audiobook';
import {parsePrivateLibrary,parseTVTExport,type PrivateLibrary} from '../data/privateLibrary';
import {setPrivateDeviceBook,bundledBook,privateDeviceBook,isCompleteBook} from '../data/bundledBook';
import {installPrivateTVT,hasTVT} from '../data/scriptureCorpus';
import {useAppearance} from '../theme/Appearance';
const Context=createContext({installed:false,busy:false,notice:'',install:async(_kind:'combined'|'tvt'='combined')=>{}});
const local=(name:string)=>new File(Paths.document,'pm-private-library-v1.'+name+'.json');
const tvtLocal=(name:string)=>new File(Paths.document,'pm-private-tvt-v1.'+name+'.json');
function activate(p:PrivateLibrary){setPrivateDeviceBook(p.book);installPrivateTVT(p.verses,p.details);}
export function PrivateLibraryProvider({children,onReady}:{children:React.ReactNode;onReady?:()=>void}){
 const {colors:c}=useAppearance();
 const [ready,setReady]=useState(false),[installed,setInstalled]=useState(()=>isCompleteBook(bundledBook)&&hasTVT),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0);
 const readyCallback=useRef(onReady);readyCallback.current=onReady;
 const lock=useRef(false);const currentSlot=useRef('a');const tvtSlot=useRef('a');
 useEffect(()=>{let alive=true;(async()=>{try{
 const files=['a','b'].map(slot=>({slot,file:local(slot)})).filter(x=>x.file.exists).sort((a,b)=>(b.file.modificationTime||0)-(a.file.modificationTime||0));
 let combinedTime=0,combinedFound=false;
 for(const {slot,file} of files){try{const p=parsePrivateLibrary(await file.text());if(!alive)return;activate(p);currentSlot.current=slot;setInstalled(true);combinedTime=file.modificationTime||0;combinedFound=true;break;}catch{}}
 const tvtFiles=['a','b'].map(slot=>({slot,file:tvtLocal(slot)})).filter(x=>x.file.exists).sort((a,b)=>(b.file.modificationTime||0)-(a.file.modificationTime||0));
 for(const {slot,file} of tvtFiles){try{if(combinedFound&&(file.modificationTime||0)<=combinedTime)continue;const p=parseTVTExport(JSON.parse(await file.text()));if(!alive)return;installPrivateTVT(p.verses,p.details);tvtSlot.current=slot;break;}catch{}}
 // A newer book-only import supersedes the combined library's manuscript, not its TVT.
 // Restore the primary file before its recovery copy; never treat a pending write as installed.
 for(const name of ['pm-complete-book-v2.json','pm-complete-book-v2.backup.json']){
  try{const file=new File(Paths.document,name);if(!file.exists||(combinedFound&&(file.modificationTime||0)<=combinedTime))continue;
   const book=parseAudiobook(await file.text());if(!alive)return;if(isCompleteBook(book)){setPrivateDeviceBook(book);break;}
  }catch{}
 }
 if(alive&&files.length&&!combinedFound)setNotice('Saved private library could not be restored. Import the complete library again.');
 }catch{if(alive)setNotice('Private library storage is unavailable.');}finally{if(alive){setReady(true);readyCallback.current?.();}}})();return()=>{alive=false};},[]);
 async function install(kind:'combined'|'tvt'='combined'){
  if(lock.current)return;lock.current=true;setBusy(true);setNotice('');
  try{
   const result=await DocumentPicker.getDocumentAsync({type:'*/*',copyToCacheDirectory:true});if(result.canceled)return;
   const asset=result.assets?.[0];if(!asset?.uri)throw Error('No readable file was selected. Save the library to Files and select it again.');
   if(asset.size&&asset.size>15000000)throw Error('Private library file is too large.');
   // iOS file providers may hide extensions or append .txt. Validate the actual bytes, not the filename.
   const raw=await readPickedJson(asset,15000000);
   if(kind==='tvt'){
    const parsed=parseTVTExport(JSON.parse(raw));
    if(hasTVT){const approved=await new Promise<boolean>(resolve=>Alert.alert('Replace TVT Bible?','Install this New Testament export without replacing your book or journal?',[{text:'Cancel',style:'cancel',onPress:()=>resolve(false)},{text:'Replace',onPress:()=>resolve(true)}],{cancelable:false}));if(!approved)return;}
    const slot=tvtSlot.current==='a'?'b':'a',file=tvtLocal(slot);file.create({overwrite:true});file.write(raw);if(await file.text()!==raw)throw Error('Unable to verify the saved TVT Bible.');tvtSlot.current=slot;installPrivateTVT(parsed.verses,parsed.details);setRevision(v=>v+1);Alert.alert('TVT installed','All 27 books, 260 chapters and 7,953 verses are available offline. Your book and journal are unchanged.');return;
   }
   let p:PrivateLibrary;try{p=parsePrivateLibrary(raw);}catch(e){throw Error('Selected '+(asset.name||'file')+': '+(e instanceof SyntaxError?'This is not readable JSON. Choose the complete library download, not an EPUB, PDF or ZIP.':e instanceof Error?e.message:'Invalid library content.'));}
   if(isCompleteBook(privateDeviceBook||bundledBook)||hasTVT){
    const approved=await new Promise<boolean>(resolve=>Alert.alert('Replace installed library?','Install '+p.book.edition+' and the TVT Bible from this file? Your existing reading and journal data will not be erased. The previous combined library remains in its recovery slot if present.',[{text:'Cancel',style:'cancel',onPress:()=>resolve(false)},{text:'Replace',onPress:()=>resolve(true)}],{cancelable:false}));
    if(!approved)return;
   }
   const slot=currentSlot.current==='a'?'b':'a',file=local(slot);
   file.create({overwrite:true});file.write(raw);
   if(await file.text()!==raw)throw Error('Unable to verify the saved library. Please try again.');
   currentSlot.current=slot;activate(p);setInstalled(true);setRevision(v=>v+1);
   Alert.alert('Private library installed','Your complete book and all 7,953 TVT verses are ready. Open Book or Bible to read and listen offline.');
  }catch(e){setNotice(e instanceof Error?e.message:'Unable to install the private library.');Alert.alert('Library not installed',e instanceof Error?e.message:'Unable to open or save the selected file.');}
  finally{lock.current=false;setBusy(false);}
 }
 return <Context.Provider value={{installed,busy,notice,install}}>{ready?<React.Fragment key={revision}>{children}</React.Fragment>:<View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:c.background,gap:10}}><ActivityIndicator color={c.gold}/><Text style={{color:c.muted}}>Opening private library…</Text></View>}</Context.Provider>;
}
export function PrivateLibraryImport({compact=false,tvtOnly=false}:{compact?:boolean;tvtOnly?:boolean}){
 const {colors:c}=useAppearance();const {installed,busy,notice,install}=useContext(Context);
 const bookAvailable=isCompleteBook(privateDeviceBook||bundledBook),tvtAvailable=hasTVT,complete=installed||(bookAvailable&&tvtAvailable);
 return <View style={{gap:8,width:'100%'}}>
 <Pressable accessibilityRole="button" accessibilityState={{busy,disabled:busy}} disabled={busy} onPress={()=>void install(tvtOnly?'tvt':'combined')} style={{backgroundColor:c.gold,minHeight:48,borderRadius:24,paddingHorizontal:16,alignItems:'center',justifyContent:'center',opacity:busy?.6:1}}><Text style={{color:c.inverse,fontWeight:'700',textAlign:'center'}}>{busy?'Verifying private library…':tvtOnly?(tvtAvailable?'Replace TVT from Files':'Install TVT New Testament'):complete?'Replace private library from Files':'Open complete library from Files'}</Text></Pressable>
 {tvtOnly&&!compact?<Text style={{color:c.muted,fontSize:13,lineHeight:19,textAlign:'center'}}>Select TVT-NT.json from Files. Your existing book and journal will not be replaced.</Text>:!compact&&<Text style={{color:c.muted,fontSize:13,lineHeight:19,textAlign:'center'}}>{complete?'Complete book and TVT are available on this device.':bookAvailable?'Book available. Import the complete library to add TVT.':tvtAvailable?'TVT available. Import the complete library to add the book.':'Choose your complete library JSON, downloaded to Files. It includes the book and TVT Bible.'}</Text>}
 {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.text,fontSize:14,lineHeight:20}}>{notice}</Text>}
 </View>;
}
