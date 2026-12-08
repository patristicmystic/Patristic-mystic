import readingPlans from '../data/readingPlans.json';
import ReadingPlans from '../components/ReadingPlans';
import {searchScripture} from '../data/scriptureSearch';
import {searchEditionText} from '../data/editionTextSearch';
import {PrivateLibraryImport} from '../components/PrivateLibraryProvider';
import NarrationControl from '../components/NarrationControl';
import {RecordedPlayer} from '../components/BookAudiobook';
import {tvtAudio} from '../data/generated/tvtAudio';
import {bibleBookName,resolveBook,isNewTestament,sameBook,canonicalBook,ntCrossReference,findBook} from '../data/scriptureBooks';
import {BrandSignature} from '../components/BrandIdentity';
import BiblePassagePicker from '../components/BiblePassagePicker';
import ChapterSwipeRow from '../components/ChapterSwipeRow';
import QuoteCard from '../components/QuoteCard';
import GreekStudyVerse from '../components/GreekStudyVerse';
import {Platform as ReadingPlatform,Text as NativeText,Pressable as NativePressable,View as NativeView} from 'react-native';
import TVTStudio from './TVTStudio';
import AsyncStorage from '@react-native-async-storage/async-storage';

import React,{useState,useRef,useEffect,useMemo} from 'react';
import {useIsFocused} from '@react-navigation/native';
import {useEdgeBack} from '../components/EdgeBack';
import {canPopTab,popTab} from '../navigation/tabBack';
import {api,useAuth} from '../auth/Auth';
import {View,Text,TextInput,Pressable} from '@theme/Appearance';
import {useWindowDimensions,Linking,Alert,Share,Modal,ScrollView,KeyboardAvoidingView,Platform,AccessibilityInfo,BackHandler} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import SacredDivider from '../components/SacredDivider';
import {Page,S} from './MinistryScreens';
import {scriptureCorpus as library,preferredNT,hasTVT,TVT,tvtDetail,nasbCredit,usesImportedTVT} from '../data/scriptureCorpus';
const metadata=(ed:string)=>library[ed]||{};

const scoped=(name:string,owner:string)=>name+'.v2.'+owner;
const highlightColors=[{name:'Gold',ink:'#F4CB70',dark:'#4A3A20',light:'#F4DFAB'},{name:'Emerald',ink:'#8DD3A8',dark:'#284536',light:'#D4EAD7'},{name:'Rose',ink:'#F0A5B6',dark:'#512B3C',light:'#F5D6DF'},{name:'Amber',ink:'#F2A46B',dark:'#503321',light:'#F8DFC9'},{name:'Lapis',ink:'#9ABFE9',dark:'#263B54',light:'#D5E6F8'},{name:'Porphyry',ink:'#C6A6E3',dark:'#403052',light:'#E8DAF3'}];
type VerseAnnotation={highlight?:boolean;highlightColor?:string;note?:string};
type VerseRef={edition:string;book:string;chapter:string;number:string;text:string};
const title=bibleBookName;

export default function BibleLibraryScreen(props:any){
 const {session}=useAuth();
 return <BibleReader key={session?.user.id||'guest'} {...props}/>;
}
function BibleReader({route,navigation}:any){
 const publicEditions=Object.keys(library);
 const {session}=useAuth();
 const owner=session?.user.id||'guest';
 const bookmarkKey=scoped('pm.scripture.bookmarks',owner);
 const readingKey=scoped('pm.reading.progress',owner);
 const [adminId,setAdminId]=useState('');
 const canAuthor=!!session&&adminId===session.user.id;
 React.useEffect(()=>{let active=true;setAdminId('');if(session)api('/rest/v1/ministry_admins?select=user_id','GET',undefined,session.access_token).then(rows=>{if(active&&Array.isArray(rows)&&rows.some(r=>r.user_id===session.user.id))setAdminId(session.user.id)}).catch(()=>{});return()=>{active=false}},[session?.user.id,session?.access_token]);
 const [edition,setEdition]=useState(preferredNT);
 const [book,setBook]=useState(Object.keys(library[preferredNT])[0]);
 const [chapter,setChapter]=useState('1');
 const [focusVerse,setFocusVerse]=useState<string|undefined>(undefined);
 const [continuous,setContinuous]=useState(false),[autoChapter,setAutoChapter]=useState<string|null>(null);
 const [listeningOpen,setListeningOpen]=useState(false);
 const [query,setQuery]=useState('');
 const [selecting,setSelecting]=useState(false);
 const [pickerEdition,setPickerEdition]=useState<string|null>(null);
 const [restored,setRestored]=useState(false);const readerTouched=useRef(false);const readingWrites=useRef(Promise.resolve());const [restoreAttempt,setRestoreAttempt]=useState(0);const [readingError,setReadingError]=useState('');
 const focused=useIsFocused();
 React.useEffect(()=>{if(!focused)setAutoChapter(null);},[focused]);
 const [size,setSize]=useState(20);
 const [sizeReady,setSizeReady]=useState(false);
 const sizeKey=scoped('pm.scripture.font',owner);const sizeRef=useRef(size);const fontWrites=useRef(Promise.resolve());
 const [reduceMotion,setReduceMotion]=useState(true);
 React.useEffect(()=>{let active=true;AsyncStorage.getItem(sizeKey).then(raw=>{const n=Number(raw);if(active&&Number.isFinite(n)&&n>=16&&n<=32){sizeRef.current=n;setSize(n)}}).catch(()=>{}).finally(()=>{if(active)setSizeReady(true)});return()=>{active=false}},[sizeKey]);
 React.useEffect(()=>{let active=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setReduceMotion(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{active=false;sub.remove()}},[]);
 function adjustSize(delta:number){if(!sizeReady)return;const next=Math.max(16,Math.min(32,sizeRef.current+delta));sizeRef.current=next;setSize(next);fontWrites.current=fontWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(sizeKey,String(next))).catch(()=>setNotice('Unable to save Scripture text size.'));}
 const [authorStudio,setAuthorStudio]=useState(false);
 const [toolsOpen,setToolsOpen]=useState(false);
 const [focusReading,setFocusReading]=useState(true);

 const {width,fontScale}=useWindowDimensions();const stackedReader=width<360||fontScale>=1.4;
 const {colors:c,dark}=useAppearance();
 const [parallel,setParallel]=useState(false);
 const [comparisonEdition,setComparisonEdition]=useState<string|null>(null);
 const [plansOpen,setPlansOpen]=useState(false);
 const [readingSettings,setReadingSettings]=useState(false);
 const [word,setWord]=useState('');
 const [results,setResults]=useState<VerseRef[]>([]);
 const [searched,setSearched]=useState(false);
 const [searching,setSearching]=useState(false);
 const searchGeneration=useRef(0);
 React.useEffect(()=>{if(!focused){searchGeneration.current++;setSearching(false);}return()=>{searchGeneration.current++;};},[focused]);
 const [saved,setSaved]=useState<VerseRef[]>([]);
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);const bookmarkLock=React.useRef(false);
 const [showSaved,setShowSaved]=useState(false);
 const [notice,setNotice]=useState('');
 const [editionsOpen,setEditionsOpen]=useState(false),[activeVerse,setActiveVerse]=useState<VerseRef|null>(null),[note,setNote]=useState(''),[annotations,setAnnotations]=useState<Record<string,VerseAnnotation>>({}),[annotationReady,setAnnotationReady]=useState(false);
 const [verseTools,setVerseTools]=useState<string[]>([]);const [sourceInfo,setSourceInfo]=useState(false);
 const flipTool=(id:string)=>setVerseTools(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 const verseEdgeBack=useEdgeBack(!!activeVerse,()=>closeVerse());
 const annotationKey=scoped('pm.scripture.annotations',owner);const annotationLock=React.useRef(false);
 React.useEffect(()=>{let active=true;AsyncStorage.getItem(annotationKey).then(raw=>{if(active){const v=raw?JSON.parse(raw):{};setAnnotations(v&&typeof v==='object'&&!Array.isArray(v)?v:{});setAnnotationReady(true)}}).catch(()=>setNotice('Unable to load notes.'));return()=>{active=false}},[annotationKey]);

 React.useEffect(()=>{
  AsyncStorage.getItem(bookmarkKey).then(value=>{
   const parsed=value?JSON.parse(value):[];
   setSaved(Array.isArray(parsed)?Array.from(new Map<string,VerseRef>(parsed.filter(r=>r&&typeof r.edition==='string'&&typeof r.book==='string'&&typeof r.chapter==='string'&&typeof r.number==='string'&&typeof r.text==='string'&&metadata(r.edition)[r.book]?.[r.chapter]).map(r=>[refKey(r),r])).values()):[]);
   setReady(true);
  }).catch(()=>setNotice('Unable to load bookmarks.'));
 },[]);

 function clearSearch(){searchGeneration.current++;setSearching(false);setResults([]);setSearched(false);}
 async function searchText(){
  const input=word.trim();
  if(!input)return;
  const generation=++searchGeneration.current;
  const cancelled=()=>searchGeneration.current!==generation;
  setResults([]);setSearched(false);setSearching(true);
  try{
   const explicit=input.match(/^(.+?)\s+\d+(?::\d+)?$/);
   let found:VerseRef[]|null;
   if(explicit&&findBook(explicit[1])){
    const hits=searchScripture(input).hits;
    const preferred=hits.filter(h=>h.edition===edition);
    const fallback=hits.filter(h=>h.edition===(isNewTestament(h.book)?preferredNT:'Brenton'));
    found=(preferred.length?preferred:fallback).slice(0,60).map(h=>({edition:h.edition,book:h.book,chapter:h.chapter,number:h.verse,text:h.text}));
   }else found=await searchEditionText(edition,metadata(edition),input,cancelled);
   if(!cancelled()&&found){setResults(found);setSearched(true);}
  }catch{if(!cancelled())setNotice('Unable to search Scripture. Try again.');}
  finally{if(!cancelled())setSearching(false);}
 }

 function openVerse(r:VerseRef){
  setAutoChapter(null);
  setPlansOpen(false);setActiveVerse(null);setEdition(r.edition);setBook(r.book);setParallel(false);
  setChapter(r.chapter);setFocusVerse(r.number);setFocusReading(true);setToolsOpen(false);setSelecting(false);
  clearSearch();setShowSaved(false);
 }

 const refKey=(r:VerseRef)=>[r.edition,r.book,r.chapter,r.number].join(':');

 async function annotate(r:VerseRef,patch:VerseAnnotation){if(!annotationReady||annotationLock.current)return;annotationLock.current=true;const k=refKey(r),next={...annotations,[k]:{...annotations[k],...patch}};try{await AsyncStorage.setItem(annotationKey,JSON.stringify(next));setAnnotations(next);setNotice(patch.highlight===true?'Highlight saved on this device.':patch.highlight===false?'Highlight removed.':'Verse note saved.')}catch{setNotice('Unable to save verse.')}finally{annotationLock.current=false;}}
 function selectVerse(r:VerseRef,tool?:string){setNotice('');setVerseTools(tool?[tool]:[]);setActiveVerse(r);setNote(annotations[refKey(r)]?.note||'');}
 function closeVerse(after?:()=>void){if(annotationLock.current)return;const finish=()=>{setActiveVerse(null);setNotice('');after?.();};if(activeVerse&&note!==(annotations[refKey(activeVerse)]?.note||'')){Alert.alert('Unsaved verse note','Discard your changes or keep writing?',[{text:'Keep writing',style:'cancel'},{text:'Discard',style:'destructive',onPress:finish}]);}else finish();}
 async function toggleBookmark(r:VerseRef){
  if(!ready||bookmarkLock.current)return;
  bookmarkLock.current=true;setBusy(true);
  const next=saved.some(x=>refKey(x)===refKey(r))
   ?saved.filter(x=>refKey(x)!==refKey(r)):[...saved,r];
  try{
   await AsyncStorage.setItem(bookmarkKey,JSON.stringify(next));
   setSaved(next);setNotice('Bookmarks updated.');
  }catch{setNotice('Unable to save bookmark.');}
  finally{bookmarkLock.current=false;setBusy(false);}
 }


 
 const requested=route?.params?.studyReference;
 const requestedRef=React.useRef(requested);requestedRef.current=requested;
 React.useEffect(()=>{let active=true;
  AsyncStorage.getItem(readingKey).then(raw=>{
   if(!active)return;if(!raw){setRestored(true);setReadingError('');return;}
   const r=JSON.parse(raw);
   if(typeof r?.book!=='string'||typeof r?.chapter!=='string')throw Error('Invalid reading position');
   const ed=(r.edition==='NASB 2020 (online)'||(usesImportedTVT&&r.edition==='KJV Reference'))?preferredNT:library[r.edition]?r.edition:isNewTestament(r.book)?preferredNT:'Brenton';
   const b=resolveBook(metadata(ed),r.book);
   if(!requestedRef.current&&!readerTouched.current&&b&&metadata(ed)[b]?.[r.chapter]){setEdition(ed);setBook(b);setChapter(r.chapter);setFocusVerse(typeof r.verse==='string'?r.verse:undefined);}setRestored(true);setReadingError('');
  }).catch(()=>{if(active){setRestored(false);setReadingError('Saved reading position could not be loaded. Retry to protect your previous position.');}});
  return()=>{active=false};
 },[readingKey,restoreAttempt]);

 React.useEffect(()=>{
  if(!requested)return;
  setAutoChapter(null);

  
const ed=typeof requested.edition==='string'&&Object.prototype.hasOwnProperty.call(library,requested.edition)?requested.edition:isNewTestament(requested.book)?preferredNT:'Brenton';

  const match=resolveBook(metadata(ed),requested.book);

  if(!match||!metadata(ed)[match][requested.chapter]){
   setNotice('Requested chapter unavailable.');
   return;
  }

  setPlansOpen(false);setEdition(ed);
  setBook(match);
  setChapter(String(requested.chapter));
  setFocusReading(true);setToolsOpen(false);setEditionsOpen(false);setParallel(false);
  setFocusVerse(typeof requested.verse==='string'&&/^\d{1,3}$/.test(requested.verse)?requested.verse:undefined);
  setSelecting(false);
  setActiveVerse(null);
  setAuthorStudio(false);
  clearSearch();
  setShowSaved(false);
  setQuery('');
  setNotice('');
 },[requested]);

 
 React.useEffect(()=>{
  if(!restored||!focused||selecting||authorStudio)return;

  const snapshot=JSON.stringify({
    edition,book,chapter,
    label:title(book)+' '+chapter+(focusVerse?':'+focusVerse:''),verse:focusVerse
   });
  readingWrites.current=readingWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(readingKey,snapshot)).catch(()=>setReadingError('Reading position could not be saved. Retry to resume saving.'));
 },[edition,book,chapter,focusVerse,selecting,authorStudio,restored,focused,readingKey,restoreAttempt]);

 const books=metadata(edition);
 const chapters=Object.keys(books[book]||{});
 const verses=books[book]?.[chapter]||[];
 const recording=edition===TVT&&!usesImportedTVT?tvtAudio[canonicalBook(book)+'-'+chapter]:undefined;
 const index=chapters.indexOf(chapter);
 const chapterKey=edition+':'+book+':'+chapter;
 const readerScroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
 const targetKey=chapterKey+':'+(focusVerse||'');
 // Each coordinate comes from its immediate native layout parent. Summing
 // those offsets avoids passing a native tag to Fabric's imperative layout API.
 const positions=useRef<{key:string;outer?:number;column?:number;verse?:number;done:boolean}>({key:targetKey,done:false});
 if(positions.current.key!==targetKey)positions.current={key:targetKey,done:false};
 function positionVerse(){
  const p=positions.current;
  if(p.key!==targetKey||p.done||!focusVerse||p.outer===undefined||p.column===undefined||p.verse===undefined)return;
  requestAnimationFrame(()=>{if(positions.current!==p||p.done||!readerScroll.current)return;p.done=true;readerScroll.current.scrollTo({y:Math.max(0,p.outer!+p.column!+p.verse!-16),animated:false});});
 }
 function recordVerseLayout(part:'outer'|'column'|'verse',y:number){
  const p=positions.current;if(p.key!==targetKey||p.done||!Number.isFinite(y))return;p[part]=y;positionVerse();
 }
 const savedKeys=useMemo(()=>new Set(saved.map(refKey)),[saved]);

 function moveChapter(direction:number){const target=chapters[index+direction];if(!target||activeVerse||selecting||authorStudio||plansOpen)return;readerTouched.current=true;setAutoChapter(null);setFocusVerse(undefined);readerScroll.current?.scrollTo({y:0,animated:false});setChapter(target);setNotice('');}
 const readingInk=dark
  ?{page:'#30291F',text:'#F5E6C9',muted:'#CDBB9F',line:'#6B5539',gold:'#E5C387',focus:'#453821'}
  :{page:'#F5E5C6',text:'#342519',muted:'#6C5238',line:'#BF9E68',gold:'#765023',focus:'#E8D3AC'};
 const manuscriptFont=ReadingPlatform.OS==='ios'?'Georgia':'serif';
 const chapterSwipeEnabled=focused&&!activeVerse&&!selecting&&!authorStudio&&!plansOpen&&!editionsOpen&&!parallel&&!toolsOpen&&!readingSettings&&!searching;

 function finishChapter(){if(!continuous||!focused||activeVerse||authorStudio||selecting||plansOpen||index<0||index>=chapters.length-1){setAutoChapter(null);return;}const next=chapters[index+1];setAutoChapter(edition+':'+book+':'+next);setFocusVerse(undefined);setChapter(next);}
 const defaultOther=edition==='Brenton'?'Greek LXX':
  edition==='Greek LXX'?'Brenton':
  edition==='Greek NT'?preferredNT:
  resolveBook(library['Greek LXX'],book)?'Greek LXX':'Greek NT';

 const comparable=Object.keys(library).filter(e=>e!==edition&&!!resolveBook(library[e],book));
 const other=comparisonEdition&&comparable.includes(comparisonEdition)?comparisonEdition:defaultOther;
 const otherBook=resolveBook(metadata(other),book);
 const related=activeVerse?Array.from(new Map(readingPlans.filter(p=>p.days.some(([b,ch,v])=>sameBook(b,activeVerse.book)&&ch===activeVerse.chapter&&v===activeVerse.number)).flatMap(p=>p.days.filter(([b,ch,v])=>!sameBook(b,activeVerse.book)||ch!==activeVerse.chapter||v!==activeVerse.number)).map(row=>[canonicalBook(row[0])+':'+row[1]+':'+row[2],row] as const)).values()).slice(0,6):[];
 function openRelated(code:string,ch:string,v:string){const ed=isNewTestament(code)?preferredNT:'Brenton';const b=resolveBook(library[ed],code);const row=b?library[ed][b]?.[ch]?.find(([n])=>String(n)===v):undefined;if(b&&row){closeVerse(()=>openVerse({edition:ed,book:b,chapter:ch,number:v,text:row[1]}));}else{setNotice('Related passage unavailable in this edition.');}}
 const originalEdition=activeVerse&&isNewTestament(activeVerse.book)?'Greek NT':'Greek LXX';
 const originalBook=activeVerse?resolveBook(metadata(originalEdition),activeVerse.book):undefined;
 const originalRow=activeVerse&&originalBook?metadata(originalEdition)[originalBook]?.[activeVerse.chapter]?.find(([n])=>String(n)===activeVerse.number):undefined;
 const comparison=otherBook
  ?library[other][otherBook]?.[chapter]||[]:[];
 function changeMode(mode:'Read'|'Study'|'Compare'|'Plans'){if(mode!=='Study')clearSearch();setFocusReading(mode==='Read');setToolsOpen(mode==='Study');setParallel(mode==='Compare');setPlansOpen(mode==='Plans');setNotice('');setActiveVerse(null);}


 function changeEdition(e:string){
   readerTouched.current=true;
   clearSearch();setAutoChapter(null);
   setPlansOpen(false);setComparisonEdition(null);
   const candidate=resolveBook(metadata(e),book);
   if(candidate&&metadata(e)[candidate]?.[chapter]){
    setActiveVerse(null);setEdition(e);setBook(candidate);clearSearch();setNotice('');changeMode('Read');return;
   }
   setPickerEdition(e);setSelecting(true);
 }
 function closePicker(){setSelecting(false);setPickerEdition(null);}
 function selectPassage(b:string,ch:string,ed:string,v?:string){
  readerTouched.current=true;
  setAutoChapter(null);
  setPlansOpen(false);setFocusReading(true);setToolsOpen(false);setEdition(ed);setBook(b);setChapter(ch);setFocusVerse(v&&library[ed]?.[b]?.[ch]?.some(([n])=>String(n)===v)?v:undefined);setActiveVerse(null);setNotice('');clearSearch();setParallel(false);closePicker();
 }
 const canDismissReader=()=>selecting||editionsOpen||plansOpen||parallel||toolsOpen||readingSettings||listeningOpen||showSaved||searched||searching||!!activeVerse;
 function dismissReader(){if(activeVerse)closeVerse();else if(selecting)closePicker();else if(editionsOpen)setEditionsOpen(false);else if(plansOpen||parallel||toolsOpen){changeMode('Read');setReadingSettings(false);setShowSaved(false);setSearched(false);}else if(readingSettings)setReadingSettings(false);else if(listeningOpen){setAutoChapter(null);setListeningOpen(false);}else if(showSaved)setShowSaved(false);else if(searched||searching){clearSearch();}}
 const localReaderBack=canDismissReader()||(authorStudio&&canAuthor);
 React.useLayoutEffect(()=>{if(route?.name==='BibleTab')return;navigation.setOptions({gestureEnabled:!localReaderBack});return()=>navigation.setOptions({gestureEnabled:true});},[navigation,route?.name,localReaderBack]);
 const readerEdge=useEdgeBack(()=>focused&&(canDismissReader()||(route?.name==='BibleTab'&&canPopTab(navigation))),()=>{if(canDismissReader())dismissReader();else if(route?.name==='BibleTab')popTab(navigation);});
 React.useEffect(()=>{if(!focused||route?.name!=='BibleTab')return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(!canDismissReader())return false;dismissReader();return true});return()=>sub.remove();},[focused,route?.name,selecting,editionsOpen,plansOpen,parallel,toolsOpen,readingSettings,listeningOpen,showSaved,searched,searching,activeVerse,note,annotations]);
 const verseSection=(id:string,label:string,subtitle:string,content:React.ReactNode)=><NativeView style={{borderBottomWidth:1,borderColor:c.border}}><NativePressable accessibilityRole="button" accessibilityState={{expanded:verseTools.includes(id)}} onPress={()=>flipTool(id)} style={{flexDirection:'row',alignItems:'center',minHeight:58,padding:13,gap:10}}><NativeView style={{flex:1,gap:3}}><NativeText style={{...d.type.headline,color:c.text}}>{label}</NativeText><NativeText style={{...d.type.supporting,color:c.muted}}>{subtitle}</NativeText></NativeView><NativeText style={{color:c.gold,fontSize:22}}>{verseTools.includes(id)?'−':'+'}</NativeText></NativePressable>{verseTools.includes(id)&&<NativeView style={{paddingHorizontal:13,paddingBottom:14}}>{content}</NativeView>}</NativeView>;
 const passagePicker=selecting?<BiblePassagePicker edition={pickerEdition||edition} book={book} chapter={chapter} onClose={closePicker} onSelect={selectPassage}/>:null;

 if(authorStudio&&canAuthor)return <TVTStudio ownerId={owner}
  books={Object.keys(library['Greek NT']).map(code=>({
   code,label:title(code),
   chapters:Object.keys(library['Greek NT'][code])
  }))}
  onClose={()=>setAuthorStudio(false)}/>;

 return <NativeView {...readerEdge} style={{flex:1,minHeight:0,backgroundColor:c.background}}><Page scrollRef={readerScroll} onContentSizeChange={positionVerse} key={targetKey}>
  <View style={{gap:12}}>
{!hasTVT&&<View style={{gap:6,padding:12,borderWidth:1,borderColor:c.border,borderRadius:16,backgroundColor:c.panel}}><Text style={{color:c.text,fontWeight:'600'}}>TVT is not installed on this device</Text><Text style={{color:c.muted,fontSize:13}}>Install your original TVT export from Files. Your book and journal stay unchanged.</Text><PrivateLibraryImport compact tvtOnly/></View>}
   <NativeView style={{flexDirection:'row',alignItems:'center',gap:4,flexWrap:'wrap'}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Previous chapter" disabled={index<=0||plansOpen} onPress={()=>moveChapter(-1)} style={{width:44,minHeight:44,alignItems:'center',justifyContent:'center',opacity:(index<=0||plansOpen)?.3:1}}><Text style={{color:c.gold,fontSize:25}}>‹</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={'Choose passage, '+title(book)+' '+chapter} accessibilityState={{expanded:selecting}} onPress={()=>setSelecting(v=>!v)} style={{flexGrow:1,flexShrink:1,minWidth:80,minHeight:48,justifyContent:'center',paddingHorizontal:8}}><Text style={[d.type.section,{color:c.text}]}>{title(book)} {chapter} <Text style={{color:c.gold}}>⌄</Text></Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Reading tools and appearance" accessibilityState={{expanded:readingSettings||!focusReading}} onPress={()=>{if(!focusReading){changeMode('Read');setReadingSettings(false);setShowSaved(false);setSearched(false);}else setReadingSettings(v=>!v);}} style={{minWidth:44,minHeight:44,paddingHorizontal:8,alignItems:'center',justifyContent:'center'}}>
     <Text style={{fontFamily:manuscriptFont,color:c.gold,fontSize:19}}>{readingSettings||!focusReading?'Close':'Aa'}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="Next chapter" disabled={index>=chapters.length-1||plansOpen} onPress={()=>moveChapter(1)} style={{width:44,minHeight:44,alignItems:'center',justifyContent:'center',opacity:(index>=chapters.length-1||plansOpen)?.3:1}}><Text style={{color:c.gold,fontSize:25}}>›</Text></Pressable>
   </NativeView>
   {(readingSettings||!focusReading||editionsOpen)&&<Pressable accessibilityRole="button" accessibilityLabel={'Choose Bible edition, '+edition} accessibilityState={{expanded:editionsOpen}} onPress={()=>setEditionsOpen(v=>!v)} style={{alignSelf:'flex-start',minHeight:44,paddingHorizontal:12,justifyContent:'center'}}>
    <Text style={{color:c.gold}}>{edition} ⌄</Text>
   </Pressable>}
   {!!readingError&&<NativeView style={{gap:4,paddingVertical:6}}><NativeText accessibilityLiveRegion="polite" style={{color:c.muted}}>{readingError}</NativeText><NativePressable accessibilityRole="button" onPress={()=>{setRestored(false);setRestoreAttempt(v=>v+1);}} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Retry saved reading position</NativeText></NativePressable></NativeView>}
   {readingSettings&&<NativeText style={{color:c.muted,fontSize:12,textAlign:'center'}}>Swipe text for chapters · swipe header for main pages · tap a verse for study</NativeText>}
   {editionsOpen&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{publicEditions.map(e=><Pressable key={e} accessibilityRole="button" onPress={()=>{changeEdition(e);setEditionsOpen(false)}} style={S.chip}><Text style={S.body}>{e}</Text></Pressable>)}</View>}
   {(readingSettings||!focusReading||plansOpen)&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:4,alignItems:'center',padding:4,borderRadius:22,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}>{[['Read',()=>changeMode('Read'),focusReading&&!plansOpen],['Study',()=>changeMode('Study'),!focusReading&&toolsOpen&&!parallel&&!plansOpen],['Compare',()=>changeMode('Compare'),parallel],['Plans',()=>changeMode('Plans'),plansOpen]].map(([label,fn,selected])=><Pressable key={String(label)} accessibilityRole="button" accessibilityState={{selected:!!selected}} onPress={fn as ()=>void} style={{flexGrow:1,minHeight:44,paddingHorizontal:10,borderRadius:18,alignItems:'center',justifyContent:'center',backgroundColor:selected?c.raised:'transparent'}}><Text style={[S.body,{fontSize:14,color:selected?c.gold:c.text,fontWeight:selected?'600':'400'}]}>{String(label)}</Text></Pressable>)}</View>}
   {readingSettings&&!plansOpen&&<View style={{flexDirection:'row',alignItems:'center',gap:8}}><Pressable accessibilityRole="button" accessibilityLabel="Smaller text" disabled={!sizeReady||size<=16} style={[S.chip,{opacity:!sizeReady||size<=16?.4:1}]} onPress={()=>adjustSize(-2)}><Text style={S.body}>A−</Text></Pressable><NativeText accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:14}}>{sizeReady?size+' pt':'Loading…'}</NativeText><Pressable accessibilityRole="button" accessibilityLabel="Larger text" disabled={!sizeReady||size>=32} style={[S.chip,{opacity:!sizeReady||size>=32?.4:1}]} onPress={()=>adjustSize(2)}><Text style={S.body}>A+</Text></Pressable></View>}
   {passagePicker}
  </View>
  {plansOpen?<ReadingPlans owner={owner} onRead={openVerse}/>:<>
  {parallel&&<View style={{gap:8}}><Text style={S.eyebrow}>COMPARE WITH</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{comparable.map(e=><Pressable key={e} accessibilityRole="button" accessibilityState={{selected:e===other}} onPress={()=>setComparisonEdition(e)} style={[S.chip,e===other&&{borderColor:c.gold,backgroundColor:c.raised}]}><Text style={S.body}>{e}</Text></Pressable>)}</View><Text style={S.muted}>Compare chapter text; verse numbering may differ between editions.</Text></View>}
  {activeVerse&&<Modal transparent animationType={reduceMotion?'none':'slide'} visible onRequestClose={()=>closeVerse()}><KeyboardAvoidingView {...verseEdgeBack} behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1,backgroundColor:'rgba(0,0,0,.55)',justifyContent:'flex-end'}}>
 <NativePressable accessibilityRole="button" accessibilityLabel="Dismiss verse tools" onPress={()=>closeVerse()} style={{flex:1}}/>
 <NativeView accessibilityViewIsModal style={{maxHeight:'86%',flexShrink:1,backgroundColor:c.panel,borderTopLeftRadius:30,borderTopRightRadius:30,borderCurve:'continuous',overflow:'hidden',width:'100%',maxWidth:760,alignSelf:'center'}}>
 <NativeView style={{paddingHorizontal:18,paddingTop:10,paddingBottom:8,borderBottomWidth:1,borderColor:c.border,gap:8}}><NativeView style={{width:36,height:4,borderRadius:2,backgroundColor:c.border,alignSelf:'center'}}/><NativeView style={{flexDirection:'row',alignItems:'center',gap:12}}><NativeView style={{flex:1,gap:3}}><NativeText style={{...d.type.eyebrow,color:c.muted}}>SCRIPTURE · {activeVerse.edition}</NativeText><NativeText accessibilityRole="header" style={{...d.type.title,color:c.text}}>{title(activeVerse.book)} {activeVerse.chapter}:{activeVerse.number}</NativeText></NativeView><NativePressable accessibilityRole="button" accessibilityLabel="Close verse tools" onPress={()=>closeVerse()} style={{width:44,height:44,borderRadius:22,backgroundColor:c.raised,alignItems:'center',justifyContent:'center'}}><NativeText style={{color:c.text,fontSize:25}}>×</NativeText></NativePressable></NativeView></NativeView>
 <ScrollView style={{flexGrow:0,flexShrink:1}} keyboardShouldPersistTaps="handled" directionalLockEnabled contentContainerStyle={{padding:18,paddingBottom:48,gap:16}}>
 <NativeText selectable style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:23,lineHeight:33,color:c.text}}>{activeVerse.text}</NativeText>
 <NativeView style={{gap:10,padding:12,borderRadius:20,borderWidth:1,borderColor:c.border,backgroundColor:c.background}}>
 {!annotationReady&&<NativeText accessibilityLiveRegion="polite" style={{color:c.muted}}>Highlight storage is not ready. Reopen the Bible if this persists.</NativeText>}
 <NarrationControl key={'narration:'+refKey(activeVerse)} text={activeVerse.text} active={focused} language={activeVerse.edition.startsWith("Greek")?"el-GR":"en-US"} label="Listen to verse"/>
 <NativeView style={{flexDirection:'row',flexWrap:'wrap',gap:8}}><Pressable accessibilityRole="button" accessibilityState={{expanded:verseTools.includes('highlight')}} disabled={!annotationReady} style={S.chip} onPress={()=>flipTool('highlight')}><Text style={S.body}>Highlight {annotations[refKey(activeVerse)]?.highlight?'✓':''}</Text></Pressable><Pressable accessibilityRole="button" accessibilityState={{selected:saved.some(r=>refKey(r)===refKey(activeVerse)),disabled:!ready||busy}} disabled={!ready||busy} style={S.chip} onPress={()=>void toggleBookmark(activeVerse)}><Text style={S.body}>{saved.some(r=>refKey(r)===refKey(activeVerse))?'Remove bookmark':'Bookmark'}</Text></Pressable><Pressable accessibilityRole="button" style={S.chip} onPress={()=>void Share.share({message:activeVerse.text+' — '+title(activeVerse.book)+' '+activeVerse.chapter+':'+activeVerse.number+' ('+activeVerse.edition+')'}).catch(()=>{})}><Text style={S.body}>Share</Text></Pressable></NativeView>
 {verseTools.includes('highlight')&&<NativeView style={{gap:8}}><Text style={S.eyebrow}>HIGHLIGHT COLOR</Text><View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>{highlightColors.map(h=><Pressable key={h.name} accessibilityRole="button" accessibilityLabel={h.name+" highlight"} accessibilityState={{selected:!!annotations[refKey(activeVerse)]?.highlight&&annotations[refKey(activeVerse)]?.highlightColor===h.name,disabled:!annotationReady}} disabled={!annotationReady} onPress={()=>void annotate(activeVerse,{highlight:true,highlightColor:h.name})} style={{width:44,height:44,borderRadius:22,backgroundColor:h.ink,borderWidth:annotations[refKey(activeVerse)]?.highlight&&annotations[refKey(activeVerse)]?.highlightColor===h.name?3:1,borderColor:c.text,alignItems:"center",justifyContent:"center"}}>{annotations[refKey(activeVerse)]?.highlight&&annotations[refKey(activeVerse)]?.highlightColor===h.name&&<Text style={{color:"#201A0D",fontWeight:"700"}}>✓</Text>}</Pressable>)}</View>{!!annotations[refKey(activeVerse)]?.highlight&&<Pressable accessibilityRole="button" disabled={!annotationReady} style={S.chip} onPress={()=>void annotate(activeVerse,{highlight:false})}><Text style={S.body}>Remove highlight</Text></Pressable>}</NativeView>}
 </NativeView>
 <NativeView style={{borderRadius:20,borderWidth:1,borderColor:c.border,overflow:'hidden',backgroundColor:c.background}}>
 {verseSection('quote','Quotation card','Create and share an image',<NativeView style={{gap:8}}><QuoteCard expanded key={'quote-card:'+refKey(activeVerse)} text={activeVerse.text} source={title(activeVerse.book)+' '+activeVerse.chapter+':'+activeVerse.number+' · '+activeVerse.edition}/></NativeView>)}
 {verseSection('note','Personal note','Write a private reflection',<NativeView style={{gap:8}}><TextInput editable={annotationReady} multiline value={note} onChangeText={setNote} maxLength={10000} accessibilityLabel="Personal verse note" placeholder="Personal verse note" placeholderTextColor={c.muted} style={[S.input,{minHeight:100,textAlignVertical:'top'}]}/><Pressable disabled={!annotationReady} style={S.chip} onPress={()=>void annotate(activeVerse,{note})}><Text style={S.body}>Save note</Text></Pressable></NativeView>)}
 {activeVerse.edition===TVT&&verseSection('translation','Translation notes','Translator notes and references',<NativeView style={{gap:8}}>{activeVerse.edition===TVT&&<View style={{gap:8}}>{tvtDetail(activeVerse.book,activeVerse.chapter,activeVerse.number)?.notes?.map((n,i)=><Text key={'translation-note:'+n.key+':'+i} selectable style={S.body}>[{n.key}] {n.text}</Text>)}{!!tvtDetail(activeVerse.book,activeVerse.chapter,activeVerse.number)?.xrefs?.length&&<View style={{gap:6,borderTopWidth:1,borderColor:c.border,paddingTop:12}}><Text style={S.eyebrow}>TRANSLATION CROSS REFERENCES</Text>{tvtDetail(activeVerse.book,activeVerse.chapter,activeVerse.number)?.xrefs?.map((ref,i)=>{const target=ntCrossReference(ref);return target?<Pressable key={'xref:'+i+':'+ref} accessibilityRole="button" onPress={()=>openRelated(target.book,target.chapter,target.verse)} style={{minHeight:44,justifyContent:'center'}}><Text style={[S.body,{color:c.gold}]}>{target.label} ›</Text></Pressable>:<Text key={ref+i} selectable style={S.muted}>{ref} · Old Testament reference; Septuagint numbering may differ.</Text>})}</View>}</View>}</NativeView>)}
 {related.length>0&&verseSection('related','Related thematic readings','Explore curated Scripture connections',<NativeView style={{gap:8}}>{related.length>0&&<View style={{gap:6,borderTopWidth:1,borderColor:c.border,paddingTop:12}}><Text style={S.muted}>Curated study connections, not a comprehensive cross-reference index.</Text>{related.map(([code,ch,v,label],i)=><Pressable key={'related:'+canonicalBook(code)+':'+ch+':'+v} accessibilityRole="button" onPress={()=>openRelated(code,ch,v)} style={{minHeight:44,justifyContent:'center'}}><Text style={[S.body,{color:c.gold}]}>{title(code)} {ch}:{v} · {label} ›</Text></Pressable>)}</View>}</NativeView>)}
 {originalBook&&originalRow&&activeVerse.edition!==originalEdition&&verseSection('greek','Original Greek','Read the corresponding Greek verse and study its words',<NativeView style={{gap:10}}><NativeText style={{color:c.muted,lineHeight:20}}>Same chapter and verse identifier; edition numbering and word order can differ. No English-to-Greek word alignment is assumed.</NativeText><GreekStudyVerse TextComponent={NativeText} inlineStudy text={originalRow[1]} edition={originalEdition} book={originalBook} chapter={activeVerse.chapter} verseNumber={activeVerse.number} showVerseNumber={false} style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:22,lineHeight:34,color:c.text}}/><NativePressable accessibilityRole="button" onPress={()=>closeVerse(()=>openVerse({edition:originalEdition,book:originalBook,chapter:activeVerse.chapter,number:activeVerse.number,text:originalRow[1]}))} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Open original Greek chapter ›</NativeText></NativePressable></NativeView>)}
 {verseSection('research','Apostolic study tools','Explore Scripture and ancient writings',<NativeView style={{gap:8}}><View style={{gap:8,borderTopWidth:1,borderColor:c.border,paddingTop:12}}><Pressable accessibilityRole="button" style={S.chip} onPress={()=>closeVerse(()=>{const query=title(activeVerse.book)+' '+activeVerse.chapter+':'+activeVerse.number;if(route?.name==='BibleTab')navigation.navigate('Home',{screen:'ResearchLibrary',params:{wordStudyQuery:query}});else navigation.navigate('ResearchLibrary',{wordStudyQuery:query});})}><Text style={S.body}>Explore this reference in Research ›</Text></Pressable><Pressable accessibilityRole="button" style={S.chip} onPress={()=>closeVerse(()=>{const query=title(activeVerse.book)+' '+activeVerse.chapter+':'+activeVerse.number;if(route?.name==='BibleTab')navigation.navigate('Home',{screen:'AncientLibrary',params:{query}});else navigation.navigate('AncientLibrary',{query});})}><Text style={S.body}>Search ancient writings for this reference ›</Text></Pressable><Text style={S.muted}>Text search may not find every ancient discussion of a passage. Read any result in context.</Text></View></NativeView>)}
 </NativeView>
 {!!notice&&<NativeText accessibilityLiveRegion="polite" style={{...d.type.supporting,color:c.muted}}>{notice}</NativeText>}
 </ScrollView></NativeView></KeyboardAvoidingView></Modal>}
  <Pressable accessibilityRole="button" accessibilityState={{expanded:listeningOpen}} onPress={()=>{if(listeningOpen)setAutoChapter(null);setListeningOpen(v=>!v);}} style={{minHeight:44,alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:8}}><Svg width={19} height={19} viewBox="0 0 24 24"><Path d="M7 4L20 12L7 20Z" stroke={c.gold} fill="none" strokeWidth={1.7} strokeLinejoin="round"/></Svg><Text style={{color:c.gold,fontWeight:'600'}}>{listeningOpen?'Close listening controls':'Listen to this chapter'}</Text></Pressable>
  {listeningOpen&&<><Pressable accessibilityRole="switch" accessibilityState={{checked:continuous}} onPress={()=>{setContinuous(v=>!v);setAutoChapter(null);}} style={[S.chip,{borderColor:continuous?c.gold:c.border}]}><Text style={S.body}>{continuous?'Continuous listening · On':'Continuous listening · Off'}</Text><Text style={S.muted}>Advance to the next chapter in this book while the reader is open.</Text></Pressable>
  {recording?<View style={[S.card,{gap:10}]}><Text style={S.eyebrow}>TVT · RECORDED CHAPTER</Text><RecordedPlayer key={book+':'+chapter} source={recording} storageKey={scoped('pm.tvt.audio.v1.'+book+'.'+chapter,owner)} active={focused&&!authorStudio&&!selecting&&!activeVerse&&!plansOpen} autoPlay={continuous&&autoChapter===chapterKey} onNext={finishChapter} label="Scripture"/></View>:<NarrationControl key={edition+':'+book+':'+chapter} text={verses.map(([,t])=>t).join('\n')} language={edition.startsWith('Greek')?'el-GR':'en-US'} active={focused&&!authorStudio&&!selecting&&!activeVerse&&!plansOpen} autoPlay={continuous&&autoChapter===chapterKey} onComplete={finishChapter} large label="Listen to chapter" progressKey={scoped('pm.scripture.speech.v1.'+edition+'.'+book+'.'+chapter,owner)}/>}
  </>}
  {toolsOpen&&<>
 {canAuthor&&<Pressable style={[S.card,{borderColor:'#dbb578'}]}
  onPress={()=>setAuthorStudio(true)}>
  <Text style={S.eyebrow}>TORN VEIL TRANSLATION</Text>
  <Text style={S.heading}>TVT Author Studio ›</Text>
  <Text style={S.muted}>
   New Testament translation and revision workspace
  </Text>
 </Pressable>}

  <View style={S.card}>
   <Text style={S.eyebrow}>SCRIPTURE RESEARCH</Text>
   <TextInput style={S.input} value={word}
    onChangeText={value=>{clearSearch();setWord(value);}}
    onSubmitEditing={()=>void searchText()}
    placeholder="Search words or John 17:21"
    placeholderTextColor="#b8a88f"/>
   <Pressable accessibilityRole="button" accessibilityState={{busy:searching,disabled:searching}} disabled={searching} style={[S.button,{opacity:searching?.6:1}]} onPress={()=>void searchText()}>
    <Text style={S.buttonText}>{searching?'Searching Scripture…':'Search Scripture'}</Text>
   </Pressable>
   <Pressable style={S.card}
    onPress={()=>changeMode('Compare')}>
    <Text style={S.body}>
     {parallel?'Hide comparison':'Compare installed editions'}
    </Text>
   </Pressable>
   <Pressable style={S.card}
    onPress={()=>setShowSaved(!showSaved)}>
    <Text style={S.body}>Saved verses ({saved.length})</Text>
   </Pressable>
   {showSaved&&<Text style={S.eyebrow}>BOOKMARKS</Text>}
   {showSaved&&saved.length===0&&<Text style={S.muted}>No bookmarks yet. Use the verse actions to save one.</Text>}
   {showSaved&&saved.map(r=>
    <Pressable key={refKey(r)} style={S.card}
     onPress={()=>openVerse(r)}>
     <Text style={S.heading}>
      {title(r.book)} {r.chapter}:{r.number}
     </Text>
     <Text style={S.muted}>{r.edition}</Text>
     <Text style={S.body}>{r.text}</Text>
    </Pressable>)}
   {showSaved&&<Text style={S.eyebrow}>HIGHLIGHTS & NOTES</Text>}
   {showSaved&&Object.entries(annotations).filter(([,a])=>a.highlight||a.note?.trim()).map(([key,a])=>{const [ed,b,ch,num]=key.split(':');const row=library[ed]?.[b]?.[ch]?.find(([n])=>String(n)===num);if(!row)return null;return <Pressable key={key} style={S.card} onPress={()=>openVerse({edition:ed,book:b,chapter:ch,number:num,text:row[1]})}><Text style={S.heading}>{title(b)} {ch}:{num}</Text><Text style={S.muted}>{a.highlight?'Highlighted · ':''}{ed}</Text><Text style={S.body}>{row[1]}</Text>{!!a.note&&<Text style={S.body}>{a.note}</Text>}</Pressable>})}
   {searching&&<Text accessibilityLiveRegion="polite" style={S.muted}>Searching the installed edition…</Text>}
   {searched&&<Text style={S.muted}>
    {results.length} results{results.length===60?' (first 60)':''}
   </Text>}
   {searched&&results.map((r,i)=>
    <Pressable key={refKey(r)+i} style={S.card}
     onPress={()=>openVerse(r)}>
     <Text style={S.heading}>
      {title(r.book)} {r.chapter}:{r.number}
     </Text>
     <Text style={S.muted}>{r.edition}</Text><Text style={S.body}>{r.text}</Text>
    </Pressable>)}
  </View>
  </>}
  {!!notice&&!activeVerse&&<Text accessibilityLiveRegion="polite" style={S.muted}>{notice}</Text>}
  {parallel&&!focusReading&&<Text style={S.muted}>
   Chapter comparison. Verse numbering and textual
   divisions may differ between editions.
  </Text>}
  <ChapterSwipeRow enabled={chapterSwipeEnabled} chapterKey={chapterKey} onChapter={moveChapter} onLayout={focusVerse?e=>recordVerseLayout('outer',e.nativeEvent.layout.y):undefined} style={{flexDirection:parallel&&width>=760&&!stackedReader?'row':'column',gap:16,width:'100%',maxWidth:parallel?1100:Math.max(540,Math.min(700,size*29)),alignSelf:'center'}}>
   <View onLayout={focusVerse?e=>recordVerseLayout('column',e.nativeEvent.layout.y):undefined} style={[parallel&&S.card,{flex:1,minWidth:0,gap:12,paddingHorizontal:stackedReader?6:22},!parallel&&{backgroundColor:readingInk.page,borderTopWidth:2,borderBottomWidth:2,borderColor:readingInk.line,borderRadius:8,paddingVertical:28}]}>
    <NativeView style={{alignItems:'center',gap:8,paddingBottom:14}}>
     <NativeText style={{...d.type.eyebrow,color:parallel?c.muted:readingInk.muted,textAlign:'center'}}>{edition==='KJV Reference'?'King James Version · Reference':edition}</NativeText>
     {!parallel&&<>
      <NativeText accessibilityRole="header" style={{fontFamily:manuscriptFont,fontSize:Math.max(28,size+8),color:readingInk.text,textAlign:'center'}}>{title(book)} {chapter}</NativeText>
      <NativeView accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none" style={{flexDirection:'row',alignItems:'center',gap:9,marginVertical:7}}>
       <NativeView style={{width:34,height:1,backgroundColor:readingInk.line}}/>
       <NativeView style={{width:9,height:9,borderWidth:1,borderColor:readingInk.gold,transform:[{rotate:'45deg'}]}}/>
       <NativeView style={{width:34,height:1,backgroundColor:readingInk.line}}/>
      </NativeView>
     </>}
    </NativeView>
    {parallel&&<Text style={S.heading}>{title(book)} {chapter}</Text>}
    {focusReading&&readingSettings&&<Text style={[d.type.supporting,{color:c.muted}]}>Tap a verse number to explore it.</Text>}
    {verses.map(([number,text],i)=>{
     const r={edition,book,chapter,number,text};
     const marked=savedKeys.has(refKey(r));
     const detail=edition===TVT?tvtDetail(book,chapter,String(number)):undefined;
     return <React.Fragment key={String(number)+':'+i}>{detail?.heading&&<Text accessibilityRole="header" style={[S.heading,{fontFamily:manuscriptFont,color:parallel?c.gold:readingInk.gold,marginTop:14}]}>{detail.heading}</Text>}{detail?.passage_note&&<Text style={[S.muted,{color:parallel?c.muted:readingInk.muted,lineHeight:22}]}>{detail.passage_note}</Text>}<NativeView onLayout={focusVerse===String(number)?e=>recordVerseLayout('verse',e.nativeEvent.layout.y):undefined}
      style={{flexDirection:'row',gap:4,alignItems:'flex-start',borderRadius:10,paddingVertical:5,backgroundColor:annotations[refKey(r)]?.highlight?(highlightColors.find(h=>h.name===annotations[refKey(r)]?.highlightColor)?.[dark?'dark':'light']||c.raised):focusVerse===String(number)?(parallel?c.raised:readingInk.focus):'transparent',borderLeftWidth:focusVerse===String(number)?2:0,borderLeftColor:c.gold}}>
      <NativePressable accessibilityRole="button" accessibilityLabel={'Open verse '+number} onPress={()=>selectVerse(r)} style={{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'flex-start',paddingTop:7}}><NativeText style={{color:parallel?c.gold:readingInk.gold,fontSize:13,fontWeight:'500'}}>{number}</NativeText></NativePressable>
      <GreekStudyVerse TextComponent={NativeText} text={text} edition={edition} book={book} chapter={chapter} verseNumber={number} showVerseNumber={false} selectable={!chapterSwipeEnabled} onPress={!edition.includes('Greek')&&chapterSwipeEnabled?()=>selectVerse(r):undefined} style={{flex:1,fontFamily:manuscriptFont,
       color:parallel?c.text:readingInk.text,fontSize:size,lineHeight:Math.round(size*1.7),letterSpacing:.12}}>
       {detail?.segments?.length?detail.segments.map((seg,j)=>seg.note?<NativeText key={j} accessibilityRole="button" onPress={()=>selectVerse(r,'translation')} style={{fontSize:13,color:parallel?c.gold:readingInk.gold,fontWeight:'600'}}> [{seg.note}]</NativeText>:<NativeText key={j} style={{color:seg.red?(dark?'#FFA9A0':'#A12620'):(parallel?c.text:readingInk.text),fontStyle:seg.italic?'italic':'normal',fontWeight:seg.ot_quote?'600':'normal'}}>{seg.text}</NativeText>):text}
      </GreekStudyVerse>
      {(!focusReading||marked)&&<Pressable accessibilityRole="button"
       accessibilityLabel={'Verse actions for '+number}
       onPress={()=>selectVerse(r)}
       style={{minWidth:44,minHeight:44,justifyContent:'center',alignItems:'center',padding:5,opacity:focusReading&&!marked?.34:1}}>
       <Svg width={20} height={23} viewBox="0 0 24 24"><Path d="M6 3H18V21L12 17L6 21Z" stroke={parallel?c.gold:readingInk.gold} strokeWidth={1.5} strokeLinejoin="round" fill={marked?(parallel?c.gold:readingInk.gold):'none'}/></Svg>
      </Pressable>}
     </NativeView></React.Fragment>
    })}
   </View>
   {parallel&&<View style={[S.card,{flex:1,paddingHorizontal:width>=760?32:18,gap:14}]}>
    <Text style={S.eyebrow}>{other}</Text>
    <Text style={S.title}>{title(book)} {chapter}</Text>
    {comparison.length===0&&<Text style={S.muted}>
     No matching chapter identifier in this edition.
    </Text>}
    {comparison.map(([number,text],i)=>
     <Text key={String(number)+':'+i} selectable style={{fontFamily:ReadingPlatform.OS==='ios'?'Georgia':'serif',
      color:c.text,fontSize:size,lineHeight:size*1.72}}>
      <Text style={{color:c.gold,fontSize:13}}>{number}  </Text>
      {text}
     </Text>)}
   </View>}
  </ChapterSwipeRow>

  <ChapterSwipeRow enabled={chapterSwipeEnabled} chapterKey={chapterKey} onChapter={moveChapter} style={{flexDirection:stackedReader?'column':'row',justifyContent:'space-between',gap:8,alignItems:'center'}}>
   <Pressable accessibilityRole="button" accessibilityLabel="Previous chapter" disabled={index<=0} style={[S.card,{opacity:index<=0?.4:1}]}
    onPress={()=>moveChapter(-1)}>
    <Text style={S.body}>‹ Previous</Text>
   </Pressable>
   <NativeText style={{color:c.muted,fontSize:12,flex:1,textAlign:'center'}}>Swipe to change chapter</NativeText><Pressable accessibilityRole="button" accessibilityLabel="Next chapter" disabled={index>=chapters.length-1}
    style={[S.card,{opacity:index>=chapters.length-1?.4:1}]}
    onPress={()=>moveChapter(1)}>
    <Text style={S.body}>Next ›</Text>
   </Pressable>
  </ChapterSwipeRow>

  <NativePressable accessibilityRole="button" accessibilityState={{expanded:sourceInfo}} onPress={()=>setSourceInfo(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.muted,fontSize:13}}>Edition sources & credits {sourceInfo?'−':'+'}</NativeText></NativePressable>
  {sourceInfo&&<><Text style={S.muted}>Source: eBible.org. Verse-text imports omit some original formatting and apparatus. Edition numbering requires verification.</Text>
  <Text style={S.muted}>SBLGNT © 2010 Society of Biblical Literature and Logos Bible Software. CC BY 4.0. https://creativecommons.org/licenses/by/4.0/</Text>
  {!!nasbCredit&&<Text style={S.muted}>{nasbCredit}</Text>}
  {hasTVT?<Text style={S.muted}>The Torn Veil Translation (TVT) · Torn Veil Ministries. Base text: SBL Greek New Testament. Cross references from OpenBible.info (CC BY). Pre-publication private preview.</Text>:<Text style={S.muted}>TVT is available after installing the private author export. KJV Reference and Brenton remain available offline.</Text>}</>}
  </>}
 </Page></NativeView>
}
