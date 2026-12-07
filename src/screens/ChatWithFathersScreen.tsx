import {resolveFatherPortrait} from '../components/FatherPortraits';
import {openFatherWork} from '../data/FatherReading';
import {useState as useGalleryState} from 'react';
import FathersGallery,{findAuthor} from '../components/FathersGallery';
import {BrandMark} from '../components/BrandIdentity';
import SacredDivider from '../components/SacredDivider';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import Svg,{Path} from 'react-native-svg';
import { Linking, Alert, Share } from 'react-native';
import profiles from '../data/fatherProfiles.json';
import {useEdgeBack} from '../components/EdgeBack';
import {dockedKeyboardInset} from '../services/keyboardOverlap';
import {canPopTab,popTab} from '../navigation/tabBack';
import {useIsFocused} from '@react-navigation/native';
import React, { useState, useRef, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {View,Text,TextInput,ScrollView,Pressable,Keyboard,Dimensions,Modal,ActivityIndicator,Platform,Image,useWindowDimensions,AccessibilityInfo} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../auth/Auth';
import type { RootState, AppDispatch } from '@store/index';
import { addMessage, clearThread, ChatMessage } from '@store/slices/chatSlice';
import {findBook,isNewTestament} from '../data/scriptureBooks';
import {localStudy} from '../services/local-study';
import NarrationControl from '../components/NarrationControl';
import { sendMessageToFathers } from '@services/patristic-ai-service';

type Message = ChatMessage;
const EMPTY: Message[] = [];
const starters:Record<string,string[]>={paul:['How do I live as a son of God?','What does it mean to hear the Spirit?'],john:['How do I abide in Christ?','What does eternal life mean now?'],peter:['How do I remain faithful in suffering?','What is participation in divine life?'],mary:['What does it mean to receive the Word?','How can I grow in faithfulness?'],ignatius:['What is unity in Christ?','How do I follow Christ in suffering?'],irenaeus:['How does Christ restore Adam?','What is the purpose of human creation?'],athanasius:['Why did God become human?','What is deification by grace?'],basil:['How do I live in the Holy Spirit?','What does prayer teach us?'],gregory:['Why does spiritual growth never end?','How do I seek God in darkness?'],cyril:['What does union with Christ mean?','How does the incarnation heal us?'],isaac:['How do I grow in mercy?','What is the purpose of silence?'],ephrem:['What does Paradise reveal about God?','How does Scripture speak in symbols?'],maximus:['What does the Logos mean for creation?','How does virtue lead toward union?'],chrysostom:['How should I live the Gospel daily?','What does Paul teach about grace?']};


const scriptureTargets: Record<string,[string,string]> = {
 'Romans 8':['ROM','8'],
 'Galatians 4':['GAL','4'],
 '2 Corinthians 3':['2CO','3'],
 'John 1':['JHN','1'],
 'John 15–17':['JHN','15'],
 'First John':['1JN','1'],
 'First Peter':['1PE','1'],
 'Second Peter':['2PE','1'],
 'The Annunciation':['LUK','1'],
 'The Incarnation':['LUK','2'],
 'Mary at Cana':['JHN','2']
};

function openStudyReading(navigation:any,title:string,url:string){
 if(!/biblegateway|bible\.com|biblehub/i.test(String(url))){
  return openFatherWork(navigation,title,url);
 }

 if(!url.includes('biblegateway.com')){
  void ((target:string)=>openFatherWork(navigation,'',target))(url).catch(
   ()=>Alert.alert('Unable to open reading')
  );
  return;
 }

 const target=scriptureTargets[title];

 if(!target){
  Alert.alert('Scripture reference unavailable');
  return;
 }

 const params={
  studyReference:{book:target[0],chapter:target[1]}
 };

 for(let n=navigation;n;n=n.getParent?.()){
  const names=n.getState?.()?.routeNames||[];

  if(names.includes('BibleTab')){n.navigate('BibleTab',params);return;}
  if(names.includes('BibleLibrary')){
   n.navigate('BibleLibrary',params);
   return;
  }

  const home=names.includes('HomeTab')?'HomeTab':
   names.includes('Home')?'Home':null;

  if(home){
   n.navigate(home,{
    screen:'BibleLibrary',params
   });
   return;
  }
 }

 Alert.alert('Unable to open Scripture Library');
}

const readingLinks: Record<string,string[][]> = {"paul": [["Romans 8", "https://www.biblegateway.com/passage/?version=NASB&search=Romans+8"], ["Galatians 4", "https://www.biblegateway.com/passage/?version=NASB&search=Galatians+4"], ["2 Corinthians 3", "https://www.biblegateway.com/passage/?version=NASB&search=2+Corinthians+3"]], "john": [["John 1", "https://www.biblegateway.com/passage/?version=NASB&search=John+1"], ["John 15\u201317", "https://www.biblegateway.com/passage/?version=NASB&search=John+15-17"], ["First John", "https://www.biblegateway.com/passage/?version=NASB&search=1+John"]], "peter": [["First Peter", "https://www.biblegateway.com/passage/?version=NASB&search=1+Peter"], ["Second Peter", "https://www.biblegateway.com/passage/?version=NASB&search=2+Peter"]], "mary": [["The Annunciation", "https://www.biblegateway.com/passage/?version=NASB&search=Luke+1"], ["The Incarnation", "https://www.biblegateway.com/passage/?version=NASB&search=Luke+2"], ["Mary at Cana", "https://www.biblegateway.com/passage/?version=NASB&search=John+2"]], "ignatius": [["Letter to the Ephesians", "https://www.newadvent.org/fathers/0104.htm"]], "irenaeus": [["Against Heresies", "https://www.newadvent.org/fathers/0103.htm"], ["Union with God \u2014 Book V.1", "https://www.newadvent.org/fathers/0103501.htm"]], "athanasius": [["On the Incarnation", "https://www.newadvent.org/fathers/2802.htm"]], "basil": [["On the Holy Spirit", "https://www.newadvent.org/fathers/3203.htm"]], "gregory": [["On the Making of Man", "https://www.newadvent.org/fathers/2914.htm"], ["The Great Catechism", "https://www.newadvent.org/fathers/2908.htm"]], "cyril": [["Commentary on John, Book IV", "https://tertullian.org/fathers/cyril_on_john_04_book4.htm"]], "isaac": [["Mystic Treatises (Wensinck, 1923)", "https://en.wikisource.org/wiki/Mystic_Treatises"]], "ephrem": [["Hymns on the Nativity", "https://www.newadvent.org/fathers/3703.htm"]], "maximus": [["Four Hundred Chapters on Love", "https://nicaealibrary.com/works/maximus-chapters-on-love"]], "chrysostom": [["Homilies on Romans", "https://www.newadvent.org/fathers/2102.htm"]]};
const historicalBackground: Record<string,string[]> = {"paul": ["First century", "Apostolic witness to Christ, adoption, resurrection and life in the Spirit."], "john": ["First century", "The Johannine tradition explores the Logos, divine life, love and abiding in Christ."], "peter": ["First century", "Apostolic witness to Christ, holiness, hope and faithful endurance."], "mary": ["First century", "Mother of Jesus and biblical witness to the incarnation and faithful discipleship."], "ignatius": ["Early second century", "Bishop of Antioch whose letters emphasize Christ, unity and martyrdom."], "irenaeus": ["Second century", "Bishop of Lyons who defended apostolic faith and humanity's restoration in Christ."], "athanasius": ["Fourth century", "Bishop of Alexandria and defender of the eternal divinity of the Son."], "basil": ["Fourth century", "Cappadocian theologian of the Holy Spirit, prayer and communal Christian life."], "gregory": ["Fourth century", "Cappadocian theologian of divine likeness and continual spiritual growth."], "cyril": ["Fifth century", "Alexandrian theologian of the incarnation and participation in Christ."], "isaac": ["Seventh century", "East Syriac ascetical writer known for prayer, contemplation and divine mercy."], "ephrem": ["Fourth century", "Syriac poet and theologian of Paradise, incarnation and sacred symbolism."], "maximus": ["Seventh century", "Theologian of the Logos, human freedom and participation in divine life."], "chrysostom": ["Fourth to fifth century", "Preacher and biblical interpreter known for his pastoral and ethical teaching."]};
const portraitSources: Record<string,string> = {"paul": "https://commons.wikimedia.org/wiki/File:Rublev_Saint_Paul.jpg", "mary": "https://commons.wikimedia.org/wiki/File:Virgin_of_Vladimir.jpg", "chrysostom": "https://commons.wikimedia.org/wiki/File:Johnchrysostom.jpg", "john": "https://commons.wikimedia.org/wiki/File:John_Evangelist.jpg", "peter": "https://commons.wikimedia.org/wiki/File:St_Peter_Icon_Sinai_7th_century.jpg", "ignatius": "https://commons.wikimedia.org/wiki/File:Ignatius_of_Antioch.jpg", "irenaeus": "https://commons.wikimedia.org/wiki/File:Saint_Irenaeus.jpg", "athanasius": "https://commons.wikimedia.org/wiki/File:Athanasius_I.jpg", "basil": "https://commons.wikimedia.org/wiki/File:Basil_of_Caesarea.jpg", "gregory": "https://commons.wikimedia.org/wiki/File:Gregory_of_Nyssa.jpg", "cyril": "https://commons.wikimedia.org/wiki/File:Cyril_of_Alexandria.jpg", "isaac": "https://commons.wikimedia.org/wiki/File:Isaac_Sirin.jpg", "ephrem": "https://commons.wikimedia.org/wiki/File:Ephrem.jpg", "maximus": "https://commons.wikimedia.org/wiki/File:Athonite_Fresco_Icon_of_Saint_Maximos_the_Confessor.jpg"};
const portraits: Record<string,number> = {paul: require("../../assets/images/fathers/paul.jpg"),john: require("../../assets/images/fathers/john.jpg"),peter: require("../../assets/images/fathers/peter.jpg"),mary: require("../../assets/images/fathers/mary.jpg"),irenaeus: require("../../assets/images/fathers/irenaeus.jpg"),athanasius: require("../../assets/images/fathers/athanasius.jpg"),basil: require("../../assets/images/fathers/basil.jpg"),gregory: require("../../assets/images/fathers/gregory.jpg"),chrysostom: require("../../assets/images/fathers/chrysostom.jpg")};
const studyLibrary: Record<string,string[]> = {
  paul: ["Sonship and adoption","Romans 8; Galatians 4; 2 Corinthians 3"],
  john: ["Abiding and divine life","John 1; John 15–17; 1 John"],
  peter: ["Holiness and participation","1 Peter; 2 Peter"],
  mary: ["Incarnation and discipleship","Luke 1–2; John 2; John 19"],
  ignatius: ["Unity and incarnation","Letters to the Ephesians and Smyrnaeans"],
  irenaeus: ["Recapitulation and restoration","Against Heresies, Books III–V"],
  athanasius: ["Incarnation and theosis","On the Incarnation"],
  basil: ["Life in the Holy Spirit","On the Holy Spirit"],
  gregory: ["Growth into divine likeness","The Life of Moses"],
  cyril: ["Union with Christ","Commentary on John"],
  isaac: ["Mercy and contemplation","Ascetical Homilies"],
  ephrem: ["Paradise and sacred symbolism","Hymns on Paradise"],
  maximus: ["The Logos and participation","Ambigua"],
  chrysostom: ["Scripture and spiritual formation","Homilies on Romans"]
};


export default function ChatWithFathersScreen(props:any){const {session}=useAuth();return <FathersStudy key={session?.user.id||'guest'} {...props}/>;}
function FathersStudy({navigation,route}:any) {
 const [showFatherGallery,setShowFatherGallery]=useGalleryState(true);
 const focused=useIsFocused();
 const {colors:c,dark}=useAppearance();
 const [details,setDetails]=useState(false);
 const [favoriteRequest,setFavoriteRequest]=useState(0);
 useEffect(()=>{if(route?.params?.favoritesOnly){setShowFatherGallery(true);setDetails(false);setFavoriteRequest(v=>v+1);navigation.setParams({favoritesOnly:undefined});}},[route?.params?.favoritesOnly,navigation]);
 const [readingSize,setReadingSize]=useState(17);
 const [showGreek,setShowGreek]=useState(false);
 const [expandedSources,setExpandedSources]=useState<Record<string,boolean>>({});const [listeningId,setListeningId]=useState<string|null>(null);
 const [reduceMotion,setReduceMotion]=useState(true);
 useEffect(()=>{let active=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setReduceMotion(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{active=false;sub.remove()};},[]);
 function displayAnswer(content:string){return showGreek?content:content.replace(/\nGreek: [^\n]+/g,'');}
 const [menuOpen,setMenuOpen]=useState(false);
 const answerOffsets=useRef<Record<string,number>>({});
 const nextAnswer=useRef<string|null>(null);
 const [keyboardOpen,setKeyboardOpen]=useState(false);const [keyboardInset,setKeyboardInset]=useState(0);
 const [viewportHeight,setViewportHeight]=useState(0);
 const keyboardOpenRef=useRef(false);const modalBody=useRef<React.ComponentRef<typeof View>>(null);const keyboardRevision=useRef(0);
 const composerRef=useRef<React.ComponentRef<typeof TextInput>>(null);const pendingSource=useRef<(()=>void)|null>(null);
 useEffect(()=>{
  const update=(e:import('react-native').KeyboardEvent)=>{
   keyboardOpenRef.current=true;setKeyboardOpen(true);
   if(Platform.OS!=='ios')return;
   Keyboard.scheduleLayoutAnimation(e);const id=++keyboardRevision.current,k=e.endCoordinates;
   modalBody.current?.measureInWindow((x,y,width,height)=>{if(id!==keyboardRevision.current)return;setKeyboardInset(dockedKeyboardInset({x,y,width,height},{x:k.screenX,y:k.screenY,width:k.width,height:k.height}));});
  };
  const show=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillShow':'keyboardDidShow',update);
  const frame=Platform.OS==='ios'?Keyboard.addListener('keyboardWillChangeFrame',update):undefined;
  const hide=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillHide':'keyboardDidHide',e=>{keyboardRevision.current++;if(Platform.OS==='ios')Keyboard.scheduleLayoutAnimation(e);keyboardOpenRef.current=false;setKeyboardOpen(false);setKeyboardInset(0);});
  return ()=>{keyboardRevision.current++;show.remove();hide.remove();frame?.remove();};
 },[]);

  const dispatch = useDispatch<AppDispatch>();
  const {session}=useAuth();
  const sessionRef=useRef(session);
  sessionRef.current=session;
  const [profile,setProfile]=useState('paul');
  const [errorText,setErrorText]=useState('');
  const [consent,setConsent]=useState(false);
  const [consentReady,setConsentReady]=useState(false);const consentLock=useRef(false);const [consentChanging,setConsentChanging]=useState(false),[withdrawalFailed,setWithdrawalFailed]=useState(false);
  const [mode,setMode]=useState<'library'|'live'>('library');
  const [pending,setPending]=useState('');
  const thread = `${session?.user.id ?? "guest"}:${profile}:${mode}`;
  const messages = useSelector((state: RootState) => state.chat.threads[thread] ?? EMPTY);
 const latestId=messages.length&&messages[messages.length-1].role==='father'?messages[messages.length-1].id:null;
  const inFlight = useRef(false);
  const mounted = useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;}},[]);
  useEffect(()=>{setInputText("");setErrorText("");setConsent(false);setConsentReady(false);let active=true;const id=session?.user.id;if(id)AsyncStorage.getItem('pm.ai.openai.consent.v1.'+id).then(v=>{if(active)setConsent(v==='yes')}).catch(()=>{}).finally(()=>{if(active)setConsentReady(true)});return()=>{active=false};},[session?.user.id]);
  async function allowAI(){if(!session||!consentReady||consentLock.current||withdrawalFailed)return;consentLock.current=true;setConsentChanging(true);const id=session.user.id;try{await AsyncStorage.setItem('pm.ai.openai.consent.v1.'+id,'yes');if(sessionRef.current?.user.id===id)setConsent(true)}catch{if(mounted.current)setErrorText('Unable to save your privacy preference.');}finally{consentLock.current=false;if(mounted.current)setConsentChanging(false);}}
  async function withdrawAI(){if(!session||inFlight.current||consentLock.current)return;consentLock.current=true;setConsentChanging(true);setConsent(false);setMode('library');const id=session.user.id;try{await AsyncStorage.removeItem('pm.ai.openai.consent.v1.'+id);if(sessionRef.current?.user.id===id){setConsent(false);setWithdrawalFailed(false);setMode('library');setMenuOpen(false);setInputText('');setErrorText('');}}catch{if(mounted.current){setWithdrawalFailed(true);setMenuOpen(true);setErrorText('Consent storage could not be updated. Live AI is disabled for this session; retry withdrawal before reopening.');}}finally{consentLock.current=false;if(mounted.current)setConsentChanging(false);}}
  function reportAnswer(answer:string){Alert.alert('Report an answer','Review the answer before sharing it with the ministry. No report is sent automatically.',[{text:'Cancel',style:'cancel'},{text:'Share report',onPress:()=>void Share.share({message:'Patristic Mystic answer report · '+profile+'\n\n'+answer}).catch(()=>{})}]);}
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(()=>{setListeningId(null);answerOffsets.current={};nextAnswer.current=null;scrollViewRef.current?.scrollTo({y:0,animated:false});},[thread]);
  function positionNewAnswer(){const id=nextAnswer.current;if(!id||answerOffsets.current[id]===undefined||keyboardOpenRef.current)return;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(nextAnswer.current!==id||keyboardOpenRef.current)return;nextAnswer.current=null;scrollViewRef.current?.scrollTo({y:Math.max(0,answerOffsets.current[id]-12),animated:false});}));}
  useEffect(()=>{if(!keyboardOpen)positionNewAnswer();},[keyboardOpen,viewportHeight,latestId]);
  function showAnswer(id:string,y:number){answerOffsets.current[id]=y;positionNewAnswer();}
  function latestAnswer(){nextAnswer.current=null;const answer=[...messages].reverse().find(m=>m.role==='father');if(answer&&answerOffsets.current[answer.id]!==undefined)scrollViewRef.current?.scrollTo({y:Math.max(0,answerOffsets.current[answer.id]-12),animated:!reduceMotion});}

  const handleSendMessage = async () => {
    if (!inputText.trim() || inFlight.current || (mode==='live'&&(!session||!consentReady||!consent||consentChanging||consentLock.current))) return;
    setListeningId(null);setDetails(false);setMenuOpen(false);
    Keyboard.dismiss();
    inFlight.current=true;
    const token=session?.access_token; const owner=session?.user.id; setErrorText('');

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: new Date().toISOString(),
    };

    // Commit the exchange only after a successful response. Failed drafts remain editable.
    nextAnswer.current=null;setLoading(true);setPending(userMessage.content);setInputText('');

    try {
      const response = mode==='library'?localStudy(userMessage.content,profile,findAuthor(profiles.find(p=>p.id===profile)?.name||profile),messages.filter(m=>m.role==='user').slice(-3).map(m=>m.content)):await sendMessageToFathers(userMessage.content, messages, profile, token, findAuthor(profiles.find(p=>p.id===profile)?.name||profile));

      // Add father's response
      const fatherMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'father',
        content: response.text,
        timestamp: new Date().toISOString(),
        source: response.sources,
        links: 'links' in response ? response.links as Message['links'] : undefined,
      };

      if(mounted.current && sessionRef.current?.user.id===owner) {
        nextAnswer.current=fatherMessage.id;
        dispatch(addMessage({thread,message:userMessage}));
        dispatch(addMessage({thread,message:fatherMessage}));
        setInputText("");
      }
    } catch (error) {
      if(mounted.current && sessionRef.current?.user.id===owner){setInputText(userMessage.content);setErrorText(error instanceof Error ? error.message : 'Unable to answer.');}
    } finally {
      inFlight.current=false;
      if(mounted.current){setLoading(false);setPending('');}
    }
  };

  const handleClearChat = () => {
    if(inFlight.current)return;
    setListeningId(null);nextAnswer.current=null;answerOffsets.current={};
    scrollViewRef.current?.scrollTo({y:0,animated:false});
    dispatch(clearThread(thread));
  };

  const person=profiles.find(p=>p.id===profile);
  const portrait=resolveFatherPortrait(profile,profile,portraits);
  const author=findAuthor(person?.name||profile);
  const close=()=>{keyboardRevision.current++;keyboardOpenRef.current=false;setKeyboardOpen(false);setKeyboardInset(0);setListeningId(null);Keyboard.dismiss();setDetails(false);setMenuOpen(false);setShowFatherGallery(true);};
  const suspend=()=>{keyboardRevision.current++;keyboardOpenRef.current=false;setKeyboardOpen(false);setKeyboardInset(0);setListeningId(null);Keyboard.dismiss();setMenuOpen(false);};
  const deliverSource=()=>{const action=pendingSource.current;pendingSource.current=null;action?.();};
  const leaveForSource=(action:()=>void)=>{if(pendingSource.current)return;suspend();pendingSource.current=action;setShowFatherGallery(true);if(Platform.OS!=='ios')requestAnimationFrame(deliverSource);};
  const read=(title:string,url:string)=>leaveForSource(()=>{void openStudyReading(navigation,title,url);});
  const openAccount=()=>leaveForSource(()=>navigation.navigate('AccountTab'));
  const swipeBack=useEdgeBack(focused&&!showFatherGallery,()=>{if(keyboardOpen){Keyboard.dismiss();return;}if(menuOpen){setMenuOpen(false);return;}if(details){setDetails(false);return;}close();});
  const galleryBack=useEdgeBack(()=>showFatherGallery&&navigation.isFocused()&&canPopTab(navigation),()=>{popTab(navigation);});
  const sendDisabled=loading||!inputText.trim()||(mode==='live'&&(!session||!consentReady||!consent||consentChanging||consentLock.current));

  const action=(label:string,fn:()=>void)=> <Pressable accessibilityRole="button" onPress={fn} style={({pressed})=>({minHeight:44,justifyContent:'center',paddingHorizontal:12,opacity:pressed?.6:1})}><Text style={{color:c.gold,fontWeight:'600',fontSize:14}}>{label}</Text></Pressable>;
  return <>
   <View {...galleryBack} style={{flex:1}}><FathersGallery profiles={profiles} portraits={portraits} favoriteRequest={favoriteRequest} onSelect={(id:string)=>{
    if(inFlight.current)return;
    setProfile(id);nextAnswer.current=null;setMenuOpen(false);setMode('library');setInputText('');setErrorText('');setDetails(false);setExpandedSources({});setShowFatherGallery(false);
   }}/></View>
   <Modal visible={focused&&!showFatherGallery} presentationStyle="fullScreen" animationType={reduceMotion?'none':'fade'} onRequestClose={close} onDismiss={deliverSource}>
    <SafeAreaProvider style={{flex:1,backgroundColor:c.background}}>
     <View ref={modalBody} collapsable={false} style={{flex:1,minHeight:0,backgroundColor:c.background,paddingBottom:Platform.OS==='ios'?keyboardInset:0}}>
      <SafeAreaView {...swipeBack} edges={keyboardOpen?['top','left','right']:['top','bottom','left','right']} style={{flex:1,minHeight:0}}>
       <View style={{flex:1,minHeight:0,width:'100%',maxWidth:850,alignSelf:'center'}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:10,paddingVertical:7,borderBottomWidth:1,borderColor:c.border,overflow:'hidden'}}>
         <GlassBackdrop radius={0}/><Pressable accessibilityRole="button" accessibilityLabel="Back to Fathers" onPress={close} style={{minWidth:44,minHeight:44,alignItems:'center',justifyContent:'center'}}><Svg width={23} height={23} viewBox="0 0 24 24"><Path d="M15 5L8 12L15 19" stroke={c.gold} strokeWidth={2} strokeLinecap="round" fill="none"/></Svg></Pressable>
         {portrait?<Image source={portrait} resizeMode="contain" style={{width:44,height:44,borderRadius:22,backgroundColor:c.quiet,borderWidth:2,borderColor:c.gold}}/>:<BrandMark size={40}/>}
         <View style={{flex:1,minWidth:0,gap:2}}>
          <Text numberOfLines={2} style={{fontSize:16,lineHeight:21,fontWeight:'600',color:c.text}}>{person?.name}</Text>
          <Text numberOfLines={1} style={{fontSize:11,color:c.muted}}>{mode==='library'?'Source-based study':'Historical dialogue · AI'}</Text>
         </View>
         <Pressable accessibilityRole="button" accessibilityLabel="Show or hide primary sources" accessibilityState={{expanded:details}} onPress={()=>{Keyboard.dismiss();setDetails(v=>!v)}} style={{minHeight:44,minWidth:44,alignItems:'center',justifyContent:'center'}}>
          <Svg width={23} height={23} viewBox="0 0 24 24"><Path d="M12 5V21 M12 5C8 2 5 3 2 4V19C6 18 9 18 12 21C15 18 18 18 22 19V4C19 3 16 2 12 5Z" stroke={c.gold} fill="none" strokeWidth={1.5} strokeLinejoin="round"/></Svg>
         </Pressable>
         <Pressable accessibilityRole="button" accessibilityLabel="Conversation options" accessibilityState={{expanded:menuOpen}} onPress={()=>{Keyboard.dismiss();setMenuOpen(v=>!v)}} style={{minHeight:44,minWidth:36,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontSize:23,letterSpacing:1}}>···</Text></Pressable>
        </View>
        <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,paddingHorizontal:16,paddingVertical:4,borderBottomWidth:1,borderColor:c.border}}>
         <Text style={{flex:1,color:c.muted,fontSize:11,lineHeight:16}}>{mode==='live'?'AI historical reconstruction':'Scripture and primary-source research · offline'}</Text>
         <Pressable disabled={loading} accessibilityRole="button" accessibilityLabel={mode==='live'?'Open offline research':'Optional live AI (activation required)'} onPress={()=>{setMode(mode==='live'?'library':'live');setErrorText('');setDetails(false)}} style={{minHeight:44,justifyContent:'center'}}><Text style={{fontSize:12,fontWeight:'600',color:c.gold}}>{mode==='live'?'Study':'Live AI'}</Text></Pressable>
        </View>
        {menuOpen&&<View style={{margin:12,padding:12,gap:6,borderWidth:1,borderColor:c.border,borderRadius:18,backgroundColor:c.panel}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:c.text,fontWeight:'600'}}>Reading size</Text>{action('A−',()=>setReadingSize(v=>Math.max(15,v-1)))}{action('A+',()=>setReadingSize(v=>Math.min(25,v+1)))}</View>{mode==='library'&&action(showGreek?'Hide original Greek':'Show original Greek',()=>setShowGreek(v=>!v))}{session&&(consent||withdrawalFailed)&&!loading&&action(withdrawalFailed?'Retry consent withdrawal':'Withdraw AI consent',()=>Alert.alert('Withdraw AI consent?','Future questions will not be sent to the AI provider unless you consent again. Previously submitted requests cannot be recalled.',[{text:'Cancel',style:'cancel'},{text:'Withdraw',onPress:()=>void withdrawAI()}]))}{action('New conversation',()=>Alert.alert('Start a new conversation?','This clears the current session thread.',[{text:'Cancel',style:'cancel'},{text:'Start new',style:'destructive',onPress:()=>{if(!loading){handleClearChat();setMenuOpen(false);setErrorText('')}}}]))}</View>}
        <ScrollView ref={scrollViewRef} style={{flex:1,minHeight:0}} contentContainerStyle={{paddingHorizontal:18,paddingVertical:16,gap:16}} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'} contentInsetAdjustmentBehavior="never" onLayout={e=>setViewportHeight(e.nativeEvent.layout.height)} onScrollBeginDrag={()=>{nextAnswer.current=null;}} onContentSizeChange={positionNewAnswer}>
         {details&&<View style={{gap:12,padding:16,borderRadius:d.radius.panel,borderWidth:1,borderColor:c.border,backgroundColor:c.panel}}>
          <Text style={{...d.type.eyebrow,color:c.gold}}>HISTORICAL BACKGROUND</Text>
          <Text style={{...d.type.section,color:c.text}}>{historicalBackground[profile]?.[0]}</Text>
          <Text style={{...d.type.body,color:c.text}}>{historicalBackground[profile]?.[1]}</Text>
          <Text style={{...d.type.body,color:c.muted}}>{person?.style}</Text>
          {portrait&&portraitSources[profile]&&<Pressable accessibilityRole="link" onPress={()=>read('',portraitSources[profile])}><Text style={{color:c.gold}}>Traditional depiction · artwork source ↗</Text></Pressable>}
          <Text style={{...d.type.eyebrow,color:c.gold}}>PRIMARY SOURCES</Text>
          {author&&<Pressable accessibilityRole="button" onPress={()=>leaveForSource(()=>navigation.navigate('Home',{screen:'AncientLibrary',params:{query:author,collection:'Christian',workId:null}}))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Read original writings ›</Text></Pressable>}
          <Text style={{...d.type.body,color:c.text}}>{studyLibrary[profile]?.[1]}</Text>
          {(readingLinks[profile]||[]).map(([title,url],i)=><Pressable key={i+':'+url} accessibilityRole="link" onPress={()=>read(title,url)} style={{minHeight:44,justifyContent:'center',borderTopWidth:1,borderColor:c.border}}><Text style={{...d.type.supporting,color:c.gold}}>{title} ↗</Text></Pressable>)}
         </View>}
         {!messages.length&&!pending&&!details&&<View style={{gap:18,paddingTop:8}}>
          <View style={{alignItems:'center',gap:9,paddingVertical:12}}>
           {portrait?<View style={{padding:4,borderRadius:22,borderWidth:1,borderColor:c.gold,backgroundColor:c.raised,shadowColor:dark?'#DAB879':'#2C2112',shadowOpacity:dark?.18:.12,shadowRadius:14,shadowOffset:{width:0,height:5}}}><Image source={portrait} resizeMode="contain" style={{width:128,height:140,borderRadius:17,backgroundColor:c.quiet}}/></View>:<BrandMark size={90}/>}
           <Text style={{...d.type.title,color:c.text,textAlign:'center'}}>{person?.name}</Text>
           <Text style={{...d.type.eyebrow,color:c.gold,textAlign:'center'}}>{historicalBackground[profile]?.[0]}</Text>
           <Text style={{...d.type.body,color:c.muted,textAlign:'center',maxWidth:500}}>{historicalBackground[profile]?.[1]}</Text>
           <Text style={{...d.type.supporting,color:c.gold,textAlign:'center'}}>{studyLibrary[profile]?.[0]}</Text>
           <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8}}><Pressable accessibilityRole="button" onPress={()=>setDetails(true)} style={{minHeight:44,paddingHorizontal:15,justifyContent:'center',borderRadius:22,backgroundColor:c.gold}}><Text style={{color:c.inverse,fontWeight:'600'}}>Life & primary sources</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>{setInputText((starters[profile]||['What should I study?'])[0]);composerRef.current?.focus();}} style={{minHeight:44,paddingHorizontal:15,justifyContent:'center',borderRadius:22,borderWidth:1,borderColor:c.border,backgroundColor:c.panel}}><Text style={{color:c.gold,fontWeight:'600'}}>Begin study</Text></Pressable></View>
           <Text style={{...d.type.supporting,color:c.muted,textAlign:'center'}}>Study the historical sources, not imagined messages from the person.</Text>
          </View>
          <Text style={{...d.type.eyebrow,color:c.gold}}>{mode==='live'?'BEGIN A CONVERSATION':'ASK A STUDY QUESTION'}</Text>
          {(starters[profile]||['What is union with God?','What should I study?']).map(q=><Pressable key={q} accessibilityRole="button" disabled={loading||(mode==='live'&&(!session||!consentReady||!consent||consentChanging||consentLock.current))} onPress={()=>{setInputText(q);setDetails(false);composerRef.current?.focus()}} style={({pressed})=>({padding:13,minHeight:52,borderWidth:1,borderColor:c.border,borderRadius:14,backgroundColor:c.panel,opacity:pressed?.7:1,flexDirection:'row',alignItems:'center',gap:12})}><Text style={{...d.type.body,fontSize:15,lineHeight:22,color:c.text,flex:1}}>{q}</Text><Text style={{color:c.gold,fontSize:22}}>›</Text></Pressable>)}
         </View>}
         {messages.map(msg=><View key={msg.id} onLayout={e=>{if(msg.role==='father')showAnswer(msg.id,e.nativeEvent.layout.y)}} style={{alignSelf:msg.role==='user'?'flex-end':'flex-start',width:msg.role==='user'?'86%':'100%',maxWidth:700,gap:8,minHeight:undefined}}>
          {msg.role==='father'&&<Text style={{...d.type.eyebrow,color:c.gold}}>{mode==='library'?'SCRIPTURE & TRADITION':(person?.name||'Historical teacher')+' · AI'}</Text>}
          <View style={{padding:msg.role==='user'?15:17,borderRadius:24,borderCurve:'continuous',overflow:'hidden',backgroundColor:msg.role==='user'?c.raised:c.panel,borderWidth:1,borderColor:msg.role==='user'?c.border:c.heroLine}}>
           {msg.role==='father'&&<><View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:5}}>{portrait?<Image source={portrait} resizeMode="contain" style={{width:48,height:48,borderRadius:24,backgroundColor:c.quiet,borderWidth:1,borderColor:c.gold}}/>:<BrandMark size={44}/>}<Text style={[d.type.section,{color:c.gold,flex:1}]}>{mode==='library'?'A Patristic Study':'Historical dialogue'}</Text></View><SacredDivider/></>}
           {msg.role==='user'&&<GlassBackdrop radius={24}/>}
           <Text selectable style={{fontSize:readingSize,lineHeight:readingSize*1.56,color:c.text,fontFamily:msg.role==='father'&&Platform.OS==='ios'?'Georgia':undefined}}>{msg.role==='father'&&mode==='library'?displayAnswer(msg.content):msg.content}</Text>
           {msg.role==='father'&&mode==='library'&&<View style={{gap:4,marginTop:12,borderTopWidth:1,borderColor:c.border,paddingTop:10}}>
            <Pressable accessibilityRole="button" accessibilityState={{expanded:!!expandedSources[msg.id]}} onPress={()=>{nextAnswer.current=null;setExpandedSources(old=>({...old,[msg.id]:!old[msg.id]}));}} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}><Text style={{...d.type.headline,color:c.gold}}>Study sources {msg.links?.length?'('+msg.links.length+')':''}</Text><Text style={{color:c.gold,fontSize:19}}>{expandedSources[msg.id]?'−':'+'}</Text></Pressable>
            {expandedSources[msg.id]&&<>
            {!!msg.source&&<Text selectable style={{...d.type.supporting,color:c.muted,lineHeight:20}}>{msg.source}</Text>}
            {!!msg.links?.length&&msg.links.map((link,index)=><Pressable key={'source-'+index} accessibilityRole="link" onPress={()=>leaveForSource(()=>{if(link.kind==='scripture')navigation.navigate('BibleTab',{studyReference:{book:link.book,chapter:link.chapter,verse:link.verse,edition:link.edition}});else navigation.navigate('Home',{screen:'AncientLibrary',params:{workId:link.workId,readingPage:link.page,query:'',collection:link.collection||'All'}});})} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{link.label} ›</Text></Pressable>)}
            {!msg.links?.length&&(msg.source||'').split('; ').map((label,index)=>{const m=label.match(/^(.+?) (\d+):(\d+) \((?:Greek NT|Brenton LXX)/);if(!m)return null;const code=findBook(m[1]);if(!code)return null;const ref=m[1]+' '+m[2]+':'+m[3];return <Pressable key={index} accessibilityRole="link" onPress={()=>leaveForSource(()=>navigation.navigate('BibleTab',{studyReference:{book:code,chapter:m[2],verse:m[3],edition:isNewTestament(code)?'Greek NT':'Brenton'}}))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{ref} ›</Text></Pressable>})}
            {!msg.links?.some(link=>link.kind==='work')&&<Text style={{...d.type.eyebrow,color:c.muted,paddingTop:8}}>RELATED READING · NOT ANSWER CITATIONS</Text>}
            {!msg.links?.some(link=>link.kind==='work')&&(readingLinks[profile]||[]).filter(([,url])=>!url.includes('biblegateway.com')).map(([title,url],i)=><Pressable key={i+':'+url} accessibilityRole="link" onPress={()=>read(title,url)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{title} ↗</Text></Pressable>)}
            </>}
            <Pressable accessibilityRole="button" onPress={()=>void Share.share({message:'Editorial study · retrieved sources\n\n'+msg.content+(msg.source?'\n\nSources: '+msg.source:'')}).catch(()=>{})} style={{minHeight:44,alignSelf:'flex-start',justifyContent:'center'}}><Text style={{color:c.muted,fontWeight:'600'}}>Share study with sources</Text></Pressable>
           </View>}
           {msg.role==='father'&&<View style={{gap:8,paddingTop:10}}><Pressable accessibilityRole="button" accessibilityState={{expanded:listeningId===msg.id}} onPress={()=>{nextAnswer.current=null;setListeningId(v=>v===msg.id?null:msg.id);}} style={{minHeight:44,alignSelf:'flex-start',flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:14,borderWidth:1,borderColor:c.border,borderRadius:18,backgroundColor:c.quiet}}><Svg width={19} height={19} viewBox="0 0 24 24"><Path d="M3 14V11A9 9 0 0 1 21 11V14 M3 13H7V20H3Z M17 13H21V20H17Z" stroke={c.gold} strokeWidth={1.4} fill="none" strokeLinejoin="round"/></Svg><Text style={{color:c.gold,fontWeight:'600'}}>{listeningId===msg.id?'Close audio':'Listen to study'}</Text></Pressable>{listeningId===msg.id&&<NarrationControl text={mode==='library'?displayAnswer(msg.content):msg.content} active={focused&&!showFatherGallery&&!loading} voiceProfile="study" label="Play study"/>}</View>}
           {msg.role==='father'&&mode==='live'&&<View style={{gap:6,marginTop:10}}><Text style={{...d.type.eyebrow,color:c.gold}}>AI-suggested references (verify)</Text><Text style={{...d.type.supporting,color:c.muted}}>Generated dialogue and references are not verified quotations or historical testimony. Check the primary text.</Text>{!!msg.source&&<Text selectable style={{...d.type.supporting,color:c.muted}}>AI-provided references · verify against primary texts: {msg.source}</Text>}<Pressable accessibilityRole="button" onPress={()=>void Share.share({message:'AI-generated historical dialogue · unverified\n\n'+msg.content+(msg.source?'\n\nSuggested references: '+msg.source:'')}).catch(()=>{})} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.muted,fontWeight:'600'}}>Share AI dialogue with warning</Text></Pressable></View>}{msg.role==='father'&&mode==='live'&&<Pressable accessibilityRole="button" onPress={()=>reportAnswer(msg.content)} style={{minHeight:44,justifyContent:'center',alignSelf:'flex-start'}}><Text style={{color:c.muted,fontSize:12}}>Report answer</Text></Pressable>}
          </View>
         </View>)}
         {loading&&!!pending&&<View style={{alignSelf:'flex-end',maxWidth:'88%',padding:14,borderRadius:16,backgroundColor:c.raised}}><Text style={{color:c.text,fontSize:16,lineHeight:24}}>{pending}</Text></View>}
         {loading&&<View style={{flexDirection:'row',alignItems:'center',gap:10}}><ActivityIndicator color={c.gold}/><Text style={{...d.type.supporting,color:c.muted}}>Considering your question…</Text></View>}

        </ScrollView>
        {messages.some(m=>m.role==='father')&&!keyboardOpen&&<View style={{flexDirection:'row',justifyContent:'space-between',paddingHorizontal:14,borderTopWidth:1,borderColor:c.border}}>{action('↑ Beginning',()=>{nextAnswer.current=null;scrollViewRef.current?.scrollTo({y:0,animated:!reduceMotion});})}{action('Latest answer ›',latestAnswer)}</View>}
        {!!errorText&&<View style={{paddingHorizontal:16,paddingVertical:6,gap:4}}><Text accessibilityLiveRegion="polite" style={{color:c.text,fontSize:13}}>{errorText}</Text>{(mode==='library'||(session&&consent))&&!!inputText.trim()&&action('Retry question',()=>void handleSendMessage())}</View>}
        {mode==='live'&&session&&!consent?<View style={{padding:16,gap:8,borderTopWidth:1,borderColor:c.border}}><Text style={{...d.type.headline,color:c.text}}>AI study privacy</Text><Text style={{...d.type.supporting,color:c.muted}}>Your questions, recent conversation and relevant library passages are sent to OpenAI to generate a historically inspired dialogue. This is an educational simulation, not contact with the actual Father. Avoid confidential information. References may be incomplete or inaccurate.</Text><Pressable accessibilityRole="button" disabled={!consentReady||consentChanging||withdrawalFailed} onPress={()=>void allowAI()} style={{minHeight:44,backgroundColor:c.gold,borderRadius:12,justifyContent:'center',alignItems:'center',opacity:consentReady?1:.5}}><Text style={{color:c.inverse,fontWeight:'600'}}>Begin conversation</Text></Pressable></View>:mode==='library'||session?<View style={{flexShrink:0,paddingHorizontal:12,paddingTop:10,paddingBottom:keyboardOpen?14:10,borderTopWidth:1,borderColor:c.border,backgroundColor:c.background}}>
         <View style={{flexDirection:'row',alignItems:'flex-end',gap:8,padding:7,borderWidth:1,borderColor:c.heroLine,borderRadius:26,overflow:'hidden',backgroundColor:c.panel}}>
          <GlassBackdrop radius={26}/><TextInput ref={composerRef} accessibilityLabel="Your question" value={inputText} onChangeText={setInputText} placeholder={mode==='live'?'Continue the conversation…':'Ask about Scripture or the Fathers…'} placeholderTextColor={c.muted} multiline maxLength={2000} editable={!loading} style={{flex:1,minHeight:44,maxHeight:108,paddingHorizontal:10,paddingVertical:10,fontSize:16,lineHeight:22,color:c.text,textAlignVertical:'top'}}/>
          <Pressable accessibilityRole="button" accessibilityLabel="Send question" accessibilityState={{disabled:sendDisabled}} disabled={sendDisabled} onPress={handleSendMessage} style={{width:44,height:44,borderRadius:22,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:sendDisabled?.45:1}}>
           <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M12 20V4 M5 11L12 4L19 11" stroke={c.inverse} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none"/></Svg>
          </Pressable>
         </View>
        </View>:<View style={{padding:12,borderTopWidth:1,borderColor:c.border}}>{action('Sign in to begin the conversation ›',openAccount)}</View>}
       </View>
      </SafeAreaView>
     </View>
    </SafeAreaProvider>
   </Modal>
  </>;
}
