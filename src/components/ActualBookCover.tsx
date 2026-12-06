import React,{useState,useCallback,useEffect} from 'react';
import {Image,View,Text,Pressable,Alert,Platform,Modal,useWindowDimensions} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import {getInfoAsync,readAsStringAsync,writeAsStringAsync,EncodingType} from 'expo-file-system/legacy';
import {bundledBook,privateDeviceBook} from '../data/bundledBook';
import {useAuth} from '../auth/Auth';
import {useAppearance} from '../theme/Appearance';

export const deviceBookCoverKey='pm.audiobook.device.cover.v2';
const overrideKey='pm.audiobook.device.cover.override.v1';
export function bookCoverKey(owner:string){return 'pm.audiobook.v1.'+owner+'.cover'}
function validCover(value:unknown):value is string{return typeof value==='string'&&value.length<=1000000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value);}
const subscribers=new Set<(cover:string)=>void>();
let importing=false;

export function useImportedBookCover(cover?:string|null){
 const {session}=useAuth();const owner=session?.user.id||'guest';
 const [saved,setSaved]=useState<{owner:string;override:string|null;legacy:string|null}>({owner,override:null,legacy:null});
 useFocusEffect(useCallback(()=>{
  let active=true,changed=false;
  const update=(cover:string)=>{changed=true;setSaved(v=>({owner,override:cover,legacy:v.owner===owner?v.legacy:null}));};
  subscribers.add(update);
  void Promise.all([overrideKey,deviceBookCoverKey,bookCoverKey(owner)].map(key=>AsyncStorage.getItem(key).catch(()=>null))).then(([override,device,legacy])=>{
   if(active)setSaved(v=>({owner,override:changed&&v.owner===owner?v.override:validCover(override)?override:null,legacy:validCover(device)?device:validCover(legacy)?legacy:null}));
  }).catch(()=>{});
  return()=>{active=false;subscribers.delete(update);};
 },[owner]));
 return saved.owner===owner&&saved.override?saved.override:validCover(cover)?cover:validCover(privateDeviceBook?.cover)?privateDeviceBook.cover:validCover(bundledBook?.cover)?bundledBook.cover:saved.owner===owner?saved.legacy:null;
}

// A file URI avoids sending hundreds of kilobytes of base64 through the native image view.
// The original cover remains in private storage; cache files can be rebuilt on demand.
function cacheName(cover:string){let a=2166136261;for(let i=0;i<cover.length;i++)a=Math.imul(a^cover.charCodeAt(i),16777619);return 'pm-cover-'+cover.length+'-'+(a>>>0).toString(16)+'.jpg';}
const pending=new Map<string,Promise<string>>();
function localCover(cover:string):Promise<string>{
 const uri=new File(Paths.cache,cacheName(cover)).uri,existing=pending.get(uri);if(existing)return existing;
 const job=(async()=>{const body=cover.slice(cover.indexOf(',')+1);const size=body.length/4*3-(body.endsWith('==')?2:body.endsWith('=')?1:0);const info=await getInfoAsync(uri);if(!info.exists||info.isDirectory||info.size!==size){await writeAsStringAsync(uri,body,{encoding:EncodingType.Base64});}return uri;})();
 pending.set(uri,job);void job.then(()=>pending.delete(uri),()=>pending.delete(uri));return job;
}

function ActualBookCover({cover,width=160}:{cover?:string|null;width?:number}){
 const chosen=useImportedBookCover(cover);const [preview,setPreview]=useState(false);const {width:screenWidth,height:screenHeight}=useWindowDimensions();
 const previewWidth=Math.max(1,Math.min(screenWidth-36,Math.max(1,(screenHeight-160)*850/1232),600));
 const [image,setImage]=useState<{cover:string;uri:string}|null>(null),[failed,setFailed]=useState<string|null>(null);
 useEffect(()=>{let live=true;setFailed(null);setPreview(false);if(chosen){void localCover(chosen).then(uri=>{if(live)setImage({cover:chosen,uri});}).catch(()=>{if(live)setImage({cover:chosen,uri:chosen});});}return()=>{live=false;};},[chosen]);
 const uri=image&&image.cover===chosen?image.uri:null;
 const usable=!!uri&&failed!==uri;
 return <><Pressable accessibilityRole="button" accessibilityLabel="Enlarge official book cover" disabled={!usable} onPress={()=>setPreview(true)} style={{width,aspectRatio:850/1232,alignSelf:'center',borderRadius:5,overflow:'hidden',backgroundColor:'#262B22',borderWidth:1,borderColor:'#A68A52'}}>
 {usable?<Image key={uri} source={{uri:uri!}} resizeMode="contain" accessibilityLabel="Official cover of A House Not Made With Hands, by Alberto Carlesimo" onError={()=>{if(uri!==chosen&&chosen){setImage({cover:chosen,uri:chosen});}else setFailed(uri);}} style={{width:'100%',height:'100%'}}/>:<View style={{flex:1,justifyContent:'center',alignItems:'center',padding:10,gap:8}}><Text style={{color:'#E4C88B',fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:Math.max(13,width*.085),textAlign:'center'}}>A House Not Made With Hands</Text><Text style={{color:'#CEB98C',fontSize:11,textAlign:'center'}}>{chosen&&(!uri||usable)?'Opening artwork…':'Cover unavailable'}</Text></View>}
 </Pressable>
 {usable&&preview&&<Modal visible={preview} transparent animationType="fade" onRequestClose={()=>setPreview(false)}><View accessibilityViewIsModal style={{flex:1,backgroundColor:'rgba(12,14,10,0.97)',alignItems:'center',justifyContent:'center',padding:18,gap:18}}><Image accessibilityLabel="Official cover of A House Not Made With Hands" source={{uri:uri!}} resizeMode="contain" style={{width:previewWidth,aspectRatio:850/1232}}/><Pressable accessibilityRole="button" onPress={()=>setPreview(false)} style={{minHeight:48,paddingHorizontal:32,borderRadius:24,borderWidth:1,borderColor:'#B88B43',alignItems:'center',justifyContent:'center'}}><Text style={{color:'#F4CB70',fontSize:16,fontWeight:'600'}}>Close cover</Text></Pressable></View></Modal>}
 </>;
}
export function BookCoverImport(){
 const {colors:c}=useAppearance();const [busy,setBusy]=useState(false);
 async function install(){
  if(importing)return;importing=true;setBusy(true);
  try{
   const result=await DocumentPicker.getDocumentAsync({type:'image/jpeg',copyToCacheDirectory:true});if(result.canceled)return;
   const asset=result.assets?.[0];if(!asset||!/^file:\/\//i.test(asset.uri))throw Error('Choose a downloaded JPEG from Files.');
   const info=await getInfoAsync(asset.uri);if(!info.exists||info.isDirectory||info.size>740000||info.size<4)throw Error('Choose the official JPEG cover under 740 KB.');
   const next='data:image/jpeg;base64,'+await readAsStringAsync(asset.uri,{encoding:EncodingType.Base64});
   if(!validCover(next))throw Error('The selected image is not a supported JPEG.');
   const uri=await localCover(next);
   await new Promise<void>((resolve,reject)=>Image.getSize(uri,(w,h)=>w>0&&h>0?resolve():reject(Error('Invalid cover dimensions.')),()=>reject(Error('Unable to decode the cover image.'))));
   await AsyncStorage.setItem(overrideKey,next);if(await AsyncStorage.getItem(overrideKey)!==next)throw Error('Cover save could not be verified.');
   subscribers.forEach(notify=>notify(next));Alert.alert('Cover installed','The cover artwork is saved on this device. Your manuscript and reading progress are unchanged.');
  }catch(e){Alert.alert('Cover not installed',e instanceof Error?e.message:'Unable to open the cover.');}
  finally{importing=false;setBusy(false);}
 }
 return <Pressable accessibilityRole="button" disabled={busy} onPress={()=>void install()} style={{minHeight:44,justifyContent:'center',paddingHorizontal:10,opacity:busy?.5:1}}><Text style={{color:c.gold,fontWeight:'600'}}>{busy?'Opening cover…':'Restore official cover from Files'}</Text></Pressable>;
}
export default React.memo(ActualBookCover);
