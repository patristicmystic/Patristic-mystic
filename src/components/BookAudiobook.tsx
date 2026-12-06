import React,{useEffect,useMemo,useRef,useState,useCallback,useDeferredValue} from 'react';
import {View,Text,Pressable,Platform,ScrollView,AppState,Alert,useWindowDimensions,TextInput,BackHandler} from 'react-native';
import {useIsFocused,useFocusEffect} from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import {File,Paths} from 'expo-file-system';
import {readPickedJson} from '../services/read-picked-json';
import {useEdgeBack} from './EdgeBack';
import ChapterSwipeRow from './ChapterSwipeRow';
import UnifiedLibrary from './UnifiedLibrary';
import {bookReadingPages,clampBookPage} from '../data/bookReadingPages';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync} from 'expo-audio';
import {useAuth} from '../auth/Auth';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import ActualBookCover,{deviceBookCoverKey} from './ActualBookCover';
import {PrivateLibraryImport} from './PrivateLibraryProvider';
import {bundledBook,bookAudio,isCompleteBook,narrativeIds,privateDeviceBook,setPrivateDeviceBook} from '../data/bundledBook';
import {parseAudiobook,type Audiobook} from '../data/audiobook';
import NarrationControl from './NarrationControl';
import * as Speech from 'expo-speech';
import {speechOwnership} from '../services/speechOwnership';
import {findBookSections} from '../data/bookSearch';
import Svg,{Path} from 'react-native-svg';

type Mode='Library'|'Read'|'Listen'|'Study';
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
 const installing=useRef(false);
 const focused=useIsFocused();const back=useEdgeBack(!registerBack&&focused&&!book&&showStudy,()=>setShowStudy(false));
 useEffect(()=>{if(!registerBack||book||!showStudy||!focused)return;registerBack(()=>setShowStudy(false));return()=>registerBack(null);},[registerBack,book,showStudy,focused]);
 const deviceFile=()=>new File(Paths.document,'pm-complete-book-v2.json');
 const sharedKey='pm.audiobook.device.text.v2';
 function complete(raw:string){const parsed=parseAudiobook(raw);if(!isCompleteBook(parsed))throw Error('Select the complete 19-chapter manuscript JSON, not a PDF, EPUB, ZIP or study guide.');return parsed;}
 async function saveDeviceBook(parsed:Audiobook){const target=deviceFile();const staged=new File(Paths.document,'pm-complete-book-v2.pending.json');const backup=new File(Paths.document,'pm-complete-book-v2.backup.json');staged.create({overwrite:true});staged.write(JSON.stringify(parsed));const verified=parseAudiobook(await staged.text());if(!isCompleteBook(verified))throw Error('The saved book could not be verified.');if(target.exists){if(backup.exists)backup.delete();target.move(backup);}try{staged.move(deviceFile());}catch(e){if(backup.exists&&!deviceFile().exists)backup.move(deviceFile());throw e;}return verified;}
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
   let saved=false;
   try{await saveDeviceBook(parsed);saved=true;}catch{
    try{await AsyncStorage.setItem(sharedKey,JSON.stringify(parsed));const raw=await AsyncStorage.getItem(sharedKey);if(!raw)throw Error('Missing saved copy');complete(raw);saved=true;}catch{}
   }
   setPrivateDeviceBook(parsed);setBook(parsed);
   if(parsed.cover)void AsyncStorage.setItem(deviceBookCoverKey,parsed.cover).catch(()=>{});
   if(!saved)Alert.alert('Book opened','The complete manuscript is available in this session, but could not be saved to this device. Keep the JSON in Files to reopen it if necessary.');
  }catch(e){setNotice(e instanceof Error?e.message:'Unable to open book package.');}
  finally{installing.current=false;setBusy(false);}
 }
 if(!book&&showStudy)return <View {...back} style={{gap:16}}><Pressable accessibilityRole="button" onPress={()=>setShowStudy(false)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>‹ Back to book library</Text></Pressable>{study}</View>;
 if(!book)return <View style={{gap:24}}><View style={{gap:16,padding:18,alignItems:'center',maxWidth:540,width:'100%',alignSelf:'center',borderRadius:d.radius.hero,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}><Text style={[d.type.eyebrow,{color:c.gold}]}>TORN VEIL MINISTRIES</Text><Text style={[d.type.title,{color:c.text,textAlign:'center'}]}>A House Not Made With Hands</Text><Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>From Adam to Christ · Alberto Carlesimo</Text><Text style={[d.type.body,{color:c.muted,textAlign:'center'}]}>Read, listen and discover the life of God within us.</Text><PrivateLibraryImport compact/><Pressable disabled={busy} accessibilityRole="button" onPress={()=>void install()} style={{minHeight:48,paddingHorizontal:24,justifyContent:'center',backgroundColor:c.gold,borderRadius:24}}><Text style={{color:c.inverse,fontWeight:'600'}}>{busy?'Opening book…':'Import complete book from Files'}</Text></Pressable>{!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}<Pressable accessibilityRole="button" onPress={()=>setShowStudy(true)} style={{minHeight:48,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Open chapter study guide ›</Text></Pressable><Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>The full book is not installed yet. Import your complete book JSON from Files, or install the complete library including TVT.</Text></View><UnifiedLibrary/></View>;
 return <CompleteBook book={book} owner={owner} study={study} request={request} onReaderJump={onReaderJump} registerBack={registerBack} onReadPosition={onReadPosition}/>;
}
function CompleteBook({book,owner,study,request,onReaderJump,registerBack,onReadPosition}:{book:Audiobook;owner:string;study:React.ReactNode;request?:Request;onReaderJump?:()=>void;registerBack?:RegisterBack;onReadPosition?:RegisterReadPosition}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const ids=useMemo(()=>narrativeIds(book),[book]);const first=ids[0]||book.tracks[0].id;
 const [mode,setMode]=useState<Mode>(request?.mode||'Library'),[readId,setReadId]=useState(book.tracks[0].id),[listenId,setListenId]=useState(first),[ready,setReady]=useState(false),[contents,setContents]=useState(false),[size,setSize]=useState(19),[autoPlay,setAutoPlay]=useState(false),[playRequest,setPlayRequest]=useState(0);
 const [readPage,setReadPage]=useState(0),[readerSettings,setReaderSettings]=useState(false);
 const pageKey='pm.book.page.v1.'+owner;
 const readKey='pm.book.reader.v2.'+owner,listenKey='pm.book.audio.v2.'+owner,marksKey='pm.book.marks.v1.'+owner;
 const [wideText,setWideText]=useState(false);const [savedOnly,setSavedOnly]=useState(false);const [searchOpen,setSearchOpen]=useState(false),[query,setQuery]=useState(''),[highlight,setHighlight]=useState('');
 const sizeKey='pm.book.size.v1.'+owner;const deferredQuery=useDeferredValue(query),searchPending=searchOpen&&query!==deferredQuery;const hits=useMemo(()=>searchOpen?findBookSections(book.tracks,deferredQuery):[],[book,deferredQuery,searchOpen]);
 function adjustSize(delta:number){const next=Math.min(31,Math.max(15,size+delta));setSize(next);void AsyncStorage.setItem(sizeKey,String(next)).catch(()=>{});}
 function openSearch(){setQuery('');setHighlight('');setMode('Read');setContents(false);setSavedOnly(false);setSearchOpen(true);setAutoPlay(false);onReaderJump?.();}
 function readResult(id:string){if(!searchPending)choose(id,false,deferredQuery.trim());}const [marks,setMarks]=useState<string[]>([]);const [marksReady,setMarksReady]=useState(false);const markLock=useRef(false);const {width}=useWindowDimensions();
 useEffect(()=>{let active=true;AsyncStorage.getItem(marksKey).then(raw=>{if(active){const v=raw?JSON.parse(raw):[];setMarks(Array.isArray(v)?v.filter(id=>typeof id==='string'&&book.tracks.some(t=>t.id===id)):[]);setMarksReady(true)}}).catch(()=>{});return()=>{active=false}},[marksKey,book]);
 async function toggleMark(id:string){if(!marksReady||markLock.current)return;markLock.current=true;const next=marks.includes(id)?marks.filter(x=>x!==id):[...marks,id];try{await AsyncStorage.setItem(marksKey,JSON.stringify(next));setMarks(next)}catch{Alert.alert('Bookmark','Unable to save bookmark.')}finally{markLock.current=false;}}
 const handled=useRef<number|null>(null);
 useEffect(()=>{let active=true;Promise.all([AsyncStorage.getItem(readKey),AsyncStorage.getItem(listenKey),AsyncStorage.getItem(sizeKey),AsyncStorage.getItem(pageKey)]).then(([r,l,s,p])=>{if(!active)return;if(r&&book.tracks.some(t=>t.id===r))setReadId(r);try{const saved=p?JSON.parse(p):null;if(saved?.edition===book.edition&&book.tracks.some(t=>t.id===saved.id)){setReadId(saved.id);setReadPage(clampBookPage(saved.page,bookReadingPages(book.tracks.find(t=>t.id===saved.id)!.text).length));}}catch{}if(l&&ids.includes(l))setListenId(l);const n=Number(s);if(Number.isFinite(n)&&n>=15&&n<=31)setSize(n);}).catch(()=>{}).finally(()=>{if(active)setReady(true)});return()=>{active=false};},[]);
 useEffect(()=>{if(!ready||!focused||!request||handled.current===request.id)return;handled.current=request.id;onReaderJump?.();setMode(request.mode);if(request.trackId&&book.tracks.some(t=>t.id===request.trackId)){if(request.mode==='Listen'&&ids.includes(request.trackId)){setListenId(request.trackId);void AsyncStorage.setItem(listenKey,request.trackId).catch(()=>{});}else{saveReadPage(request.trackId,0);}}setContents(false);setSearchOpen(false);setHighlight('');if(request.mode==='Listen'&&request.play){setAutoPlay(true);setPlayRequest(v=>v+1);}else setAutoPlay(false);},[request,ready,focused]);
 const currentId=mode==='Listen'?listenId:readId;
 const track=book.tracks.find(t=>t.id===currentId)||book.tracks[0];
 const list=mode==='Listen'?ids.map(id=>book.tracks.find(t=>t.id===id)).filter((t):t is Audiobook['tracks'][number]=>!!t):book.tracks;
 const index=list.findIndex(t=>t.id===currentId);
 const pages=useMemo(()=>mode==='Read'?bookReadingPages(track.text):[''],[mode,track]);
 const pageIndex=clampBookPage(readPage,pages.length);
 const paragraphs=useMemo(()=>mode==='Read'?pages[pageIndex].split(/\n\s*\n/).filter(p=>p.trim()):[],[mode,pages,pageIndex]);
 React.useLayoutEffect(()=>{if(!ready||!focused||mode!=='Read'||contents||searchOpen||!onReadPosition)return;return onReadPosition(encodeURIComponent(book.edition)+'.'+track.id+'.'+track.text.length+'.'+size+'.'+Math.round(width)+'.'+String(wideText)+'.page-'+pageIndex);},[ready,focused,mode,contents,searchOpen,onReadPosition,book.edition,track.id,track.text.length,size,width,wideText,pageIndex]);
 const recordings=book===bundledBook?bookAudio:{};
 useFocusEffect(useCallback(()=>()=>{setAutoPlay(false);},[]));
 const source=recordings[listenId];

 function saveReadPage(id:string,page:number){setReadId(id);setReadPage(page);void AsyncStorage.setItem(readKey,id).catch(()=>{});void AsyncStorage.setItem(pageKey,JSON.stringify({edition:book.edition,id,page})).catch(()=>{});}
 function choose(id:string,play=false,match='',page=0){onReaderJump?.();setSearchOpen(false);setContents(false);setHighlight(match);setAutoPlay(play);if(mode==='Listen'){setListenId(id);void AsyncStorage.setItem(listenKey,id).catch(()=>{});}else{const target=book.tracks.find(t=>t.id===id);if(!target)return;const targetPages=bookReadingPages(target.text);const hit=match?targetPages.findIndex(p=>p.toLocaleLowerCase().replace(/\s+/g,' ').includes(match.toLocaleLowerCase().replace(/\s+/g,' '))):-1;saveReadPage(id,clampBookPage(hit>=0?hit:page,targetPages.length));}}
 function moveReadPage(direction:-1|1){if(!ready||!focused||mode!=='Read'||contents||searchOpen)return;const next=pageIndex+direction;if(next>=0&&next<pages.length){onReaderJump?.();setHighlight('');saveReadPage(track.id,next);return;}const target=list[index+direction];if(target)choose(target.id,false,'',direction<0?bookReadingPages(target.text).length-1:0);}
 const canPrevious=pageIndex>0||index>0,canNext=pageIndex<pages.length-1||index<list.length-1;
 function switchReading(next:Mode){setMode(next);setContents(false);setSearchOpen(false);setHighlight('');setAutoPlay(false);onReaderJump?.();}
 function backToLibrary(){setMode('Library');setAutoPlay(false);setContents(false);setSearchOpen(false);setHighlight('');onReaderJump?.();}
 function goBack(){if(searchOpen){setSearchOpen(false);setHighlight('');}else if(contents)setContents(false);else backToLibrary();}
 const edgeBack=useEdgeBack(!registerBack&&focused&&mode!=='Library',goBack);
 useEffect(()=>{if(!registerBack||!focused||mode==='Library')return;registerBack(goBack);return()=>registerBack(null);},[registerBack,focused,mode,searchOpen,contents]);
 useEffect(()=>{if(!focused||mode==='Library')return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{goBack();return true;});return()=>sub.remove();},[focused,mode,searchOpen,contents]);
 function nextAudio(){const i=ids.indexOf(listenId);if(i>=0&&i+1<ids.length){const n=ids[i+1];setListenId(n);void AsyncStorage.setItem(listenKey,n).catch(()=>{});setAutoPlay(true);}else setAutoPlay(false);}
 const link=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} onPress={fn} style={{minHeight:44,paddingHorizontal:10,justifyContent:'center',opacity:disabled?.35:1}}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 return <View {...edgeBack} style={{gap:12,maxWidth:720,width:'100%',alignSelf:'center'}}>
  {mode==='Library'?<View style={{gap:24}}><Text style={[d.type.eyebrow,{color:c.gold}]}>YOUR LIBRARY</Text><View style={{alignItems:'center',gap:12,padding:20,borderRadius:26,borderWidth:1,borderColor:c.border,backgroundColor:c.panel}}><Text style={[d.type.eyebrow,{color:c.gold}]}>FEATURED BOOK</Text>
   {book.cover?<ActualBookCover cover={book.cover} width={Math.min(230,width*.52)}/>:<View accessible={false} style={{width:Math.min(192,width*.48),aspectRatio:.72,backgroundColor:'#282E23',borderWidth:1,borderColor:'#AC8D4B',borderLeftWidth:8,borderRadius:7,alignItems:'center',justifyContent:'center',padding:14,gap:14}}><Text style={{color:'#D7B971',fontSize:12,letterSpacing:2,textAlign:'center'}}>TORN VEIL</Text><Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:21,lineHeight:28,color:'#F0DFC0',textAlign:'center'}}>{book.title}</Text><Text style={{color:'#D7B971',fontSize:12,textAlign:'center'}}>ALBERTO CARLESIMO</Text></View>}
   <Text style={[d.type.title,{color:c.text,textAlign:'center',maxWidth:460}]}>{book.title}</Text>
   <Text style={[d.type.headline,{color:c.gold}]}>From Adam to Christ</Text><Text style={[d.type.supporting,{color:c.muted}]}>Alberto Carlesimo · {book.edition}</Text><Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>19 chapters · Read or listen offline</Text>
   <View style={{flexDirection:'row',gap:12,width:'100%',maxWidth:450,marginTop:12}}>
    {(['Read','Listen'] as const).map(m=><Pressable key={m} accessibilityRole="button" disabled={!ready} onPress={()=>{setMode(m);setAutoPlay(false);if(m==='Listen')setPlayRequest(v=>v+1);onReaderJump?.();}} style={{flex:1,minHeight:52,borderRadius:26,borderWidth:1,borderColor:c.gold,backgroundColor:m==='Read'?c.gold:'transparent',alignItems:'center',justifyContent:'center'}}><Text style={[d.type.headline,{color:m==='Read'?c.inverse:c.gold}]}>{m==='Read'?'Continue reading':'Listen'}</Text></Pressable>)}
   </View>
   <View style={{width:'100%',borderTopWidth:1,borderColor:c.border,marginTop:12,paddingTop:10}}><Text style={[d.type.eyebrow,{color:c.gold}]}>CONTINUE READING</Text>{link(book.tracks.find(t=>t.id===readId)?.title||'Open book',()=>{setMode('Read');onReaderJump?.();})}{link('Contents · '+book.tracks.length+' sections',()=>{setMode('Read');setSavedOnly(false);setContents(true);onReaderJump?.();})}{link('Saved sections · '+marks.length,()=>{setMode('Read');setSavedOnly(true);setContents(true);onReaderJump?.();})}{link('Search the complete book',openSearch)}{link('Chapter study guide',()=>{setMode('Study');onReaderJump?.();})}</View>
  </View><UnifiedLibrary/></View>:<View style={{gap:4,paddingBottom:8,borderBottomWidth:1,borderColor:c.border}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap'}}>{link('‹ Library',backToLibrary)}<View style={{flexDirection:'row',flexWrap:'wrap'}}>{mode!=='Read'&&link('Read',()=>switchReading('Read'))}{mode!=='Listen'&&link('Listen',()=>switchReading('Listen'))}{mode!=='Study'&&link('Study',()=>switchReading('Study'))}</View></View><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:20,lineHeight:26,color:c.text,textAlign:'center'}}>{book.title}</Text><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Alberto Carlesimo · {mode==='Read'?'Reader':mode==='Listen'?'Audiobook':'Study guide'}</Text></View>}
  {!ready?<Text style={{color:c.muted}}>Restoring your place…</Text>:mode==='Library'?null:mode==='Study'?study:<>
   <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:c.border}}>{link(contents?'Close contents':'Contents',()=>{setSavedOnly(false);setSearchOpen(false);setContents(v=>!v);})}<Text style={[d.type.supporting,{color:c.muted}]}>{mode==='Read'?'Section ':''}{Math.max(0,index+1)} of {list.length}</Text>{mode==='Read'&&link(marks.includes(readId)?'Saved ✓':'Bookmark',()=>void toggleMark(readId),!marksReady)}</View>
   {searchOpen?<View style={{gap:12}}><Text style={[d.type.section,{color:c.text}]}>Find in the book</Text><TextInput accessibilityLabel="Search the complete manuscript" placeholder="Search a word or phrase" placeholderTextColor={c.muted} value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} returnKeyType="search" maxLength={160} style={{backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:16,minHeight:48,padding:14,color:c.text,fontSize:16}}/><Text style={[d.type.supporting,{color:c.muted}]}>{query.trim().length<2?'Enter at least two characters.':searchPending?'Searching manuscript…':hits.length+' matching sections'}</Text>{!searchPending&&hits.map(hit=><Pressable key={hit.id} accessibilityRole="button" onPress={()=>readResult(hit.id)} style={{paddingVertical:14,borderBottomWidth:1,borderColor:c.border,gap:6}}><Text style={[d.type.headline,{color:c.gold}]}>{hit.title} ›</Text><Text style={[d.type.body,{color:c.text}]}>{hit.excerpt}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{hit.count?hit.count+' text matches':'Title match'} · Open section</Text></Pressable>)}{link('Close search',()=>{setSearchOpen(false);onReaderJump?.();})}</View>:contents?<View>{savedOnly&&marks.length===0&&<Text style={{color:c.muted,paddingVertical:14}}>No saved sections yet.</Text>}{list.filter(t=>!savedOnly||marks.includes(t.id)).map(t=><Pressable key={t.id} accessibilityRole="button" accessibilityState={{selected:t.id===currentId}} onPress={()=>choose(t.id)} style={{paddingVertical:14,borderBottomWidth:1,borderColor:c.border,minHeight:48}}><Text style={[d.type.body,{color:t.id===currentId?c.gold:c.text}]}>{t.title}{marks.includes(t.id)?' · Saved':''}{t.id===currentId?'  ✓':''}</Text></Pressable>)}</View>:mode==='Read'?<>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>{link('Find',openSearch)}{link(readerSettings?'Close settings':'Aa',()=>setReaderSettings(v=>!v))}</View>
    {readerSettings&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>{link('A−',()=>adjustSize(-2),size<=15)}<Text style={{color:c.muted}}>{size} pt</Text>{link('A+',()=>adjustSize(2),size>=31)}{link(wideText?'Narrow':'Wide',()=>setWideText(v=>!v))}</View>}
    <View style={{gap:5,paddingBottom:6}}><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:25,lineHeight:32,color:c.gold,textAlign:'center'}}>{track.title}</Text><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Reading page {pageIndex+1} of {pages.length} · Swipe to turn</Text></View>
    {!!highlight&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={[d.type.supporting,{color:c.muted,flex:1}]}>Showing matching paragraphs: {highlight}</Text>{link('Clear',()=>setHighlight(''))}</View>}
    <ChapterSwipeRow enabled={ready&&focused&&mode==='Read'&&!contents&&!searchOpen} chapterKey={track.id+':'+pageIndex} onChapter={moveReadPage} style={{gap:16,minHeight:240,paddingBottom:16,maxWidth:wideText?720:580,width:'100%',alignSelf:'center',paddingHorizontal:4}}>{paragraphs.map((paragraph,i)=><Text selectable key={track.id+':'+i} style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',color:c.text,fontSize:size,lineHeight:Math.round(size*1.65),fontWeight:'400',textAlign:'left',backgroundColor:highlight&&paragraph.toLocaleLowerCase().replace(/\s+/g,' ').includes(highlight.toLocaleLowerCase().replace(/\s+/g,' '))?c.raised:'transparent'}}>{paragraph}</Text>)}</ChapterSwipeRow>
   </>:<>
    <View style={{alignItems:'center',gap:10,paddingVertical:12}}><ActualBookCover cover={book.cover} width={Math.min(180,width*.42)}/><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:25,lineHeight:32,color:c.text,textAlign:'center'}}>{track.title}</Text><Text style={{fontSize:13,color:c.muted,textAlign:'center'}}>{source?'Recorded audiobook':'Device narration'}</Text></View>
    {source?<RecordedPlayer key={listenId+':'+playRequest} source={source} storageKey={'pm.book.recording.v2.'+owner+'.'+listenId} autoPlay={autoPlay} onNext={nextAudio}/>:<View style={{gap:12,paddingVertical:8}}><NarrationControl key={listenId+':'+playRequest} text={track.text} active={focused&&mode==='Listen'} autoPlay={autoPlay} voiceProfile="book" progressKey={'pm.book.speech.v1.'+owner+'.'+listenId} large label="Play section" onComplete={nextAudio}/></View>}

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
