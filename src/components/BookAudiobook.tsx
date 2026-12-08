import React,{useEffect,useMemo,useRef,useState,useCallback,useDeferredValue} from 'react';
import {View,Text,Pressable,Platform,ScrollView,AppState,Alert,useWindowDimensions,TextInput,BackHandler,Image} from 'react-native';
import {useIsFocused,useFocusEffect} from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import {readPickedJson} from '../services/read-picked-json';
import {useEdgeBack} from './EdgeBack';
import ChapterSwipeRow from './ChapterSwipeRow';
import PlaybackScrubber from './PlaybackScrubber';
import UnifiedLibrary from './UnifiedLibrary';
import {EpubFeaturedBook,useEpubEdition,type EpubLibraryState} from './EpubLibrary';
import PrintEditionReader from './PrintEditionReader';
import ReadingPageTransition from './ReadingPageTransition';
import {bookReadingPages,clampBookPage} from '../data/bookReadingPages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AudioModule,useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync,type AudioMetadata} from 'expo-audio';
import NativeBookPlaylist from './NativeBookPlaylist';
import {bookPlaybackQueue,bookRecordingKey,bookPlaybackRates,readBookPlaybackPreferences,type BookPlaybackPreferences} from '../data/bookPlaybackQueue';
import {useAuth} from '../auth/Auth';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import ActualBookCover,{deviceBookCoverKey,BookCoverImport} from './ActualBookCover';
import {PrivateLibraryImport} from './PrivateLibraryProvider';
import {bundledBook,bundledRecording,isCompleteBook,narrativeIds,privateDeviceBook,setPrivateDeviceBook} from '../data/bundledBook';
import {parseAudiobook,narrationStorageIdentity,type Audiobook} from '../data/audiobook';
import NarrationControl from './NarrationControl';
import {usePrivateBookRecordings} from './usePrivateBookRecordings';
import {orderedRecordedSections} from '../data/privateBookRecordings';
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
export default function BookAudiobook({study,request,onReaderJump,registerBack,onReadPosition}:{study:React.ReactNode;request?:Request;onReaderJump?:()=>void;registerBack?:RegisterBack;onReadPosition?:RegisterReadPosition}){
 const {session}=useAuth();return <BookShelf key={session?.user.id||'guest'} owner={session?.user.id||'guest'} study={study} request={request} onReaderJump={onReaderJump} registerBack={registerBack} onReadPosition={onReadPosition}/>;
}
function BookShelf({owner,study,request,onReaderJump,registerBack,onReadPosition}:{owner:string;study:React.ReactNode;request?:Request;onReaderJump?:()=>void;registerBack?:RegisterBack;onReadPosition?:RegisterReadPosition}){
 const {colors:c}=useAppearance();
 const epub=useEpubEdition();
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
 if(!book)return <View style={{gap:24}}><EpubFeaturedBook library={epub} owner={owner} onPrint={openPrint}/><View style={{gap:16,padding:18,alignItems:'center',maxWidth:540,width:'100%',alignSelf:'center',borderRadius:d.radius.hero,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}><Text style={[d.type.eyebrow,{color:c.gold}]}>TORN VEIL MINISTRIES</Text><Text style={[d.type.title,{color:c.text,textAlign:'center'}]}>A House Not Made With Hands</Text><Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>From Adam to Christ · Alberto Carlesimo</Text><Text style={[d.type.body,{color:c.muted,textAlign:'center'}]}>Read, listen and discover the life of God within us.</Text><ActualBookCover width={170}/><PrivateLibraryImport compact/><BookCoverImport/><Pressable accessibilityRole="button" onPress={openPrint} style={{minHeight:48,justifyContent:'center',paddingHorizontal:16,borderRadius:24,borderWidth:1,borderColor:c.gold}}><Text style={{color:c.gold,fontWeight:'600'}}>Original print edition · 294 pages ›</Text></Pressable><Pressable disabled={busy} accessibilityRole="button" onPress={()=>void install()} style={{minHeight:48,paddingHorizontal:24,justifyContent:'center',backgroundColor:c.gold,borderRadius:24}}><Text style={{color:c.inverse,fontWeight:'600'}}>{busy?'Opening book…':'Import complete book from Files'}</Text></Pressable>{!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}<Pressable accessibilityRole="button" onPress={()=>setShowStudy(true)} style={{minHeight:48,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Open chapter study guide ›</Text></Pressable><Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>The full book is not installed yet. Import your complete book JSON from Files, or install the complete library including TVT.</Text></View><UnifiedLibrary/></View>;
 return <CompleteBook key={revision} epub={epub} book={book} owner={owner} onReplace={()=>void install()} onOpenPrint={openPrint} replacing={busy} importNotice={notice} study={study} request={request} onReaderJump={onReaderJump} registerBack={registerBack} onReadPosition={onReadPosition}/>;
}
function CompleteBook({epub,book,owner,study,request,onReaderJump,registerBack,onReadPosition,onReplace,onOpenPrint,replacing,importNotice}:{epub:EpubLibraryState;book:Audiobook;owner:string;study:React.ReactNode;request?:Request;onReaderJump?:()=>void;registerBack?:RegisterBack;onReadPosition?:RegisterReadPosition;onReplace:()=>void;onOpenPrint:()=>void;replacing:boolean;importNotice:string}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const localAudio=usePrivateBookRecordings(book,owner);
 const ids=useMemo(()=>orderedRecordedSections(book.tracks,narrativeIds(book),localAudio.registeredIds),[book,localAudio.registeredIds]);const first=ids[0]||book.tracks[0].id;
 const [mode,setMode]=useState<Mode>(request?.mode||'Library'),[readId,setReadId]=useState(book.tracks[0].id),[listenId,setListenId]=useState(first),[ready,setReady]=useState(false),[contents,setContents]=useState(false),[size,setSize]=useState(19),[autoPlay,setAutoPlay]=useState(false),[playRequest,setPlayRequest]=useState(0);
 const [readPage,setReadPage]=useState(0),[readerSettings,setReaderSettings]=useState(false);const [continuousAudio,setContinuousAudio]=useState(true);const [audioPrefsReady,setAudioPrefsReady]=useState(false);const continuousKey='pm.book.continuous.v1.'+owner;const audioPrefWrites=useRef(Promise.resolve());
 const playbackKey='pm.book.playback.preferences.v1.'+encodeURIComponent(owner);
 const [playbackPreferences,setPlaybackPreferences]=useState(()=>readBookPlaybackPreferences(null));
 const playbackPrefsRef=useRef(playbackPreferences),playbackPrefWrites=useRef(Promise.resolve());
 const {background:backgroundListening,rate:listeningRate}=playbackPreferences;
 useEffect(()=>{
  let live=true;
  void Promise.allSettled([AsyncStorage.getItem(continuousKey),AsyncStorage.getItem(playbackKey)]).then(([continuous,playback])=>{
   if(!live)return;
   if(continuous.status==='fulfilled')setContinuousAudio(continuous.value!=='off');
   if(playback.status==='fulfilled'){
    const next=readBookPlaybackPreferences(playback.value);
    playbackPrefsRef.current=next;setPlaybackPreferences(next);
   }
   setAudioPrefsReady(true);
  });
  return()=>{live=false;};
 },[continuousKey,playbackKey]);
 function savePlaybackPreference(change:Partial<BookPlaybackPreferences>){
  if(!audioPrefsReady)return;
  const next={...playbackPrefsRef.current,...change};
  playbackPrefsRef.current=next;setPlaybackPreferences(next);
  playbackPrefWrites.current=playbackPrefWrites.current
   .then(()=>AsyncStorage.setItem(playbackKey,JSON.stringify(next)))
   .catch(()=>Alert.alert('Audiobook','Unable to save listening preferences.'));
 }
 function toggleContinuousAudio(){if(!audioPrefsReady)return;const next=!continuousAudio;setContinuousAudio(next);audioPrefWrites.current=audioPrefWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(continuousKey,next?'on':'off')).catch(()=>Alert.alert('Audiobook','Unable to save continuous listening preference.'));}
 const [pageDirection,setPageDirection]=useState<-1|0|1>(0),[quietReading,setQuietReading]=useState(false);const [listenOptions,setListenOptions]=useState(false);
 const [readingTheme,setReadingTheme]=useState<ReadingTheme>('app');
 const themeKey='pm.book.theme.v1.'+owner;const themeWrites=useRef(Promise.resolve());const [themeReady,setThemeReady]=useState(false);
 const ink=readingTheme==='app'?{background:c.background,text:c.text,accent:c.gold,muted:c.muted,highlight:c.raised}:readingPalettes[readingTheme];
 function chooseReadingTheme(next:ReadingTheme){if(!themeReady)return;setReadingTheme(next);themeWrites.current=themeWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(themeKey,next)).catch(()=>Alert.alert('Reading appearance','Could not save this reading theme.'));}
 useEffect(()=>{let active=true;AsyncStorage.getItem(themeKey).then(raw=>{if(active&&readingThemes.includes(raw as ReadingTheme))setReadingTheme(raw as ReadingTheme);}).catch(()=>{}).finally(()=>{if(active)setThemeReady(true);});return()=>{active=false};},[themeKey]);
 const pageKey='pm.book.page.v1.'+owner;
 const readKey='pm.book.reader.v2.'+owner,listenKey='pm.book.audio.v2.'+owner,marksKey='pm.book.marks.v1.'+owner;
 const [wideText,setWideText]=useState(false),[readingFont,setReadingFont]=useState<'serif'|'system'>('serif'),[spacing,setSpacing]=useState<1.45|1.65|1.85>(1.65);
 const [pageJump,setPageJump]=useState(false),[pageEntry,setPageEntry]=useState(''),[pageError,setPageError]=useState('');
 const typographyKey='pm.book.typography.v1.'+owner;const typographyWrites=useRef(Promise.resolve());const [typographyReady,setTypographyReady]=useState(false);
 useEffect(()=>{let live=true;void AsyncStorage.getItem(typographyKey).then(raw=>{if(!live||!raw)return;const saved=JSON.parse(raw);setWideText(saved.wide===true);setReadingFont(saved.font==='system'?'system':'serif');setSpacing(saved.spacing===1.45||saved.spacing===1.85?saved.spacing:1.65);}).catch(()=>{}).finally(()=>{if(live)setTypographyReady(true);});return()=>{live=false;};},[typographyKey]);
 function saveTypography(wide:boolean,font:'serif'|'system',lineSpacing:1.45|1.65|1.85){if(!typographyReady)return;setWideText(wide);setReadingFont(font);setSpacing(lineSpacing);typographyWrites.current=typographyWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(typographyKey,JSON.stringify({wide,font,spacing:lineSpacing}))).catch(()=>Alert.alert('Reading appearance','Could not save typography preferences.'));}
const [savedOnly,setSavedOnly]=useState(false);const [searchOpen,setSearchOpen]=useState(false),[query,setQuery]=useState(''),[highlight,setHighlight]=useState('');
 const sizeKey='pm.book.size.v1.'+owner;const sizeWrites=useRef(Promise.resolve());const sizeRef=useRef(size);const deferredQuery=useDeferredValue(query),searchPending=searchOpen&&query!==deferredQuery;const hits=useMemo(()=>searchOpen?findBookSections(book.tracks,deferredQuery):[],[book,deferredQuery,searchOpen]);
 function adjustSize(delta:number){if(!ready)return;const next=Math.min(31,Math.max(15,sizeRef.current+delta));sizeRef.current=next;setSize(next);sizeWrites.current=sizeWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(sizeKey,String(next))).catch(()=>Alert.alert('Reading appearance','Could not save text size.'));}
 function openSearch(){setQuietReading(false);setReaderSettings(false);setPageJump(false);setQuery('');setHighlight('');setMode('Read');setContents(false);setSavedOnly(false);setSearchOpen(true);setAutoPlay(false);onReaderJump?.();}
 function readResult(id:string){if(!searchPending)choose(id,false,deferredQuery.trim());}const [marks,setMarks]=useState<string[]>([]);const [marksReady,setMarksReady]=useState(false);const markLock=useRef(false);const {width,fontScale}=useWindowDimensions();const [shelfWidth,setShelfWidth]=useState(0),[librarySettings,setLibrarySettings]=useState(false),[shelfTab,setShelfTab]=useState<'featured'|'ancient'>('featured'),[studyTools,setStudyTools]=useState(false);const wideShelf=shelfWidth>=590&&fontScale<=1.2;const stackedReader=width<360||fontScale>=1.4;const listeningCoverWidth=Math.min(224,width*.48);
 useEffect(()=>{let active=true;AsyncStorage.getItem(marksKey).then(raw=>{if(active){const v=raw?JSON.parse(raw):[];setMarks(Array.isArray(v)?v.filter(id=>typeof id==='string'&&book.tracks.some(t=>t.id===id)):[]);setMarksReady(true)}}).catch(()=>{});return()=>{active=false}},[marksKey,book]);
 async function toggleMark(id:string){if(!marksReady||markLock.current)return;markLock.current=true;const next=marks.includes(id)?marks.filter(x=>x!==id):[...marks,id];try{await AsyncStorage.setItem(marksKey,JSON.stringify(next));setMarks(next)}catch{Alert.alert('Bookmark','Unable to save bookmark.')}finally{markLock.current=false;}}
 const handled=useRef<number|null>(null);const listenWrites=useRef(Promise.resolve());const selectionEpoch=useRef(0);
 function restartListeningRun(){setPlayRequest(++selectionEpoch.current);}
 function saveListeningSection(id:string){setListenId(id);listenWrites.current=listenWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(listenKey,id)).catch(()=>{});}
 function selectListeningSection(id:string){saveListeningSection(id);restartListeningRun();}
 useEffect(()=>{let active=true;Promise.all([readKey,listenKey,sizeKey,pageKey].map(key=>AsyncStorage.getItem(key).catch(()=>null))).then(([r,l,s,p])=>{if(!active)return;if(r&&book.tracks.some(t=>t.id===r))setReadId(r);try{const saved=p?JSON.parse(p):null;if(saved?.edition===book.edition&&book.tracks.some(t=>t.id===saved.id)){setReadId(saved.id);setReadPage(clampBookPage(saved.page,bookReadingPages(book.tracks.find(t=>t.id===saved.id)!.text).length));}}catch{}if(l&&book.tracks.some(t=>t.id===l))setListenId(l);const n=Number(s);if(Number.isFinite(n)&&n>=15&&n<=31){sizeRef.current=n;setSize(n);}}).catch(()=>{}).finally(()=>{if(active)setReady(true)});return()=>{active=false};},[]);
 useEffect(()=>{
  if(!ready||!focused||!request||handled.current===request.id)return;
  if(request.mode==='Listen'&&!localAudio.ready)return;
  handled.current=request.id;
  setPageJump(false);setReaderSettings(false);setQuietReading(request.mode==='Read');setPageDirection(0);
  onReaderJump?.();setMode(request.mode);
  if(request.mode==='Library')setShelfTab('featured');
  if(request.mode==='Listen'){
   const sectionAvailable=!!request.trackId&&ids.includes(request.trackId);
   if(request.trackId&&sectionAvailable)selectListeningSection(request.trackId);
   const shouldPlay=!!request.play&&(!request.trackId||sectionAvailable);
   setAutoPlay(shouldPlay);
   if(shouldPlay&&!sectionAvailable)restartListeningRun();
  }else{
   if(request.trackId&&book.tracks.some(t=>t.id===request.trackId))saveReadPage(request.trackId,0);
   setAutoPlay(false);
  }
  setContents(false);setSearchOpen(false);setHighlight('');
 },[request,ready,focused,localAudio.ready,ids]);
 const currentId=mode==='Listen'?listenId:readId;
 const track=book.tracks.find(t=>t.id===currentId)||book.tracks[0];
 const list=mode==='Listen'?ids.map(id=>book.tracks.find(t=>t.id===id)).filter((t):t is Audiobook['tracks'][number]=>!!t):book.tracks;
 const index=list.findIndex(t=>t.id===currentId);
 const pages=useMemo(()=>mode==='Read'?bookReadingPages(track.text):[''],[mode,track]);
 const pageIndex=clampBookPage(readPage,pages.length);
 const progress=useMemo(()=>{const i=book.tracks.findIndex(t=>t.id===readId);if(i<0)return 0;const total=book.tracks.reduce((sum,t)=>sum+t.text.length,0);const prior=book.tracks.slice(0,i).reduce((sum,t)=>sum+t.text.length,0);const current=bookReadingPages(book.tracks[i].text).slice(0,Math.max(0,readPage)).reduce((sum,p)=>sum+p.length,0);return total?Math.min(100,Math.floor((prior+current)/total*100)):0;},[book,readId,readPage]);
 const paragraphs=useMemo(()=>mode==='Read'?pages[pageIndex].split(/\n\s*\n/).filter(p=>p.trim()):[],[mode,pages,pageIndex]);
 React.useLayoutEffect(()=>{if(!ready||!focused||mode!=='Read'||contents||searchOpen||!onReadPosition)return;return onReadPosition(encodeURIComponent(book.edition)+'.'+track.id+'.'+track.text.length+'.'+size+'.'+Math.round(width)+'.'+String(wideText)+'.'+readingFont+'.'+spacing+'.'+readingTheme+'.'+String(quietReading)+'.'+fontScale+'.page-'+pageIndex);},[ready,focused,mode,contents,searchOpen,onReadPosition,book.edition,track.id,track.text.length,size,width,wideText,readingFont,spacing,readingTheme,quietReading,fontScale,pageIndex]);
 const audioIdentity=useMemo(()=>mode==='Listen'?narrationStorageIdentity(book.edition,track):'',[mode,book.edition,track]);
 useFocusEffect(useCallback(()=>()=>{setAutoPlay(false);},[]));
 const localSource=localAudio.sources[listenId];
 const source=localSource??(track.id===listenId?bundledRecording(book,track):undefined);
 const artworkUrl=epub.installed?.coverUri;
 const playbackArtwork=artworkUrl?.startsWith('file://')?artworkUrl:undefined;
 const recordedMetadata={title:track.title,artist:'Alberto Carlesimo',albumTitle:book.title,artworkUrl:playbackArtwork};
 const nativeQueueAvailable=(Platform.OS==='ios'||Platform.OS==='android')&&typeof AudioModule.AudioPlaylist==='function';
 const nativeQueue=useMemo(()=>mode==='Listen'&&nativeQueueAvailable&&localAudio.ready?bookPlaybackQueue(ids,listenId,id=>{
  const section=book.tracks.find(item=>item.id===id);
  if(!section)return undefined;
  const imported=localAudio.sources[id];
  const recording=imported??bundledRecording(book,section);
  if(recording===undefined)return undefined;
  return {id,title:section.title,source:recording,storageKey:bookRecordingKey(owner,narrationStorageIdentity(book.edition,section),imported)};
 }):[],[mode,nativeQueueAvailable,localAudio.ready,localAudio.sources,ids,listenId,book,owner]);
 const [deviceNarrationId,setDeviceNarrationId]=useState<string|null>(null);
 const deviceNarrationAllowed=deviceNarrationId===listenId&&localAudio.ready&&source===undefined;
 useEffect(()=>{setDeviceNarrationId(null);},[listenId,mode]);
 useEffect(()=>{if(ready&&localAudio.ready&&!localAudio.inventoryFailed&&!ids.includes(listenId)&&ids.length)saveListeningSection(ids[0]);},[ready,localAudio.ready,localAudio.inventoryFailed,ids,listenId]);

 const pageWrites=useRef(Promise.resolve());
 function saveReadPage(id:string,page:number){setReadId(id);setReadPage(page);const snapshot=JSON.stringify({edition:book.edition,id,page});pageWrites.current=pageWrites.current.catch(()=>{}).then(()=>AsyncStorage.multiSet([[readKey,id],[pageKey,snapshot]])).catch(()=>{});}
 function choose(id:string,play=false,match='',page=0,direction:-1|0|1=0){setPageJump(false);setPageError('');setPageDirection(direction);onReaderJump?.();setSearchOpen(false);setContents(false);setHighlight(match);setAutoPlay(play);if(mode==='Listen'){selectListeningSection(id);}else{const target=book.tracks.find(t=>t.id===id);if(!target)return;const targetPages=bookReadingPages(target.text);const hit=match?targetPages.findIndex(p=>p.toLocaleLowerCase().replace(/\s+/g,' ').includes(match.toLocaleLowerCase().replace(/\s+/g,' '))):-1;saveReadPage(id,clampBookPage(hit>=0?hit:page,targetPages.length));}}
 function moveReadPage(direction:-1|1){if(!ready||!focused||mode!=='Read'||contents||searchOpen||pageJump)return;const next=pageIndex+direction;if(next>=0&&next<pages.length){setPageDirection(direction);onReaderJump?.();setHighlight('');saveReadPage(track.id,next);return;}const target=list[index+direction];if(target)choose(target.id,false,'',direction<0?bookReadingPages(target.text).length-1:0,direction);}
 const canPrevious=pageIndex>0||index>0,canNext=pageIndex<pages.length-1||index<list.length-1;
 function jumpToReadingPage(){const raw=pageEntry.trim(),n=Number(raw);if(!/^\d+$/.test(raw)||!Number.isSafeInteger(n)||n<1||n>pages.length){setPageError('Enter a reading page from 1 to '+pages.length+'.');return;}choose(track.id,false,'',n-1);}
 function switchReading(next:Mode){setPageJump(false);setReaderSettings(false);setPageDirection(0);setQuietReading(next==='Read');setListenOptions(false);setMode(next);setContents(false);setSearchOpen(false);setHighlight('');setAutoPlay(false);onReaderJump?.();}
 function backToLibrary(){setPageJump(false);setReaderSettings(false);setQuietReading(false);setPageDirection(0);setMode('Library');setAutoPlay(false);setContents(false);setSearchOpen(false);setHighlight('');onReaderJump?.();}
 function goBack(){if(pageJump){setPageJump(false);return;}if(readerSettings&&mode==='Read'){setReaderSettings(false);return;}if(quietReading){setQuietReading(false);return;}if(searchOpen){setSearchOpen(false);setHighlight('');}else if(contents)setContents(false);else backToLibrary();}
 const edgeBack=useEdgeBack(!registerBack&&focused&&mode!=='Library',goBack);
 useEffect(()=>{if(!registerBack||!focused||mode==='Library')return;registerBack(goBack);return()=>registerBack(null);},[registerBack,focused,mode,searchOpen,contents,quietReading,pageJump,readerSettings]);
 useEffect(()=>{if(!focused||mode==='Library')return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{goBack();return true;});return()=>sub.remove();},[focused,mode,searchOpen,contents,quietReading,pageJump,readerSettings]);
 function listenToCurrentSection(){if(!ids.includes(readId))return;selectListeningSection(readId);switchReading('Listen');}
 function readListeningSection(){const section=book.tracks.find(t=>t.id===listenId);if(!section)return;if(readId!==section.id)saveReadPage(section.id,0);switchReading('Read');}
 function nextAudio(){if(!continuousAudio){setAutoPlay(false);return;}const i=ids.indexOf(listenId);if(i>=0&&i+1<ids.length){const n=ids[i+1];saveListeningSection(n);setAutoPlay(true);}else setAutoPlay(false);}
 const link=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={fn} style={{minHeight:44,paddingHorizontal:10,justifyContent:'center',opacity:disabled?.35:1}}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 return <View {...edgeBack} style={{gap:12,maxWidth:720,width:'100%',alignSelf:'center'}}>
  {quietReading&&mode==='Read'?<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text numberOfLines={1} style={{flex:1,color:c.muted,fontSize:12}}>{book.title}</Text>{link('‹ Library',backToLibrary)}{link('Tools',()=>setQuietReading(false))}</View>:mode==='Library'?<View style={{gap:26}} onLayout={e=>setShelfWidth(e.nativeEvent.layout.width)}>
   <View style={{gap:7,paddingTop:6}}><Text style={[d.type.eyebrow,{color:c.gold}]}>PATRISTIC MYSTIC</Text><Text accessibilityRole="header" style={[d.type.display,{color:c.text}]}>Library</Text><Text style={[d.type.supporting,{color:c.muted}]}>Scripture, the Fathers, and the life of union with God.</Text></View>
   <View style={{flexDirection:'row',padding:4,gap:4,borderRadius:16,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}>{(['featured','ancient'] as const).map(t=><Pressable key={t} accessibilityRole="tab" accessibilityState={{selected:shelfTab===t}} onPress={()=>setShelfTab(t)} style={{flex:1,minHeight:44,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:shelfTab===t?c.gold:'transparent'}}><Text style={{color:shelfTab===t?c.inverse:c.text,fontWeight:'600',fontSize:14}}>{t==='featured'?'My book':'Ancient writings'}</Text></Pressable>)}</View>
   {shelfTab==='featured'?<>
   <EpubFeaturedBook library={epub} owner={owner} legacyCover={book.cover} onReadText={()=>switchReading('Read')} onListen={()=>{switchReading('Listen');restartListeningRun();}} onPrint={onOpenPrint}/>
   <View style={{gap:6,padding:12,borderRadius:14,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}><Text style={{color:c.text,fontWeight:'600'}}>Your private audiobook</Text><Text style={{color:c.muted,fontSize:12}}>{localAudio.ready?Object.keys(localAudio.sources).length+' imported recordings available':'Checking saved recordings…'}. Choose your prepared audiobook ZIP or named MP3 files. Imported recordings stay on this device.</Text>{localAudio.ready&&localAudio.registeredIds.length>Object.keys(localAudio.sources).length&&<Text style={{color:c.muted}}>Some saved files are unavailable. Recheck before replacing them from Files.</Text>}{localAudio.ready&&link('Recheck recordings',localAudio.recheck,localAudio.busy)}{link(localAudio.busy?'Importing recordings…':'Import audiobook ZIP or MP3 files',()=>void localAudio.install(),!localAudio.ready||localAudio.busy)}{!!localAudio.notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:12}}>{localAudio.notice}</Text>}</View>
   <View style={{gap:13}}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:studyTools}} onPress={()=>setStudyTools(v=>!v)} style={{minHeight:48,paddingHorizontal:14,borderRadius:14,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={[d.type.eyebrow,{color:c.gold}]}>TEXT EDITION & STUDY TOOLS</Text><Text style={{color:c.gold,fontSize:18}}>{studyTools?'−':'+'}</Text></Pressable>
    {studyTools&&<>
    <Text style={[d.type.supporting,{color:c.muted}]}>Alberto Carlesimo · {book.edition}</Text>
    <Pressable accessibilityRole="button" disabled={!ready} onPress={()=>switchReading('Read')} style={({pressed})=>({padding:17,borderRadius:18,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,gap:10,opacity:!ready?.5:pressed?.8:1})}>
     <View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={{flex:1,gap:4}}><Text style={[d.type.supporting,{color:c.muted}]}>Resume the separate text edition</Text><Text style={[d.type.section,{color:c.text}]}>{book.tracks.find(t=>t.id===readId)?.title||'Open book'}</Text></View><Text style={{fontSize:24,color:c.gold}}>›</Text></View>
     <View accessible accessibilityLabel={progress+' percent through the manuscript'} style={{gap:6}}><View style={{height:5,borderRadius:4,backgroundColor:c.raised,overflow:'hidden'}}><View style={{height:5,backgroundColor:c.gold,width:`${progress}%`}}/></View><Text style={{color:c.muted,fontSize:12}}>{progress}% through the manuscript</Text></View>
    </Pressable>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>
     {([{label:'Contents',detail:book.tracks.length+' sections',icon:'M5 4H19V20H5Z M8 8H16 M8 12H16 M8 16H14',open:()=>{switchReading('Read');setSavedOnly(false);setContents(true);}},
     {label:'Bookmarks',detail:marks.length+' saved sections',icon:'M6 3H18V21L12 17L6 21Z',open:()=>{switchReading('Read');setSavedOnly(true);setContents(true);}},
     {label:'Search book',detail:'Find a word or passage',icon:'M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3 M15 15L21 21',open:openSearch},
     {label:'Study guide',detail:'Chapter reflections',icon:'M4 5L12 7L20 5V19L12 21L4 19Z M12 7V21',open:()=>switchReading('Study')}]).map(action=><Pressable key={action.label} accessibilityRole="button" disabled={!ready} onPress={action.open} style={({pressed})=>({flexBasis:wideShelf?'48%':'46%',flexGrow:1,minWidth:fontScale>1.3?180:128,minHeight:100,gap:7,padding:13,borderRadius:17,borderWidth:1,borderColor:c.border,backgroundColor:c.quiet,opacity:!ready?.5:pressed?.76:1})}><Svg width={23} height={23} viewBox="0 0 24 24"><Path d={action.icon} fill="none" stroke={c.gold} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round"/></Svg><Text style={{color:c.text,fontWeight:'600',fontSize:15}}>{action.label}</Text><Text style={{color:c.muted,fontSize:12,lineHeight:17}}>{action.detail}</Text></Pressable>)}
    </View>
    </>}
   </View>
   </>:<UnifiedLibrary/>}
   <View style={{borderTopWidth:1,borderColor:c.border,paddingTop:8,gap:8}}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded:librarySettings}} onPress={()=>setLibrarySettings(v=>!v)} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:c.muted,fontSize:14,fontWeight:'600'}}>Library settings</Text><Text style={{color:c.gold,fontSize:18}}>{librarySettings?'−':'+'}</Text></Pressable>
    {librarySettings&&<View style={{gap:6,padding:12,borderRadius:14,backgroundColor:c.panel}}><Text style={{fontSize:12,color:c.muted}}>Manage your private editions and artwork.</Text><BookCoverImport/>{link(replacing?'Verifying edition…':'Replace book edition from Files',onReplace,replacing)}{link('Original print edition · 294 pages',onOpenPrint)}</View>}
    {!!importNotice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:13}}>{importNotice}</Text>}
   </View>
  </View>:<View style={{gap:4,paddingBottom:8,borderBottomWidth:1,borderColor:c.border}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}>{link('‹ Library',backToLibrary)}<View style={{flexDirection:'row',flexWrap:'wrap'}}>{mode!=='Read'&&link('Read',()=>switchReading('Read'))}{mode!=='Listen'&&link('Listen',()=>switchReading('Listen'))}{mode!=='Study'&&link('Study',()=>switchReading('Study'))}</View></View><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:20,lineHeight:26,color:c.text,textAlign:'center'}}>{book.title}</Text><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Alberto Carlesimo · {mode==='Read'?'Reader':mode==='Listen'?'Audiobook':'Study guide'}</Text></View>}
  {!ready?<Text style={{color:c.muted}}>Restoring your place…</Text>:mode==='Library'?null:mode==='Study'?study:<>
   {!quietReading&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:c.border}}>{link(contents?'Close contents':'Contents',()=>{setPageJump(false);setReaderSettings(false);setSavedOnly(false);setSearchOpen(false);setContents(v=>!v);})}<Text style={[d.type.supporting,{color:c.muted}]}>{mode==='Read'?'Section ':''}{Math.max(0,index+1)} of {list.length}</Text>{mode==='Read'&&link(marks.includes(readId)?'Saved ✓':'Bookmark',()=>void toggleMark(readId),!marksReady)}</View>}
   {searchOpen?<View style={{gap:12}}><Text style={[d.type.section,{color:c.text}]}>Find in the book</Text><TextInput accessibilityLabel="Search the complete manuscript" placeholder="Search a word or phrase" placeholderTextColor={c.muted} value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} returnKeyType="search" maxLength={160} style={{backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:16,minHeight:48,padding:14,color:c.text,fontSize:16}}/><Text style={[d.type.supporting,{color:c.muted}]}>{query.trim().length<2?'Enter at least two characters.':searchPending?'Searching manuscript…':hits.length+' matching sections'}</Text>{!searchPending&&hits.map(hit=><Pressable key={hit.id} accessibilityRole="button" onPress={()=>readResult(hit.id)} style={{paddingVertical:14,borderBottomWidth:1,borderColor:c.border,gap:6}}><Text style={[d.type.headline,{color:c.gold}]}>{hit.title} ›</Text><Text style={[d.type.body,{color:c.text}]}>{hit.excerpt}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{hit.count?hit.count+' text matches':'Title match'} · Open section</Text></Pressable>)}{link('Close search',()=>{setSearchOpen(false);onReaderJump?.();})}</View>:contents?<View>{savedOnly&&marks.length===0&&<Text style={{color:c.muted,paddingVertical:14}}>No saved sections yet.</Text>}{list.filter(t=>!savedOnly||marks.includes(t.id)).map(t=><Pressable key={t.id} accessibilityRole="button" accessibilityState={{selected:t.id===currentId}} onPress={()=>choose(t.id)} style={{paddingVertical:14,borderBottomWidth:1,borderColor:c.border,minHeight:48}}><Text style={[d.type.body,{color:t.id===currentId?c.gold:c.text}]}>{t.title}{marks.includes(t.id)?' · Saved':''}{t.id===currentId?'  ✓':''}</Text></Pressable>)}</View>:mode==='Read'?<>
    {!quietReading&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap'}}>{link('Find',openSearch)}{link('Focus',()=>{setPageJump(false);setReaderSettings(false);setQuietReading(true);})}{link(readerSettings?'Close settings':'Aa',()=>{setPageJump(false);setReaderSettings(v=>!v);},!typographyReady)}{ids.includes(readId)&&link('Listen to section',listenToCurrentSection)}</View>}
    {!quietReading&&readerSettings&&<View style={{gap:12,padding:14,borderRadius:18,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}><Text style={[d.type.eyebrow,{color:c.gold}]}>READING APPEARANCE</Text><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center'}}>{link('A−',()=>adjustSize(-2),size<=15)}<Text style={{color:c.muted}}>{size} pt</Text>{link('A+',()=>adjustSize(2),size>=31)}{link(wideText?'Narrow':'Wide',()=>saveTypography(!wideText,readingFont,spacing))}</View><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{readingThemes.map(theme=><Pressable key={theme} accessibilityRole="button" accessibilityState={{selected:readingTheme===theme}} onPress={()=>chooseReadingTheme(theme)} style={{minHeight:44,flexGrow:1,paddingHorizontal:12,justifyContent:'center',alignItems:'center',borderRadius:14,borderWidth:readingTheme===theme?2:1,borderColor:readingTheme===theme?c.gold:c.border,backgroundColor:theme==='app'?c.panel:readingPalettes[theme].background}}><Text style={{color:theme==='app'?c.text:readingPalettes[theme].text,fontWeight:'600'}}>{readingThemeLabels[theme]}</Text></Pressable>)}</View><Text style={{color:c.muted,fontSize:13}}>Typeface</Text><View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{(['serif','system'] as const).map(font=><Pressable key={font} accessibilityRole="button" accessibilityState={{selected:readingFont===font}} onPress={()=>saveTypography(wideText,font,spacing)} style={{flexGrow:1,flexBasis:stackedReader?'100%':'45%',minHeight:44,borderRadius:10,justifyContent:'center',alignItems:'center',backgroundColor:readingFont===font?c.gold:c.quiet}}><Text style={{color:readingFont===font?c.inverse:c.text,fontFamily:font==='serif'?(Platform.OS==='ios'?'Georgia':'serif'):undefined}}>{font==='serif'?'Classic serif':'Modern'}</Text></Pressable>)}</View><Text style={{color:c.muted,fontSize:13}}>Line spacing</Text><View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{([1.45,1.65,1.85] as const).map((n,i)=><Pressable key={n} accessibilityRole="button" accessibilityState={{selected:spacing===n}} onPress={()=>saveTypography(wideText,readingFont,n)} style={{flexGrow:1,flexBasis:stackedReader?'100%':'28%',minHeight:44,borderRadius:10,justifyContent:'center',alignItems:'center',backgroundColor:spacing===n?c.gold:c.quiet}}><Text style={{color:spacing===n?c.inverse:c.text}}>{['Compact','Classic','Airy'][i]}</Text></Pressable>)}</View></View>}
    <View style={{gap:7,paddingVertical:pageIndex===0?16:4,alignItems:'center'}}><Text style={[d.type.eyebrow,{color:c.gold}]}>{track.id.startsWith('chapter-')?'CHAPTER '+track.id.slice(8):'A HOUSE NOT MADE WITH HANDS'}</Text><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:pageIndex===0?28:17,lineHeight:pageIndex===0?36:24,color:c.text,textAlign:'center'}}>{track.title}</Text>{pageIndex===0&&<View style={{width:48,height:1,backgroundColor:c.gold,marginVertical:4}}/>}<Pressable accessibilityRole="button" accessibilityLabel="Jump to a reading page" onPress={()=>{setPageEntry(String(pageIndex+1));setPageError('');setReaderSettings(false);setPageJump(v=>!v);}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Reading page {pageIndex+1} of {pages.length} · Jump to page</Text></Pressable>{pageJump&&<View style={{width:'100%',gap:6,padding:12,borderWidth:1,borderColor:c.border,borderRadius:14,backgroundColor:c.panel}}><Text style={{color:c.text}}>Go to a page within this section</Text><View style={{flexDirection:'row',gap:8,alignItems:'center'}}><TextInput accessibilityLabel="Reading page number" value={pageEntry} onChangeText={setPageEntry} keyboardType="number-pad" maxLength={5} onSubmitEditing={jumpToReadingPage} style={{flex:1,minHeight:44,borderWidth:1,borderColor:c.border,borderRadius:10,padding:10,color:c.text}}/>{link('Go',jumpToReadingPage)}{link('Cancel',()=>setPageJump(false))}</View>{!!pageError&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{pageError}</Text>}</View>}</View>
    {!!highlight&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={[d.type.supporting,{color:c.muted,flex:1}]}>Showing matching paragraphs: {highlight}</Text>{link('Clear',()=>setHighlight(''))}</View>}
    <ChapterSwipeRow enabled={ready&&focused&&mode==='Read'&&!contents&&!searchOpen&&!pageJump} chapterKey={track.id+':'+pageIndex} onChapter={moveReadPage} style={{gap:16,minHeight:240,paddingVertical:22,maxWidth:wideText?720:580,width:'100%',alignSelf:'center',paddingHorizontal:readingTheme==='app'?8:22,backgroundColor:ink.background,borderRadius:readingTheme==='app'?0:8,borderWidth:readingTheme==='app'?0:1,borderColor:readingTheme==='night'?'#3E493B':'#CDBB96'}}><ReadingPageTransition pageKey={track.id+':'+pageIndex} direction={pageDirection}><View style={{gap:Math.round(size*.85)}}>{paragraphs.map((paragraph,i)=><Text selectable key={track.id+':'+i} style={{fontFamily:readingFont==='serif'?(Platform.OS==='ios'?'Georgia':'serif'):undefined,color:ink.text,fontSize:size,lineHeight:Math.round(size*spacing),fontWeight:'400',textAlign:'left',backgroundColor:highlight&&paragraph.toLocaleLowerCase().replace(/\s+/g,' ').includes(highlight.toLocaleLowerCase().replace(/\s+/g,' '))?ink.highlight:'transparent'}}>{paragraph}</Text>)}</View><View style={{alignItems:'center',paddingTop:24,gap:6}}><View style={{width:32,height:1,backgroundColor:ink.accent}}/><Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',color:ink.muted,fontSize:12}}>{pageIndex+1}</Text></View></ReadingPageTransition></ChapterSwipeRow>
    <View style={{gap:7,paddingVertical:8}}><View accessible accessibilityRole="progressbar" accessibilityValue={{min:0,max:pages.length,now:pageIndex+1}} style={{height:4,borderRadius:3,backgroundColor:c.raised,overflow:'hidden'}}><View style={{height:4,backgroundColor:c.gold,width:((pageIndex+1)/pages.length*100)+'%'}}/></View><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Swipe left or right to turn · {progress}% through the manuscript</Text></View>
   </>:<>
    <View style={{alignItems:'center',gap:16,paddingVertical:24,paddingHorizontal:16,borderRadius:24,borderCurve:'continuous',backgroundColor:c.hero,borderWidth:0,borderColor:c.heroLine}}>
     <Text style={[d.type.eyebrow,{color:'#F4CB70',textAlign:'center'}]}>NOW LISTENING · {Math.max(1,index+1)} / {list.length}</Text>
     <View style={{borderRadius:6,backgroundColor:'#30271D',shadowColor:'#000',shadowOpacity:.38,shadowRadius:16,shadowOffset:{width:0,height:8},elevation:4}}>{epub.installed?<Image accessibilityLabel="Original EPUB cover" source={{uri:epub.installed.coverUri}} resizeMode="contain" style={{width:listeningCoverWidth,aspectRatio:1600/2319,borderRadius:5}}/>:<ActualBookCover cover={book.cover} width={listeningCoverWidth}/>}</View>
     <View style={{alignItems:'center',gap:6,width:'100%'}}><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:25,lineHeight:33,color:c.onHero,textAlign:'center'}}>{track.title}</Text><Text style={{fontSize:14,color:'#D1C4A8',textAlign:'center'}}>Alberto Carlesimo</Text><Text style={{fontSize:12,color:'#E5C78C',textAlign:'center'}}>{localSource?'Imported audiobook · private copy':source!==undefined?'Recorded audiobook':!localAudio.ready?'Checking recordings…':deviceNarrationAllowed?'Device narration · optional':'Recording unavailable'}</Text></View>
    </View>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}>{link('Read this section',readListeningSection)}{link(listenOptions?'Hide options':'Listening options',()=>setListenOptions(v=>!v))}</View>{listenOptions&&<View style={{gap:8}}><Pressable accessibilityRole="switch" accessibilityState={{checked:continuousAudio,disabled:!audioPrefsReady}} disabled={!audioPrefsReady} onPress={toggleContinuousAudio} style={{minHeight:44,justifyContent:'center',paddingHorizontal:10}}><Text style={{color:c.gold,fontWeight:'600'}}>Auto-next {continuousAudio?'on':'off'}</Text></Pressable></View>}
    {source===undefined&&!localAudio.ready?<Text accessibilityLiveRegion="polite" style={{color:c.muted,textAlign:'center'}}>Checking saved recordings…</Text>:nativeQueue.length>0&&audioPrefsReady?<NativeBookPlaylist key={playRequest} tracks={nativeQueue} metadata={recordedMetadata} active={focused&&mode==='Listen'} autoPlay={autoPlay} continuous={continuousAudio} background={backgroundListening} onBackgroundChange={background=>savePlaybackPreference({background})} rate={listeningRate} onRateChange={rate=>savePlaybackPreference({rate})} onTrackChange={id=>{if(selectionEpoch.current===playRequest)saveListeningSection(id);}} onAutoPlayHandled={()=>setAutoPlay(false)}/>:source!==undefined&&(!audioPrefsReady||(nativeQueueAvailable&&!localAudio.ready))?<Text accessibilityLiveRegion="polite" style={{color:c.muted,textAlign:'center'}}>Checking listening preferences…</Text>:source!==undefined?<RecordedPlayer key={listenId+':'+playRequest+':'+String(source)} source={source} metadata={recordedMetadata} storageKey={bookRecordingKey(owner,audioIdentity,localSource)} active={focused&&mode==='Listen'} autoPlay={autoPlay} onNext={nextAudio} backgroundListening={backgroundListening} onBackgroundListeningChange={background=>savePlaybackPreference({background})} listeningRate={listeningRate} onListeningRateChange={rate=>savePlaybackPreference({rate})}/>:deviceNarrationAllowed?<View style={{gap:12,paddingVertical:8}}><NarrationControl key={listenId+':'+playRequest} text={track.text} active={focused&&mode==='Listen'} autoPlay={false} voiceProfile="book" progressKey={'pm.book.speech.v2.'+owner+'.'+audioIdentity} large label="Play section" onComplete={()=>setAutoPlay(false)}/>{link('Return to recorded audiobook',()=>setDeviceNarrationId(null))}</View>:<View style={{gap:8,alignItems:'center'}}><Text style={{color:c.muted,textAlign:'center'}}>The original recording for this section is not available. You can read the section instead.</Text>{link('Recheck recordings',localAudio.recheck,localAudio.busy)}{link('Read this section',readListeningSection)}{link('Use device narration instead',()=>{setAutoPlay(false);setDeviceNarrationId(listenId);})}</View>}

   </>}
   {!contents&&!searchOpen&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',borderTopWidth:1,borderColor:c.border}}>{mode==='Read'?<>{link('‹ Previous',()=>moveReadPage(-1),!canPrevious||pageJump)}<Text style={{color:c.muted,fontSize:12}}>{pageIndex+1} / {pages.length}</Text>{link('Next ›',()=>moveReadPage(1),!canNext||pageJump)}</>:<>{link('‹ Previous',()=>choose(list[index-1].id),index<=0)}{link('Next ›',()=>choose(list[index+1].id),index<0||index>=list.length-1)}</>}</View>}
  </>}
 </View>;
}
export function RecordedPlayer({source,storageKey,metadata,autoPlay=false,onNext,active=true,label='book',backgroundListening,onBackgroundListeningChange,listeningRate,onListeningRateChange}:{source:number|string;storageKey:string;metadata?:AudioMetadata;autoPlay?:boolean;onNext?:()=>void;active?:boolean;label?:string;backgroundListening?:boolean;onBackgroundListeningChange?:(enabled:boolean)=>void;listeningRate?:number;onListeningRateChange?:(rate:number)=>void}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const player=useAudioPlayer(source,{updateInterval:500});const status=useAudioPlayerStatus(player);
 const [ready,setReady]=useState(false),[rate,setRate]=useState(listeningRate??1),[error,setError]=useState(''),[background,setBackground]=useState(false);
 const effectiveBackground=backgroundListening??background;
 const rateRef=useRef(listeningRate??1);
 function changeRate(){const rates=bookPlaybackRates;const next=rates[(rates.indexOf(rateRef.current)+1)%rates.length];try{player.setPlaybackRate(next,'high');rateRef.current=next;setRate(next);onListeningRateChange?.(next);setError('');}catch{setError('Playback speed could not be changed on this device.');}}
 const backgroundRef=useRef(false);backgroundRef.current=effectiveBackground;const lockScreen=useRef(false);
 const focusRef=useRef(focused&&active);focusRef.current=focused&&active;const playRef=useRef(autoPlay);playRef.current=autoPlay;
 const restoring=useRef(false),restored=useRef(false),completed=useRef(false),last=useRef(0),alive=useRef(true),seeking=useRef(false);
 const [sleep,setSleep]=useState(0);const sleepTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(sleepTimer.current)clearTimeout(sleepTimer.current)},[]);
 function cycleSleep(){const next=sleep===0?15:sleep===15?30:sleep===30?60:0;if(sleepTimer.current)clearTimeout(sleepTimer.current);sleepTimer.current=null;setSleep(next);if(next)sleepTimer.current=setTimeout(()=>{pause();sleepTimer.current=null;setSleep(0);},next*60000);}
 const time=status.currentTime||0,duration=status.duration||0;
 const latest=useRef({time,duration});latest.current={time,duration};
 const recordingWrites=useRef(Promise.resolve());
 const persist=useCallback((override?:number)=>{const v=latest.current;if(!restored.current||v.duration<=0||seeking.current)return;const t=override??v.time;if(!Number.isFinite(t))return;const saved=completed.current||t>=v.duration-.5?0:Math.max(0,t);recordingWrites.current=recordingWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(storageKey,String(saved))).catch(()=>{if(alive.current)setError('Listening position could not be saved.');});},[storageKey]);
 const attempt=useRef(0),starting=useRef(false);
 const pause=useCallback(()=>{attempt.current++;starting.current=false;speechOwnership.release(pause);try{player.pause();if(lockScreen.current){player.setActiveForLockScreen(false);lockScreen.current=false;}}catch{}persist();},[player,persist]);
 const start=useCallback(async(restart=false)=>{const id=++attempt.current;starting.current=true;try{speechOwnership.claim(pause);await Speech.stop();await setAudioModeAsync({playsInSilentMode:true,shouldPlayInBackground:backgroundRef.current,interruptionMode:'doNotMix'});if(!alive.current||id!==attempt.current||!speechOwnership.owns(pause)||!focusRef.current||AppState.currentState!=='active'){if(id===attempt.current)pause();return;}if(restart)await player.seekTo(0);if(!alive.current||id!==attempt.current||!speechOwnership.owns(pause)||!focusRef.current||AppState.currentState!=='active'){if(id===attempt.current)pause();return;}if(backgroundRef.current){player.setActiveForLockScreen(true,metadata??{title:label==='book'?'A House Not Made With Hands':'Sacred Scripture',artist:'Torn Veil Ministries',albumTitle:'Patristic Mystic'});lockScreen.current=true;}player.play();try{player.setPlaybackRate(rateRef.current,'high');}catch{if(alive.current)setError('Playback speed could not be applied on this device.');}}catch{if(alive.current&&id===attempt.current){pause();setError('Unable to play recording.');}}finally{if(id===attempt.current)starting.current=false;}},[player,pause,label,metadata]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;pause();};},[pause]);
 useEffect(()=>{if(!status.isLoaded||duration<=0||restoring.current||restored.current)return;restoring.current=true;void AsyncStorage.getItem(storageKey).then(async raw=>{if(!alive.current)return;const saved=Number(raw||0);if(Number.isFinite(saved)&&saved>0&&saved<duration-1){await player.seekTo(saved);if(alive.current)latest.current={time:saved,duration};}}).catch(()=>{}).finally(()=>{restoring.current=false;if(alive.current){restored.current=true;last.current=Date.now();setReady(true);if(playRef.current&&focusRef.current&&AppState.currentState==='active')void start();}});},[status.isLoaded,duration]);
 useEffect(()=>{if(!focused||!active)pause();},[focused,active,pause]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active'&&!backgroundRef.current)pause();});return()=>sub.remove();},[pause]);
 useEffect(()=>{if(ready&&Date.now()-last.current>=5000){last.current=Date.now();persist();}},[time,ready]);
 useEffect(()=>{if(ready&&status.didJustFinish&&focusRef.current&&!completed.current){completed.current=true;const timed=!!sleepTimer.current;if(timed){clearTimeout(sleepTimer.current!);sleepTimer.current=null;setSleep(0);}pause();if(!timed&&AppState.currentState==='active')onNext?.();}},[status.didJustFinish,ready]);
 function toggle(){if(!ready||!focused||!active||AppState.currentState!=='active')return;if(status.playing||starting.current){pause();return;}completed.current=false;setError('');void start(time>=duration-.5);}
 const [pendingSeek,setPendingSeek]=useState<number|null>(null);
 const seekDisplayTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(seekDisplayTimer.current)clearTimeout(seekDisplayTimer.current);},[]);
 useEffect(()=>{if(pendingSeek!==null&&!seeking.current&&Math.abs(time-pendingSeek)<=1){if(seekDisplayTimer.current)clearTimeout(seekDisplayTimer.current);seekDisplayTimer.current=null;setPendingSeek(null);}},[time,pendingSeek]);
 async function seekToTime(seconds:number){if(!ready||!focused||!active||seeking.current)return;const target=Math.max(0,Math.min(duration,seconds));if(!Number.isFinite(target))return;seeking.current=true;if(seekDisplayTimer.current)clearTimeout(seekDisplayTimer.current);setPendingSeek(target);try{await player.seekTo(target);if(!alive.current)return;completed.current=false;latest.current={time:target,duration};last.current=Date.now();seeking.current=false;persist(target);seekDisplayTimer.current=setTimeout(()=>{seekDisplayTimer.current=null;if(alive.current)setPendingSeek(null);},1800);}catch{if(alive.current){setPendingSeek(null);setError('Unable to seek.');}}finally{seeking.current=false;}}
 function seek(delta:number){void seekToTime(time+delta);}
 const small=(label:string,fn:()=>void)=><Pressable accessibilityRole="button" disabled={!ready||!active||!focused} onPress={fn} style={{minHeight:44,minWidth:60,alignItems:'center',justifyContent:'center'}}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 return <View style={{gap:14,alignItems:'center'}}>
  <PlaybackScrubber enabled={ready&&focused&&active} duration={duration} time={pendingSeek??time} onSeek={seekToTime}/>
  <View style={{flexDirection:'row',alignItems:'center',gap:24}}>{small('−15s',()=>seek(-15))}<Pressable accessibilityRole="button" accessibilityLabel={(status.playing?'Pause ':'Play ')+label} disabled={!ready||!active||!focused} onPress={toggle} style={{width:80,height:80,borderRadius:40,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:ready?1:.4}}><Svg width={36} height={36} viewBox="0 0 24 24"><Path d={status.playing?'M8 4H11V20H8Z M14 4H17V20H14Z':'M8 4L20 12L8 20Z'} fill={c.inverse}/></Svg></Pressable>{small('+15s',()=>seek(15))}</View>
  <View style={{flexDirection:'row',justifyContent:'center',gap:22}}>{small(rate+'×',changeRate)}{small(sleep?'Sleep '+sleep+'m':'Sleep timer',cycleSleep)}</View>
  {Platform.OS!=='web'&&<Pressable accessibilityRole="switch" accessibilityState={{checked:effectiveBackground}} onPress={()=>{pause();if(onBackgroundListeningChange)onBackgroundListeningChange(!effectiveBackground);else setBackground(v=>!v);}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600',textAlign:'center'}}>{effectiveBackground?'Lock Screen listening · On':'Lock Screen listening · Off'}</Text><Text style={{color:c.muted,textAlign:'center'}}>Optional recorded-track playback. Start playback after changing this setting. Stops at the end of this track in the background.</Text></Pressable>}
  <Text style={[d.type.supporting,{color:c.muted}]}>Recorded audio · playback speed adjustable</Text>{!!(error||status.error)&&<Text style={{color:c.muted}}>{error||'Unable to load this recording.'}</Text>}
 </View>;
}
