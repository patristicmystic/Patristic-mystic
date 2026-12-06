
import React,{useState,useCallback,useRef,useEffect} from 'react';
import ActualBookCover,{useImportedBookCover} from '../components/ActualBookCover';
import {BrandMark} from '../components/BrandIdentity';
import {AudioPlayer} from '../components/EarlyTeachings';
import {earlyTeachings,type EarlyTeaching} from '../data/earlyTeachings';
import {View,Text,Image,Pressable,ScrollView,Animated,AccessibilityInfo,AppState,Platform,useWindowDimensions,Share,Alert,Linking} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg,{Path,Defs,LinearGradient,Stop,Rect} from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect,useIsFocused} from '@react-navigation/native';
import {useEdgeBack} from '../components/EdgeBack';
import {canPopTab,popTab} from '../navigation/tabBack';
import {sectionColor} from '../theme/earlyChurchPalette';
import PatristicWordModal from '../components/PatristicWordModal';
import DailyEncounter from '../components/DailyEncounter';
import {useLaunchReady} from '../components/LaunchReady';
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
 {title:'Scripture',detail:'Greek and English',icon:'book',route:'BibleTab',tab:true},
 {title:'The Fathers',detail:'Ancient witnesses',icon:'fathers',route:'ChatWithFathers',tab:true},
 {title:'Greek Studies',detail:'Language of Scripture',icon:'book',route:'Lexicon',tab:true},
 {title:'The Living Temple',detail:'Eden and the Temple',icon:'temple',route:'SacredSpaces'},
 {title:'Apostolic Timeline',detail:'The historical witnesses',icon:'fathers',route:'ApostolicTimeline'},
 {title:'Research',detail:'Study resources',icon:'search',route:'ResearchLibrary'},
{title:'Ancient Library',detail:'Study resources',icon:'search',route:'AncientLibrary'},
 {title:'Saved Research',detail:'Your collection',icon:'bookmark',route:'Bookmarks'}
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
 {title:'Ministry Studio',detail:'Administration',icon:'settings',route:'Admin'}
 ]
};

export default function TodayDashboard(props:any){const {session}=useAuth();return <Dashboard key={session?.user.id||'guest'} {...props}/>;}
function Dashboard({navigation}:any){
 const {session}=useAuth();const owner=session?.user.id||'guest';const bookCover=useImportedBookCover();
 const {colors:c}=useAppearance();
 const {width,fontScale}=useWindowDimensions();
 const insets=useSafeAreaInsets();
 const tablet=width>=760;
 const [page,setPage]=useState('Today');
 const focused=useIsFocused();
 const dashboardBack=useEdgeBack(()=>focused&&(page!=='Today'||canPopTab(navigation.getParent())),()=>{if(page!=='Today')switchPage('Today');else popTab(navigation.getParent());});
 const scrollY=useRef(new Animated.Value(0)).current;
 const scrollRef=useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
 function switchPage(next:string){setPage(next);scrollRef.current?.scrollTo({y:0,animated:false});}
 const [reduceMotion,setReduceMotion]=useState(true);
 useEffect(()=>{let active=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setReduceMotion(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{active=false;sub.remove()};},[]);
 const parallax=scrollY.interpolate({inputRange:[0,300],outputRange:[0,60],extrapolate:'clamp'});
 const [category,setCategory]=useState('Library');
 const [last,setLast]=useState<any>(null);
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
 const launched=useLaunchReady();const [wordOpen,setWordOpen]=useState(false);const [dailyPrompt,setDailyPrompt]=useState<ReturnType<typeof patristicMysticWord>|null>(null);
 const tip=patristicMysticWord(now);const dateKey=localDayKey(now);
 const shownKey='pm.daily.word.shown.v1.'+owner;
 const openedDay=useRef('');
 const [foreground,setForeground]=useState(AppState.currentState!=='background'&&AppState.currentState!=='inactive');
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>{setForeground(state==='active');if(state==='active')setNow(new Date());});return()=>sub.remove();},[]);
 useEffect(()=>{if(!focused)setWordOpen(false);},[focused]);
 function showTip(){openedDay.current=shownKey+':'+dateKey;setDailyPrompt(tip);setWordOpen(true);void AsyncStorage.setItem(shownKey,dateKey).catch(()=>{});}
 useEffect(()=>{if(!launched||!focused||!foreground||wordOpen||page!=='Today')return;let live=true;const timer=setTimeout(()=>{void (async()=>{try{if(await AsyncStorage.getItem(shownKey)===dateKey||!live||openedDay.current===shownKey+':'+dateKey)return;openedDay.current=shownKey+':'+dateKey;setDailyPrompt(tip);setWordOpen(true);void AsyncStorage.setItem(shownKey,dateKey).catch(()=>{});}catch{}})();},650);return()=>{live=false;clearTimeout(timer);};},[launched,focused,foreground,wordOpen,page,dateKey,shownKey]);
 function readTipBook(){const trackId=findDailyWordTrack(activeBook,dailyPrompt||tip);if(!trackId){Alert.alert('Book source',isCompleteBook(activeBook)?'This quotation was not located in the installed edition.':'Install the complete private book to open this quotation in its chapter.',[{text:'Keep reading',style:'cancel'},{text:'Open Book',onPress:()=>{setWordOpen(false);navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read'}});}}]);return;}setWordOpen(false);navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read',trackId}});}
 function readTipFather(){setWordOpen(false);const f=(dailyPrompt||tip).father;navigation.navigate('AncientLibrary',{workId:f.workId,readingPage:f.page,collection:'Christian',query:''});}
 useFocusEffect(useCallback(()=>{let active=true;setNow(new Date());const timer=setInterval(()=>{if(active)setNow(new Date());},60000);async function restoreWords(){const currentBook=privateDeviceBook||bundledBook;if(isCompleteBook(currentBook)){if(active)setActiveBook(currentBook);return;}try{const file=new File(Paths.document,'pm-complete-book-v2.json');if(!file.exists)return;const book=parseAudiobook(await file.text());if(active&&isCompleteBook(book))setActiveBook(book);}catch{}}void restoreWords();return()=>{active=false;clearInterval(timer);};},[]));
 const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 const date=now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 const verse=dailyScripture(now);
 const reading=[verse.label,verse.book,verse.chapter];
 const word=wordOfDay(now,bookWords);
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
    width:tablet?'48.7%':'48%',minHeight:142,borderRadius:d.radius.panel,borderCurve:'continuous',
    padding:d.space.base,gap:d.space.md,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,
    opacity:pressed?.76:1
   })}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
    {item.route==='BookTab'&&bookCover?<ActualBookCover cover={bookCover} width={44}/>:<View style={{width:42,height:42,borderRadius:14,backgroundColor:sectionColor(c,item.route).wash,alignItems:'center',justifyContent:'center'}}>{icon(item.icon,24,sectionColor(c,item.route).ink)}</View>}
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
 function openBook(mode:'Read'|'Listen'|'Study',play=false){navigation.getParent()?.navigate('BookTab',{bookRequest:{mode,play,id:Date.now()}});}
 const readingParams=last?{edition:last.edition,book:last.book.toUpperCase(),chapter:last.chapter,verse:last.verse}:{edition:verse.edition,book:verse.book,chapter:verse.chapter,verse:verse.verse};

 return <Animated.ScrollView {...dashboardBack} ref={scrollRef} style={{flex:1,backgroundColor:c.background}} onScroll={Animated.event([{nativeEvent:{contentOffset:{y:scrollY}}}],{useNativeDriver:true})} scrollEventThrottle={16}
  contentContainerStyle={{width:'100%',maxWidth:960,alignSelf:'center',paddingHorizontal:tablet?d.space.xl:d.space.edge,
   paddingTop:16,paddingBottom:36,gap:tablet?28:20}} keyboardShouldPersistTaps="handled">

  <View style={{flexDirection:'row',alignItems:'center',gap:d.space.md}}>
   <Pressable accessibilityRole="button" accessibilityLabel="Open my account and app preferences" onPress={()=>navigation.getParent()?.navigate('AccountTab')} style={{minWidth:44,minHeight:44,justifyContent:'center'}}><BrandMark size={44}/></Pressable>
   <View style={{flex:1,gap:2}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>TORN VEIL MINISTRIES</Text>
    <Text style={[d.type.section,{color:c.text,fontSize:25,lineHeight:31}]}>Patristic Mystic</Text>
   </View>
   <Pressable accessibilityRole="button" accessibilityLabel="Open Patristic Mystic Shop" onPress={()=>navigation.navigate('Shop')} style={({pressed})=>({width:44,height:44,borderRadius:22,borderWidth:1,borderColor:c.border,overflow:'hidden',alignItems:'center',justifyContent:'center',opacity:pressed?.6:1})}><GlassBackdrop radius={22}/>{icon('shop',22)}</Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel="Search library" onPress={()=>navigation.navigate('ResearchLibrary')}
    style={({pressed})=>({width:44,height:44,borderRadius:22,borderWidth:1,borderColor:c.border,overflow:'hidden',alignItems:'center',justifyContent:'center',opacity:pressed?.6:1})}><GlassBackdrop radius={22}/>{icon('search')}</Pressable>

  </View>


  <View style={{flexDirection:'row',gap:5,padding:4,borderRadius:d.radius.pill,overflow:'hidden',borderWidth:1,borderColor:c.border}}>
   <GlassBackdrop/>{['Today','Explore','Shop'].map(name=><Pressable key={name} accessibilityRole="button" accessibilityState={{selected:page===name}}
    onPress={()=>name==='Shop'?navigation.navigate('Shop'):switchPage(name)} style={({pressed})=>({flex:1,minHeight:44,padding:10,borderRadius:d.radius.pill,alignItems:'center',
    justifyContent:'center',backgroundColor:page===name?c.raised:'transparent',opacity:pressed?.75:1})}>
    <Text style={{color:page===name?c.gold:c.text,fontWeight:'600',fontSize:15}}>{name==='Shop'?'Shop ↗':name}</Text>
   </Pressable>)}
  </View>

  {page==='Today'?<>
   <DailyEncounter owner={owner} date={now} active={focused&&page==='Today'} onRead={v=>navigation.getParent()?.navigate('BibleTab',{studyReference:{edition:v.edition,book:v.book,chapter:v.chapter,verse:v.verse}})} onPrayer={()=>navigation.getParent()?.navigate('Liturgy')} onPsalter={()=>navigation.navigate('Psalter')} onCalendar={()=>navigation.getParent()?.navigate('Calendar')} onFather={()=>navigation.getParent()?.navigate('ChatWithFathers')} onJournal={()=>navigation.navigate('PersonalSanctuary')}/>
   <View style={{gap:12}}>{heading('Your sanctuary')}<Text style={{...d.type.supporting,color:c.muted}}>Study, prayer and formation — connected in one place.</Text><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:10}}>{([{title:'Apostolic Study Bible',detail:last?.label||'Read and study Scripture',icon:'book',route:'BibleTab',tab:true,params:{studyReference:readingParams},wash:c.lapisWash,ink:c.lapis},{title:'The Secret Place',detail:'Stillness and communion',icon:'prayer',route:'SecretPlace',wash:c.emeraldWash,ink:c.emerald},{title:'School of Sonship',detail:'Eight stages of formation',icon:'person',route:'Journey',wash:c.amberWash,ink:c.gold},{title:'The Living Temple',detail:'Explore sacred spaces',icon:'temple',route:'SacredSpaces',wash:c.emeraldWash,ink:c.emerald},{title:'Apostolic Timeline',detail:'The ancient witnesses',icon:'fathers',route:'ApostolicTimeline',wash:c.porphyryWash,ink:c.porphyry},{title:'Encounter Journal',detail:'Reflect and remember',icon:'journal',route:'PersonalSanctuary',wash:c.crimsonWash,ink:c.crimson}] as (Item&{wash:string;ink:string})[]).map(item=><Pressable key={item.title} accessibilityRole="button" onPress={()=>open(item)} style={({pressed})=>({width:fontScale>1.3?'100%':tablet?'32%':'48%',minHeight:132,padding:16,gap:9,borderRadius:24,borderCurve:'continuous',borderWidth:1,borderColor:c.border,backgroundColor:item.wash,opacity:pressed?.72:1})}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>{icon(item.icon,27,item.ink)}<Text style={{color:item.ink,fontSize:20}}>›</Text></View><Text style={{...d.type.headline,color:c.text}}>{item.title}</Text><Text style={{...d.type.supporting,color:c.muted}}>{item.detail}</Text></Pressable>)}</View></View>

   <View style={{borderRadius:28,borderCurve:'continuous',overflow:'hidden',backgroundColor:c.hero,borderWidth:1,borderColor:c.heroLine}}>
    <Image source={require('../../assets/images/original-banner.webp')} resizeMode="cover" style={{width:'100%',height:tablet?200:142}} accessible={false}/>
    <View style={{padding:tablet?26:18,gap:8,alignItems:'center'}}>
     <Text style={[d.type.eyebrow,{color:'#F4CB70',textAlign:'center'}]}>{date.toUpperCase()}</Text>
     <Text style={[d.type.display,{color:c.onHero,textAlign:'center',fontSize:tablet?40:32,lineHeight:tablet?49:40}]}>{greeting}</Text>
     <Text style={{...d.type.supporting,color:'#E2D1AF',textAlign:'center'}}>Early Church wisdom for daily life</Text>
    </View>
   </View>
   <Pressable accessibilityRole="button" accessibilityLabel={'Open Patristic Mystic Word: '+tip.title} onPress={showTip} style={({pressed})=>({borderRadius:28,borderCurve:'continuous',overflow:'hidden',borderWidth:1,borderColor:c.heroLine,backgroundColor:c.hero,opacity:pressed?.78:1})}>
    <View style={{flexDirection:'row',alignItems:'center',gap:16,padding:20}}>
     <View style={{flex:1,gap:8}}><Text style={[d.type.eyebrow,{color:'#F4CB70'}]}>DAILY WORD · REFLECTION</Text><Text style={[d.type.title,{color:c.onHero}]}>Patristic Mystic Word</Text><Text style={{...d.type.section,color:'#F4CB70',fontStyle:'italic'}}>{tip.title}</Text><View style={{alignSelf:'flex-start',borderRadius:22,borderWidth:1,borderColor:'#B88B43',paddingHorizontal:15,minHeight:44,justifyContent:'center',backgroundColor:'#38321E'}}><Text style={{color:'#FFF5DF',fontWeight:'600'}}>Open today's word  ›</Text></View></View>
     {bookCover?<ActualBookCover cover={bookCover} width={tablet?116:82}/>:<BrandMark size={tablet?116:76}/>}
    </View>
   </Pressable>
   <View style={{flexDirection:tablet?'row':'column',gap:12}}>
    <Pressable accessibilityRole="button" accessibilityLabel={'Word of the day: '+word.label} onPress={openDailyWord} style={({pressed})=>({flex:1,borderRadius:24,borderWidth:1,borderColor:c.border,overflow:'hidden',padding:18,gap:10,opacity:pressed?.76:1})}>
     <GlassBackdrop radius={24}/><View style={{flexDirection:'row',alignItems:'center',gap:12}}><Image source={require('../../assets/images/fathers/paul.jpg')} resizeMode="contain" style={{width:48,height:60,borderRadius:8,backgroundColor:c.quiet}}/><View style={{flex:1}}>{label('WORD OF THE DAY')}<Text style={{...d.type.headline,color:c.text}}>{word.label}</Text></View></View>
     <Text style={{fontFamily:serif,color:c.text,fontSize:19,lineHeight:28}}>{word.text?'“'+word.text+'”':word.label}</Text><Text style={{color:c.gold,fontWeight:'600'}}>Read the source  ›</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={'Scripture of the day: '+verse.label} onPress={()=>open(actions[0])} style={({pressed})=>({flex:1,borderRadius:24,borderWidth:1,borderColor:c.border,overflow:'hidden',padding:18,gap:10,opacity:pressed?.76:1})}>
     <GlassBackdrop radius={24}/><View style={{flexDirection:'row',alignItems:'center',gap:12}}><View style={{width:48,height:48,borderRadius:15,backgroundColor:c.raised,alignItems:'center',justifyContent:'center'}}>{icon('book',25)}</View><View style={{flex:1}}>{label('SCRIPTURE OF THE DAY')}<Text style={[d.type.section,{color:c.text}]}>{verse.label}</Text></View></View>
     {!!verse.text&&<Text style={{fontFamily:serif,color:c.text,fontSize:19,lineHeight:28}}>{verse.text}</Text>}<Text style={{color:c.gold,fontWeight:'600'}}>Open Scripture  ›</Text>
    </Pressable>
   </View>
      <Pressable accessibilityRole="button" accessibilityLabel={'Listen to '+episode.title} onPress={()=>setAudio(episode)} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:14,padding:16,borderRadius:26,borderCurve:'continuous',overflow:'hidden',borderWidth:1,borderColor:c.border,opacity:pressed?.76:1})}>
    <GlassBackdrop radius={26}/><View style={{width:50,height:50,borderRadius:25,backgroundColor:c.crimsonWash,alignItems:'center',justifyContent:'center'}}>{icon('play',23,c.crimson)}</View>
    <View style={{flex:1,gap:4}}><Text style={[d.type.eyebrow,{color:c.crimson}]}>FEATURED TEACHING</Text><Text style={[d.type.section,{color:c.text}]}>{episode.title}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{episode.minutes} min · Original ministry recording</Text></View>
   </Pressable>
   <View style={{gap:d.space.md}}>
    {heading('Read & listen')}
    <View style={{gap:d.space.md,borderRadius:d.radius.hero,borderWidth:1,borderColor:c.border,overflow:'hidden',padding:d.space.base}}>
     <GlassBackdrop radius={d.radius.hero}/>
     <View style={{flexDirection:'row',alignItems:'center',gap:d.space.base}}>
      {bookCover?<ActualBookCover cover={bookCover} width={82}/>:<View style={{width:82,height:112,borderRadius:8,backgroundColor:c.raised,alignItems:'center',justifyContent:'center'}}>{icon('book',32)}</View>}
      <View style={{flex:1,gap:6}}>{label('THE BOOK')}<Text style={[d.type.section,{color:c.text}]}>A House Not Made With Hands</Text><Text style={[d.type.supporting,{color:c.muted}]}>From Adam to Christ · Alberto Carlesimo</Text></View>
     </View>
     <View style={{flexDirection:'row',gap:d.space.sm}}>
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
   <Pressable accessibilityRole="button" accessibilityState={{expanded:moreToday}} onPress={()=>setMoreToday(v=>!v)} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>{heading('More for today')}<Text style={{color:c.gold,fontSize:24}}>{moreToday?'−':'+'}</Text></Pressable>
   {moreToday&&<>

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

   </>}
   <View style={{gap:d.space.md}}>
    {heading('Explore the ancient faith')}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" contentContainerStyle={{gap:14,paddingVertical:4}}>
     {([{item:collections.Formation[0],image:require('../../assets/images/fathers/paul.jpg')},{item:collections.Formation[1],image:require('../../assets/images/fathers/john.jpg')},{item:collections.Formation[2],image:require('../../assets/images/fathers/irenaeus.jpg')},{item:collections.Ministry[0],image:require('../../assets/images/original-banner.webp')}]).map(({item,image})=><Pressable key={item.title} accessibilityRole="button" onPress={()=>open(item)} style={{width:tablet?270:210,gap:8}}><View style={{height:156,borderRadius:20,overflow:'hidden',backgroundColor:c.quiet,borderWidth:1,borderColor:c.border}}><Image source={image} resizeMode={item.route==='Teachings'?'cover':'contain'} style={{width:'100%',height:'100%'}}/></View><Text style={[d.type.section,{color:c.text}]}>{item.title}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{item.detail} ›</Text></Pressable>)}
    </ScrollView>
    <Pressable accessibilityRole="button" onPress={()=>switchPage('Explore')} style={{minHeight:44,alignItems:'center',justifyContent:'center'}}>
     <Text style={[d.type.headline,{color:c.gold}]}>Explore all collections  ›</Text>
    </Pressable>
   </View>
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
 <PatristicWordModal visible={focused&&wordOpen} word={dailyPrompt||tip} bookVerified={!!findDailyWordTrack(activeBook,dailyPrompt||tip)} onClose={()=>setWordOpen(false)} onSource={readTipFather} onBook={readTipBook}/>
 </Animated.ScrollView>;
}
