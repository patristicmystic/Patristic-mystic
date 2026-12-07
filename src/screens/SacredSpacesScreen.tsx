
import {useAuth} from '../auth/Auth';
import {Image,View as NativeView,Text as NativeText,Pressable as NativePressable,Linking,Alert,Modal,ScrollView,useWindowDimensions,AccessibilityInfo,Platform} from 'react-native';
import React,{useState,useEffect,useRef} from 'react';
import SacredSpaceModel from '../components/SacredSpaceModel';
import {stationView} from '../data/sacredStationViews';
import HolyPlaceViewer from '../components/HolyPlaceViewer';
import {useEdgeBack} from '../components/EdgeBack';
import {preferredNT} from '../data/scriptureCorpus';
import NarrationControl from '../components/NarrationControl';
import SacredPanorama from '../components/SacredPanorama';
import {sacredPanoramas,type SacredPanoramaScene} from '../data/sacredPanoramas';
import {findBook,isNewTestament} from '../data/scriptureBooks';
import {useNavigation} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {BrandSignature} from '../components/BrandIdentity';
import {View,Text,Pressable} from '@theme/Appearance';
import Svg,{Rect,Circle,Path,Text as SvgText} from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppearance} from '../theme/Appearance';
import {Page,S} from './MinistryScreens';

type Station={
 name:string;x:number;y:number;
 history:string;refs:string;theology:string
};

type Space={
 title:string;era:string;intro:string;
 zones:{x:number;y:number;w:number;h:number;label:string}[];
 stops:Station[]
};

const spaces:Space[]=[
{
 title:'Garden of Eden',era:'Genesis 2–3',
 intro:'Explore the biblical garden and its relationship to later sanctuary imagery.',
 zones:[
 {x:15,y:15,w:330,h:225,label:'EDEN'},
 {x:95,y:55,w:170,h:145,label:'GARDEN'}
 ],
 stops:[
 {name:'Entrance',x:180,y:218,
 history:'Cherubim guard the way to the tree of life after humanity is expelled.',
 refs:'Genesis 3:22–24',
 theology:'Christian typology relates restored access to life to Christ and the new creation.'},
 {name:'River',x:65,y:130,
 history:'A river flows from Eden to water the garden.',
 refs:'Genesis 2:10–14; Ezekiel 47',
 theology:'Compare the life-giving river in Revelation 22.'},
 {name:'Human vocation',x:120,y:155,
 history:'The human is placed in the garden to work and keep it.',
 refs:'Genesis 2:15; Numbers 3:7–8',
 theology:'The verbal parallels invite a priestly reading of humanity’s vocation.'},
 {name:'Tree of life',x:180,y:100,
 history:'The tree of life stands in the garden.',
 refs:'Genesis 2:9; Revelation 22:2',
 theology:'Christian tradition associates life and immortality with participation in Christ.'}
 ]},
{
 title:'Moses’ Tabernacle',era:'Exodus 25–40',
 intro:'A portable sanctuary ordered around divine presence, sacrifice and priestly service.',
 zones:[
 {x:20,y:15,w:320,h:225,label:'COURTYARD'},
 {x:100,y:30,w:160,h:125,label:'HOLY PLACE'},
 {x:100,y:30,w:160,h:45,label:'MOST HOLY'}
 ],
 stops:[
 {name:'Entrance',x:180,y:225,
 history:'The courtyard entrance provided access to the enclosure.',
 refs:'Exodus 27:9–19',
 theology:'Hebrews develops access to God through Christ.'},
 {name:'Bronze altar',x:180,y:195,
 history:'The altar was used for sacrificial offerings.',
 refs:'Exodus 27:1–8; Leviticus 1',
 theology:'Compare Christ’s self-offering in Hebrews 9–10.'},
 {name:'Laver',x:180,y:166,
 history:'Priests washed before sanctuary service.',
 refs:'Exodus 30:17–21',
 theology:'Christian readers may compare cleansing and baptism without equating the rites.'},
 {name:'Menorah',x:130,y:130,
 history:'The lampstand provided light within the sanctuary.',
 refs:'Exodus 25:31–40',
 theology:'Light imagery recurs in John 8:12 and Revelation 1.'},
 {name:'Bread of the Presence',x:230,y:130,
 history:'Bread was placed before the Lord according to priestly instructions.',
 refs:'Exodus 25:23–30; Leviticus 24:5–9',
 theology:'Compare Christian readings of sacred bread and John 6.'},
 {name:'Altar of incense',x:180,y:92,
 history:'Incense was offered before the veil.',
 refs:'Exodus 30:1–10',
 theology:'Psalm 141:2, LXX 140:2, associates incense with prayer.'},
 {name:'Veil',x:245,y:74,
 history:'The veil separated the inner sanctuary.',
 refs:'Exodus 26:31–35',
 theology:'Hebrews 10:19–22 connects access with the flesh of Christ.'},
 {name:'Ark of the Covenant',x:180,y:49,
 history:'The ark stood within the innermost sanctuary.',
 refs:'Exodus 25:10–22; Leviticus 16',
 theology:'The mercy seat and divine presence inform Christian readings of atonement.'}
 ]},
{
 title:'Solomon’s Temple',era:'First Temple period',
 intro:'The Jerusalem sanctuary described in Kings and Chronicles.',
 zones:[
 {x:20,y:15,w:320,h:225,label:'TEMPLE COURT'},
 {x:100,y:30,w:160,h:135,label:'SANCTUARY'},
 {x:100,y:30,w:160,h:55,label:'INNER SANCTUARY'}
 ],
 stops:[
 {name:'Temple porch',x:180,y:180,
 history:'The porch stood before the main temple hall.',
 refs:'1 Kings 6:3',
 theology:'The movement toward the sanctuary invites reflection on divine presence.'},
 {name:'Bronze sea',x:70,y:180,
 history:'A large bronze basin stood in the temple court.',
 refs:'1 Kings 7:23–26',
 theology:'Compare purification imagery while preserving its historical context.'},
 {name:'Sacrificial altar',x:180,y:215,
 history:'Sacrifice formed a central part of temple worship.',
 refs:'2 Chronicles 4:1; 7:1–7',
 theology:'Hebrews interprets Christ’s offering as definitive.'},
 {name:'Holy place',x:180,y:125,
 history:'The main hall contained sacred furnishings.',
 refs:'1 Kings 6–7',
 theology:'Paul describes the believing community as God’s temple.'},
 {name:'Holy of Holies',x:180,y:50,
 history:'The inner sanctuary housed the ark.',
 refs:'1 Kings 8:6–11',
 theology:'The temple dedication emphasizes that God cannot be contained by a building.'}
 ]},
{
 title:'Second Temple',era:'Herodian period',
 intro:'An illustrative introduction to the Herodian sanctuary. Josephus is a first-century witness; Mishnah Middot belongs to the Mishnah, redacted around AD 200, and preserves rabbinic traditions about the Temple. These sources are not identical architectural plans.',
 zones:[
 {x:15,y:15,w:330,h:225,label:'OUTER COURT'},
 {x:65,y:30,w:230,h:180,label:'INNER COURTS'},
 {x:105,y:35,w:150,h:65,label:'TEMPLE'}
 ],
 stops:[
 {name:'Outer court',x:35,y:170,
 history:'Josephus describes a large paved outer precinct surrounded by colonnades. A low stone barrier with warning inscriptions marked the approach to the inner sanctuary. This distinction between public precinct and restricted sacred space is important for reading the Gospel temple narratives.',
 refs:'Josephus, Jewish War 5.5',
 theology:'Compare the Gospel accounts of Jesus teaching in the temple.'},
 {name:'Court of Women',x:180,y:187,
 history:'An inner court accessible to ritually qualified Jewish men and women.',
 refs:'Mishnah Middot 2.5; Josephus, Jewish War 5.5.2',
 theology:'Read Luke 2:22–38 in its temple setting.'},
 {name:'Court of Israel',x:180,y:155,
 history:'A more restricted court within the sanctuary complex.',
 refs:'Mishnah Middot 2.6',
 theology:'Consider the historical distinctions of sacred access.'},
 {name:'Court of Priests',x:180,y:125,
 history:'Priestly service and sacrifice took place in the inner precinct.',
 refs:'Mishnah Middot 3; 5.1',
 theology:'Compare Hebrews 7–10 on priesthood.'},
 {name:'Temple sanctuary',x:180,y:78,
 history:'The sanctuary contained sacred furnishings and the innermost chamber.',
 refs:'Josephus, Jewish War 5.5.5',
 theology:'John 2:19–21 identifies Jesus’ body with the temple.'},
 {name:'Holy of Holies',x:180,y:45,
 history:'Josephus describes the innermost chamber as empty. Unlike the First Temple narrative, this description does not place the ark inside the Herodian sanctuary. Access was restricted to the high priest on the prescribed occasion, not an ordinary worshipper.',
 refs:'Josephus, Jewish War 5.5.5; Leviticus 16',
 theology:'Distinguish Second Temple history from the earlier ark traditions.'}
 ]},
{
 title:'Orthodox Sanctuary',era:'Christian liturgical tradition',
 intro:'Explore the narthex, nave, iconostasis and altar of a representative Orthodox sanctuary. The layout is illustrative, not a reconstruction of a specific church.',
 zones:[
 {x:35,y:15,w:290,h:75,label:'SANCTUARY'},
 {x:35,y:105,w:290,h:100,label:'NAVE'},
 {x:95,y:205,w:170,h:40,label:'NARTHEX'}
 ],
 stops:[
 {name:'Narthex',x:180,y:224,
 history:'The entrance area precedes the nave.',
 refs:'Orthodox church architecture',
 theology:'Entry invites preparation for worship.'},
 {name:'Nave',x:180,y:155,
 history:'The congregation gathers here for liturgical worship.',
 refs:'1 Corinthians 12:12–27',
 theology:'The gathered Church is the body of Christ.'},
 {name:'St Paul icon',x:60,y:100,
 history:'Patronal icon in this proposed arrangement.',
 refs:'Acts 9; Galatians 2:20',
 theology:'Paul’s teaching emphasizes life in Christ.'},
 {name:'Theotokos icon',x:120,y:100,
 history:'Mary traditionally appears to the left of the Royal Doors.',
 refs:'Luke 1:26–38',
 theology:'Her motherhood witnesses to the incarnation.'},
 {name:'Royal Doors',x:180,y:100,
 history:'Central doors in the iconostasis.',
 refs:'Orthodox liturgical tradition',
 theology:'They mark the relationship between nave and sanctuary.'},
 {name:'Christ icon',x:240,y:100,
 history:'Christ traditionally appears to the right of the Royal Doors.',
 refs:'Colossians 1:15',
 theology:'Christ is the image of the invisible God.'},
 {name:'John the Baptist',x:300,y:100,
 history:'A traditional icon beside Christ in many Greek iconostases.',
 refs:'John 1:29–34',
 theology:'John bears witness to Christ.'},
 {name:'Holy Table',x:180,y:50,
 history:'The central altar table of the sanctuary.',
 refs:'1 Corinthians 10:16–17; 11:23–26',
 theology:'The Eucharist expresses communion in Christ.'}
 ]}
];

// Source illustrations are not historical photographs of ancient buildings.
const artwork=[
 {uri:'https://upload.wikimedia.org/wikipedia/commons/0/09/Thomas_Cole_-_The_Garden_of_Eden_-_1828.jpg',credit:'Thomas Cole, The Garden of Eden (1828) · public domain painting',file:'Thomas_Cole_-_The_Garden_of_Eden_-_1828.jpg'},
 {uri:'https://upload.wikimedia.org/wikipedia/commons/e/ec/Holman_The_Southeast_View_of_the_Tabernacle.jpg',credit:'Holman Bible (1890) · public-domain illustration',file:'Holman_The_Southeast_View_of_the_Tabernacle.jpg'},
 {uri:'https://upload.wikimedia.org/wikipedia/commons/7/71/Plan_of_Solomon%27s_Temple.jpg',credit:'Gover, Plan of Solomon’s Temple · nineteenth-century illustration',file:"Plan_of_Solomon's_Temple.jpg"},
 {uri:'https://upload.wikimedia.org/wikipedia/commons/6/62/Model_of_the_Herodian_Temple%2C_1st_century_AD.jpg',credit:'SalemOptix · modern Herodian Temple model photograph · CC0',file:'Model_of_the_Herodian_Temple,_1st_century_AD.jpg'},
 {uri:'https://upload.wikimedia.org/wikipedia/commons/d/d7/ChurchInterior.jpg',credit:'Farquhar82 · church interior and iconostasis · CC0',file:'ChurchInterior.jpg'}
];
export default function SacredSpacesScreen(){const {session}=useAuth();return <SacredTour key={session?.user.id||'guest'}/>;}
function SacredTour(){
 const {session}=useAuth();const owner=session?.user.id||'guest';
 const {colors:c}=useAppearance();const navigation=useNavigation<any>();
 const [space,setSpaceRaw]=useState(0);const touched=useRef(false);const [locationReady,setLocationReady]=useState(false);const [locationNotice,setLocationNotice]=useState('');const [locationRetry,setLocationRetry]=useState(0);const locationKey='pm.sacred.location.v1.'+owner;const locationWrites=useRef(Promise.resolve());
 function setSpace(i:number){touched.current=true;setSpaceRaw(i);}
 const [floorPlan,setFloorPlan]=useState(false);
 const [immersive,setImmersive]=useState(false);const pendingReading=useRef<(()=>void)|null>(null);const [tourDiagram,setTourDiagram]=useState(false);const [insideHolyPlace,setInsideHolyPlace]=useState(false);const [failedView,setFailedView]=useState('');const [viewRetry,setViewRetry]=useState(0);
 const [reduceMotion,setReduceMotion]=useState(true);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduceMotion(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{live=false;sub.remove();};},[]);
 const immersiveBack=useEdgeBack(immersive&&!insideHolyPlace,()=>setImmersive(false));
 const [showModel,setShowModel]=useState(false);
 const [imageFailed,setImageFailed]=useState(false);
 const [photoOpen,setPhotoOpen]=useState(false),[panorama,setPanorama]=useState<SacredPanoramaScene|null>(null);const {width,height}=useWindowDimensions();
 const [showSpaces,setShowSpaces]=useState(false);
 const photoBack=useEdgeBack(photoOpen,()=>setPhotoOpen(false));
 function chooseSpace(i:number){setSpace(i);setStation(0);setFloorPlan(false);setShowModel(false);setImageFailed(false);setShowSpaces(false);setPhotoOpen(false);setPanorama(null);setImmersive(false);}
 const [visited,setVisited]=useState<string[]>([]);
 const [loaded,setLoaded]=useState(false);const [progressRetry,setProgressRetry]=useState(0);
 const [saving,setSaving]=useState(false);
 const [notice,setNotice]=useState('');
 const savingRef=useRef(false);
 useEffect(()=>{let active=true;AsyncStorage.getItem('pm.sacred.visited.v2.'+owner).then(v=>{if(active){const x=v?JSON.parse(v):[];if(!Array.isArray(x)||x.some(y=>typeof y!=='string'))throw Error('Invalid study progress');setVisited(Array.from(new Set<string>(x)));setLoaded(true);setNotice('')}}).catch(()=>{if(active)setNotice('Unable to load study progress. Retry before marking a station studied.')});return()=>{active=false}},[owner,progressRetry]);
 const [station,setStationRaw]=useState(0);
 function setStation(value:React.SetStateAction<number>){touched.current=true;setStationRaw(value);}
 useEffect(()=>{let live=true;setLocationReady(false);void AsyncStorage.getItem(locationKey).then(raw=>{if(!live)return;if(raw){const v=JSON.parse(raw),i=spaces.findIndex(x=>x.title===v.space);if(i<0)throw Error('Unknown saved sanctuary');const j=spaces[i].stops.findIndex(x=>x.name===v.station);if(j<0)throw Error('Unknown saved station');if(!touched.current){setSpaceRaw(i);setStationRaw(j);}}setLocationReady(true);setLocationNotice('');}).catch(()=>{if(live)setLocationNotice('Saved location could not be restored. Your existing location is protected; retry to resume saving.');});return()=>{live=false;};},[locationKey,locationRetry]);
 useEffect(()=>{if(!locationReady)return;const raw=JSON.stringify({space:spaces[space].title,station:spaces[space].stops[station]?.name});locationWrites.current=locationWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(locationKey,raw)).catch(()=>setLocationNotice('Current station could not be saved. Retry saved location.'));},[space,station,locationReady,locationKey]);
 const current=spaces[space];
 const stop=current.stops[station];
 const selectedView=stationView(space,stop.name);const sceneArt=selectedView||artwork[space];const sceneKey=sceneArt.uri+':'+viewRetry;
 const startTour=()=>{setTourDiagram(false);setInsideHolyPlace(false);setImmersive(true);};
 const deliverReading=()=>{const action=pendingReading.current;pendingReading.current=null;action?.();};
 function openReading(action:()=>void){if(pendingReading.current)return;if(!immersive){action();return;}pendingReading.current=action;setImmersive(false);if(Platform.OS!=='ios')requestAnimationFrame(deliverReading);}
 const journey=[{title:'Creation and vocation',ref:'Genesis 2:15',book:'GEN',chapter:'2',verse:'15',body:'Humanity is entrusted with the garden. A priestly reading of this vocation is a theological interpretation.'},{title:'Presence among the people',ref:'Exodus 25:8',book:'EXO',chapter:'25',verse:'8',body:'The sanctuary expresses God’s desire to dwell among Israel.'},{title:'The glory and the house',ref:'1 Kings 8:27',book:'1KI',chapter:'8',verse:'27',body:'Solomon’s dedication acknowledges that even heaven cannot contain God.'},{title:'The temple of Christ’s body',ref:'John 2:21',book:'JHN',chapter:'2',verse:'21',body:'John identifies the temple in Jesus’ saying with his body.'},{title:'A dwelling in the Spirit',ref:'Ephesians 2:22',book:'EPH',chapter:'2',verse:'22',body:'In Christ the gathered people become a dwelling of God in the Spirit. The building serves worship; it is not the limit of divine presence.'}];
 const step=journey[space];
 const visitedCount=current.stops.filter(x=>visited.includes(current.title+':'+x.name)).length;
 const remaining=current.stops.findIndex((x,i)=>i>=station&&!visited.includes(current.title+':'+x.name));const nextUnstudied=remaining>=0?remaining:current.stops.findIndex(x=>!visited.includes(current.title+':'+x.name));
 const key=current.title+':'+stop.name;
 async function markVisited(){if(!loaded||savingRef.current||visited.includes(key))return;savingRef.current=true;setSaving(true);setNotice('');const next=[...visited,key];try{const progressKey='pm.sacred.visited.v2.'+owner,snapshot=JSON.stringify(next);await AsyncStorage.setItem(progressKey,snapshot);if(await AsyncStorage.getItem(progressKey)!==snapshot)throw Error('Study progress not confirmed');setVisited(next)}catch{setLoaded(false);setNotice('Study progress could not be confirmed. Reload saved progress before retrying.')}finally{savingRef.current=false;setSaving(false)}}

 function stationReferences(){return <NativeView style={{gap:4}}>{stop.refs.split(';').map((ref,i)=>{const m=ref.trim().match(/^((?:[123]\s+)?[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+)(?::(\d+))?/);const code=m?findBook(m[1]):undefined;if(!m||!code)return null;const label=m[1]+' '+m[2]+(m[3]?':'+m[3]:'');return <NativePressable key={i} accessibilityRole="button" onPress={()=>openReading(()=>navigation.getParent()?.navigate('BibleTab',{studyReference:{book:code,chapter:m[2],verse:m[3]||'1',edition:isNewTestament(code)?preferredNT:'Brenton'}}))} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Read {label} ›</NativeText></NativePressable>})}{space===3&&[0,1,4,5].includes(station)&&<NativePressable accessibilityRole="button" onPress={()=>openReading(()=>navigation.navigate('AncientLibrary',{workId:'josephus-war',readingPage:station>=4?131:130,collection:'Jewish'}))} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Josephus · Jewish War {station>=4?'5.5.5':station===1?'5.5.2':'5.5.1–2'} (in-app) ›</NativeText></NativePressable>}</NativeView>;}
 function progressFeedback(){return !!notice&&<NativeView style={{gap:6}}><NativeText accessibilityLiveRegion="polite" style={{color:c.muted,lineHeight:20}}>{notice}</NativeText>{!loaded&&<NativePressable accessibilityRole="button" disabled={saving} onPress={()=>setProgressRetry(v=>v+1)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Reload study progress ›</NativeText></NativePressable>}</NativeView>;}
 return <Page>
  <NativeView style={{gap:8}}>
   <NativeText style={{fontSize:11,letterSpacing:1.8,fontWeight:'600',color:c.gold}}>FROM EDEN TO GOD'S DWELLING</NativeText>
   <NativeText accessibilityRole="header" style={{fontFamily:'Georgia',fontSize:30,lineHeight:38,color:c.text}}>Explore the sanctuaries</NativeText><NativeText style={{color:c.muted,fontSize:15,lineHeight:22}}>Choose a sacred space and follow its history, Scripture and theology.</NativeText>
   <NativeView style={{flexDirection:'row',gap:6}}>{spaces.map((item,i)=><NativePressable key={item.title} accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{selected:space===i}} onPress={()=>chooseSpace(i)} style={{flex:1,minHeight:44,justifyContent:'center',alignItems:'center',gap:6}}><NativeView style={{height:4,width:'100%',borderRadius:2,backgroundColor:space===i?c.gold:c.border}}/><NativeText style={{color:space===i?c.gold:c.muted,fontSize:11,fontWeight:'600'}}>{i+1}</NativeText></NativePressable>)}</NativeView>
   <NativeView style={{padding:16,gap:6,backgroundColor:c.quiet,borderRadius:16}}><NativeText style={{color:c.gold,fontSize:11,fontWeight:'600'}}>THE JOURNEY · {space+1} OF 5</NativeText><NativeText style={{fontFamily:'Georgia',fontSize:22,color:c.text}}>{step.title}</NativeText><NativeText style={{color:c.muted,fontSize:14,lineHeight:21}}>{step.body}</NativeText><NativePressable accessibilityRole="button" onPress={()=>openReading(()=>navigation.getParent()?.navigate('BibleTab',{studyReference:{book:step.book,chapter:step.chapter,verse:step.verse,edition:isNewTestament(step.book)?preferredNT:'Brenton'}}))} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>{step.ref} ›</NativeText></NativePressable></NativeView>
   <NativePressable accessibilityRole="button" accessibilityState={{expanded:showSpaces}} onPress={()=>setShowSpaces(v=>!v)} style={{minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:c.border,paddingVertical:8}}><NativeText style={{fontSize:16,fontWeight:'600',color:c.text,flex:1}}>Choose a space · {current.title}</NativeText><NativeText style={{color:c.gold}}>{showSpaces?'−':'⌄'}</NativeText></NativePressable>
   {!!locationNotice&&<NativeView style={{gap:4}}><NativeText accessibilityLiveRegion="polite" style={{color:c.muted,lineHeight:20}}>{locationNotice}</NativeText><NativePressable accessibilityRole="button" onPress={()=>setLocationRetry(v=>v+1)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Retry saved location ›</NativeText></NativePressable></NativeView>}
   {showSpaces&&spaces.map((item,i)=><NativePressable key={item.title} accessibilityRole="button" accessibilityState={{selected:space===i}} onPress={()=>chooseSpace(i)} style={{padding:12,minHeight:64,backgroundColor:space===i?c.raised:c.panel,borderRadius:12,borderWidth:1,borderColor:space===i?c.gold:c.border,gap:4}}><NativeText style={{color:c.text,fontWeight:'600'}}>{item.title}</NativeText><NativeText style={{color:c.muted,fontSize:12}}>{item.era} · {item.stops.filter(x=>visited.includes(item.title+':'+x.name)).length}/{item.stops.length} studied</NativeText></NativePressable>)}
  </NativeView>
  <NativeView style={{backgroundColor:c.hero,borderRadius:24,borderCurve:'continuous',overflow:'hidden',borderWidth:1,borderColor:c.heroLine}}>
   {!imageFailed?<Image key={space} source={{uri:artwork[space].uri}} onError={()=>setImageFailed(true)} resizeMode={space===2?'contain':'cover'} style={{width:'100%',height:width>=760?340:230,backgroundColor:c.hero}} accessibilityLabel={artwork[space].credit}/>:<NativeView style={{padding:24,gap:8}}><NativeText style={{color:c.onHero,fontSize:22}}>{current.title}</NativeText><NativeText style={{color:'#D6C4A5'}}>Artwork unavailable. The study model and readings are available offline.</NativeText></NativeView>}
   <NativeView style={{padding:16,gap:10}}><NativeText style={{color:'#DFC18A',fontSize:12,letterSpacing:1}}>{current.era}</NativeText><NativeText style={{fontFamily:'Georgia',fontSize:25,color:c.onHero}}>{current.title}</NativeText><NativeText style={{color:'#D6C4A5',fontSize:14,lineHeight:21}}>{current.intro}</NativeText><NativePressable accessibilityRole="button" onPress={startTour} style={{minHeight:48,borderRadius:24,backgroundColor:'#E5C78C',alignItems:'center',justifyContent:'center'}}><NativeText style={{color:'#211913',fontWeight:'700'}}>Enter guided visual tour ›</NativeText></NativePressable><NativePressable accessibilityRole="button" onPress={()=>{startTour();setInsideHolyPlace(true);}} style={{minHeight:48,borderRadius:24,borderWidth:1,borderColor:'#E5C78C',alignItems:'center',justifyContent:'center'}}><NativeText style={{color:'#E5C78C',fontWeight:'600'}}>Explore illustrative model ›</NativeText></NativePressable></NativeView>
  </NativeView>
  {space===4&&<NativeView style={{gap:12}}><NativeText style={{color:c.gold,fontSize:12,letterSpacing:1.4}}>VISIT A REAL CHURCH</NativeText><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12}}>{sacredPanoramas.map(scene=><NativePressable key={scene.id} accessibilityRole="button" onPress={()=>setPanorama(scene)} style={{width:Math.min(290,width*.74),backgroundColor:'#211913',borderRadius:20,overflow:'hidden'}}><Image source={{uri:scene.uri.replace('3840px','960px')}} resizeMode="cover" style={{width:'100%',height:134,backgroundColor:'#30271D'}}/><NativeView style={{padding:15,gap:8}}><NativeText style={{color:'#FFF4DF',fontSize:22,fontFamily:'Georgia'}}>{scene.title}</NativeText><NativeText style={{color:'#D6C4A5'}}>{scene.location}</NativeText><NativeText style={{color:'#E5C78C',fontWeight:'600'}}>Enter 360° experience ›</NativeText></NativeView></NativePressable>)}</ScrollView><NativeText style={{color:c.muted,fontSize:12}}>Photographic viewpoints; not free-walking models.</NativeText></NativeView>}
  {panorama&&<SacredPanorama key={panorama.id} visible={true} scene={panorama} onClose={()=>setPanorama(null)}/>}
  {(selectedView||!imageFailed)&&<NativePressable accessibilityRole="button" onPress={()=>setPhotoOpen(true)} style={{minHeight:48,justifyContent:'center',alignItems:'center',backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:24}}><NativeText style={{color:c.gold,fontWeight:'600'}}>{selectedView?'Explore station photograph in full screen ›':'Explore artwork in full screen ›'}</NativeText></NativePressable>}
  {photoOpen&&<Modal visible={photoOpen} animationType={reduceMotion?'none':'fade'} presentationStyle="fullScreen" onRequestClose={()=>setPhotoOpen(false)}><SafeAreaView {...photoBack} style={{flex:1,backgroundColor:'#14120F'}} edges={['top','bottom','left','right']}><NativeView style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:18,gap:12}}><NativeText style={{fontSize:19,color:'#FFF4DF',flex:1}}>{current.title}</NativeText><NativePressable accessibilityRole="button" onPress={()=>setPhotoOpen(false)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:'#E5C78C',fontWeight:'600'}}>Close</NativeText></NativePressable></NativeView><ScrollView style={{flex:1}} contentContainerStyle={{flexGrow:1,justifyContent:'center'}} minimumZoomScale={1} maximumZoomScale={4} centerContent>{failedView!==sceneKey?<Image key={sceneKey} source={{uri:sceneArt.uri}} resizeMode="contain" style={{width,height:Math.max(180,height-205)}} accessibilityLabel={sceneArt.credit} onError={()=>setFailedView(sceneKey)}/>:<NativeView style={{padding:24,gap:14}}><NativeText style={{color:'#FFF4DF'}}>Visual reference unavailable.</NativeText><NativePressable accessibilityRole="button" onPress={()=>setViewRetry(v=>v+1)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:'#E5C78C'}}>Retry photograph or artwork ›</NativeText></NativePressable></NativeView>}</ScrollView><NativeText style={{color:'#D6C4A5',fontSize:12,lineHeight:18,paddingHorizontal:18}}>Pinch to zoom on iOS. {sceneArt.credit}. {selectedView?.caption||'This is a visual reference, not a navigable 3D reconstruction.'}</NativeText><NativePressable accessibilityRole="link" onPress={()=>void Linking.openURL('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(sceneArt.file)).catch(()=>Alert.alert('Unable to open image source'))} style={{minHeight:44,justifyContent:'center',paddingHorizontal:18}}><NativeText style={{color:'#E5C78C'}}>Image source and license ↗</NativeText></NativePressable></SafeAreaView></Modal>}
  <NativePressable accessibilityRole="link" onPress={()=>void Linking.openURL('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(artwork[space].file)).catch(()=>Alert.alert('Unable to open image source'))}><NativeText style={{fontSize:11,lineHeight:16,color:c.muted}}>{artwork[space].credit} ↗</NativeText></NativePressable>
  <NativeView style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><NativeText style={{color:c.gold,fontSize:12,fontWeight:'600'}}>{visitedCount} of {current.stops.length} stations studied</NativeText>{loaded&&nextUnstudied>=0&&<NativePressable accessibilityRole="button" onPress={()=>{setStation(nextUnstudied);startTour();}} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Continue guided study ›</NativeText></NativePressable>}</NativeView>
  <NativeView style={{height:4,borderRadius:2,backgroundColor:c.border,overflow:'hidden'}}><NativeView style={{height:4,width:(visitedCount/current.stops.length*100)+'%',backgroundColor:c.gold}}/></NativeView>
  <NativeView style={{flexDirection:'row',gap:8}}>
   <NativePressable accessibilityRole="button" accessibilityState={{expanded:showModel}} onPress={()=>{setShowModel(v=>!v);setFloorPlan(false)}} style={{flex:1,minHeight:44,justifyContent:'center',borderWidth:1,borderColor:c.border,borderRadius:12,padding:10}}><NativeText style={{color:c.gold,textAlign:'center'}}>{showModel?'Hide diagram':'Study diagram'}</NativeText></NativePressable>
   <NativePressable accessibilityRole="button" accessibilityState={{expanded:floorPlan}} onPress={()=>{setFloorPlan(v=>!v);setShowModel(false)}} style={{flex:1,minHeight:44,justifyContent:'center',borderWidth:1,borderColor:c.border,borderRadius:12,padding:10}}><NativeText style={{color:c.gold,textAlign:'center'}}>{floorPlan?'Hide plan':'Floor plan'}</NativeText></NativePressable>
  </NativeView>
  {showModel&&!immersive&&<SacredSpaceModel key={space} scene={space} title={current.title} station={station} onSelect={setStation} stationNames={current.stops.map(x=>x.name)}/>}
  <View style={{gap:8}}>
   {floorPlan&&<><Svg width="100%" height={300} viewBox="0 0 360 260">
    {current.zones.map((z,i)=><React.Fragment key={i}>
     <Rect x={z.x} y={z.y} width={z.w} height={z.h}
      rx={5} fill={['#28241d','#403321','#655033'][i]}
      stroke="#a78b56"/>
     <SvgText x={z.x+7} y={z.y+12}
      fontSize={10} fill="#e5c78c">{z.label}</SvgText>
    </React.Fragment>)}

    <Path d="M180 247 V20"
     stroke="#dbb578" strokeOpacity={0.25}
     strokeDasharray="4 5"/>

    {current.stops.map((point,i)=>
     <React.Fragment key={point.name}>
      <Circle cx={point.x} cy={point.y} r={13}
       fill={station===i?'#e5c78c':'#302820'}
       stroke="#e5c78c"
       onPress={()=>setStation(i)}/>
      <SvgText x={point.x} y={point.y+4}
       textAnchor="middle" fontSize={11}
       fill={station===i?'#151310':'#e5c78c'}
       onPress={()=>setStation(i)}>{String(i+1)}</SvgText>
     </React.Fragment>)}
   </Svg>

   <Text style={S.muted}>
    Schematic floor plan · not to scale.
    Tap a numbered station or choose its name below.
   </Text>
   </>}
  </View>

  <NativeView style={{gap:12,paddingVertical:6}}><NativeText style={{color:c.gold,fontSize:13,fontWeight:'600'}}>GUIDED JOURNEY</NativeText><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:4}}>{current.stops.map((s,i)=><NativePressable key={s.name} accessibilityRole="button" accessibilityState={{selected:station===i}} onPress={()=>setStation(i)} style={{minHeight:44,paddingHorizontal:14,borderRadius:22,justifyContent:'center',backgroundColor:station===i?c.gold:c.panel,borderWidth:1,borderColor:c.border}}><NativeText style={{color:station===i?c.inverse:c.text}}>{visited.includes(current.title+':'+s.name)?'✓ ':''}{i+1} · {s.name}</NativeText></NativePressable>)}</ScrollView></NativeView>
  <View style={[S.card,{gap:14,paddingVertical:20}]}>
   <Text style={S.eyebrow}>STATION {station+1} OF {current.stops.length}</Text>
   <Text style={S.title}>{stop.name}</Text>
   <Text style={S.eyebrow}>HISTORICAL CONTEXT</Text>
   <Text style={S.body}>{stop.history}</Text>
   <Text style={S.eyebrow}>READING REFERENCES</Text>
   <Text selectable style={S.body}>{stop.refs}</Text>
   {stationReferences()}
   <Text style={S.eyebrow}>CHRISTIAN THEOLOGICAL CONNECTION</Text>
   <Text style={S.body}>{stop.theology}</Text>
   <NarrationControl text={stop.name+'\n\n'+stop.history+'\n\n'+stop.theology} voiceProfile="study" label="Listen to station" active={!immersive&&!photoOpen&&!panorama}/>
   <Pressable accessibilityRole="button" accessibilityState={{disabled:!loaded||saving||visited.includes(key)}} disabled={!loaded||saving||visited.includes(key)} onPress={()=>void markVisited()} style={[S.button,{opacity:visited.includes(key)?.6:1}]}><Text style={S.buttonText}>{visited.includes(key)?'Station studied':saving?'Saving…':'Mark station studied'}</Text></Pressable>
  </View>

  <View style={{flexDirection:'row',justifyContent:'space-between'}}>
   <Pressable disabled={station===0}
    style={[S.card,{opacity:station===0?.4:1}]}
    onPress={()=>setStation(station-1)}>
    <Text style={S.body}>‹ Previous</Text>
   </Pressable>
   <Pressable disabled={station===current.stops.length-1}
    style={[S.card,{opacity:station===current.stops.length-1?.4:1}]}
    onPress={()=>setStation(station+1)}>
    <Text style={S.body}>Next ›</Text>
   </Pressable>
  </View>

  <Modal visible={immersive} onDismiss={deliverReading} animationType={reduceMotion?'none':'fade'} presentationStyle="fullScreen" onRequestClose={()=>setImmersive(false)}>
   {immersive&&<SafeAreaView {...immersiveBack} edges={['top','left','right','bottom']} style={{flex:1,backgroundColor:c.background}}>
    <NativeView style={{flexDirection:'row',gap:12,alignItems:'center',padding:16,borderBottomWidth:1,borderColor:c.border}}><NativePressable accessibilityRole="button" onPress={()=>setImmersive(false)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>‹ Back</NativeText></NativePressable><NativeText numberOfLines={2} style={{flex:1,color:c.text,fontSize:19,fontWeight:'600'}}>{current.title}</NativeText>{insideHolyPlace&&<NativePressable accessibilityRole="button" onPress={()=>setInsideHolyPlace(false)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Study ›</NativeText></NativePressable>}</NativeView>
    {insideHolyPlace?<NativeView style={{flex:1,minHeight:0}}>{insideHolyPlace&&<HolyPlaceViewer key={space} era={space===0?'eden':space===2?'solomon':space===3?'herodian':space===4?'church':'tabernacle'} immersive/>}</NativeView>:<ScrollView contentContainerStyle={{padding:18,gap:16,width:'100%',maxWidth:820,alignSelf:'center'}}>
      <NativePressable accessibilityRole="button" accessibilityState={{expanded:insideHolyPlace}} onPress={()=>setInsideHolyPlace(v=>!v)} style={{minHeight:52,borderRadius:16,backgroundColor:c.gold,justifyContent:'center',alignItems:'center',padding:12}}><NativeText style={{color:c.inverse,fontWeight:'700'}}>{insideHolyPlace?'Close first-person view':space===0?'Enter the garden ›':space===4?'Enter the Christian sanctuary ›':space===2?'Step inside Solomon’s Temple ›':space===3?'Step inside the Second Temple ›':'Step inside the Holy Place ›'}</NativeText></NativePressable>
      <NativeView style={{backgroundColor:'#14120F',borderRadius:24,overflow:'hidden'}}>
       {failedView!==sceneKey?<Image key={sceneKey} source={{uri:sceneArt.uri}} resizeMode="contain" style={{width:'100%',height:Math.min(440,Math.max(220,height*.38)),backgroundColor:'#14120F'}} accessibilityLabel={sceneArt.credit} onError={()=>setFailedView(sceneKey)}/>:<NativeView style={{padding:24,minHeight:180,justifyContent:'center',gap:12}}><NativeText style={{color:'#FFF4DF'}}>Visual reference unavailable. The station readings remain available.</NativeText><NativePressable accessibilityRole="button" onPress={()=>setViewRetry(v=>v+1)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:'#E5C78C'}}>Retry image ›</NativeText></NativePressable></NativeView>}
       <NativeView style={{padding:16,gap:7}}><NativeText style={{color:'#E5C78C',fontSize:11,fontWeight:'600',letterSpacing:1.3}}>{selectedView?.kind||'Historical visual reference'}</NativeText><NativeText style={{fontFamily:'Georgia',fontSize:27,lineHeight:33,color:'#FFF4DF'}}>{stop.name}</NativeText><NativeText style={{color:'#D6C4A5',lineHeight:20}}>{selectedView?.caption||'Overview artwork, not a photograph of this ancient station or a free-walking reconstruction.'}</NativeText><NativePressable accessibilityRole="link" onPress={()=>void Linking.openURL('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(sceneArt.file)).catch(()=>Alert.alert('Unable to open image source'))}><NativeText style={{color:'#E5C78C',fontSize:12,lineHeight:18}}>{sceneArt.credit} ↗</NativeText></NativePressable>{selectedView?.license&&<NativePressable accessibilityRole="link" onPress={()=>void Linking.openURL(selectedView.license!).catch(()=>Alert.alert('Unable to open license'))}><NativeText style={{color:'#D6C4A5',fontSize:12}}>Photo license · CC BY-SA 3.0 ↗</NativeText></NativePressable>}</NativeView>
      </NativeView>
      <NativeView style={{flexDirection:'row',gap:8,alignItems:'center'}}>{[-1,1].map(delta=><NativePressable key={delta} accessibilityRole="button" disabled={station+delta<0||station+delta>=current.stops.length} onPress={()=>setStation(v=>Math.max(0,Math.min(current.stops.length-1,v+delta)))} style={{flex:1,minHeight:48,borderRadius:16,backgroundColor:c.panel,alignItems:'center',justifyContent:'center',opacity:station+delta<0||station+delta>=current.stops.length?.4:1}}><NativeText style={{color:c.gold,fontWeight:'600'}}>{delta<0?'‹ Previous station':'Next station ›'}</NativeText></NativePressable>)}</NativeView>
      <NativePressable accessibilityRole="button" accessibilityState={{expanded:tourDiagram}} onPress={()=>setTourDiagram(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>{tourDiagram?'Hide study diagram':'Optional architectural study diagram'} {tourDiagram?'−':'+'}</NativeText></NativePressable>
      {tourDiagram&&<SacredSpaceModel key={space} scene={space} title={current.title} station={station} onSelect={setStation} stationNames={current.stops.map(x=>x.name)} expanded/>}
      <NativeView style={{padding:16,borderRadius:18,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,gap:10}}><NativeText style={{color:c.gold,fontWeight:'600',fontSize:12}}>STATION {station+1} / {current.stops.length}</NativeText><NativeText style={{fontFamily:'Georgia',fontSize:25,color:c.text}}>{stop.name}</NativeText><NativeText style={{fontSize:16,lineHeight:24,color:c.text}}>{stop.history}</NativeText><NativeText style={{color:c.gold,fontWeight:'600',fontSize:12}}>READING REFERENCES</NativeText><NativeText selectable style={{color:c.muted,fontSize:14,lineHeight:21}}>{stop.refs}</NativeText>{stationReferences()}<NativeText style={{color:c.gold,fontWeight:'600',fontSize:12}}>CHRISTIAN THEOLOGICAL CONNECTION</NativeText><NativeText style={{fontSize:16,lineHeight:24,color:c.text}}>{stop.theology}</NativeText><NarrationControl text={stop.name+'\n\n'+stop.history+'\n\n'+stop.theology} voiceProfile="study" active={immersive&&!photoOpen&&!panorama} label="Listen to station"/>{progressFeedback()}<NativePressable accessibilityRole="button" disabled={!loaded||saving||visited.includes(key)} onPress={()=>void markVisited()} style={{minHeight:48,borderRadius:14,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:!loaded||saving||visited.includes(key)?.5:1}}><NativeText style={{color:c.inverse,fontWeight:'600'}}>{visited.includes(key)?'Station studied':saving?'Saving…':'Mark station studied'}</NativeText></NativePressable></NativeView>
      <NativeView style={{flexDirection:'row',gap:10}}>{[-1,1].map(delta=><NativePressable key={delta} accessibilityRole="button" disabled={station+delta<0||station+delta>=current.stops.length} onPress={()=>setStation(v=>Math.max(0,Math.min(current.stops.length-1,v+delta)))} style={{flex:1,minHeight:48,borderRadius:24,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,alignItems:'center',justifyContent:'center',opacity:station+delta<0||station+delta>=current.stops.length?.4:1}}><NativeText style={{color:c.gold,fontWeight:'600'}}>{delta<0?'‹ Previous':'Next ›'}</NativeText></NativePressable>)}</NativeView>
    </ScrollView>}
   </SafeAreaView>}
  </Modal>
  {!immersive&&progressFeedback()}
  <Text style={S.muted}>
   Historical descriptions and Christian typology are
   distinguished throughout this educational tour.
  </Text>
 </Page>;
}
