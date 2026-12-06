import React,{useEffect,useRef,useState} from 'react';
import {BackHandler,Image,Pressable,Text,TextInput,View,useWindowDimensions} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import {deleteAsync,getInfoAsync,makeDirectoryAsync,writeAsStringAsync,readAsStringAsync,EncodingType} from 'expo-file-system/legacy';
import {useIsFocused} from '@react-navigation/native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {readPickedJson} from '../services/read-picked-json';
import ChapterSwipeRow from './ChapterSwipeRow';
import ReadingPageTransition from './ReadingPageTransition';

const COUNT=294, WIDTH=720, HEIGHT=1044, LIMIT=55_000_000;
const SOURCE='ddcaef8ff57eeb449579cc20f43c03fc6cb5000346cc3fc44373bcc20ac102d6';
const SLOT_KEY='pm.print.edition.slot.v1.'+SOURCE;
type Slot='a'|'b';
let installationActive=false;
type PrintPackage={format:'pm-print-edition-v1';title:string;edition:string;sourceSha256:string;width:number;height:number;pages:string[]};
const root=(slot:Slot)=>new File(Paths.document,'pm-print-v1-'+slot).uri+'/';
const pageUri=(slot:Slot,page:number)=>root(slot)+'page-'+String(page).padStart(3,'0')+'.jpg';
const manifest=(slot:Slot)=>root(slot)+'complete.json';
const clamp=(n:number)=>Math.max(1,Math.min(COUNT,Math.trunc(n)));
const chapters:[string,number][]=[['Title page',3],['Contents',7],['Preface',9],['On Scripture and the Fathers',12],['Part One · The Clay',15],['1 · The Boy at the Window',16],['2 · Dust and Breath',23],['3 · The Garden-Temple',34],['4 · The Cracked Image',44],['5 · The War of Two Wisdoms',54],['Part Two · The Word in the Flesh',67],['6 · The Voice Before the Face',68],['7 · The Word Pitches His Tent',80],['8 · The Last Adam',91],['9 · The Pascha of Our Salvation',102],['Part Three · The Temple and the Fire',119],['10 · Your Body Is the Tabernacle',120],['11 · The Veil and the Fire',135],['12 · The Altar and the Priest',148],['Part Four · The Father’s House',163],['13 · Partakers of the Divine Nature',164],['14 · Adopted',174],['15 · No Condemnation',188],['Part Five · The Road to Emmaus',203],['16 · He Opened the Scriptures',204],['17 · The Breaking of the Bread',219],['18 · The Potter’s House',233],['19 · The City with No Temple',246],['Epilogue',258],['In Sum',261],['Glossary',264],['Index of Scripture',269],['Endnotes',274],['Afterword',287],['Torn Veil Ministries',294]];
function parsePackage(raw:string):PrintPackage{
 const p=JSON.parse(raw);
 if(p?.format!=='pm-print-edition-v1'||p.title!=='A House Not Made With Hands'||p.edition!=='First Edition, 2026'||p.sourceSha256!==SOURCE||p.width!==WIDTH||p.height!==HEIGHT||!Array.isArray(p.pages)||p.pages.length!==COUNT)throw Error('Choose the prepared 294-page Patristic Mystic Print Edition JSON, not the raw PDF or reading-text JSON.');
 if(!p.pages.every((s:unknown)=>typeof s==='string'&&s.length>=100&&s.length<=700000&&s.length%4===0&&s.startsWith('/9j/')&&/^[A-Za-z0-9+/]+={0,2}$/.test(s)))throw Error('The print package contains an invalid page.');
 return p;
}
async function installedSlot():Promise<Slot|null>{
 const slot=await AsyncStorage.getItem(SLOT_KEY);
 if(slot!=='a'&&slot!=='b')return null;
 try{const m=JSON.parse(await readAsStringAsync(manifest(slot)));if(m.sourceSha256!==SOURCE||m.count!==COUNT)return null;const info=await getInfoAsync(pageUri(slot,1));return info.exists&&!info.isDirectory?slot:null;}catch{return null;}
}
export default function PrintEditionReader({owner,onClose,onJump}:{owner:string;onClose:()=>void;onJump?:()=>void}){
 const {colors:c}=useAppearance(),focused=useIsFocused(),{width,height}=useWindowDimensions();
 const [available,setAvailable]=useState(0),[fit,setFit]=useState<'width'|'page'>('width'),[options,setOptions]=useState(false);
 const [slot,setSlot]=useState<Slot|null>(null),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[stage,setStage]=useState(0),[notice,setNotice]=useState(''),[page,setPage]=useState(1),[entry,setEntry]=useState('1'),[contents,setContents]=useState(false),[broken,setBroken]=useState(false);
 const [pageDirection,setPageDirection]=useState<-1|0|1>(0);
 const lock=useRef(false),alive=useRef(true),pageRef=useRef(1),writeQueue=useRef<Promise<void>>(Promise.resolve());const positionKey='pm.print.position.v1.'+owner+'.'+SOURCE;
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 useEffect(()=>{let live=true;(async()=>{try{const [s,raw]=await Promise.all([installedSlot(),AsyncStorage.getItem(positionKey)]);if(!live)return;setSlot(s);const n=Number(raw);const restored=Number.isInteger(n)&&n>=1&&n<=COUNT?n:1;pageRef.current=restored;setPage(restored);setEntry(String(restored));}catch{if(live)setNotice('Could not restore the print edition. You can import it again.');}finally{if(live)setReady(true);}})();return()=>{live=false;};},[positionKey]);
 useEffect(()=>{if(!focused)return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(lock.current)return true;if(contents)setContents(false);else onClose();return true;});return()=>sub.remove();},[focused,contents,onClose]);
 function move(n:number,animate=false){if(!ready||!slot||lock.current||!Number.isFinite(n))return;const next=clamp(n);setPageDirection(animate?(next>pageRef.current?1:next<pageRef.current?-1:0):0);pageRef.current=next;setPage(next);setEntry(String(next));setBroken(false);setContents(false);onJump?.();writeQueue.current=writeQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem(positionKey,String(next))).catch(()=>{if(alive.current)setNotice('Could not save your print reading position.');});}
 async function install(){
  if(lock.current||installationActive){setNotice('A print edition import is already in progress.');return;}lock.current=true;installationActive=true;setBusy(true);setStage(0);setNotice('');
  let target:Slot|null=null,committed=false;
  try{
   const result=await DocumentPicker.getDocumentAsync({type:'*/*',copyToCacheDirectory:true});
   if(result.canceled||!alive.current)return;
   const asset=result.assets?.[0];if(!asset)throw Error('No file selected.');
   const pack=parsePackage(await readPickedJson(asset,LIMIT));
   const old=await AsyncStorage.getItem(SLOT_KEY);target=old==='a'?'b':'a';
   await deleteAsync(root(target),{idempotent:true});await makeDirectoryAsync(root(target),{intermediates:true});
   for(let i=0;i<COUNT;i++){
    if(!alive.current)throw Error('Import interrupted.');
    const uri=pageUri(target,i+1);
    await writeAsStringAsync(uri,pack.pages[i],{encoding:EncodingType.Base64});
    const info=await getInfoAsync(uri);
    const expectedBytes=pack.pages[i].length/4*3-(pack.pages[i].endsWith('==')?2:pack.pages[i].endsWith('=')?1:0);
    if(!info.exists||info.isDirectory||info.size!==expectedBytes)throw Error('Could not save print page '+(i+1)+'.');
    if(alive.current&&((i+1)%10===0||i===COUNT-1))setStage(i+1);
   }
   await writeAsStringAsync(manifest(target),JSON.stringify({sourceSha256:SOURCE,count:COUNT}));
   if(!alive.current)throw Error('Import interrupted.');
   await AsyncStorage.setItem(SLOT_KEY,target);committed=true;
   if(alive.current){setSlot(target);setBroken(false);setNotice('All 294 print pages are installed for offline reading.');}
  }catch(e){if(target&&!committed)await deleteAsync(root(target),{idempotent:true}).catch(()=>{});if(alive.current)setNotice(e instanceof Error?e.message:'Unable to install print edition.');}
  finally{lock.current=false;installationActive=false;if(alive.current)setBusy(false);}
 }
 const action=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={fn} style={{minHeight:44,paddingHorizontal:10,justifyContent:'center',opacity:disabled?.4:1}}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 const maximumWidth=Math.min(650,Math.max(1,available||width-48));
 const displayWidth=fit==='page'?Math.min(maximumWidth,Math.max(120,(height-330)*WIDTH/HEIGHT)):maximumWidth;
 return <View onLayout={e=>setAvailable(e.nativeEvent.layout.width)} style={{gap:12,width:'100%',maxWidth:720,alignSelf:'center'}}>
 <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap'}}>{action('‹ Library',onClose,busy)}{slot&&action(contents?'Close contents':'Contents',()=>setContents(v=>!v),busy)}</View>
 <Text accessibilityRole="header" style={[d.type.title,{color:c.text,textAlign:'center'}]}>A House Not Made With Hands</Text>
 <Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>From Adam to Christ · Original print layout · 294 pages</Text>
 {!ready?<Text style={{color:c.muted}}>Restoring print edition…</Text>:!slot?<View style={{padding:20,gap:12,borderWidth:1,borderColor:c.border,borderRadius:20,backgroundColor:c.panel}}><Text style={[d.type.body,{color:c.text}]}>Install the prepared print edition from Files to read the original page layouts offline. The adjustable-text book remains separate.</Text>{action(busy?'Installing '+stage+' / '+COUNT:'Import print edition from Files',()=>void install(),busy)}</View>:contents?<View>{chapters.map(([label,n])=><Pressable key={n} accessibilityRole="button" onPress={()=>move(n)} style={{minHeight:48,paddingVertical:14,borderBottomWidth:1,borderColor:c.border,flexDirection:'row',gap:12}}><Text style={[d.type.body,{color:c.text,flex:1}]}>{label}</Text><Text style={{color:c.gold}}>{n}</Text></Pressable>)}</View>:<>
 <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:10,flexWrap:'wrap'}}>{(['width','page'] as const).map(v=><Pressable key={v} accessibilityRole="button" accessibilityState={{selected:fit===v}} onPress={()=>{setFit(v);onJump?.();}} style={{minHeight:44,paddingHorizontal:14,borderRadius:12,borderWidth:1,borderColor:c.border,backgroundColor:fit===v?c.gold:c.panel,alignItems:'center',justifyContent:'center'}}><Text style={{color:fit===v?c.inverse:c.text,fontWeight:'600'}}>{v==='width'?'Fit width':'Fit page'}</Text></Pressable>)}</View>
 <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}>{action('‹ Previous',()=>move(pageRef.current-1,true),page===1||busy)}<View style={{flexDirection:'row',alignItems:'center',gap:4}}><TextInput accessibilityLabel="Print page number" value={entry} onChangeText={setEntry} keyboardType="number-pad" maxLength={3} style={{minWidth:48,minHeight:44,color:c.text,borderWidth:1,borderColor:c.border,borderRadius:10,textAlign:'center'}} onSubmitEditing={()=>{if(entry.trim())move(Number(entry));}}/><Text style={{color:c.muted}}>/ {COUNT}</Text>{action('Go',()=>{if(entry.trim())move(Number(entry));},busy)}</View>{action('Next ›',()=>move(pageRef.current+1,true),page===COUNT||busy)}</View>
 <ChapterSwipeRow enabled={ready&&focused&&!busy&&!contents} chapterKey={SOURCE+':'+page} onChapter={direction=>move(pageRef.current+direction,true)} style={{alignItems:'center',width:'100%'}}>
 <ReadingPageTransition pageKey={SOURCE+':'+page} direction={pageDirection}><View style={{alignItems:'center'}}>{broken?<View style={{minHeight:180,justifyContent:'center',gap:12}}><Text style={{color:c.text}}>This page could not be opened. Reimport the print edition.</Text>{action('Reinstall print edition',()=>void install(),busy)}</View>:<Image key={slot+':'+page} accessibilityLabel={'Original print page '+page+' of '+COUNT} source={{uri:pageUri(slot,page)}} resizeMode="contain" onError={()=>setBroken(true)} style={{width:displayWidth,maxWidth:'100%',aspectRatio:WIDTH/HEIGHT,backgroundColor:'#FFFFFF',borderRadius:2,borderWidth:1,borderColor:'#C9BCA5'}}/>}</View></ReadingPageTransition>
 </ChapterSwipeRow>
 <View style={{gap:8,paddingVertical:6}}><View accessible accessibilityRole="progressbar" accessibilityValue={{min:0,max:COUNT,now:page}} style={{height:4,borderRadius:2,backgroundColor:c.raised,overflow:'hidden'}}><View style={{height:4,backgroundColor:c.gold,width:(page/COUNT*100)+'%'}}/></View><Text style={{color:c.muted,textAlign:'center',fontSize:12}}>Page {page} of {COUNT} · Swipe to turn</Text></View>
 <View style={{borderTopWidth:1,borderColor:c.border}}>{action(options?'Close print settings':'Print settings',()=>setOptions(v=>!v),busy)}{(options||busy)&&action(busy?'Installing '+stage+' / '+COUNT:'Reinstall print edition',()=>void install(),busy)}</View>
 </>}
 {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,lineHeight:20}}>{notice}</Text>}
 <Text style={{color:c.muted,fontSize:12,lineHeight:18}}>Fixed-layout rendered pages, not selectable PDF text. Use the digital edition for adjustable text, search and narration.</Text>
 </View>;
}
