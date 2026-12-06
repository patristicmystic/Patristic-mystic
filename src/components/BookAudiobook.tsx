import React,{useEffect,useMemo,useRef,useState,useCallback,useDeferredValue} from 'react';
import {View,Text,Pressable,Platform,ScrollView,AppState,Alert,useWindowDimensions,TextInput,BackHandler} from 'react-native';
import {useIsFocused,useFocusEffect} from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import {readPickedJson} from '../services/read-picked-json';
import {useEdgeBack} from './EdgeBack';
import ChapterSwipeRow from './ChapterSwipeRow';
import UnifiedLibrary from './UnifiedLibrary';
import PrintEditionReader from './PrintEditionReader';
import ReadingPageTransition from './ReadingPageTransition';
import {bookReadingPages,clampBookPage} from '../data/bookReadingPages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync} from 'expo-audio';
import {useAuth} from '../auth/Auth';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import ActualBookCover,{deviceBookCoverKey,BookCoverImport} from './ActualBookCover';
import {PrivateLibraryImport} from './PrivateLibraryProvider';
import {bundledBook,bookAudio,isCompleteBook,narrativeIds,privateDeviceBook,setPrivateDeviceBook} from '../data/bundledBook';
import {parseAudiobook,narrationStorageIdentity,type Audiobook} from '../data/audiobook';
import NarrationControl from './NarrationControl';
import * as Speech from 'expo-speech';
import {speechOwnership} from '../services/speechOwnership';
import {findBookSections} from '../data/bookSearch';
import Svg,{Path} from 'react-native-svg';

type Mode='Library'|'Read'|'Listen'|'Study';
type ReadingTheme='app'|'paper'|'sepia'|'night';
const readingPalettes={paper:{background:'#FAF5E9',text:'#29251D',accent:'#795321',muted:'#665F52',highlight:'#E6D6AC'},sepia:{background:'#E8D8B9',text:'#382B1D',accent:'#71491F',muted:'#63513C',highlight:'#D7BB83'},night:{background:'#121715',text:'#E8DFCD',accent:'#D8B778',muted:'#B7B0A2',highlight:'#3E493B'}} as const;
const readingThemes:ReadingTheme[]=['app','paper','sepia','night'];
const readingThemeLabels:Record<ReadingTheme,string>={app:'App',paper:'Paper',sepia:'Sepia',night:'Night'};
type Request={id:number;mode:Mode;play?:boolean;trackId?:string};
type RegisterBack=(handler:(()=>void)|null)=>void;
type RegisterReadPosition=(id:string)=>()=>void;
const formatTime=(s:number)=>{const t=Number.isFinite(s)?Math.max(0,Math.floor(s)):0;return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
export default function BookAudiobook({study,request,onReaderJump,registerBack,onReadPosition}:{study:React.ReactNode;request?:Request;onReaderJump?:()=>void;registerBack?:RegisterBack;onReadPosition?:RegisterReadPosition}){
 const {session}=useAuth();return <BookShelf key={session?.user.id||'guest'} owner={session?.user.id||'guest'} study={study} request={request} onReaderJump={onReaderJump} registerBack={registerBack} onReadPosition={onReadPosition}/>;
}
function BookShelf({owner,study,request,onReaderJump,registerBack,onReadPosition}:{owner:string;study:React.ReactNode;request?:Request;onReaderJump?:()=>void;registerBack?:RegisterBack;onReadPosition?:RegisterReadPosition}){
 const {colors:c}=useAppearance();
 const [book,setBook]=useState<Audiobook|null>(privateDeviceBook||(isCompleteBook(bundledBook)?bundledBook:null));
 const [ready,setReady]=useState(!!book),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[showStudy,setShowStudy]=useState(false);
 const installing=useRef(false);const [revision,setRevision]=useState(0);const [printOpen,setPrintOpen]=useState(false);
 const closePrint=useCallback(()=>{setPrintOpen(false);onReaderJump?.();},[onReaderJump]);
 const openPrint=useCallback(()=>{setPrintOpen(true);onReaderJump?.();},[onReaderJump]);
 const focused=useIsFocused();const back=useEdgeBack(!registerBack&&focused&&(printOpen||(!book&&showStudy)),()=>{if(printOpen)closePrint();else setShowStudy(false);});
 useEffect(()=>{if(!registerBack||!printOpen||!focused)return;registerBack(closePrint);return()=>registerBack(null);},[registerBack,printOpen,focused,closePrint]);
 useEffect(()=>{if(!registerBack||book||!showStudy||!focused||printOpen)return;registerBack(()=>setShowStudy(false));return()=>registerBack(null);},[registerBack,book,showStudy,focused,printOpen]);
 const deviceFile=()=>new File(Paths.document,'pm-complete-book-v2.json');
 const sharedKey='pm.audiobook.device.text.v2';
 function complete(raw:string){const parsed=parseAudiobook(raw);if(!isCompleteBook(parsed))throw Error('Select the complete 19-chapter manuscript JSON, not a PDF, EPUB, ZIP or study guide.');return parsed;}
 async function saveDeviceBook(parsed:Audiobook){const target=deviceFile();const staged=new File(Paths.document,'pm-complete-book-v2.pending.json');const backup=new File(Paths.document,'pm-complete-book-v2.backup.json');staged.create({overwrite:true});staged.write(JSON.stringify(parsed));const raw=await staged.text();if(raw!==JSON.stringify(parsed))throw Error('The saved book differs from the selected edition.');const verified=parseAudiobook(raw);if(!isCompleteBook(verified))throw Error('The saved book could not be verified.');if(target.exists){if(backup.exists)backup.delete();target.move(backup);}try{staged.move(deviceFile());}catch(e){if(backup.exists&&!deviceFile().exists)backup.move(deviceFile());throw e;}return verified;}
 useEffect(()=>{if(book)return;let active=true;async function restore(){let found=false;const readers=[async()=>{const file=deviceFile();return file.exists?await file.text():null;},async()=>{const file=new File(Paths.document,'pm-complete-book-v2.backup.json');return file.exists?await file.text():null;},()=>AsyncStorage.getItem(sharedKey),()=>AsyncStorage.getItem('pm.audiobook.v1.'+owner)];try{for(const read of readers){try{const raw=await read();if(!raw)continue;found=true;const parsed=complete(raw);if(!active)return;setPrivateDeviceBook(parsed);setBook(parsed);if(parsed.cover)void AsyncStorage.setItem(deviceBookCoverKey,parsed.cover).catch(()=>{});return;}catch{found=true;}}if(active&&found)setNotice('Unable to restore the saved book. Choose the complete manuscript JSON again.');}finally{if(active)setReady(true)}}void restore();return()=>{active=false};},[owner]);
 if(!ready)return <Text style={[d.type.body,{color:c.muted}]}>Opening your book…</Text>;
 async function install(){
  if(installing.current)return;installing.current=true;setBusy(true);setNotice('');
  try{
   const result=await DocumentPicker.getDocumentAsync({type:'*/*',copyToCacheDirectory:true});
   if(result.canceled)return;
   const asset=result.assets?.[0];if(!asset)throw Error('No file was selected.');
   if(asset.size&&asset.size>1500000)throw Error('Book package is too large.');
   const parsed=complete(await readPickedJson(asset,1500000));
   if(book){const approved=await new Promise<boolean>(resolve=>Alert.alert('Replace installed book?', 'Install '+parsed.edition+'? Your current book will be kept as a recovery copy when stored as a separate manuscript. Bible and journal data are not changed.',[{text:'Cancel',style:'cancel',onPress:()=>resolve(false)},{text:'Replace',onPress:()=>resolve(true)}],{cancelable:false}));if(!approved)return;}
   let saved=false;
   try{await saveDeviceBook(parsed);saved=true;}catch{
    if(book)throw Error('The replacement could not be saved. Your current edition has been kept.');
    try{await AsyncStorage.setItem(sharedKey,JSON.stringify(parsed));const raw=await AsyncStorage.getItem(sharedKey);if(!raw)throw Error('Missing saved copy');complete(raw);saved=true;}catch{}
   }
   setPrivateDeviceBook(parsed);setBook(parsed);setRevision(v=>v+1);
   if(parsed.cover)void AsyncStorage.setItem(deviceBookCoverKey,parsed.cover).catch(()=>{});
   if(!saved)Alert.alert('Book opened','The complete manuscript is available in this session, but could not be saved to this device. Keep the JSON in Files to reopen it if necessary.');
  }catch(e){const message=e instanceof Error?e.message:'Unable to open book package.';setNotice(message);if(book)Alert.alert('Book not replaced',message);}
  finally{installing.current=false;setBusy(false);}
 }
 if(printOpen)return <View {...back}><PrintEditionReader owner={owner} onClose={closePrint} onJump={onReaderJump}/></View>;
 if(!book&&showStudy)return <View {...back} style={{gap:16}}><Pressable accessibilityRole="button" onPress={()=>setShowStudy(false)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>‹ Back to book library</Text></Pressable>{study}</View>;
 if(!book)return <View style={{gap:24}}><View style={{gap:16,padding:18,alignItems:'center',maxWidth:540,width:'100%',alignSelf:'center',borderRadius:d.radius.hero,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}><Text style={[d.type.eyebrow,{color:c.gold}]}>TORN VEIL MINISTRIES</Text><Text style={[d.type.title,{color:c.text,textAlign:'center'}]}>A House Not Made With Hands</Text><Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>From Adam to Christ · Alberto Carlesimo</Text><Text style={[d.type.body,{color:c.muted,textAlign:'center'}]}>Read, listen and discover the life of God within us.</Text><ActualBookCover width={170}/><PrivateLibraryImport compact/><BookCoverImport/><Pressable accessibilityRole="button" onPress={openPrint} style={{minHeight:48,justifyContent:'center',paddingHorizontal:16,borderRadius:24,borderWidth:1,borderColor:c.gold}}><Text style={{color:c.gold,fontWeight:'600'}}>Original print edition · 294 pages ›</Text></Pressable><Pressable disabled={busy} accessibilityRole="button" onPress={()=>void install()} style={{minHeight:48,paddingHorizontal:24,justifyContent:'center',backgroundColor:c.gold,borderRadius:24}}><Text style={{color:c.inverse,fontWeight:'600'}}>{busy?'Opening book…':'Import complete book from Files'}</Text></Pressable>{!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}<Pressable accessibilityRole="button" onPress={()=>setShowStudy(true)} style={{minHeight:48,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Open chapter study guide ›</Text></Pressable><Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>The full book is not installed yet. Import your complete book JSON from Files, or install the complete library including TVT.</Text></View><UnifiedLibrary/></View>;
 return <CompleteBook key={revision} book={book} owner={owner} onReplace={()=>void install()} onOpenPrint={openPrint} replacing={busy} importNotice={notice} study={study} request={request} onReaderJump={onReaderJump} registerBack={registerBack} onReadPosition={onReadPosition}/>;
}
function CompleteBook({book,owner,study,request,onReaderJump,registerBack,onReadPosition,onReplace,onOpenPrint,replacing,importNotice}:{book:Audiobook;owner:string;study:React.ReactNode;request?:Request;onReaderJump?:()=>void;registerBack?:RegisterBack;onReadPosition?:RegisterReadPosition;onReplace:()=>void;onOpenPrint:()=>void;replacing:boolean;importNotice:string}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const ids=useMemo(()=>narrativeIds(book),[book]);const first=ids[0]||book.tracks[0].id;
 const [mode,setMode]=useState<Mode>(request?.mode||'Library'),[readId,setReadId]=useState(book.tracks[0].id),[listenId,setListenId]=useState(first),[ready,setReady]=useState(false),[contents,setContents]=useState(false),[size,setSize]=useState(19),[autoPlay,setAutoPlay]=useState(false),[playRequest,setPlayRequest]=useState(0);
 const [readPage,setReadPage]=useState(0),[readerSettings,setReaderSettings]=useState(false);
 const [pageDirection,setPageDirection]=useState<-1|0|1>(0),[quietReading,setQuietReading]=useState(false);
 const [readingTheme,setReadingTheme]=useState<ReadingTheme>('app');
 const themeKey='pm.book.theme.v1.'+owner;
 const ink=readingTheme==='app'?{background:c.background,text:c.text,accent:c.gold,muted:c.muted,highlight:c.raised}:readingPalettes[readingTheme];
 function chooseReadingTheme(next:ReadingTheme){setReadingTheme(next);void AsyncStorage.setItem(themeKey,next).catch(()=>Alert.alert('Reading appearance','Could not save this reading theme.'));}
 useEffect(()=>{let active=true;AsyncStorage.getItem(themeKey).then(raw=>{if(active&&readingThemes.includes(raw as ReadingTheme))setReadingTheme(raw as ReadingTheme);}).catch(()=>{});return()=>{active=false};},[themeKey]);
 const pageKey='pm.book.page.v1.'+owner;
 const readKey='pm.book.reader.v2.'+owner,listenKey='pm.book.audio.v2.'+owner,marksKey='pm.book.marks.v1.'+owner;
 const [wideText,setWideText]=useState(false);const [savedOnly,setSavedOnly]=useState(false);const [searchOpen,setSearchOpen]=useState(false),[query,setQuery]=useState(''),[highlight,setHighlight]=useState('');
 const sizeKey='pm.book.size.v1.'+owner;const deferredQuery=useDeferredValue(query),searchPending=searchOpen&&query!==deferredQuery;const hits=useMemo(()=>searchOpen?findBookSections(book.tracks,deferredQuery):[],[book,deferredQuery,searchOpen]);
 function adjustSize(delta:number){const next=Math.min(31,Math.max(15,size+delta));setSize(next);void AsyncStorage.setItem(sizeKey,String(next)).catch(()=>{});}
 function openSearch(){setQuery('');setHighlight('');setMode('Read');setContents(false);setSavedOnly(false);setSearchOpen(true);setAutoPlay(false);onReaderJump?.();}
 function readResult(id:string){if(!searchPending)choose(id,false,deferredQuery.trim());}const [marks,setMarks]=useState<string[]>([]);const [marksReady,setMarksReady]=useState(false);const markLock=useRef(false);const {width,fontScale}=useWindowDimensions();const [shelfWidth,setShelfWidth]=useState(0),[librarySettings,setLibrarySettings]=useState(false);const wideShelf=shelfWidth>=590&&fontScale<=1.2;
 useEffect(()=>{let active=true;AsyncStorage.getItem(marksKey).then(raw=>{if(active){const v=raw?JSON.parse(raw):[];setMarks(Array.isArray(v)?v.filter(id=>typeof id==='string'&&book.tracks.some(t=>t.id===id)):[]);setMarksReady(true)}}).catch(()=>{});return()=>{active=false}},[marksKey,book]);
 async function toggleMark(id:string){if(!marksReady||markLock.current)return;markLock.current=true;const next=marks.includes(id)?marks.filter(x=>x!==id):[...marks,id];try{await AsyncStorage.setItem(marksKey,JSON.stringify(next));setMarks(next)}catch{Alert.alert('Bookmark','Unable to save bookmark.')}finally{markLock.current=false;}}
 const handled=useRef<number|null>(null);
 useEffect(()=>{let active=true;Promise.all([AsyncStorage.getItem(readKey),AsyncStorage.getItem(listenKey),AsyncStorage.getItem(sizeKey),AsyncStorage.getItem(pageKey)]).then(([r,l,s,p])=>{if(!active)return;if(r&&book.tracks.some(t=>t.id===r))setReadId(r);try{const saved=p?JSON.parse(p):null;if(saved?.edition===book.edition&&book.tracks.some(t=>t.id===saved.id)){setReadId(saved.id);setReadPage(clampBookPage(saved.page,bookReadingPages(book.tracks.find(t=>t.id===saved.id)!.text).length));}}catch{}if(l&&ids.includes(l))setListenId(l);const n=Number(s);if(Number.isFinite(n)&&n>=15&&n<=31)setSize(n);}).catch(()=>{}).finally(()=>{if(active)setReady(true)});return()=>{active=false};},[]);
 useEffect(()=>{if(!ready||!focused||!request||handled.current===request.id)return;handled.current=request.id;setQuietReading(false);setPageDirection(0);onReaderJump?.();setMode(request.mode);if(request.trackId&&book.tracks.some(t=>t.id===request.trackId)){if(request.mode==='Listen'&&ids.includes(request.trackId)){setListenId(request.trackId);void AsyncStorage.setItem(listenKey,request.trackId).catch(()=>{});}else{saveReadPage(request.trackId,0);}}setContents(false);setSearchOpen(false);setHighlight('');if(request.mode==='Listen'&&request.play){setAutoPlay(true);setPlayRequest(v=>v+1);}else setAutoPlay(false);},[request,ready,focused]);
 const currentId=mode==='Listen'?listenId:readId;
 const track=book.tracks.find(t=>t.id===currentId)||book.tracks[0];
 const list=mode==='Listen'?ids.map(id=>book.tracks.find(t=>t.id===id)).filter((t):t is Audiobook['tracks'][number]=>!!t):book.tracks;
 const index=list.findIndex(t=>t.id===currentId);
 const pages=useMemo(()=>mode==='Read'?bookReadingPages(track.text):[''],[mode,track]);
 const pageIndex=clampBookPage(readPage,pages.length);
 const progress=useMemo(()=>{const i=book.tracks.findIndex(t=>t.id===readId);if(i<0)return 0;const total=book.tracks.reduce((sum,t)=>sum+t.text.length,0);const prior=book.tracks.slice(0,i).reduce((sum,t)=>sum+t.text.length,0);const current=bookReadingPages(book.tracks[i].text).slice(0,Math.max(0,readPage)).reduce((sum,p)=>sum+p.length,0);return total?Math.min(100,Math.floor((prior+current)/total*100)):0;},[book,readId,readPage]);
 const paragraphs=useMemo(()=>mode==='Read'?pages[pageIndex].split(/\n\s*\n/).filter(p=>p.trim()):[],[mode,pages,pageIndex]);
 React.useLayoutEffect(()=>{if(!ready||!focused||mode!=='Read'||contents||searchOpen||!onReadPosition)return;return onReadPosition(encodeURIComponent(book.edition)+'.'+track.id+'.'+track.text.length+'.'+size+'.'+Math.round(width)+'.'+String(wideText)+'.page-'+pageIndex);},[ready,focused,mode,contents,searchOpen,onReadPosition,book.edition,track.id,track.text.length,size,width,wideText,pageIndex]);
 const recordings=book===bundledBook?bookAudio:{};
 const audioIdentity=useMemo(()=>mode==='Listen'?narrationStorageIdentity(book.edition,track):'',[mode,book.edition,track]);
 useFocusEffect(useCallback(()=>()=>{setAutoPlay(false);},[]));
 const source=recordings[listenId];

 function saveReadPage(id:string,page:number){setReadId(id);setReadPage(page);void AsyncStorage.setItem(readKey,id).catch(()=>{});void AsyncStorage.setItem(pageKey,JSON.stringify({edition:book.edition,id,page})).catch(()=>{});}
 function choose(id:string,play=false,match='',page=0,direction:-1|0|1=0){setPageDirection(direction);onReaderJump?.();setSearchOpen(false);setContents(false);setHighlight(match);setAutoPlay(play);if(mode==='Listen'){setListenId(id);void AsyncStorage.setItem(listenKey,id).catch(()=>{});}else{const target=book.tracks.find(t=>t.id===id);if(!target)return;const targetPages=bookReadingPages(target.text);const hit=match?targetPages.findIndex(p=>p.toLocaleLowerCase().replace(/\s+/g,' ').includes(match.toLocaleLowerCase().replace(/\s+/g,' '))):-1;saveReadPage(id,clampBookPage(hit>=0?hit:page,targetPages.length));}}
 function moveReadPage(direction:-1|1){if(!ready||!focused||mode!=='Read'||contents||searchOpen)return;const next=pageIndex+direction;if(next>=0&&next<pages.length){setPageDirection(direction);onReaderJump?.();setHighlight('');saveReadPage(track.id,next);return;}const target=list[index+direction];if(target)choose(target.id,false,'',direction<0?bookReadingPages(target.text).length-1:0,direction);}
 const canPrevious=pageIndex>0||index>0,canNext=pageIndex<pages.length-1||index<list.length-1;
 function switchReading(next:Mode){setPageDirection(0);setQuietReading(false);setMode(next);setContents(false);setSearchOpen(false);setHighlight('');setAutoPlay(false);onReaderJump?.();}
 function backToLibrary(){setQuietReading(false);setPageDirection(0);setMode('Library');setAutoPlay(false);setContents(false);setSearchOpen(false);setHighlight('');onReaderJump?.();}
 function goBack(){if(quietReading){setQuietReading(false);return;}if(searchOpen){setSearchOpen(false);setHighlight('');}else if(contents)setContents(false);else backToLibrary();}
 const edgeBack=useEdgeBack(!registerBack&&focused&&mode!=='Library',goBack);
 useEffect(()=>{if(!registerBack||!focused||mode==='Library')return;registerBack(goBack);return()=>registerBack(null);},[registerBack,focused,mode,searchOpen,contents,quietReading]);
 useEffect(()=>{if(!focused||mode==='Library')return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{goBack();return true;});return()=>sub.remove();},[focused,mode,searchOpen,contents,quietReading]);
 function listenToCurrentSection(){if(!ids.includes(readId))return;setListenId(readId);void AsyncStorage.setItem(listenKey,readId).catch(()=>{});switchReading('Listen');}
 function readListeningSection(){const section=book.tracks.find(t=>t.id===listenId);if(!section)return;if(readId!==section.id)saveReadPage(section.id,0);switchReading('Read');}
 function nextAudio(){const i=ids.indexOf(listenId);if(i>=0&&i+1<ids.length){const n=ids[i+1];setListenId(n);void AsyncStorage.setItem(listenKey,n).catch(()=>{});setAutoPlay(true);}else setAutoPlay(false);}
 const link=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={fn} style={{minHeight:44,paddingHorizontal:10,justifyContent:'center',opacity:disabled?.35:1}}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 return <View {...edgeBack} style={{gap:12,maxWidth:720,width:'100%',alignSelf:'center'}}>
  {quietReading&&mode==='Read'?<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text numberOfLines={1} style={{flex:1,color:c.muted,fontSize:12}}>{book.title}</Text>{link('Show controls',()=>setQuietReading(false))}</View>:mode==='Library'?<View style={{gap:26}} onLayout={e=>setShelfWidth(e.nativeEvent.layout.width)}>
   <View style={{gap:7,paddingTop:6}}><Text style={[d.type.eyebrow,{color:c.gold}]}>PATRISTIC MYSTIC</Text><Text accessibilityRole="header" style={[d.type.display,{color:c.text}]}>Library</Text><Text style={[d.type.supporting,{color:c.muted}]}>Scripture, the Fathers, and the life of union with God.</Text></View>
   <View style={{borderRadius:26,borderWidth:1,borderColor:c.heroLine,backgroundColor:c.hero,padding:wideShelf?24:18,gap:20}}>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}><Text style={[d.type.eyebrow,{color:'#F4CB70'}]}>FEATURED VOLUME</Text><Text style={{fontSize:12,color:'#D1C4A8'}}>Torn Veil Ministries</Text></View>
    <View style={{flexDirection:wideShelf?'row':'column',alignItems:'center',gap:wideShelf?24:17}}>
     <View style={{alignItems:'center',shadowColor:'#000',shadowOpacity:.35,shadowRadius:14,shadowOffset:{width:0,height:9},elevation:4}}>
      <ActualBookCover cover={book.cover} width={Math.min(230,width*.52)}/>
     </View>
     <View style={{flex:wideShelf?1:undefined,width:wideShelf?undefined:'100%',gap:8,alignItems:wideShelf?'flex-start':'center'}}>
      <Text accessibilityRole="header" style={[d.type.title,{color:'#FFF5DF',textAlign:wideShelf?'left':'center'}]}>{book.title}</Text>
      <Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:19,lineHeight:26,color:'#F4CB70',textAlign:wideShelf?'left':'center'}}>From Adam to Christ</Text>
      <Text style={[d.type.supporting,{color:'#D1C4A8',textAlign:wideShelf?'left':'center'}]}>Alberto Carlesimo · {book.edition}</Text>
      <Text style={{color:'#D1C4A8',fontSize:13,lineHeight:20,textAlign:wideShelf?'left':'center'}}>19 chapters · 294 print pages</Text>
      <View style={{height:1,width:'100%',backgroundColor:'#655737',marginVertical:5}}/>
      <Text style={{color:'#FFF5DF',fontSize:15,lineHeight:23,textAlign:wideShelf?'left':'center'}}>The human being as God's dwelling, priest and son.</Text>
     </View>
    </View>
    <Pressable accessibilityRole="button" disabled={!ready} onPress={()=>switchReading('Read')} style={({pressed})=>({minHeight:52,borderRadius:14,backgroundColor:'#F4CB70',alignItems:'center',justifyContent:'center',opacity:!ready?.5:pressed?.82:1,padding:12})}><Text style={{fontSize:16,color:'#201A0D',fontWeight:'700'}}>Continue reading</Text></Pressable>
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}><Pressable accessibilityRole="button" disabled={!ready} onPress={()=>{switchReading('Listen');setPlayRequest(v=>v+1);}} style={({pressed})=>({flex:1,minWidth:120,minHeight:48,borderRadius:14,borderWidth:1,borderColor:'#B88B43',justifyContent:'center',alignItems:'center',opacity:!ready?.5:pressed?.75:1,padding:9})}><Text style={{color:'#F4CB70',fontWeight:'600'}}>Listen</Text></Pressable><Pressable accessibilityRole="button" onPress={onOpenPrint} style={({pressed})=>({flex:1,minWidth:120,minHeight:48,borderRadius:14,borderWidth:1,borderColor:'#B88B43',justifyContent:'center',alignItems:'center',opacity:pressed?.75:1,padding:9})}><Text style={{color:'#F4CB70',fontWeight:'600'}}>Print edition</Text></Pressable></View>
   </View>
   <View style={{gap:13}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>YOUR READING</Text>
    <Pressable accessibilityRole="button" disabled={!ready} onPress={()=>switchReading('Read')} style={({pressed})=>({padding:17,borderRadius:18,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,gap:10,opacity:!ready?.5:pressed?.8:1})}>
     <View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={{flex:1,gap:4}}><Text style={[d.type.supporting,{color:c.muted}]}>Pick up where you left off</Text><Text style={[d.type.section,{color:c.text}]}>{book.tracks.find(t=>t.id===readId)?.title||'Open book'}</Text></View><Text style={{fontSize:24,color:c.gold}}>›</Text></View>
     <View accessible accessibilityLabel={progress+' percent through the manuscript'} style={{gap:6}}><View style={{height:5,borderRadius:4,backgroundColor:c.raised,overflow:'hidden'}}><View style={{height:5,backgroundColor:c.gold,width:`${progress}%`}}/></View><Text style={{color:c.muted,fontSize:12}}>{progress}% through the manuscript</Text></View>
    </Pressable>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>
     {([{label:'Contents',detail:book.tracks.length+' sections',icon:'M5 4H19V20H5Z M8 8H16 M8 12H16 M8 16H14',open:()=>{switchReading('Read');setSavedOnly(false);setContents(true);}},
     {label:'Bookmarks',detail:marks.length+' saved sections',icon:'M6 3H18V21L12 17L6 21Z',open:()=>{switchReading('Read');setSavedOnly(true);setContents(true);}},
     {label:'Search book',detail:'Find a word or passage',icon:'M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3 M15 15L21 21',open:openSearch},
     {label:'Study guide',detail:'Chapter reflections',icon:'M4 5L12 7L20 5V19L12 21L4 19Z M12 7V21',open:()=>switchReading('Study')}]).map(action=><Pressable key={action.label} accessibilityRole="button" disabled={!ready} onPress={action.open} style={({pressed})=>({flexBasis:wideShelf?'48%':'46%',flexGrow:1,minWidth:fontScale>1.3?180:128,minHeight:100,gap:7,padding:13,borderRadius:17,borderWidth:1,borderColor:c.border,backgroundColor:c.quiet,opacity:!ready?.5:pressed?.76:1})}><Svg width={23} height={23} viewBox="0 0 24 24"><Path d={action.icon} fill="none" stroke={c.gold} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round"/></Svg><Text style={{color:c.text,fontWeight:'600',fontSize:15}}>{action.label}</Text><Text style={{color:c.muted,fontSize:12,lineHeight:17}}>{action.detail}</Text></Pressable>)}
    </View>
   </View>
   <UnifiedLibrary/>
   <View style={{borderTopWidth:1,borderColor:c.border,paddingTop:8,gap:8}}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:librarySettings}} onPress={()=>setLibrarySettings(v=>!v)} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:c.muted,fontSize:14,fontWeight:'600'}}>Library settings</Text><Text style={{color:c.gold,fontSize:18}}>{librarySettings?'−':'+'}</Text></Pressable>
    {librarySettings&&<View style={{gap:6,padding:12,borderRadius:14,backgroundColor:c.panel}}><Text style={{fontSize:12,color:c.muted}}>Manage your private editions and artwork.</Text><BookCoverImport/>{link(replacing?'Verifying edition…':'Replace book edition from Files',onReplace,replacing)}{link('Original print edition · 294 pages',onOpenPrint)}</View>}
    {!!importNotice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:13}}>{importNotice}</Text>}
   </View>
  </View>:<View style={{gap:4,paddingBottom:8,borderBottomWidth:1,borderColor:c.border}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}>{link('‹ Library',backToLibrary)}<View style={{flexDirection:'row',flexWrap:'wrap'}}>{mode!=='Read'&&link('Read',()=>switchReading('Read'))}{mode!=='Listen'&&link('Listen',()=>switchReading('Listen'))}{mode!=='Study'&&link('Study',()=>switchReading('Study'))}</View></View><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:20,lineHeight:26,color:c.text,textAlign:'center'}}>{book.title}</Text><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Alberto Carlesimo · {mode==='Read'?'Reader':mode==='Listen'?'Audiobook':'Study guide'}</Text></View>}
  {!ready?<Text style={{color:c.muted}}>Restoring your place…</Text>:mode==='Library'?null:mode==='Study'?study:<>
   {!quietReading&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:c.border}}>{link(contents?'Close contents':'Contents',()=>{setSavedOnly(false);setSearchOpen(false);setContents(v=>!v);})}<Text style={[d.type.supporting,{color:c.muted}]}>{mode==='Read'?'Section ':''}{Math.max(0,index+1)} of {list.length}</Text>{mode==='Read'&&link(marks.includes(readId)?'Saved ✓':'Bookmark',()=>void toggleMark(readId),!marksReady)}</View>}
   {searchOpen?<View style={{gap:12}}><Text style={[d.type.section,{color:c.text}]}>Find in the book</Text><TextInput accessibilityLabel="Search the complete manuscript" placeholder="Search a word or phrase" placeholderTextColor={c.muted} value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} returnKeyType="search" maxLength={160} style={{backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:16,minHeight:48,padding:14,color:c.text,fontSize:16}}/><Text style={[d.type.supporting,{color:c.muted}]}>{query.trim().length<2?'Enter at least two characters.':searchPending?'Searching manuscript…':hits.length+' matching sections'}</Text>{!searchPending&&hits.map(hit=><Pressable key={hit.id} accessibilityRole="button" onPress={()=>readResult(hit.id)} style={{paddingVertical:14,borderBottomWidth:1,borderColor:c.border,gap:6}}><Text style={[d.type.headline,{color:c.gold}]}>{hit.title} ›</Text><Text style={[d.type.body,{color:c.text}]}>{hit.excerpt}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{hit.count?hit.count+' text matches':'Title match'} · Open section</Text></Pressable>)}{link('Close search',()=>{setSearchOpen(false);onReaderJump?.();})}</View>:contents?<View>{savedOnly&&marks.length===0&&<Text style={{color:c.muted,paddingVertical:14}}>No saved sections yet.</Text>}{list.filter(t=>!savedOnly||marks.includes(t.id)).map(t=><Pressable key={t.id} accessibilityRole="button" accessibilityState={{selected:t.id===currentId}} onPress={()=>choose(t.id)} style={{paddingVertical:14,borderBottomWidth:1,borderColor:c.border,minHeight:48}}><Text style={[d.type.body,{color:t.id===currentId?c.gold:c.text}]}>{t.title}{marks.includes(t.id)?' · Saved':''}{t.id===currentId?'  ✓':''}</Text></Pressable>)}</View>:mode==='Read'?<>
    {!quietReading&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap'}}>{link('Find',openSearch)}{link('Focus',()=>{setReaderSettings(false);setQuietReading(true);})}{link(readerSettings?'Close settings':'Aa',()=>setReaderSettings(v=>!v))}{ids.includes(readId)&&link('Listen to section',listenToCurrentSection)}</View>}
    {!quietReading&&readerSettings&&<View style={{gap:8}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>{link('A−',()=>adjustSize(-2),size<=15)}<Text style={{color:c.muted}}>{size} pt</Text>{link('A+',()=>adjustSize(2),size>=31)}{link(wideText?'Narrow':'Wide',()=>setWideText(v=>!v))}</View><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{readingThemes.map(theme=><Pressable key={theme} accessibilityRole="button" accessibilityState={{selected:readingTheme===theme}} onPress={()=>chooseReadingTheme(theme)} style={{minHeight:44,flexGrow:1,paddingHorizontal:12,justifyContent:'center',alignItems:'center',borderRadius:14,borderWidth:readingTheme===theme?2:1,borderColor:readingTheme===theme?c.gold:c.border,backgroundColor:theme==='app'?c.panel:readingPalettes[theme].background}}><Text style={{color:theme==='app'?c.text:readingPalettes[theme].text,fontWeight:'600'}}>{readingThemeLabels[theme]}</Text></Pressable>)}</View></View>}
    <View style={{gap:5,paddingBottom:6}}><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:25,lineHeight:32,color:c.gold,textAlign:'center'}}>{track.title}</Text><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Reading page {pageIndex+1} of {pages.length} · Swipe to turn</Text></View>
    {!!highlight&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={[d.type.supporting,{color:c.muted,flex:1}]}>Showing matching paragraphs: {highlight}</Text>{link('Clear',()=>setHighlight(''))}</View>}
    <ChapterSwipeRow enabled={ready&&focused&&mode==='Read'&&!contents&&!searchOpen} chapterKey={track.id+':'+pageIndex} onChapter={moveReadPage} style={{gap:16,minHeight:240,paddingVertical:22,maxWidth:wideText?720:580,width:'100%',alignSelf:'center',paddingHorizontal:readingTheme==='app'?4:18,backgroundColor:ink.background,borderRadius:readingTheme==='app'?0:16}}><ReadingPageTransition pageKey={track.id+':'+pageIndex} direction={pageDirection}><View style={{gap:16}}>{paragraphs.map((paragraph,i)=><Text selectable key={track.id+':'+i} style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',color:ink.text,fontSize:size,lineHeight:Math.round(size*1.65),fontWeight:'400',textAlign:'left',backgroundColor:highlight&&paragraph.toLocaleLowerCase().replace(/\s+/g,' ').includes(highlight.toLocaleLowerCase().replace(/\s+/g,' '))?ink.highlight:'transparent'}}>{paragraph}</Text>)}</View></ReadingPageTransition></ChapterSwipeRow>
   </>:<>
    <View style={{alignItems:'center',gap:10,paddingVertical:12}}><ActualBookCover cover={book.cover} width={Math.min(180,width*.42)}/><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:25,lineHeight:32,color:c.text,textAlign:'center'}}>{track.title}</Text><Text style={{fontSize:13,color:c.muted,textAlign:'center'}}>{source?'Recorded audiobook':'Device narration'}</Text></View>
    {link('Read this section',readListeningSection)}
    {source?<RecordedPlayer key={listenId+':'+playRequest} source={source} storageKey={'pm.book.recording.v3.'+owner+'.'+audioIdentity} autoPlay={autoPlay} onNext={nextAudio}/>:<View style={{gap:12,paddingVertical:8}}><NarrationControl key={listenId+':'+playRequest} text={track.text} active={focused&&mode==='Listen'} autoPlay={autoPlay} voiceProfile="book" progressKey={'pm.book.speech.v2.'+owner+'.'+audioIdentity} large label="Play section" onComplete={nextAudio}/></View>}

   </>}
   {!contents&&!searchOpen&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderTopWidth:1,borderColor:c.border}}>{mode==='Read'?<>{link('‹ Previous',()=>moveReadPage(-1),!canPrevious)}<Text style={{color:c.muted,fontSize:12}}>{pageIndex+1} / {pages.length}</Text>{link('Next ›',()=>moveReadPage(1),!canNext)}</>:<>{link('‹ Previous',()=>choose(list[index-1].id),index<=0)}{link('Next ›',()=>choose(list[index+1].id),index<0||index>=list.length-1)}</>}</View>}
  </>}
 </View>;
}
export function RecordedPlayer({source,storageKey,autoPlay=false,onNext,active=true,label='book'}:{source:number;storageKey:string;autoPlay?:boolean;onNext?:()=>void;active?:boolean;label?:string}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const player=useAudioPlayer(source,{updateInterval:500});const status=useAudioPlayerStatus(player);
 const [ready,setReady]=useState(false),[rate,setRate]=useState(1),[error,setError]=useState(''),[background,setBackground]=useState(false);
 const backgroundRef=useRef(false);backgroundRef.current=background;const lockScreen=useRef(false);
 const focusRef=useRef(focused&&active);focusRef.current=focused&&active;const playRef=useRef(autoPlay);playRef.current=autoPlay;
 const restoring=useRef(false),restored=useRef(false),completed=useRef(false),last=useRef(0),alive=useRef(true),seeking=useRef(false);
 const [sleep,setSleep]=useState(0);const sleepTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(sleepTimer.current)clearTimeout(sleepTimer.current)},[]);
 function cycleSleep(){const next=sleep===0?15:sleep===15?30:sleep===30?60:0;if(sleepTimer.current)clearTimeout(sleepTimer.current);sleepTimer.current=null;setSleep(next);if(next)sleepTimer.current=setTimeout(()=>{pause();sleepTimer.current=null;setSleep(0);},next*60000);}
 const time=status.currentTime||0,duration=status.duration||0;
 const latest=useRef({time,duration});latest.current={time,duration};
 const persist=useCallback((override?:number)=>{const v=latest.current;if(!restored.current||v.duration<=0||seeking.current)return;const t=override??v.time;if(!Number.isFinite(t))return;const saved=completed.current||t>=v.duration-.5?0:Math.max(0,t);void AsyncStorage.setItem(storageKey,String(saved)).catch(()=>{});},[storageKey]);
 const attempt=useRef(0);
 const pause=useCallback(()=>{attempt.current++;speechOwnership.release(pause);try{player.pause();if(lockScreen.current){player.setActiveForLockScreen(false);lockScreen.current=false;}}catch{}persist();},[player,persist]);
 const start=useCallback(async(restart=false)=>{const id=++attempt.current;try{speechOwnership.claim(pause);await Speech.stop();await setAudioModeAsync({playsInSilentMode:true,shouldPlayInBackground:backgroundRef.current,interruptionMode:'doNotMix'});if(!alive.current||id!==attempt.current||!speechOwnership.owns(pause)||!focusRef.current||AppState.currentState!=='active'){if(id===attempt.current)pause();return;}if(restart)await player.seekTo(0);if(!alive.current||id!==attempt.current||!speechOwnership.owns(pause)||!focusRef.current||AppState.currentState!=='active'){if(id===attempt.current)pause();return;}if(backgroundRef.current){player.setActiveForLockScreen(true,{title:label==='book'?'A House Not Made With Hands':'Sacred Scripture',artist:'Torn Veil Ministries',albumTitle:'Patristic Mystic'});lockScreen.current=true;}player.play();}catch{if(alive.current&&id===attempt.current){pause();setError('Unable to play recording.');}}},[player,pause,label]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;pause();};},[pause]);
 useEffect(()=>{if(!status.isLoaded||duration<=0||restoring.current||restored.current)return;restoring.current=true;void AsyncStorage.getItem(storageKey).then(async raw=>{if(!alive.current)return;const saved=Number(raw||0);if(Number.isFinite(saved)&&saved>0&&saved<duration-1)await player.seekTo(saved);}).catch(()=>{}).finally(()=>{restoring.current=false;if(alive.current){restored.current=true;last.current=Date.now();setReady(true);if(playRef.current&&focusRef.current&&AppState.currentState==='active')void start();}});},[status.isLoaded,duration]);
 useEffect(()=>{if(!focused||!active)pause();},[focused,active,pause]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active'&&!backgroundRef.current)pause();});return()=>sub.remove();},[pause]);
 useEffect(()=>{if(ready&&Date.now()-last.current>=5000){last.current=Date.now();persist();}},[time,ready]);
 useEffect(()=>{if(ready&&status.didJustFinish&&focusRef.current&&!completed.current){completed.current=true;const timed=!!sleepTimer.current;if(timed){clearTimeout(sleepTimer.current!);sleepTimer.current=null;setSleep(0);}pause();if(!timed&&AppState.currentState==='active')onNext?.();}},[status.didJustFinish,ready]);
 function toggle(){if(!ready||!focused||!active||AppState.currentState!=='active')return;if(status.playing||speechOwnership.owns(pause)){pause();return;}completed.current=false;setError('');void start(time>=duration-.5);}
 async function seek(delta:number){if(!ready||seeking.current)return;const target=Math.max(0,Math.min(duration,time+delta));if(!Number.isFinite(target))return;seeking.current=true;try{await player.seekTo(target);if(!alive.current)return;completed.current=false;latest.current={time:target,duration};last.current=Date.now();seeking.current=false;persist(target);}catch{if(alive.current)setError('Unable to seek.');}finally{seeking.current=false;}}
 const small=(label:string,fn:()=>void)=><Pressable accessibilityRole="button" disabled={!ready||!active||!focused} onPress={fn} style={{minHeight:44,minWidth:60,alignItems:'center',justifyContent:'center'}}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 return <View style={{gap:14,alignItems:'center'}}>
  <View style={{width:'100%',height:5,backgroundColor:c.border,borderRadius:3,overflow:'hidden'}}><View style={{width:(duration>0?Math.min(1,time/duration)*100:0)+'%',height:5,backgroundColor:c.gold}}/></View>
  <View style={{width:'100%',flexDirection:'row',justifyContent:'space-between'}}><Text style={{color:c.muted}}>{formatTime(time)}</Text><Text style={{color:c.muted}}>{formatTime(duration)}</Text></View>
  <View style={{flexDirection:'row',alignItems:'center',gap:24}}>{small('−15s',()=>seek(-15))}<Pressable accessibilityRole="button" accessibilityLabel={(status.playing?'Pause ':'Play ')+label} disabled={!ready||!active||!focused} onPress={toggle} style={{width:80,height:80,borderRadius:40,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:ready?1:.4}}><Svg width={36} height={36} viewBox="0 0 24 24"><Path d={status.playing?'M8 4H11V20H8Z M14 4H17V20H14Z':'M8 4L20 12L8 20Z'} fill={c.inverse}/></Svg></Pressable>{small('+15s',()=>seek(15))}</View>
  <View style={{flexDirection:'row',justifyContent:'center',gap:22}}>{small(rate+'×',()=>{const next=rate===1?.85:rate===.85?1.15:rate===1.15?1.25:rate===1.25?1.5:1;try{player.playbackRate=next;setRate(next)}catch{setError('Unable to change speed.')}})}{small(sleep?'Sleep '+sleep+'m':'Sleep timer',cycleSleep)}</View>
  {Platform.OS!=='web'&&<Pressable accessibilityRole="switch" accessibilityState={{checked:background}} onPress={()=>{pause();setBackground(v=>!v);}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600',textAlign:'center'}}>{background?'Lock Screen listening · On':'Lock Screen listening · Off'}</Text><Text style={{color:c.muted,textAlign:'center'}}>Optional recorded-track playback. Start playback after changing this setting. Stops at the end of this track in the background.</Text></Pressable>}
  <Text style={[d.type.supporting,{color:c.muted}]}>Recorded narration · AI voice when synthesized</Text>{!!(error||status.error)&&<Text style={{color:c.muted}}>{error||'Unable to load this recording.'}</Text>}
 </View>;
}
