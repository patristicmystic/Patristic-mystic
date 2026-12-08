import React,{useState,useEffect,useRef,useMemo,useCallback} from 'react';
import {Alert,AppState,Image,Modal,Pressable,ScrollView,Text,View,ActivityIndicator,useWindowDimensions} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import WebView,{type WebViewMessageEvent} from 'react-native-webview';
import {useReducedMotion} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {parseAuthorEpub,EPUB_MAX_BYTES,type EpubEdition} from '../data/authorEpub';
import {ebookHtml,readerThemes,type ReaderTheme,type ReaderLocation} from '../data/ebookHtml';
import ActualBookCover from './ActualBookCover';
import {bundledEpubCover} from '../data/generated/bookCover';

type Slot='a'|'b';
type Installed={edition:EpubEdition;coverUri:string};
const slotKey='pm.epub.slot.v1';
const epubFile=(slot:Slot)=>new File(Paths.document,'pm-author-ebook-'+slot+'.epub');
const coverFile=(slot:Slot)=>new File(Paths.document,'pm-author-ebook-'+slot+'.jpg');
let installing=false;
function equal(a:Uint8Array,b:Uint8Array){return a.length===b.length&&a.every((v,i)=>v===b[i]);}
async function openSlot(slot:Slot):Promise<Installed>{
 const file=epubFile(slot);if(!file.exists||file.size>EPUB_MAX_BYTES)throw Error('Saved EPUB is unavailable.');
 const edition=parseAuthorEpub(await file.bytes()),cover=coverFile(slot);
 if(!cover.exists||cover.size!==edition.cover.length||!equal(await cover.bytes(),edition.cover)){await cover.create({overwrite:true});await cover.write(edition.cover);if(!equal(await cover.bytes(),edition.cover))throw Error('Could not save original cover.');}
 return {edition,coverUri:cover.uri};
}
let bundledEdition:Installed|undefined;
function openBundledEdition():Installed|null{
 if(bundledEpubCover===undefined)return null;
 if(bundledEdition)return bundledEdition;
 const payload=require('../data/generated/bookEpub.json') as string|null;
 if(!payload)throw Error('Built-in ebook data is unavailable.');
 const decoded=atob(payload),bytes=new Uint8Array(decoded.length);
 for(let i=0;i<decoded.length;i++)bytes[i]=decoded.charCodeAt(i);
 const edition=parseAuthorEpub(bytes);
 const coverUri=Image.resolveAssetSource?.(bundledEpubCover)?.uri||edition.coverData;
 bundledEdition={edition,coverUri};
 return bundledEdition;
}
export function useEpubEdition(){
 const [installed,setInstalled]=useState<Installed|null>(null),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const alive=useRef(true);
 useEffect(()=>{alive.current=true;void (async()=>{try{const slot=await AsyncStorage.getItem(slotKey);if(slot==='a'||slot==='b'){let result:Installed;try{result=await openSlot(slot);}catch{const fallback=slot==='a'?'b':'a';result=await openSlot(fallback);if(alive.current)await AsyncStorage.setItem(slotKey,fallback);}if(alive.current)setInstalled(result);}else if(alive.current)setInstalled(openBundledEdition());}catch{if(alive.current){try{setInstalled(openBundledEdition());}catch{}setNotice('Saved ebook could not be opened.');}}finally{if(alive.current)setReady(true);}})();return()=>{alive.current=false;};},[]);
 async function install(){
  if(installing||!ready)return;installing=true;setBusy(true);setNotice('');
  try{
   const selected=await DocumentPicker.getDocumentAsync({type:'*/*',copyToCacheDirectory:true});
   if(selected.canceled||!alive.current)return;
   const asset=selected.assets?.[0];if(!asset?.uri)throw Error('No ebook selected.');
   const input=new File(asset.uri);if(!input.exists||input.size>EPUB_MAX_BYTES)throw Error('Choose the original EPUB under 8 MB.');
   const bytes=await input.bytes();parseAuthorEpub(bytes);
   if(installed){const approved=await new Promise<boolean>(resolve=>Alert.alert('Replace the installed ebook?','Your separate audiobook, print edition and journal will remain unchanged.',[{text:'Cancel',style:'cancel',onPress:()=>resolve(false)},{text:'Replace',onPress:()=>resolve(true)}],{cancelable:false}));if(!approved)return;}
   if(!alive.current)return;
   const active=await AsyncStorage.getItem(slotKey),target:Slot=active==='a'?'b':'a',out=epubFile(target);
   await out.create({overwrite:true});await out.write(bytes);
   if(!equal(await out.bytes(),bytes))throw Error('The original ebook could not be saved exactly.');
   const result=await openSlot(target);if(!alive.current)return;
   await AsyncStorage.setItem(slotKey,target);if(alive.current){setInstalled(result);setNotice('Ebook installed. Original cover, chapter links and formatted text are available offline.');}
  }catch(e){if(alive.current)setNotice(e instanceof Error?e.message:'Unable to install EPUB.');}
  finally{installing=false;if(alive.current)setBusy(false);}
 }
 return {installed,ready,busy,notice,install};
}
export type EpubLibraryState=ReturnType<typeof useEpubEdition>;
const clampFraction=(n:number)=>Math.max(0,Math.min(1,n));
const start:ReaderLocation={section:0,fraction:0,anchor:''};
function validLocation(edition:EpubEdition,value:any):ReaderLocation{
 if(!value||!Number.isInteger(value.section)||value.section<0||value.section>=edition.sections.length||typeof value.fraction!=='number'||!Number.isFinite(value.fraction))return start;
 return {section:value.section,fraction:clampFraction(value.fraction),anchor:typeof value.anchor==='string'&&edition.sections[value.section].anchors.includes(value.anchor)?value.anchor:''};
}
function EpubReader({installed,owner,onClose}:{installed:Installed;owner:string;onClose:()=>void}){
 const reduced=useReducedMotion();
 const edition=installed.edition,key='pm.epub.position.v1.'+owner+'.'+edition.identity,prefs='pm.epub.appearance.v1.'+owner;
 const [ready,setReady]=useState(false),[location,setLocation]=useState<ReaderLocation>(start),[theme,setTheme]=useState<ReaderTheme>('paper'),[font,setFont]=useState(19),[vertical,setVertical]=useState(false),[panel,setPanel]=useState<'contents'|'settings'|null>(null),[quiet,setQuiet]=useState(true),[stats,setStats]=useState({page:1,total:1}),[notice,setNotice]=useState('');
 const positionRestored=useRef(false);const appearanceWrites=useRef(Promise.resolve());const current=useRef<ReaderLocation>(start),view=useRef<WebView<{}>>(null),queue=useRef(Promise.resolve()),timer=useRef<ReturnType<typeof setTimeout>|null>(null),alive=useRef(true);
 const {width,fontScale}=useWindowDimensions(),colors=readerThemes[theme];const readingWidth=Math.min(width,Math.max(580,Math.min(760,font*30*fontScale)));
 useEffect(()=>{alive.current=true;let live=true;void Promise.allSettled([AsyncStorage.getItem(key),AsyncStorage.getItem(prefs)]).then(([p,a])=>{if(!live)return;try{if(p.status!=='fulfilled')throw Error('Position unavailable');current.current=validLocation(edition,p.value?JSON.parse(p.value):null);setLocation(current.current);positionRestored.current=true;}catch{positionRestored.current=false;setNotice('Saved reading position could not be restored. This session will not overwrite it; reopen the ebook to retry.');}try{const v=a.status==='fulfilled'&&a.value?JSON.parse(a.value):null;if(v&&Object.prototype.hasOwnProperty.call(readerThemes,v.theme))setTheme(v.theme);if(v&&Number.isInteger(v.font)&&v.font>=15&&v.font<=30)setFont(v.font);if(v)setVertical(v.vertical===true);}catch{}}).catch(()=>{if(live)setNotice('Unable to restore your ebook preferences.');}).finally(()=>{if(live)setReady(true);});return()=>{live=false;alive.current=false;};},[key,prefs]);
 function save(){if(timer.current){clearTimeout(timer.current);timer.current=null;}if(!positionRestored.current)return;const raw=JSON.stringify(current.current);queue.current=queue.current.catch(()=>{}).then(()=>AsyncStorage.setItem(key,raw)).catch(()=>{if(alive.current)setNotice('Reading position could not be saved.');});}
 useEffect(()=>{if(!ready)return;const sub=AppState.addEventListener('change',s=>{if(s!=='active')save();});return()=>{sub.remove();save();};},[ready,key]);
 function appearance(t:ReaderTheme,n:number,v:boolean){setLocation({...current.current});setTheme(t);setFont(n);setVertical(v);const snapshot=JSON.stringify({theme:t,font:n,vertical:v});appearanceWrites.current=appearanceWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(prefs,snapshot)).catch(()=>setNotice('Unable to save appearance.'));}
 function go(section:number,anchor='',fraction=0){const next=validLocation(edition,{section,anchor,fraction});if(section<0||section>=edition.sections.length)return;current.current=next;setLocation({...next});setStats({page:1,total:1});setPanel(null);save();}
 const section=edition.sections[location.section];
 const source=useMemo(()=>({html:ebookHtml(section,theme,font,vertical,location),baseUrl:'about:blank'}),[section,theme,font,vertical,location]);
 const sourceRef=useRef(source);sourceRef.current=source;
 function message(event:WebViewMessageEvent,from:typeof source){
  if(sourceRef.current!==from||!ready)return;
  try{const m=JSON.parse(event.nativeEvent.data);if(m.type==='position'&&Number.isFinite(m.fraction)&&Number.isInteger(m.page)&&Number.isInteger(m.total)&&m.total>0&&m.page>=1&&m.page<=m.total){current.current={section:location.section,fraction:clampFraction(m.fraction),anchor:''};setStats({page:m.page,total:m.total});if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(save,250);}
   else if(m.type==='edge'&&(m.direction===1||m.direction===-1)){const n=location.section+m.direction;if(n>=0&&n<edition.sections.length)go(n,'',m.direction===-1?1:0);}
   else if(m.type==='link'&&Number.isInteger(m.section)&&m.section>=0&&m.section<edition.sections.length&&typeof m.anchor==='string'&&(!m.anchor||edition.sections[m.section].anchors.includes(m.anchor)))go(m.section,m.anchor);
  }catch{}
 }
 const turn=(dir:-1|1)=>view.current?.injectJavaScript('window.pmTurn&&window.pmTurn('+dir+');true;');
 const action=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={fn} style={{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center',paddingHorizontal:8,opacity:disabled?.35:1}}><Text style={{color:colors.accent,fontWeight:'600',fontSize:14}}>{label}</Text></Pressable>;
 return <Modal visible animationType={reduced?'none':'fade'} presentationStyle="fullScreen" onRequestClose={()=>{if(panel)setPanel(null);else{if(ready)save();onClose();}}}><SafeAreaProvider style={{flex:1,backgroundColor:colors.bg}}><SafeAreaView edges={['top','bottom','left','right']} style={{flex:1,backgroundColor:colors.bg}}>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4,paddingHorizontal:10,borderBottomWidth:1,borderColor:colors.line}}>
   {action('‹ Library',()=>{if(ready)save();onClose();})}
   <View style={{flex:1,alignItems:'center'}}><Text numberOfLines={1} style={{color:colors.text,fontSize:13,fontWeight:'500'}}>{edition.title}</Text></View>
   {action(quiet?'Tools':'Aa',()=>{if(quiet){setQuiet(false);return;}setPanel(p=>p==='settings'?null:'settings');},!ready)}
  </View>
  {!quiet&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:12}}>{action('Contents',()=>setPanel(p=>p==='contents'?null:'contents'),!ready)}<Text numberOfLines={1} style={{flex:1,color:colors.accent,textAlign:'center',fontSize:12}}>{section.title}</Text>{action('Focus',()=>{setPanel(null);setQuiet(true);},!ready)}</View>}
  
  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:colors.accent,padding:8,fontSize:12}}>{notice}</Text>}
  <View style={{flex:1,position:'relative',width:'100%',maxWidth:readingWidth,alignSelf:'center'}}>
   {ready?<WebView<{}> ref={view} key={edition.identity+':'+location.section} source={source} accessibilityElementsHidden={!!panel} importantForAccessibility={panel?'no-hide-descendants':'auto'} originWhitelist={['*']} onShouldStartLoadWithRequest={r=>r.url==='about:blank'} onMessage={e=>message(e,source)} javaScriptEnabled javaScriptCanOpenWindowsAutomatically={false} setSupportMultipleWindows={false} allowFileAccess={false} allowFileAccessFromFileURLs={false} allowUniversalAccessFromFileURLs={false} mixedContentMode="never" sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} incognito bounces={false} overScrollMode="never" showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} style={{flex:1,backgroundColor:colors.bg}} onError={()=>setNotice('Unable to display ebook page. Close and reopen, or use continuous scroll.')}/>:<View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator color={colors.accent}/></View>}
  {panel==='settings'&&<ScrollView style={{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:colors.bg}} contentContainerStyle={{gap:d.space.md,padding:d.space.edge}}><Text style={{color:colors.text,fontWeight:'600'}}>Reading appearance</Text><View style={{flexDirection:'row',justifyContent:'space-around'}}>{action('A−',()=>appearance(theme,Math.max(15,font-1),vertical),font<=15)}<Text style={{color:colors.text,alignSelf:'center'}}>{font} pt</Text>{action('A+',()=>appearance(theme,Math.min(30,font+1),vertical),font>=30)}</View><View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{(['paper','sepia','night'] as const).map(t=><Pressable accessibilityRole="button" accessibilityState={{selected:theme===t}} key={t} onPress={()=>appearance(t,font,vertical)} style={{flexGrow:1,minWidth:80,minHeight:48,backgroundColor:readerThemes[t].bg,borderWidth:theme===t?2:1,borderColor:colors.line,borderRadius:12,alignItems:'center',justifyContent:'center'}}><Text style={{color:readerThemes[t].text}}>{t[0].toUpperCase()+t.slice(1)}</Text></Pressable>)}</View>{action(vertical?'Switch to page turns':'Switch to continuous scroll',()=>appearance(theme,font,!vertical))}{action('Done',()=>setPanel(null))}</ScrollView>}
   {panel==='contents'&&<ScrollView style={{position:'absolute',top:0,right:0,bottom:0,left:0,backgroundColor:colors.bg}} contentContainerStyle={{padding:16,gap:2}}><Text style={{fontSize:25,fontFamily:'Georgia',color:colors.text,marginBottom:10}}>Contents</Text>{[{title:'Cover',section:0,anchor:'',depth:0},{title:'Title page',section:1,anchor:'',depth:0},...edition.toc].map((t,i)=><Pressable accessibilityRole="button" key={i} onPress={()=>go(t.section,t.anchor)} style={{paddingVertical:13,paddingLeft:Math.min(t.depth,2)*15,borderBottomWidth:1,borderColor:colors.line,minHeight:44}}><Text style={{color:colors.text,fontSize:16,lineHeight:23,fontWeight:t.depth?'400':'600'}}>{t.title}</Text></Pressable>)}{action('Close contents',()=>setPanel(null))}</ScrollView>}
  </View>
  <View style={{borderTopWidth:1,borderColor:colors.line,paddingHorizontal:10}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>{action('‹ Previous',()=>turn(-1),!ready||!!panel)}<Text style={{color:colors.text,fontSize:12,textAlign:'center'}}>{stats.page} / {stats.total} · {location.section+1} / {edition.sections.length}</Text>{action('Next ›',()=>turn(1),!ready||!!panel)}</View><View style={{height:3,backgroundColor:colors.line,borderRadius:2,overflow:'hidden',marginBottom:7}}><View style={{height:3,backgroundColor:colors.accent,width:((location.section+(stats.page-1)/Math.max(1,stats.total))/edition.sections.length*100)+'%'}}/></View></View>
 </SafeAreaView></SafeAreaProvider></Modal>;
}
export function EpubFeaturedBook({library,owner,legacyCover,onReadText,onListen,onPrint}:{library:EpubLibraryState;owner:string;legacyCover?:string|null;onReadText?:()=>void;onListen?:()=>void;onPrint:()=>void}){
 const {colors:c}=useAppearance(),{width,fontScale}=useWindowDimensions();const [reader,setReader]=useState(false),[settings,setSettings]=useState(false),[actualWidth,setActualWidth]=useState(0);
 const {installed,ready,busy,notice,install}=library;const wide=actualWidth>=470&&fontScale<=1.2,coverWidth=Math.max(80,Math.min(wide?205:190,actualWidth?Math.max(80,actualWidth-36)*(wide?.36:.60):width*.42));
 const control=(label:string,fn:()=>void,primary=false,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={fn} style={({pressed})=>({minHeight:48,padding:12,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:primary?'#F4CB70':'transparent',borderWidth:1,borderColor:'#B88B43',opacity:disabled?.5:pressed?.75:1,flexGrow:primary?0:1})}><Text style={{color:primary?'#201A0D':'#F4CB70',fontWeight:'600',textAlign:'center'}}>{label}</Text></Pressable>;
 return <View onLayout={e=>setActualWidth(e.nativeEvent.layout.width)} style={{gap:d.space.lg,borderRadius:d.radius.hero,padding:d.space.lg,backgroundColor:c.hero}}>
  <View style={{flexDirection:wide?'row':'column',gap:wide?d.space.xl:d.space.base,alignItems:'center'}}>
   {installed?<Pressable accessibilityRole="button" accessibilityLabel="Open A House Not Made with Hands ebook" onPress={()=>setReader(true)} style={{width:coverWidth,aspectRatio:1600/2319,borderRadius:5,backgroundColor:'#DCC69E',shadowColor:'#000',shadowOpacity:.4,shadowRadius:14,shadowOffset:{width:0,height:8},elevation:4}}><Image accessibilityLabel="Original EPUB cover by Alberto Carlesimo" source={{uri:installed.coverUri}} resizeMode="contain" style={{width:'100%',height:'100%',borderRadius:5}}/></Pressable>:<ActualBookCover cover={legacyCover} width={coverWidth}/>}
   <View style={{gap:5,flex:wide?1:undefined,alignItems:wide?'flex-start':'center',maxWidth:'100%'}}><Text style={[d.type.title,{color:d.featureInk.ivory,textAlign:wide?'left':'center'}]}>A House Not Made with Hands</Text><Text style={{fontFamily:'Georgia',fontSize:17,color:d.featureInk.gold}}>From Adam to Christ</Text><Text style={{fontSize:14,color:'#D1C4A8'}}>Alberto Carlesimo</Text><Text style={{fontSize:12,color:'#D1C4A8'}}>{installed?'Original EPUB · Available offline':'19 chapters · Original ebook available to import'}</Text></View>
  </View>
  {installed?control('Continue reading',()=>setReader(true),true):control(busy?'Installing EPUB…':'Import original EPUB from Files',()=>void install(),true,!ready||busy)}
  <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{onListen&&control('Listen',onListen)}{control('Print edition',onPrint)}{!installed&&onReadText&&control('Read text',onReadText)}</View>
  {installed&&<Pressable accessibilityRole="button" accessibilityState={{expanded:settings}} onPress={()=>setSettings(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:'#D1C4A8',textAlign:'center'}}>Edition options {settings?'−':'+'}</Text></Pressable>}
  {installed&&settings&&<View style={{gap:8}}>{onReadText&&control('Open text and study tools',onReadText)}{control(busy?'Installing…':'Replace original EPUB',()=>void install(),false,busy)}</View>}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:'#D1C4A8',fontSize:13,lineHeight:19}}>{notice}</Text>}
  {reader&&installed&&<EpubReader key={installed.edition.identity} installed={installed} owner={owner} onClose={()=>setReader(false)}/>}
 </View>;
}
