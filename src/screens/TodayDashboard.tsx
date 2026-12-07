import {LocalHorizontalScroll} from '../navigation/TabSwipeSurface';

import React,{useState,useCallback,useRef,useEffect} from 'react';
import ActualBookCover,{useImportedBookCover} from '../components/ActualBookCover';
import {useEpubCoverUri} from '../components/useEpubCoverUri';
import {BrandMark} from '../components/BrandIdentity';
import {AudioPlayer} from '../components/EarlyTeachings';
import {earlyTeachings,type EarlyTeaching} from '../data/earlyTeachings';
import {View,Text,Image,Pressable,ScrollView,Animated,AccessibilityInfo,AppState,Platform,useWindowDimensions,Share,Alert,Linking} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {GestureDetector,usePanGesture} from 'react-native-gesture-handler';
import Svg,{Path,Defs,LinearGradient,Stop,Rect} from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect,useIsFocused} from '@react-navigation/native';
import {useEdgeBack} from '../components/EdgeBack';
import {popTab} from '../navigation/tabBack';
import {sectionColor} from '../theme/earlyChurchPalette';
import PatristicWordModal from '../components/PatristicWordModal';
import DailyEncounter from '../components/DailyEncounter';
import {useLaunchReady} from '../components/LaunchReady';
import SanctuaryDrawer from '../components/SanctuaryDrawer';
import {readProgress} from '../services/journey-progress';
import {stageId} from '../data/journeyProgress';
import sonship from '../data/sonshipPath.json';
import SanctuaryCarousel from '../components/SanctuaryCarousel';
import WitnessPortrait from '../components/WitnessPortrait';
import timeline from '../data/apostolicTimeline.json';
import {dailyWords,type DailyWord} from '../data/patristicMysticWord';
import {verifiedBundledDailyFatherWords as verifiedDailyFatherWords,type HistoricalWork} from '../data/historicalCitation';
import DailyBreadBackdrop from '../components/DailyBreadBackdrop';
import {canStartEdgeBack,shouldFinishEdgeBack} from '../services/edgeBackGesture';
import {dailyStreak,streakKey,validCheckins} from '../data/dailyStreak';
import {findDailyWordTrack,localDayKey,patristicMysticWord} from '../data/patristicMysticWord';
import {useAuth} from '../auth/Auth';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import {dailyScripture,wordOfDay,verifiedBookWords} from '../data/dailyScripture';
import {File,Paths} from 'expo-file-system';
import {parseAudiobook} from '../data/audiobook';
import {bundledBook,isCompleteBook,privateDeviceBook} from '../data/bundledBook';

const logo=require('../../assets/images/original-door.webp');
const serif=Platform.OS==='ios'?'Georgia':'serif';

const paths:Record<string,string>={
 book:'M12 5V21 M12 5C8 2 5 3 2 4V19C6 18 9 18 12 21C15 18 18 18 22 19V4C19 3 16 2 12 5Z',
 prayer:'M12 2V22 M5 9H19',
 temple:'M3 21H21 M6 21V10L12 4L18 10V21 M12 1V4 M10 21V15H14V21',
 fathers:'M3 3H18V15H9L3 20Z M7 7H14 M7 11H12',
 journal:'M5 3H20V21H5Z M2 7H8 M2 12H8 M2 17H8 M11 8H16 M11 12H16',
 compass:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2 M16 8L14 14L8 16L10 10Z',
 settings:'M12 3V6 M12 18V21 M3 12H6 M18 12H21 M6 6L8 8 M16 16L18 18 M6 18L8 16 M16 8L18 6 M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7',
 search:'M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3 M15 15L22 22',
 bookmark:'M5 3H19V21L12 16L5 21Z',
 play:'M5 3L21 12L5 21Z',
 shop:'M3 7H21L19 22H5Z M8 7V5A4 4 0 0 1 16 5V7',
 person:'M12 3A4 4 0 1 0 12 11A4 4 0 1 0 12 3 M4 22V19C4 12 20 12 20 19V22'
};

type Item={
 title:string;
 detail:string;
 icon:string;
 route:string;
 tab?:boolean;
 params?:any;
};

const collections:Record<string,Item[]>={
 Library:[
 {title:'Patristic Wisdom',detail:'Fathers, apostles and author quotes',icon:'fathers',route:'PatristicWisdom'},
 {title:'Scripture',detail:'Greek and English',icon:'book',route:'BibleTab',tab:true},
 {title:'The Fathers',detail:'Ancient witnesses',icon:'fathers',route:'ChatWithFathers',tab:true},
 {title:'Greek Studies',detail:'Language of Scripture',icon:'book',route:'Lexicon',tab:true},
 {title:'The Living Temple',detail:'Eden and the Temple',icon:'temple',route:'SacredSpaces'},
 {title:'Apostolic Timeline',detail:'The historical witnesses',icon:'fathers',route:'ApostolicTimeline'},
 {title:'Research',detail:'Study resources',icon:'search',route:'ResearchLibrary'},
{title:'Ancient Library',detail:'Study resources',icon:'search',route:'AncientLibrary'},
 {title:'My Library',detail:'Your collection',icon:'bookmark',route:'Bookmarks'}
 ],
 Formation:[
 {title:'Sonship',detail:'Identity in Christ',icon:'person',route:'Academy',params:{pillar:'Sonship'}},
 {title:'Union with God',detail:'Divine participation',icon:'prayer',route:'Academy',params:{pillar:'Union with God'}},
 {title:'Living Temple',detail:'God’s dwelling',icon:'temple',route:'Academy',params:{pillar:'Living Temple'}},
 {title:'Living Spirit',detail:'Prayer and discernment',icon:'prayer',route:'Academy',params:{pillar:'Living Spirit'}},
 {title:'Mystic Academy',detail:'Guided study',icon:'book',route:'Academy',params:{pillar:null}},
 {title:'The Journey',detail:'Spiritual formation',icon:'compass',route:'Journey'},
 {title:'The Secret Place',detail:'Stillness and prayer',icon:'prayer',route:'SecretPlace'},
 {title:'My Journal',detail:'Personal reflections',icon:'journal',route:'PersonalSanctuary'},
 {title:'The Hours',detail:'Daily prayer',icon:'prayer',route:'Liturgy',tab:true},
 {title:'Calendar',detail:'Daily calendar',icon:'book',route:'Calendar',tab:true},
 {title:'Daily resources',detail:'Readings and reflections',icon:'book',route:'Daily'},
 {title:'The Psalter',detail:'Brenton Psalms and reading plans',icon:'book',route:'Psalter'},
 {title:'Church Fathers',detail:'Guided theology',icon:'fathers',route:'Academy',params:{pillar:'Church Fathers'}}
 ],
 Ministry:[
 {title:'Teaching Vault',detail:'Torn Veil Ministries',icon:'play',route:'Teachings'},
 {title:'A House Not Made With Hands',detail:'Read & listen',icon:'book',route:'BookTab',tab:true},
 {title:'Patristic Mystic Shop',detail:'Ministry merchandise',icon:'shop',route:'Shop'},
 {title:'My Account',detail:'Personal sanctuary',icon:'person',route:'AccountTab',tab:true},
 {title:'Community',detail:'Grow together in Christ',icon:'person',route:'Community'},
 {title:'Ministry Studio',detail:'Administration',icon:'settings',route:'Admin'}
 ]
};

export default function TodayDashboard(props:any){const {session}=useAuth();return <Dashboard key={session?.user.id||'guest'} {...props}/>;}
function Dashboard({navigation}:any){
 const {session}=useAuth();const owner=session?.user.id||'guest';const bookCover=useImportedBookCover();const epubCoverUri=useEpubCoverUri();const [failedEpubCover,setFailedEpubCover]=useState<string|null>(null);const visibleEpubCover=epubCoverUri&&failedEpubCover!==epubCoverUri?epubCoverUri:null;
 const {colors:c}=useAppearance();
 const {width,fontScale}=useWindowDimensions();
 const insets=useSafeAreaInsets();
 const tablet=width>=760;const stackedControls=fontScale>=1.4||width<360;
 const [page,setPage]=useState('Today');
 const [drawerOpen,setDrawerOpen]=useState(false);
 const focused=useIsFocused(),launchReady=useLaunchReady();
 const dashboardBack=useEdgeBack(()=>focused&&page!=='Today',()=>switchPage('Today'));

 const scrollRef=useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
 function switchPage(next:string){setPage(next);scrollRef.current?.scrollTo({y:0,animated:false});}
 const [reduceMotion,setReduceMotion]=useState(true);
 useEffect(()=>{let active=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setReduceMotion(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{active=false;sub.remove()};},[]);
 const [category,setCategory]=useState('Library');
 const [last,setLast]=useState<any>(null);
 const [formation,setFormation]=useState<string[]|null>(null);
 useFocusEffect(useCallback(()=>{let live=true;readProgress(owner).then(ids=>{if(live)setFormation(ids);}).catch(()=>{if(live)setFormation(null);});return()=>{live=false};},[owner]));
 const formationCount=formation===null?null:sonship.filter(s=>formation.includes(stageId(s.id))).length;
 const nextStage=formation===null?null:sonship.find(s=>!formation.includes(stageId(s.id)));
 const [audio,setAudio]=useState<EarlyTeaching|null>(null);
 const [completed,setCompleted]=useState<string[]>([]);
 const [practiceReady,setPracticeReady]=useState(false);
 const [moreToday,setMoreToday]=useState(false);
 const practiceLock=React.useRef(false);

 useFocusEffect(useCallback(()=>{
  let active=true;
  AsyncStorage.getItem('pm.reading.progress.v2.'+owner).then(raw=>{
   const item=raw?JSON.parse(raw):null;
   if(active)setLast(item&&typeof item.book==='string'&&typeof item.chapter==='string'?item:null);
  }).catch(()=>{});
  return ()=>{active=false;};
 },[]));

 const [activeBook,setActiveBook]=useState(()=>privateDeviceBook||bundledBook);
 const bookWords=React.useMemo(()=>verifiedBookWords(activeBook),[activeBook]);
 const [now,setNow]=useState(()=>new Date());
 const [checkins,setCheckins]=useState<string[]>([]),[checkinReady,setCheckinReady]=useState(false),[checkinBusy,setCheckinBusy]=useState(false);const checkinLock=useRef(false);
 const streak=dailyStreak(checkins,now);
 useFocusEffect(useCallback(()=>{let live=true;setCheckinReady(false);AsyncStorage.getItem(streakKey(owner)).then(raw=>{if(live){setCheckins(validCheckins(raw,new Date()));setCheckinReady(true);}}).catch(()=>{if(live)setCheckinReady(false);});return()=>{live=false};},[owner]));
 async function checkIn(){if(!checkinReady||checkinLock.current||streak.checkedToday)return;checkinLock.current=true;setCheckinBusy(true);try{const today=new Date(),raw=await AsyncStorage.getItem(streakKey(owner)),next=[...new Set([...validCheckins(raw,today),localDayKey(today)])].sort();await AsyncStorage.setItem(streakKey(owner),JSON.stringify(next));setCheckins(next);setNow(today);}catch{Alert.alert('Daily check-in','Unable to save your check-in.');}finally{checkinLock.current=false;setCheckinBusy(false);}}

 const [wordOpen,setWordOpen]=useState(false);const [dailyPrompt,setDailyPrompt]=useState<ReturnType<typeof patristicMysticWord>|null>(null);
 // Keep menu opening exclusive to Today's left edge. Native recognition
 // avoids fighting the vertical ScrollView or its horizontal carousels.
 const drawerEnabled=focused&&page==='Today'&&!drawerOpen&&!wordOpen&&!audio;
 const drawerState=useRef({enabled:drawerEnabled,left:insets.left,tabNavigation:navigation.getParent()});
 drawerState.current={enabled:drawerEnabled,left:insets.left,tabNavigation:navigation.getParent()};
 const drawerGesture=useRef({startX:0,multiTouch:false,routeKey:undefined as string|undefined});
 const drawerEdge=usePanGesture({
  enabled:drawerEnabled,runOnJS:true,hitSlop:{left:0,width:40},activeOffsetX:14,failOffsetX:-12,failOffsetY:[-12,12],minPointers:1,maxPointers:1,cancelsTouchesInView:true,
  onBegin:e=>{
   const state=drawerState.current.tabNavigation?.getState();
   drawerGesture.current={startX:e.absoluteX,multiTouch:e.numberOfPointers>1,routeKey:state?.routes[state.index]?.key};
  },
  onTouchesDown:e=>{if(e.allTouches.length>1)drawerGesture.current.multiTouch=true;},
  onUpdate:e=>{if(e.numberOfPointers>1)drawerGesture.current.multiTouch=true;},
  onDeactivate:e=>{
   const a=drawerState.current,g=drawerGesture.current;
   if(e.canceled||g.multiTouch||!a.enabled)return;
   const movement={x0:g.startX,dx:e.translationX,dy:e.translationY,vx:e.velocityX/1000,numberActiveTouches:1};
   const state=a.tabNavigation?.getState();
   if(state?.routes[state.index]?.key!==g.routeKey)return;
   if(canStartEdgeBack(movement,a.left+8)&&shouldFinishEdgeBack(movement)){
    if(!popTab(a.tabNavigation))setDrawerOpen(true);
   }
  }
 });

 const dateKey=localDayKey(now);const tip=React.useMemo(()=>patristicMysticWord(now),[dateKey]);
 const activeWord=dailyPrompt||tip;
 const [verifiedWords,setVerifiedWords]=useState<ReadonlySet<DailyWord>|null>(null);
 // Load historical text after the initial screen render; never show an unchecked excerpt.
 useEffect(()=>{if(!focused||!launchReady||verifiedWords!==null)return;const timer=setTimeout(()=>{try{setVerifiedWords(verifiedDailyFatherWords(dailyWords,require('../data/ancient-library.json') as HistoricalWork[]));}catch{setVerifiedWords(new Set<DailyWord>());}},300);return()=>clearTimeout(timer);},[focused,launchReady,verifiedWords]);
 const tipVerified=verifiedWords?.has(tip)===true;
 const activeWordVerified=verifiedWords?.has(activeWord)===true;
 const verifiedTipTrack=React.useMemo(()=>wordOpen?findDailyWordTrack(activeBook,activeWord):undefined,[wordOpen,activeBook,activeWord]);
 const shownKey='pm.daily.word.shown.v1.'+owner;
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>{if(state==='active')setNow(new Date());});return()=>sub.remove();},[]);
 useEffect(()=>{if(!focused){setWordOpen(false);setDrawerOpen(false);}},[focused]);
 function showTip(){if(!tipVerified)return;setDailyPrompt(tip);setWordOpen(true);void AsyncStorage.setItem(shownKey,dateKey).catch(()=>{});}
 function readTipBook(){if(!activeWordVerified)return;const trackId=verifiedTipTrack;if(!trackId){Alert.alert('Book source',isCompleteBook(activeBook)?'This quotation was not located in the installed edition.':'Install the complete private book to open this quotation in its chapter.',[{text:'Keep reading',style:'cancel'},{text:'Open Book',onPress:()=>{setWordOpen(false);navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read'}});}}]);return;}setWordOpen(false);navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read',trackId}});}
 function readTipFather(){if(!activeWordVerified)return;setWordOpen(false);const f=(dailyPrompt||tip).father;navigation.navigate('AncientLibrary',{workId:f.workId,readingPage:f.page,collection:'Christian',query:''});}
 useFocusEffect(useCallback(()=>{let active=true;setNow(new Date());const timer=setInterval(()=>{if(active&&AppState.currentState==='active'){const next=new Date();setNow(old=>localDayKey(old)===localDayKey(next)&&old.getHours()===next.getHours()?old:next);}},60000);async function restoreWords(){const currentBook=privateDeviceBook||bundledBook;if(isCompleteBook(currentBook)){if(active)setActiveBook(currentBook);return;}try{const file=new File(Paths.document,'pm-complete-book-v2.json');if(!file.exists)return;const book=parseAudiobook(await file.text());if(active&&isCompleteBook(book))setActiveBook(book);}catch{}}void restoreWords();return()=>{active=false;clearInterval(timer);};},[]));
 const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 const date=now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 const verse=React.useMemo(()=>dailyScripture(now),[dateKey]);
 const reading=[verse.label,verse.book,verse.chapter];
 const word=React.useMemo(()=>wordOfDay(now,bookWords),[dateKey,bookWords]);
 function openDailyWord(){if(word.kind==='book'){navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read',trackId:word.trackId}});}else navigation.getParent()?.navigate('BibleTab',{studyReference:{edition:word.edition,book:word.book,chapter:word.chapter,verse:word.verse}});}
 const hour=now.getHours();
 const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
 const prayerLabel=hour<12?'Morning prayer':hour<18?'Midday prayer':'Evening prayer';
 const practiceKey='pm.daily.practice.v2.'+owner;
 const practiceDate=[now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
 const practices=[{id:'scripture',title:'Read Scripture'},{id:'prayer',title:'Spend time in prayer'},{id:'teaching',title:'Listen to a teaching'},{id:'reflection',title:'Write a reflection'}];
 useFocusEffect(useCallback(()=>{
  let active=true;
  setPracticeReady(false);
  AsyncStorage.getItem(practiceKey).then(raw=>{
   const item=raw?JSON.parse(raw):null;
   if(active){setCompleted(item?.date===practiceDate&&Array.isArray(item?.done)?item.done.filter((id:unknown)=>typeof id==='string'&&['scripture','prayer','teaching','reflection'].includes(id)):[]);setPracticeReady(true);}
  }).catch(()=>{if(active)setPracticeReady(false)});
  return()=>{active=false};
 },[practiceDate]));
 async function togglePractice(id:string){
  if(!practiceReady||practiceLock.current)return;
  practiceLock.current=true;
  const next=completed.includes(id)?completed.filter(x=>x!==id):[...completed,id];
  try{await AsyncStorage.setItem(practiceKey,JSON.stringify({date:practiceDate,done:next}));setCompleted(next);}
  catch{Alert.alert('Daily practice','Unable to save your progress.');}
  finally{practiceLock.current=false;}
 }
 const episode=earlyTeachings[day%earlyTeachings.length];
 const wisdomCards=React.useMemo(()=>[tip,...dailyWords.filter((w,i,a)=>w.father.quote!==tip.father.quote&&a.findIndex(x=>x.father.quote===w.father.quote)===i)],[tip]);
 const authorCards=React.useMemo(()=>Array.from({length:bookWords.length},(_,i)=>bookWords[((day+i)%bookWords.length+bookWords.length)%bookWords.length]),[day,bookWords]);


 function open(item:Item){
  if(item.tab)navigation.getParent()?.navigate(item.route,item.params);
  else navigation.navigate(item.route,item.params);
 }
 function icon(name:string,size=24,color=c.gold){
  return <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
   <Path d={paths[name]} stroke={color} strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>;
 }
 function label(text:string){return <Text style={[d.type.eyebrow,{color:c.gold}]}>{text}</Text>;}
 function heading(text:string){return <Text style={[d.type.section,{color:c.text}]}>{text}</Text>;}
 function tile(item:Item){
  return <Pressable key={item.title} accessibilityRole="button" accessibilityLabel={item.title}
   onPress={()=>open(item)} style={({pressed})=>({
    width:stackedControls?'100%':tablet?'48.7%':'48%',minHeight:142,borderRadius:d.radius.panel,borderCurve:'continuous',
    padding:d.space.base,gap:d.space.md,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,
    opacity:pressed?.76:1
   })}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    {item.route==='BookTab'&&visibleEpubCover?<Image source={{uri:visibleEpubCover}} resizeMode="contain" accessibilityLabel="Original EPUB cover" onError={()=>setFailedEpubCover(visibleEpubCover)} style={{width:44,aspectRatio:1600/2319,borderRadius:4}}/>:item.route==='BookTab'&&bookCover?<ActualBookCover cover={bookCover} width={44}/>:<View style={{width:42,height:42,borderRadius:14,backgroundColor:sectionColor(c,item.route).wash,alignItems:'center',justifyContent:'center'}}>{icon(item.icon,24,sectionColor(c,item.route).ink)}</View>}
    <Text style={{color:c.muted,fontSize:20}}>›</Text>
   </View>
   <View style={{gap:4}}>
    <Text style={[d.type.headline,{color:c.text}]}>{item.title}</Text>
    <Text style={[d.type.supporting,{color:c.muted}]}>{item.detail}</Text>
   </View>
  </Pressable>;
 }
 function tiles(items:Item[]){
  return <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:d.space.md}}>{items.map(tile)}</View>;
 }
 function collectionRows(items:Item[]){
  return <View style={{backgroundColor:c.panel,borderRadius:d.radius.panel,borderCurve:'continuous',borderColor:c.border,borderWidth:1,overflow:'hidden'}}>
   {items.map((item,i)=><Pressable key={item.title} accessibilityRole="button" onPress={()=>open(item)}
    style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:d.space.md,padding:d.space.base,
     borderBottomWidth:i===items.length-1?0:1,borderBottomColor:c.border,opacity:pressed?.65:1,minHeight:64})}>
    <View style={{width:40,height:40,alignItems:'center',justifyContent:'center'}}>{icon(item.icon,23,sectionColor(c,item.route).ink)}</View>
    <View style={{flex:1,gap:2}}><Text style={[d.type.headline,{color:c.text}]}>{item.title}</Text>
     <Text style={[d.type.supporting,{color:c.muted}]}>{item.detail}</Text></View>
    <Text style={{color:c.muted,fontSize:22}}>›</Text>
   </Pressable>)}
  </View>;
 }
 const actions:Item[]=[
  {title:reading[0],detail:'Open Scripture',icon:'book',route:'BibleTab',tab:true,params:{studyReference:{edition:verse.edition,book:verse.book,chapter:verse.chapter,verse:verse.verse}}},
  {title:prayerLabel,detail:'The Hours',icon:'prayer',route:'Liturgy',tab:true},
  {title:'The Fathers',detail:'Ancient Christian wisdom',icon:'fathers',route:'ChatWithFathers',tab:true},
  {title:'My Journal',detail:'Reflect and remember',icon:'journal',route:'PersonalSanctuary'}
 ];
 function openBook(mode:'Read'|'Listen'|'Study',play=false){navigation.getParent()?.navigate('BookTab',{bookRequest:{mode:mode==='Read'&&epubCoverUri?'Library':mode,play,id:Date.now()}});}
 const readingParams=last?{edition:last.edition,book:last.book.toUpperCase(),chapter:last.chapter,verse:last.verse}:{edition:verse.edition,book:verse.book,chapter:verse.chapter,verse:verse.verse};

 return <GestureDetector gesture={drawerEdge}><View collapsable={false} style={{flex:1}}><Animated.ScrollView {...(page==='Today'?{}:dashboardBack)} ref={scrollRef} style={{flex:1,backgroundColor:c.background}} directionalLockEnabled
  contentContainerStyle={{width:'100%',maxWidth:960,alignSelf:'center',paddingHorizontal:tablet?d.space.xl:width<360?14:d.space.edge,
   paddingTop:16,paddingBottom:Math.max(48,insets.bottom+32),gap:tablet?24:18}} keyboardShouldPersistTaps="handled">

  {page!=='Today'&&<Pressable accessibilityRole="button" onPress={()=>switchPage('Today')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'700'}}>‹ Back to Today</Text></Pressable>}
  {page==='Today'?<>
     <View style={{flexDirection:'row',alignItems:'center',gap:9,flexWrap:'wrap'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open sanctuary menu" accessibilityHint="You can also swipe right from the left edge of Today." onPress={()=>setDrawerOpen(true)} style={{minWidth:44,minHeight:44,justifyContent:'center'}}><BrandMark size={44}/></Pressable>
      <View style={{flex:1,minWidth:90}}><Text style={{fontFamily:serif,color:c.text,fontSize:tablet?32:27,lineHeight:tablet?40:34}}>{greeting}</Text><Text style={{fontSize:12,lineHeight:17,color:c.muted}}>{date}</Text></View>
      {([{label:'Search',icon:'search',action:()=>navigation.navigate('ResearchLibrary')}]).map(item=><Pressable key={item.label} accessibilityRole="button" accessibilityLabel={item.label} onPress={item.action} style={{width:44,height:44,borderRadius:22,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,alignItems:'center',justifyContent:'center'}}>{icon(item.icon,21,c.gold)}</Pressable>)}
     </View>
   <View style={{backgroundColor:'#171710',borderRadius:28,borderCurve:'continuous',overflow:'hidden',borderWidth:0,minHeight:tablet?270:220}}>
    <DailyBreadBackdrop/>
    <View style={{padding:22,gap:8}}>
     <Pressable accessibilityRole="button" accessibilityLabel={'Daily Bread: '+verse.label+(verse.text?'. '+verse.text:'')} accessibilityHint="Open the full Scripture passage" onPress={()=>open(actions[0])} style={{gap:10,paddingVertical:12}}>
      <Text style={{...d.type.eyebrow,color:'#F4CB70'}}>WORD OF THE DAY · DAILY BREAD</Text>
      <Text style={{fontFamily:serif,fontSize:tablet?32:24,lineHeight:tablet?46:35,color:'#FFF5DF',maxWidth:680}}>{verse.text||verse.label}</Text>
      <Text style={{fontFamily:serif,fontSize:19,lineHeight:26,color:'#F4CB70',fontStyle:'italic'}}>{verse.label}</Text><Text style={{color:'#E8D9B9',fontSize:12}}>{verse.edition} · Read full passage ›</Text>
     </Pressable>
     <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open your streak and sanctuary menu" onPress={()=>setDrawerOpen(true)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:'#F4CB70',fontWeight:'700'}}>{checkinReady?streak.count+' day streak':'Streak —'} ›</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Share today's Scripture" disabled={!verse.text} onPress={()=>void Share.share({message:verse.text+'\n'+verse.label+' · '+verse.edition}).catch(()=>{})} style={{minHeight:44,justifyContent:'center',paddingHorizontal:8}}><Text style={{color:'#F4CB70',fontWeight:'700'}}>Share ↗</Text></Pressable>
     </View>
    </View>
   </View>
   <DailyEncounter compact owner={owner} date={now} active={focused&&page==='Today'} onRead={v=>navigation.getParent()?.navigate('BibleTab',{studyReference:{edition:v.edition,book:v.book,chapter:v.chapter,verse:v.verse}})} onPrayer={()=>navigation.getParent()?.navigate('Liturgy')} onPsalter={()=>navigation.navigate('Psalter')} onCalendar={()=>navigation.getParent()?.navigate('Calendar')} onFather={()=>navigation.getParent()?.navigate('ChatWithFathers')} onJournal={()=>navigation.navigate('PersonalSanctuary')}/>
   <View style={{gap:8}}><View style={{flexDirection:stackedControls?'column':'row',alignItems:stackedControls?'flex-start':'center',justifyContent:'space-between',gap:8}}>{heading('Patristic Wisdom')}<Pressable accessibilityRole="button" onPress={()=>navigation.navigate('PatristicWisdom')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'700'}}>View all ›</Text></Pressable></View>
    {!tipVerified&&<Text style={{...d.type.supporting,color:c.muted,paddingVertical:12}}>{verifiedWords===null?'Checking the historical source…':'Today’s excerpt is unavailable in the installed historical source. Explore the library for other readings.'}</Text>}
    {tipVerified&&[tip].map(w=><Pressable key={w.father.workId+':'+w.father.quote} accessibilityRole="button" onPress={()=>{if(!verifiedWords?.has(w))return;setDailyPrompt(w);setWordOpen(true);}} style={{flex:1,backgroundColor:c.porphyryWash,borderColor:c.border,borderWidth:1,borderRadius:24,padding:17,gap:10}}><View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={{flex:1}}><Text style={{...d.type.eyebrow,color:c.porphyry}}>PATRISTIC MYSTIC WORD</Text><Text style={{...d.type.headline,color:c.text}}>{w.title}</Text></View><WitnessPortrait name={w.father.author}/></View><Text style={{fontFamily:serif,fontSize:21,lineHeight:29,color:c.text}}>“{w.father.quote}”</Text><Text style={{...d.type.supporting,color:c.muted}}>{w.father.author} · {w.father.reference}</Text><Text style={{color:c.gold,fontWeight:'700'}}>Read reflection ›</Text></Pressable>)}
   </View>
   <View style={{gap:6,borderTopWidth:1,borderColor:c.border,paddingTop:14}}>
    <Pressable accessibilityRole="button" onPress={()=>navigation.getParent()?.navigate('BibleTab',{studyReference:readingParams})} style={{minHeight:48,flexDirection:'row',alignItems:'center',gap:12}}>{icon('bookmark',22)}<View style={{flex:1,gap:3}}><Text style={{...d.type.headline,color:c.text}}>Continue Scripture reading</Text><Text style={{...d.type.supporting,color:c.muted}}>{last?.label||reading[0]}</Text></View><Text style={{color:c.gold,fontSize:22}}>›</Text></Pressable>
    <Pressable accessibilityRole="button" onPress={()=>setDrawerOpen(true)} style={{minHeight:48,flexDirection:'row',alignItems:'center',gap:12}}>{icon('compass',22)}<View style={{flex:1,gap:3}}><Text style={{...d.type.headline,color:c.text}}>Explore your sanctuary</Text><Text style={{...d.type.supporting,color:c.muted}}>Formation, library, sacred spaces and ministry</Text></View><Text style={{color:c.gold,fontSize:22}}>›</Text></Pressable>
   </View>
   <Pressable accessibilityRole="button" accessibilityState={{expanded:moreToday}} onPress={()=>setMoreToday(v=>!v)} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>{heading('More from your sanctuary')}<Text style={{color:c.gold,fontSize:24}}>{moreToday?'−':'+'}</Text></Pressable>
   {moreToday&&<>
   <View style={{gap:8}}>{heading('Listen & grow')}
   <Pressable accessibilityRole="button" accessibilityLabel={'Listen to '+episode.title} onPress={()=>setAudio(episode)} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:14,padding:16,borderRadius:26,borderCurve:'continuous',overflow:'hidden',backgroundColor:c.panel,borderWidth:1,borderColor:c.border,opacity:pressed?.76:1})}>
    <View style={{width:50,height:50,borderRadius:25,backgroundColor:c.crimsonWash,alignItems:'center',justifyContent:'center'}}>{icon('play',23,c.crimson)}</View>
    <View style={{flex:1,gap:4}}><Text style={[d.type.eyebrow,{color:c.crimson}]}>FROM TORN VEIL MINISTRIES</Text><Text style={[d.type.section,{color:c.text}]}>{episode.title}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{episode.minutes} min · Original ministry recording</Text></View>
   </Pressable>
   <Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Teachings')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Explore ministry teachings ›</Text></Pressable></View>
   {authorCards.length>0&&<Pressable accessibilityRole="button" onPress={()=>navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read',trackId:authorCards[0].trackId}})} style={{paddingVertical:12,gap:8,borderTopWidth:1,borderColor:c.border}}><Text style={{...d.type.eyebrow,color:c.gold}}>FROM THE BOOK</Text><Text style={{fontFamily:serif,fontSize:21,lineHeight:30,color:c.text}}>“{authorCards[0].text}”</Text><Text style={{...d.type.supporting,color:c.muted}}>Alberto Carlesimo · {authorCards[0].label}</Text><Text style={{color:c.gold,fontWeight:'600'}}>Read the passage ›</Text></Pressable>}
   <View style={{gap:0,borderTopWidth:1,borderColor:c.border}}>{([{title:'Quiet with God',detail:'The Secret Place',route:'SecretPlace',icon:'prayer'},{title:'Discover the ancient faith',detail:'Apostolic Timeline',route:'ApostolicTimeline',icon:'fathers'},{title:'Life together',detail:'Community',route:'Community',icon:'person'}]).map(item=><Pressable key={item.route} accessibilityRole="button" onPress={()=>navigation.navigate(item.route)} style={{minHeight:60,flexDirection:'row',alignItems:'center',gap:13,borderBottomWidth:1,borderColor:c.border,paddingVertical:8}}>{icon(item.icon,23,c.gold)}<View style={{flex:1,gap:3}}><Text style={{...d.type.headline,color:c.text}}>{item.title}</Text><Text style={{...d.type.supporting,color:c.muted}}>{item.detail}</Text></View><Text style={{color:c.gold,fontSize:22}}>›</Text></Pressable>)}</View>

   {formationCount!==null&&<Pressable accessibilityRole="button" accessibilityLabel="Continue School of Sonship" onPress={()=>navigation.navigate('Journey',nextStage?{id:stageId(nextStage.id)}:{id:''})} style={{borderRadius:22,borderCurve:'continuous',borderWidth:1,borderColor:c.border,backgroundColor:c.amberWash,padding:16,gap:8}}><View style={{flexDirection:'row',alignItems:'center',gap:12}}><View style={{flex:1,gap:4}}><Text style={{...d.type.eyebrow,color:c.gold}}>SCHOOL OF SONSHIP · {formationCount}/{sonship.length}</Text><Text style={{...d.type.section,color:c.text}}>{nextStage?.title||'Revisit your formation'}</Text><Text style={{...d.type.supporting,color:c.muted}}>{formationCount===0?'Begin your journey in Christ':nextStage?'Continue your next unfinished study':'All stages marked complete'}</Text></View><Text style={{color:c.gold,fontSize:24}}>›</Text></View><View accessibilityRole="progressbar" accessibilityValue={{min:0,max:sonship.length,now:formationCount}} style={{height:4,borderRadius:2,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:4,width:(formationCount/sonship.length*100)+'%',backgroundColor:c.gold}}/></View></Pressable>}

   <Pressable accessibilityRole="button" accessibilityState={{disabled:!checkinReady||checkinBusy||streak.checkedToday}} disabled={!checkinReady||checkinBusy||streak.checkedToday} onPress={()=>void checkIn()} style={{minHeight:48,justifyContent:'center',alignItems:'center',padding:12,borderRadius:24,backgroundColor:streak.checkedToday?c.emeraldWash:c.gold,borderWidth:1,borderColor:c.border}}><Text style={{color:streak.checkedToday?c.emerald:c.inverse,fontWeight:'700',textAlign:'center'}}>{streak.checkedToday?'Today’s check-in complete ✓':checkinBusy?'Saving…':checkinReady?'Mark today’s check-in':'Loading check-ins…'}</Text></Pressable>
   <View style={{gap:8}}><View style={{flexDirection:stackedControls?'column':'row',alignItems:stackedControls?'flex-start':'center',justifyContent:'space-between',gap:8}}>{heading('Apostolic Timeline')}<Pressable accessibilityRole="button" onPress={()=>navigation.navigate('ApostolicTimeline')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'700'}}>Explore ›</Text></Pressable></View>
    <SanctuaryCarousel label="historical witness" items={timeline} keyFor={e=>e.id} renderItem={(e,i)=><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('ApostolicTimeline',{eventId:e.id})} style={{flex:1,backgroundColor:[c.amberWash,c.lapisWash,c.porphyryWash,c.emeraldWash][i%4],borderColor:c.border,borderWidth:1,borderRadius:24,padding:16,gap:9}}><View style={{flexDirection:'row',gap:12,alignItems:'center'}}><WitnessPortrait id={e.id} name={e.title} size={76}/><View style={{flex:1,gap:5}}><Text style={{...d.type.eyebrow,color:c.gold}}>{e.period}</Text><Text style={{...d.type.section,color:c.text}}>{e.title}</Text></View></View><Text style={{...d.type.body,color:c.text}}>{e.theme}</Text><Text style={{...d.type.supporting,color:c.muted}}>Witness {i+1} of {timeline.length} · Open study ›</Text></Pressable>}/>
   </View>
   <View style={{gap:10}}>{bookWords.length>0&&heading('From the book')}{bookWords.length>0?<SanctuaryCarousel label="author quote" items={authorCards} keyFor={q=>q.text} renderItem={q=><Pressable accessibilityRole="button" onPress={()=>navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read',trackId:q.trackId}})} style={{flex:1,borderRadius:22,borderWidth:1,borderColor:c.border,backgroundColor:c.amberWash,padding:18,gap:10}}><Text style={{fontFamily:serif,fontSize:21,lineHeight:31,color:c.text}}>“{q.text}”</Text><Text style={{...d.type.supporting,color:c.muted}}>Alberto Carlesimo · {q.label}</Text><Text style={{color:c.gold,fontWeight:'600'}}>Read the passage ›</Text></Pressable>}/>:null}</View>
   <View style={{gap:d.space.md}}>
    {heading('Read & listen')}
    <View style={{gap:d.space.md,borderRadius:d.radius.hero,borderWidth:1,borderColor:c.border,overflow:'hidden',padding:d.space.base}}>
     <GlassBackdrop radius={d.radius.hero}/>
     <View style={{flexDirection:'row',alignItems:'center',gap:d.space.base}}>
      {visibleEpubCover?<Image source={{uri:visibleEpubCover}} resizeMode="contain" accessibilityLabel="Original EPUB cover" onError={()=>setFailedEpubCover(visibleEpubCover)} style={{width:82,aspectRatio:1600/2319,borderRadius:5}}/>:bookCover?<ActualBookCover cover={bookCover} width={82}/>:<View style={{width:82,height:112,borderRadius:8,backgroundColor:c.raised,alignItems:'center',justifyContent:'center'}}>{icon('book',32)}</View>}
      <View style={{flex:1,gap:6}}>{label('THE BOOK')}<Text style={[d.type.section,{color:c.text}]}>A House Not Made With Hands</Text><Text style={[d.type.supporting,{color:c.muted}]}>From Adam to Christ · Alberto Carlesimo</Text></View>
     </View>
     <View style={{flexDirection:stackedControls?'column':'row',gap:d.space.sm}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Read A House Not Made With Hands" onPress={()=>openBook('Read')} style={({pressed})=>({flex:1,minHeight:48,flexDirection:'row',gap:8,alignItems:'center',justifyContent:'center',borderRadius:24,borderWidth:1,borderColor:c.border,opacity:pressed?.7:1})}>{icon('book',19)}<Text style={[d.type.headline,{color:c.text}]}>Read</Text></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Listen to A House Not Made With Hands" onPress={()=>openBook('Listen',true)} style={({pressed})=>({flex:1,minHeight:48,flexDirection:'row',gap:8,alignItems:'center',justifyContent:'center',backgroundColor:c.gold,borderRadius:24,opacity:pressed?.7:1})}>{icon('play',18,c.inverse)}<Text style={[d.type.headline,{color:c.inverse}]}>Listen</Text></Pressable>
     </View>
    </View>
   </View>
   <Pressable accessibilityRole="button" accessibilityLabel="Converse with the Fathers" onPress={()=>navigation.getParent()?.navigate('ChatWithFathers')} style={({pressed})=>({overflow:'hidden',borderColor:c.border,borderWidth:1,borderRadius:26,padding:18,gap:14,opacity:pressed?.76:1})}>
    <GlassBackdrop radius={26}/><View style={{flexDirection:'row',alignItems:'center',gap:15}}>
     <View style={{width:82,height:100,borderRadius:12,borderWidth:1.5,borderColor:c.porphyry,backgroundColor:c.porphyryWash,overflow:'hidden'}}><Image source={require('../../assets/images/fathers/paul.jpg')} resizeMode="contain" style={{width:'100%',height:'100%'}}/></View>
     <View style={{flex:1,gap:5}}><Text style={[d.type.eyebrow,{color:c.porphyry}]}>THE PATRISTIC STUDY ROOM</Text><Text style={[d.type.section,{color:c.text}]}>Converse with the Fathers</Text><Text style={[d.type.supporting,{color:c.muted}]}>Explore Scripture and the original writings of the ancient teachers.</Text></View>
    </View>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderTopWidth:1,borderColor:c.border,paddingTop:12}}><Text style={{color:c.porphyry,fontWeight:'600',fontSize:15}}>Enter the study room</Text><Text style={{color:c.gold,fontSize:22}}>›</Text></View>
   </Pressable>
   <Pressable accessibilityRole="button" onPress={()=>navigation.getParent()?.navigate('BibleTab',{studyReference:readingParams})} style={{flexDirection:'row',alignItems:'center',gap:12,minHeight:60,paddingVertical:8,borderBottomWidth:1,borderColor:c.border}}>
    {icon('bookmark',22)}<View style={{flex:1,gap:2}}><Text style={[d.type.headline,{color:c.text}]}>Continue Scripture reading</Text><Text style={[d.type.supporting,{color:c.muted}]}>{last?.label||reading[0]}</Text></View><Text style={{color:c.gold,fontSize:22}}>›</Text>
   </Pressable>
   <Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Shop')} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:14,padding:16,borderRadius:d.radius.panel,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,opacity:pressed?.75:1})}><View style={{width:48,height:48,borderRadius:14,backgroundColor:c.raised,alignItems:'center',justifyContent:'center'}}>{icon('shop',26)}</View><View style={{flex:1,gap:4}}>{label('THE OFFICIAL MINISTRY STORE')}<Text style={[d.type.section,{color:c.text}]}>Patristic Mystic Shop</Text><Text style={[d.type.supporting,{color:c.muted}]}>Explore ministry merchandise</Text></View><Text style={{color:c.gold,fontSize:22}}>›</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel="Explore the Path of Sonship" onPress={()=>navigation.navigate('Journey')} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:14,padding:16,borderRadius:d.radius.panel,borderWidth:1,borderColor:c.border,overflow:'hidden',opacity:pressed?.75:1})}><GlassBackdrop radius={d.radius.panel}/><View style={{width:46,height:46,borderRadius:14,backgroundColor:c.emeraldWash,alignItems:'center',justifyContent:'center'}}>{icon('compass',26,c.emerald)}</View><View style={{flex:1,gap:4}}><Text style={[d.type.eyebrow,{color:c.emerald}]}>GUIDED FORMATION</Text><Text style={{...d.type.section,color:c.text}}>Path of Sonship</Text><Text style={{...d.type.supporting,color:c.muted}}>Eight stages · From Adam to Christ</Text></View><Text style={{color:c.gold,fontSize:22}}>›</Text></Pressable>


   <View style={{gap:10}}>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>{heading('Daily practice')}<Text style={{color:c.gold,fontWeight:'600'}}>{completed.length} / {practices.length}</Text></View>
    <View style={{height:5,borderRadius:3,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:5,width:(completed.length/practices.length*100)+'%',backgroundColor:c.gold}}/></View>
    <View style={{borderTopWidth:1,borderColor:c.border}}>
     {practices.map(item=><Pressable key={item.id} accessibilityRole="checkbox" accessibilityState={{checked:completed.includes(item.id),disabled:!practiceReady}} disabled={!practiceReady} onPress={()=>void togglePractice(item.id)} style={{flexDirection:'row',alignItems:'center',gap:12,minHeight:50,borderBottomWidth:1,borderColor:c.border}}>
      <View style={{width:24,height:24,borderRadius:12,borderWidth:1,borderColor:c.gold,backgroundColor:completed.includes(item.id)?c.gold:'transparent',alignItems:'center',justifyContent:'center'}}>{completed.includes(item.id)&&<Text style={{color:c.inverse,fontWeight:'700'}}>✓</Text>}</View>
      <Text style={{...d.type.body,color:c.text,flex:1}}>{item.title}</Text>
     </Pressable>)}
    </View>
    <Text style={{...d.type.supporting,color:c.muted}}>A personal rhythm, not a spiritual score. Progress is saved on this device.</Text>
   </View>

   <View style={{gap:d.space.md}}>
    {heading('From the Teaching Vault')}
    <Pressable accessibilityRole="button" accessibilityLabel="Open featured ministry teaching" onPress={()=>navigation.navigate('Teachings')} style={({pressed})=>({backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,borderRadius:d.radius.hero,overflow:'hidden',opacity:pressed?.8:1})}>
     <View style={{aspectRatio:16/9,backgroundColor:c.hero,justifyContent:'center',alignItems:'center'}}>
      <Image source={{uri:'https://i.ytimg.com/vi/kenfvG38lcI/hqdefault.jpg'}} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>
      <View style={{width:52,height:52,borderRadius:26,backgroundColor:'rgba(21,19,16,0.85)',borderWidth:1,borderColor:'#E5C78C',alignItems:'center',justifyContent:'center'}}>{icon('play',22,'#E5C78C')}</View>
     </View>
     <View style={{padding:d.space.edge,gap:8}}>
      <Text style={[d.type.eyebrow,{color:'#FFE09A'}]}>FEATURED · 73 MIN</Text>
      <Text style={[d.type.section,{color:c.onHero}]}>Wisdom From Above vs. Earthly Wisdom</Text>
      <Text style={[d.type.supporting,{color:'#D6C4A5'}]}>Torn Veil Ministries · James 3</Text>
      <Text style={[d.type.headline,{color:'#FFE09A'}]}>Explore teachings  ›</Text>
     </View>
    </Pressable>
   </View>

   <View style={{gap:d.space.md}}>
    {heading('Explore the ancient faith')}
    <LocalHorizontalScroll horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" contentContainerStyle={{gap:14,paddingVertical:4}}>
     {([{item:collections.Formation[0],image:require('../../assets/images/fathers/paul.jpg')},{item:collections.Formation[1],image:require('../../assets/images/fathers/john.jpg')},{item:collections.Formation[2],image:require('../../assets/images/fathers/irenaeus.jpg')},{item:collections.Ministry[0],image:require('../../assets/images/original-banner.webp')}]).map(({item,image})=><Pressable key={item.title} accessibilityRole="button" onPress={()=>open(item)} style={{width:tablet?270:210,gap:8}}><View style={{height:156,borderRadius:20,overflow:'hidden',backgroundColor:c.quiet,borderWidth:1,borderColor:c.border}}><Image source={image} resizeMode={item.route==='Teachings'?'cover':'contain'} style={{width:'100%',height:'100%'}}/></View><Text style={[d.type.section,{color:c.text}]}>{item.title}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{item.detail} ›</Text></Pressable>)}
    </LocalHorizontalScroll>
    <Pressable accessibilityRole="button" onPress={()=>switchPage('Explore')} style={{minHeight:44,alignItems:'center',justifyContent:'center'}}>
     <Text style={[d.type.headline,{color:c.gold}]}>Explore all collections  ›</Text>
    </Pressable>
   </View>
   </>}
  </>:<>
   <View style={{gap:4}}>
    {label('A LIBRARY FOR THE LIFE OF FAITH')}
    <Text style={[d.type.display,{color:c.text}]}>Explore</Text>
    <Text style={[d.type.body,{color:c.muted}]}>Scripture, the ancient witnesses and spiritual formation.</Text>
   </View>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
    {Object.keys(collections).map(name=><Pressable key={name} accessibilityRole="button" accessibilityState={{selected:category===name}}
     onPress={()=>setCategory(name)} style={({pressed})=>({flexGrow:1,borderRadius:d.radius.pill,paddingVertical:12,paddingHorizontal:14,
      minHeight:44,alignItems:'center',backgroundColor:category===name?c.gold:c.panel,borderColor:c.border,borderWidth:1,opacity:pressed?.75:1})}>
     <Text style={{color:category===name?c.inverse:c.text,fontSize:14,fontWeight:'600'}}>{name}</Text>
    </Pressable>)}
   </View>
   {collectionRows(collections[category])}
  </>}
 {audio&&<AudioPlayer key={audio.id} episode={audio} onClose={()=>setAudio(null)}/>}
 <SanctuaryDrawer visible={focused&&drawerOpen} streak={streak.count} ready={checkinReady} reduced={reduceMotion} onClose={()=>setDrawerOpen(false)} onNavigate={item=>{setDrawerOpen(false);if(!focused)return;if(item.tab)navigation.getParent()?.navigate(item.route,item.params);else navigation.navigate(item.route,item.params);}}/>
 <PatristicWordModal visible={focused&&wordOpen&&!drawerOpen&&activeWordVerified} word={dailyPrompt||tip} bookVerified={!!verifiedTipTrack} onClose={()=>setWordOpen(false)} onSource={readTipFather} onBook={readTipBook}/>
 </Animated.ScrollView></View></GestureDetector>;
}
