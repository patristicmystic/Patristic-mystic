import ReadingSyncPanel from '../components/ReadingSyncPanel';
import {BrandSignature} from '../components/BrandIdentity';
import SanctuaryRow from '../components/SanctuaryRow';
import TodayDashboard from './TodayDashboard';
import TeachingPlayer from '../components/TeachingPlayer';
import EarlyTeachings from '../components/EarlyTeachings';
import {featuredTeachings} from '../data/featuredTeachings';
import {teachingVideoId,teachingSavedKey,parseSavedTeachings,mergeTeachingCatalog,type Teaching} from '../data/teachingCatalog';
import Svg,{Path} from 'react-native-svg';
import {AppearancePicker,DashboardWidgets,useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import wisdom from '../data/dailyWisdom.json';
import studyPaths from '../data/studyPaths.json';
import React,{useEffect,useState,useRef,useCallback} from 'react';
import {useFocusEffect,useIsFocused} from '@react-navigation/native';
import {useEdgeBack} from '../components/EdgeBack';
import {canPopTab,popTab} from '../navigation/tabBack';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {View,Text,ScrollView,Pressable,TextInput} from '@theme/Appearance';
import {Image,Linking,StyleSheet,Alert,Share,Platform,useWindowDimensions,View as NativeView,Pressable as NativePressable,Text as NativeText,ScrollView as NativeScrollView} from 'react-native';
import {api,configured,useAuth,activeUserId} from '../auth/Auth';
import {verifiedJournalRows,verifiedJournalDeletion,type AccountJournalEntry} from '../services/accountJournal';
import {ministry,palette as p} from '../config/ministry';
import {useDispatch} from 'react-redux';
import {clearChat} from '../store/slices/chatSlice';
const banner=require('../../assets/images/original-banner.webp');
const logo=require('../../assets/images/original-door.webp');
export const S=StyleSheet.create({
 page:{flex:1,backgroundColor:p.background},
 wrap:{padding:d.space.edge,paddingBottom:56,maxWidth:1100,width:'100%',alignSelf:'center',gap:d.space.base},
 title:{...d.type.title,color:p.text},
 eyebrow:{...d.type.eyebrow,color:p.gold},
 body:{...d.type.body,color:p.text},
 muted:{...d.type.supporting,color:p.muted},
 card:{backgroundColor:p.panel,borderColor:p.border,borderWidth:1,borderRadius:d.radius.panel,borderCurve:'continuous',padding:d.space.edge,gap:d.space.md},
 button:{backgroundColor:p.gold,borderRadius:d.radius.control,borderCurve:'continuous',paddingVertical:13,paddingHorizontal:16,minHeight:48,justifyContent:'center',alignItems:'center'},
 buttonText:{color:p.background,fontWeight:'600',fontSize:16,lineHeight:22,textAlign:'center'},
 input:{backgroundColor:p.background,color:p.text,borderColor:p.border,borderWidth:1,padding:14,borderRadius:d.radius.control,borderCurve:'continuous',fontSize:16,minHeight:48},
 heading:{...d.type.section,color:p.gold},
 chip:{backgroundColor:p.panel,borderColor:p.border,borderWidth:1,borderRadius:d.radius.pill,minHeight:44,paddingVertical:10,paddingHorizontal:14,justifyContent:'center',alignItems:'center'}
});
export function Page({children,edgeHandlers,scrollRef,onContentSizeChange,adjustKeyboard=false}:{children:React.ReactNode;edgeHandlers?:ReturnType<typeof useEdgeBack>;scrollRef?:React.Ref<React.ComponentRef<typeof NativeScrollView>>;onContentSizeChange?:(width:number,height:number)=>void;adjustKeyboard?:boolean}){const {colors:c}=useAppearance();const {width}=useWindowDimensions();return <NativeScrollView ref={scrollRef} onContentSizeChange={onContentSizeChange} {...edgeHandlers} style={{flex:1,minHeight:0,backgroundColor:c.background}} contentInsetAdjustmentBehavior="never" automaticallyAdjustContentInsets={false} automaticallyAdjustKeyboardInsets={adjustKeyboard&&Platform.OS==='ios'} contentContainerStyle={[S.wrap,{paddingTop:22,paddingHorizontal:width>=760?30:width<360?14:d.space.edge,paddingBottom:Math.max(32,d.space.edge),maxWidth:960,gap:width<360?14:20}]} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'}>{children}</NativeScrollView>}
export function Button({label,onPress,disabled=false}:{label:string;onPress:()=>void;disabled?:boolean}){const {colors:c}=useAppearance();return <NativePressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[S.button,{backgroundColor:c.gold,borderRadius:24,opacity:disabled?.45:pressed?.75:1}]}><NativeText style={[S.buttonText,{color:c.inverse}]}>{label}</NativeText></NativePressable>}
export function Card({title,body,onPress}:{title:string;body:string;onPress?:()=>void}){const {colors:c}=useAppearance();return <NativePressable accessibilityRole={onPress?'button':undefined} disabled={!onPress} onPress={onPress} style={({pressed})=>[S.card,{backgroundColor:c.panel,borderColor:c.border,padding:d.space.base,gap:6,opacity:pressed?.75:1}]}><NativeView style={{flexDirection:'row',alignItems:'center',gap:8}}><NativeText style={[d.type.headline,{color:c.text,flex:1}]}>{title}</NativeText>{onPress&&<NativeText style={{color:c.gold,fontSize:22}}>›</NativeText>}</NativeView><NativeText style={[d.type.supporting,{color:c.muted}]}>{body}</NativeText></NativePressable>}
const lessons=[{title:'Sonship',description:'Adoption, inheritance and identity in Christ.',reading:'Romans 8:14–17; Galatians 4:4–7; John 1:12–13',reflection:'Christ is Son by nature; we receive adoption by grace. How does the Spirit bear witness to our adoption?'},{title:'Union with God',description:'Communion with the Father through the Son in the Holy Spirit.',reading:'John 17:20–26; 2 Peter 1:3–4; 2 Corinthians 3:18',reflection:'Participation in God’s life does not erase the Creator–creature distinction. What does transformation in Christ mean in practice?'},{title:'Church Fathers',description:'Read the ancient Christian witnesses in context.',reading:'Irenaeus, Against Heresies III.19.1; Athanasius, On the Incarnation 54.3; Ignatius, Ephesians 9',reflection:'Compare each author’s argument in context. How does incarnation shape Christian salvation?'},{title:'Living Spirit',description:'Prayer, spiritual gifts, hearing God and discernment.',reading:'1 Corinthians 12–14; 1 Thessalonians 5:19–22; 1 John 4:1',reflection:'Practice prayer and humility. Test impressions rather than treating them as automatically divine; seek wise counsel.'},{title:'Living Temple',description:'Humanity as dwelling place, priest and son.',reading:'Exodus 25:8; John 2:19–21; 1 Corinthians 3:16–17; 6:19–20',reflection:'Distinguish Christ as temple, the corporate Church as temple, and the body as temple in their respective contexts.'}];
export function SanctuaryHome({navigation}:any){return <TodayDashboard navigation={navigation}/>;}
export function Academy({route,navigation}:any){
 const {colors:c}=useAppearance();
 const pillar=route.params?.pillar;
 const lessonIcon=<Svg width={21} height={21} viewBox="0 0 24 24" accessible={false}><Path d="M12 5C8 2 5 3 3 4v15c4-1 7-1 9 2 2-3 5-3 9-2V4c-2-1-5-2-9 1Zm0 0v16" fill="none" stroke={c.emerald} strokeWidth={1.5} strokeLinejoin="round"/></Svg>;
 return <Page>
  <View style={{gap:d.space.sm}}><Text style={[S.eyebrow,{color:c.emerald}]}>GUIDED FORMATION</Text>
  <Text accessibilityRole="header" style={[d.type.display,{color:c.text}]}>{pillar||'Mystic Academy'}</Text>
  <Text style={S.muted}>Completion is tracked in The Journey.</Text></View>
  {!pillar&&<Button label="Begin the Path of Sonship" onPress={()=>navigation.navigate('Journey')}/>}
  {lessons.filter(x=>!pillar||x.title===pillar).map(x=><View key={x.title} style={{gap:d.space.md,paddingTop:d.space.base,borderTopWidth:StyleSheet.hairlineWidth,borderColor:c.border}}>
   <Text style={S.heading}>{x.title}</Text><Text style={S.body}>{x.description}</Text><Text style={S.muted}>{x.reading}</Text><Text style={S.body}>{x.reflection}</Text>
   {studyPaths.filter(p=>p.pillar===x.title).map(p=><SanctuaryRow key={p.id} title={p.title} icon={lessonIcon} onPress={()=>navigation.push('Journey',{id:p.id})}/>)}
  </View>)}
  <Button label="View all guided study" onPress={()=>navigation.navigate('Journey')}/>
 </Page>;
}
async function openLink(url:string){if(!/^https:\/\//i.test(url)){Alert.alert('Not configured','The ministry must provide the official link.');return;}try{await Linking.openURL(url);}catch{Alert.alert('Unable to open link');}}
const shopHighlights=[
 {title:'A House Not Made with Hands',detail:'Signed paperback',handle:'a-house-not-made-with-hands',image:'https://cdn.shopify.com/s/files/1/0872/3211/9026/files/IMG_0223.jpg?v=1796175367'},
 {title:'Heart of Gold Promise Cross',detail:'Handcrafted steel',handle:'the-heart-of-gold-promise-cross',image:'https://cdn.shopify.com/s/files/1/0872/3211/9026/files/D83232C5-51E0-45CB-8BAC-6E4D1BDFE429_1_201_a.jpg?v=1795840675'},
 {title:'Decorative Metal Cross',detail:'Handmade in Haiti',handle:'decorative-cross-wall-art',image:'https://cdn.shopify.com/s/files/1/0872/3211/9026/files/LargeDecorativeCross.png?v=1795840674'},
 {title:'Holy Anointing Oil',detail:'Exodus blend',handle:'holy-anointing-oil-exodus-blend',image:'https://cdn.shopify.com/s/files/1/0872/3211/9026/files/Exodus.png?v=1795840667'}
];
export function Shop({navigation}:any){
 const {colors:c}=useAppearance();const {width,fontScale}=useWindowDimensions();
 const [opening,setOpening]=useState(false),[notice,setNotice]=useState(''),[failed,setFailed]=useState<string[]>([]);
 const narrowShop=width<560||fontScale>1.35;
 const openingRef=useRef(false);
 async function visit(path=''){
  if(openingRef.current)return;
  openingRef.current=true;setOpening(true);setNotice('');
  try{const url=ministry.shop.trim().replace(/\/$/,'');if(!/^https:\/\//i.test(url))throw Error('Invalid store address');await Linking.openURL(url+path);}
  catch{setNotice('Unable to open the store. Check your connection and try again.');}
  finally{openingRef.current=false;setOpening(false);}
 }
 return <Page>
  <NativeView style={{borderRadius:d.radius.hero,borderCurve:'continuous',backgroundColor:c.hero,borderWidth:1,borderColor:c.heroLine,padding:d.space.lg,gap:18}}>
   <NativeView style={{flexDirection:'row',alignItems:'center',gap:14}}><Image source={logo} resizeMode="contain" accessibilityLabel="Original ministry door logo" style={{width:64,height:64,borderRadius:14}}/><NativeView style={{flex:1,gap:4}}><NativeText style={[d.type.eyebrow,{color:'#E5C78C'}]}>TORN VEIL MINISTRIES</NativeText><NativeText accessibilityRole="header" style={[d.type.title,{color:c.onHero}]}>Patristic Mystic Shop</NativeText></NativeView></NativeView>
   <NativeText style={[d.type.body,{color:'#E8D7B9'}]}>Books, apparel and sacred art for your home and life of prayer.</NativeText>
   <NativePressable accessibilityRole="link" accessibilityState={{disabled:opening,busy:opening}} disabled={opening} onPress={()=>void visit()} style={({pressed})=>({minHeight:52,borderRadius:d.radius.pill,backgroundColor:'#E5C78C',alignItems:'center',justifyContent:'center',padding:12,opacity:opening?.55:pressed?.75:1})}><NativeText style={[d.type.headline,{color:'#211913'}]}>Open official shop ↗</NativeText></NativePressable>
  </NativeView>
  {!!notice&&<NativeView style={{gap:8}}><NativeText accessibilityLiveRegion="polite" style={[d.type.supporting,{color:c.text}]}>{notice}</NativeText><NativeText selectable style={{color:c.gold}}>{ministry.shop}</NativeText><NativePressable accessibilityRole="link" onPress={()=>void visit()} style={{minHeight:44,justifyContent:'center'}}><NativeText style={{color:c.gold}}>Retry storefront ›</NativeText></NativePressable></NativeView>}
  <NativeText accessibilityRole="header" style={[d.type.section,{color:c.text}]}>Featured from the shop</NativeText>
  <NativeView style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:14}}>
   {shopHighlights.map(p=><NativePressable key={p.handle} accessibilityRole="link" accessibilityLabel={'View '+p.title+' in Shopify'} disabled={opening} onPress={()=>void visit('/products/'+p.handle)} style={({pressed})=>({width:narrowShop?'100%':'48.5%',flexDirection:narrowShop?'row':'column',alignItems:narrowShop?'center':'stretch',backgroundColor:c.quiet,borderRadius:d.radius.panel,overflow:'hidden',opacity:pressed?.75:1})}>
    {failed.includes(p.handle)?<NativeView style={{width:narrowShop?104:'100%',height:narrowShop?116:160,backgroundColor:c.raised,alignItems:'center',justifyContent:'center'}}><Svg width={42} height={42} viewBox="0 0 24 24"><Path d="M5 8H19L21 22H3Z M8 8V5A4 4 0 0 1 16 5V8" fill="none" stroke={c.gold} strokeWidth={1.5}/></Svg></NativeView>:<Image source={{uri:p.image}} onError={()=>setFailed(old=>[...old,p.handle])} resizeMode="contain" style={{width:narrowShop?104:'100%',height:narrowShop?116:undefined,aspectRatio:narrowShop?undefined:1,backgroundColor:'#F7F3EB'}}/>}
    <NativeView style={{flex:narrowShop?1:undefined,minWidth:0,padding:d.space.md,gap:d.space.xs}}><NativeText style={[d.type.headline,{color:c.text}]}>{p.title}</NativeText><NativeText style={[d.type.supporting,{color:c.muted}]}>{p.detail}</NativeText><NativeText style={{color:c.gold,fontWeight:'600',fontSize:14}}>View product ›</NativeText></NativeView>
   </NativePressable>)}
  </NativeView>
  <NativeText style={[d.type.supporting,{color:c.muted}]}>Featured selections are a curated snapshot. Current prices, availability, delivery and secure checkout are shown on Shopify.</NativeText>
  <Card title="Read the book in the app" body="Return to A House Not Made With Hands." onPress={()=>{const parent=navigation.getParent?.();if(parent)parent.navigate('BookTab');else navigation.navigate('BookTab');}}/>
  <NativePressable accessibilityRole="link" onPress={()=>void visit()} style={{minHeight:44,alignItems:'center',justifyContent:'center'}}><NativeText style={{color:c.gold,fontWeight:'600'}}>Visit the official storefront ↗</NativeText></NativePressable>
 </Page>;
}
const ministryCollections=[
 {
 title:'Sonship',
 subtitle:'Identity, adoption and inheritance',
 query:'sonship',
 scripture:'Romans 8:14–17; Galatians 4:4–7',
 description:'Explore humanity’s calling to sonship through Christ and life in the Holy Spirit.'
 },
 {
 title:'Union with God',
 subtitle:'Participation in divine life',
 query:'union with God',
 scripture:'John 17:20–26; 2 Peter 1:4',
 description:'Study communion with the Father through the Son in the Holy Spirit.'
 },
 {
 title:'Church Fathers',
 subtitle:'The ancient Christian witnesses',
 query:'church fathers',
 scripture:'2 Thessalonians 2:15; Hebrews 12:1',
 description:'Explore the early Christian tradition and its relationship to apostolic theology.'
 },
 {
 title:'Living Temple',
 subtitle:'From Eden to the dwelling of God',
 query:'temple',
 scripture:'John 2:19–21; Ephesians 2:19–22',
 description:'Explore sacred space, priesthood and humanity as God’s dwelling.'
 },
 {
 title:'Living Spirit',
 subtitle:'Prayer, encounters and discernment',
 query:'hearing God',
 scripture:'1 Corinthians 12–14; 1 John 4:1',
 description:'Study spiritual gifts, prayer and discernment in the Christian life.'
 }
];

function TeachingVideo({item,onPlay,featured=false}:{item:Teaching;onPlay:()=>void;featured?:boolean}){
 const {colors:c}=useAppearance();
 const videoId=teachingVideoId(item.youtube_url);
 return <NativePressable accessibilityRole="button" accessibilityLabel={'Watch '+item.title} onPress={onPlay} style={({pressed})=>({backgroundColor:featured?c.hero:c.panel,borderRadius:featured?d.radius.hero:d.radius.panel,borderColor:featured?c.heroLine:c.border,borderWidth:1,overflow:'hidden',opacity:pressed?.8:1})}>
  <NativeView style={{aspectRatio:16/9,backgroundColor:c.hero,justifyContent:'center',alignItems:'center'}}>
   {videoId&&<Image source={{uri:'https://i.ytimg.com/vi/'+videoId+'/hqdefault.jpg'}} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/>}
   <NativeView style={{width:58,height:58,borderRadius:29,backgroundColor:'rgba(21,19,16,0.8)',borderColor:'#E5C78C',borderWidth:1,alignItems:'center',justifyContent:'center'}}>
    <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M7 4L20 12L7 20Z" fill="#E5C78C"/></Svg>
   </NativeView>
  </NativeView>
  <NativeView style={{padding:featured?20:16,gap:8}}>
   <NativeText style={{...d.type.eyebrow,color:featured?'#E5C78C':c.gold}}>{featured?'FEATURED TEACHING':item.pillar.toUpperCase()}{item.minutes?' · '+item.minutes+' MIN':''}</NativeText>
   <NativeText style={{...d.type.section,color:featured?c.onHero:c.text}}>{item.title}</NativeText>
   {featured&&<NativeText style={{...d.type.supporting,color:'#D6C4A5'}}>{item.description}</NativeText>}
   <NativeText style={{color:featured?'#E5C78C':c.gold,fontWeight:'600'}}>Watch in Patristic Mystic  ›</NativeText>
  </NativeView>
 </NativePressable>;
}
export function Teachings({navigation,route}:any){const {session}=useAuth();const owner=session?.user.id||'guest';return <TeachingVault key={owner} owner={owner} navigation={navigation} route={route}/>;}
function TeachingVault({navigation,owner,route}:{navigation:any;owner:string;route:any}){
 const {colors:c}=useAppearance();
 const key=teachingSavedKey(owner);
 const [saved,setSaved]=useState<string[]>([]),[savedReady,setSavedReady]=useState(false),[savedOnly,setSavedOnly]=useState(false),[savedNotice,setSavedNotice]=useState('');
 const savedLock=useRef(false);
 useEffect(()=>{let active=true;AsyncStorage.getItem(key).then(raw=>{if(!active)return;setSaved(parseSavedTeachings(raw));setSavedReady(true)}).catch(()=>{if(active)setSavedNotice('Unable to restore saved teachings. Your existing list is protected.');});return()=>{active=false}},[key]);
 async function toggleSaved(item:Teaching){const id=teachingVideoId(item.youtube_url);if(!id||!savedReady||savedLock.current)return;savedLock.current=true;const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];try{await AsyncStorage.setItem(key,JSON.stringify(next));setSaved(next);setSavedNotice('')}catch{setSavedNotice('Unable to update saved teachings.')}finally{savedLock.current=false}}
 const saveButton=(item:Teaching)=>{const id=teachingVideoId(item.youtube_url);const marked=!!id&&saved.includes(id);return <NativePressable accessibilityRole="button" accessibilityState={{selected:marked,disabled:!savedReady}} disabled={!savedReady} onPress={()=>void toggleSaved(item)} style={{minHeight:44,paddingHorizontal:4,justifyContent:'center'}}><NativeText style={{color:marked?c.gold:c.muted,fontWeight:'600'}}>{marked?'✓ Saved · Remove':'Save for later'}</NativeText></NativePressable>};
 const {width}=useWindowDimensions();
 const [items,setItems]=useState<Teaching[]>(featuredTeachings);
 const [catalogNotice,setCatalogNotice]=useState('');
 useFocusEffect(useCallback(()=>{
  let live=true;
  if(configured)api('/rest/v1/teachings?select=id,title,description,pillar,youtube_url,featured&published=eq.true&owner_confirmed=eq.true&order=featured.desc').then(rows=>{if(!live||!Array.isArray(rows))return;setItems(mergeTeachingCatalog(rows,featuredTeachings));setCatalogNotice('');}).catch(()=>{if(live){setItems(featuredTeachings);setCatalogNotice('Showing the built-in ministry collection. Published additions are temporarily unavailable.');}});
  return()=>{live=false};
 },[]));
 const [filter,setFilter]=useState('All');
 const [search,setSearch]=useState('');
 const [playing,setPlaying]=useState<Teaching|null>(null);
 useEffect(()=>{if(route?.params?.savedOnly){setSavedOnly(true);setFilter('All');setSearch('');navigation.setParams({savedOnly:undefined});}},[route?.params?.savedOnly,navigation]);
 useEffect(()=>{if(typeof route?.params?.search==='string'){setSearch(route.params.search);setFilter('All');setSavedOnly(false);}},[route?.params?.search]);
 // Only the explicitly reviewed owner-focused catalog is shown. No automatic imports.
 const videos=items.filter(x=>(!savedOnly||saved.includes(teachingVideoId(x.youtube_url)||''))&&(filter==='All'||x.pillar===filter)&&(!search.trim()||(x.title+' '+x.pillar+' '+x.description).toLowerCase().includes(search.trim().toLowerCase())));
 const hero=!savedOnly&&filter==='All'&&!search.trim()?videos.find(x=>x.featured):undefined;
 const playerId=playing?teachingVideoId(playing.youtube_url):null;
 return <Page>
  <View style={{gap:6}}>
   <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
    <Image source={logo} accessibilityLabel="Original Torn Veil Ministries logo" style={{width:44,height:44,borderRadius:12}}/>
    <Text style={S.eyebrow}>TORN VEIL MINISTRIES</Text>
   </View>
   <Text accessibilityRole="header" style={{...d.type.display,color:c.text}}>Teaching Vault</Text>
   <Text style={S.muted}>Discover, watch and study the ancient faith.</Text>{!!catalogNotice&&<Text style={S.muted}>{catalogNotice}</Text>}
  </View>
  {hero&&<NativeView><TeachingVideo item={hero} featured onPlay={()=>setPlaying(hero)}/>{saveButton(hero)}</NativeView>}
  <NativeView style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{[false,true].map(v=><Pressable key={String(v)} accessibilityRole="button" accessibilityState={{selected:savedOnly===v}} onPress={()=>{setSavedOnly(v);setFilter('All');setSearch('')}} style={[S.chip,savedOnly===v&&{borderColor:c.gold,backgroundColor:c.raised}]}><Text style={[S.body,{color:savedOnly===v?c.gold:c.text}]}>{v?'Saved teachings · '+saved.length:'Explore teachings'}</Text></Pressable>)}</NativeView>
  {!!savedNotice&&<Text accessibilityLiveRegion="polite" style={S.muted}>{savedNotice}</Text>}
  <TextInput style={S.input} value={search} onChangeText={setSearch} placeholder="Find a teaching" accessibilityLabel="Search teachings" placeholderTextColor={c.muted}/>
  <NativeView style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {['All',...ministryCollections.map(x=>x.title)].map(x=><Pressable key={x} accessibilityRole="button" accessibilityState={{selected:filter===x}} onPress={()=>setFilter(x)} style={[S.chip,filter===x&&{backgroundColor:c.gold,borderColor:c.gold}]}><Text style={filter===x?S.buttonText:S.body}>{x}</Text></Pressable>)}
  </NativeView>
  <Text style={S.heading}>{filter==='All'?'Selected teachings':filter}</Text>
  <View style={{flexDirection:width>=760?'row':'column',flexWrap:'wrap',justifyContent:'space-between',gap:16}}>
   {videos.filter(x=>x.id!==hero?.id).map(x=><View key={x.id} style={{width:width>=760?'48.5%':'100%'}}><TeachingVideo item={x} onPlay={()=>setPlaying(x)}/>{saveButton(x)}</View>)}
  </View>
  {!videos.length&&<Text style={S.muted}>{savedOnly?'No matching saved teachings. Save a teaching from Explore, or clear your search.':'No selected videos match this filter. Explore the study collections below or try another search.'}</Text>}
  {!savedOnly&&<><Text style={S.heading}>Listen to the archive</Text>
  <EarlyTeachings/>
  <Text style={S.heading}>Study collections</Text>
  {ministryCollections.filter(x=>filter==='All'||x.title===filter).map(x=><View key={x.title} style={S.card}>
   <Text style={S.eyebrow}>{x.subtitle.toUpperCase()}</Text>
   <Text style={S.heading}>{x.title}</Text>
   <Text style={S.body}>{x.description}</Text>
   <Text style={S.muted}>{x.scripture}</Text>
   <Pressable accessibilityRole="button" style={S.chip} onPress={()=>navigation.navigate('Academy',{pillar:x.title})}><Text style={S.body}>Study this theme  ›</Text></Pressable>
  </View>)}
  <View style={S.card}>
   <Text style={S.eyebrow}>FROM ADAM TO CHRIST</Text>
   <Text style={S.heading}>A House Not Made With Hands</Text>
   <Button label="Read or listen to the book" onPress={()=>navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Listen'}})}/>
   <Pressable accessibilityRole="button" style={S.chip} onPress={()=>void openLink(ministry.book)}><Text style={S.body}>Official book page  ›</Text></Pressable>
  </View>
  <Button label="More on the official YouTube channel" onPress={()=>void openLink(ministry.youtube)}/></>}
  {playing&&playerId&&<TeachingPlayer key={playerId} videoId={playerId} title={playing.title} description={playing.description||''} onClose={()=>setPlaying(null)}/>}
 </Page>;
}
type Entry=AccountJournalEntry;

function PasswordRecovery({initialEmail,onClose,onDone}:{
 initialEmail:string;
 onClose:()=>void;
 onDone:()=>void;
}){
 const [email,setEmail]=useState(initialEmail);
 const [code,setCode]=useState('');
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [sent,setSent]=useState(false);
 const [token,setToken]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [msg,setMsg]=useState('');

 async function request(){
  if(!email.trim()||!email.includes('@')){
   setMsg('Enter a valid email address.');
   return;
  }
  setBusy(true);
  try{
   await api('/auth/v1/recover','POST',{email:email.trim()});
   setSent(true);
   setMsg('If an account exists, check your email for a recovery code.');
  }catch{
   setMsg('Unable to request a code. Please try again later.');
  }finally{setBusy(false);}
 }

 async function reset(){
  if(password.length<8||password!==confirm){
   setMsg('Passwords must match and contain at least 8 characters.');
   return;
  }
  if(!token&&!/^\d{6,10}$/.test(code.trim())){
   setMsg('Enter the verification code from your email.');
   return;
  }
  setBusy(true);
  let recoveryToken=token;
  try{
   if(!recoveryToken){
    const result=await api('/auth/v1/verify','POST',{
     email:email.trim(),
     token:code.trim(),
     type:'recovery'
    });
    if(!result?.access_token)throw new Error('Invalid recovery session.');
    recoveryToken=result.access_token as string;
    setToken(recoveryToken);
   }
   await api('/auth/v1/user','PUT',{password},recoveryToken);
   await api('/auth/v1/logout?scope=local','POST',undefined,recoveryToken).catch(()=>{});
   setToken(null);
   setPassword('');
   setConfirm('');
   onDone();
  }catch{
   setMsg('Unable to reset your password. Check the code or password, or start again.');
  }finally{setBusy(false);}
 }

 function cancel(){
  if(token)void api('/auth/v1/logout?scope=local','POST',undefined,token).catch(()=>{});
  onClose();
 }

 return <View style={S.card}>
  <Text style={S.eyebrow}>ACCOUNT SECURITY</Text>
  <Text style={S.heading}>Recover your password</Text>
  <Text style={S.body}>Restore access to your personal sanctuary.</Text>
  <TextInput style={S.input} placeholder="Email address"
   placeholderTextColor={p.muted} autoCapitalize="none"
   keyboardType="email-address" value={email}
   editable={!busy&&!sent} onChangeText={setEmail}/>
  {!sent?<Button label="Send recovery code"
   disabled={busy||!configured} onPress={()=>void request()}/>:<>
   {!token&&<TextInput style={S.input}
    placeholder="Email verification code"
    placeholderTextColor={p.muted}
    keyboardType="number-pad" maxLength={10}
    editable={!busy} value={code} onChangeText={setCode}/>}
   <TextInput style={S.input} placeholder="New password"
    placeholderTextColor={p.muted} secureTextEntry
    editable={!busy} value={password} onChangeText={setPassword}/>
   <TextInput style={S.input} placeholder="Confirm new password"
    placeholderTextColor={p.muted} secureTextEntry
    editable={!busy} value={confirm} onChangeText={setConfirm}/>
   <Button label="Reset password" disabled={busy}
    onPress={()=>void reset()}/>
   {!token&&<Button label="Resend code" disabled={busy}
    onPress={()=>void request()}/>}
  </>}
  <Text style={S.muted}>{msg}</Text>
  <Button label="Back to sign in" disabled={busy} onPress={cancel}/>
 </View>;
}

// Private photo storage: the backend enforces the same account-owned path.
const photoLimit=2*1024*1024;
const photoRoot=(process.env.EXPO_PUBLIC_SUPABASE_URL||'').replace(/\/$/,'')+'/storage/v1';
async function photoRequest(path:string,accessToken:string,method='GET',body?:ArrayBuffer|string,contentType='application/json',upsert=false){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),20000);
 try{
  return await fetch(photoRoot+path,{
   method,signal:controller.signal,
   headers:{apikey:process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY||'',Authorization:'Bearer '+accessToken,
    'Content-Type':contentType,...(upsert?{'x-upsert':'true'}:{})},
   ...(body===undefined?{}:{body})
  });
 }finally{clearTimeout(timer);}
}
function photoBytes(base64:string):ArrayBuffer{
 const raw=atob(base64);
 if(raw.length<3||raw.length>photoLimit||raw.charCodeAt(0)!==255||raw.charCodeAt(1)!==216||raw.charCodeAt(2)!==255)
  throw new Error('Choose a smaller JPEG photo.');
 const buffer=new ArrayBuffer(raw.length);
 const bytes=new Uint8Array(buffer);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return buffer;
}
function photoData(bytes:ArrayBuffer){
 const view=new Uint8Array(bytes);
 if(view.length>photoLimit)throw new Error('Photo too large.');
 let raw='';
 for(let i=0;i<view.length;i+=8192)raw+=String.fromCharCode(...view.subarray(i,i+8192));
 return 'data:image/jpeg;base64,'+btoa(raw);
}

// Personal profile metadata is for display only, never authorization.
function AccountProfile({session,onDeleted}:{session:{access_token:string;user:{id:string;email?:string}},onDeleted:()=>void}){
 const [name,setName]=useState('');
 const [savedName,setSavedName]=useState('');
 const [editing,setEditing]=useState(false);
 const [privacy,setPrivacy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [loaded,setLoaded]=useState(false);
 const [exporting,setExporting]=useState(false);
 const [deleting,setDeleting]=useState(false);
 const [deletePassword,setDeletePassword]=useState('');
 const [deleteWord,setDeleteWord]=useState('');
 const [deleteBusy,setDeleteBusy]=useState(false);
 const deletionLock=useRef(false);
 async function deleteAccount(){
  if(deletionLock.current||deleteWord!=='DELETE'||!deletePassword)return;
  deletionLock.current=true;setDeleteBusy(true);setError('');
  try{
   const result=await api('/functions/v1/delete-account','POST',{password:deletePassword,confirmation:deleteWord},session.access_token);
   if(result?.deleted!==true)throw new Error('Deletion not confirmed.');
   try{
    const id=session.user.id;
    const exact=['pm.personal.journal.v2.','pm.personal.journal.draft.v1.','pm.ai.consent.v1.','pm.ai.openai.consent.v1.','pm.scripture.bookmarks.v2.','pm.scripture.annotations.v2.','pm.reading.progress.v2.','pm.reading.sync.base.v1.','pm.reading.sync.recovery.v1.','pm.daily.practice.v2.','pm.daily.checkin.v1.','pm.community.interests.v1.','pm.daily.word.shown.v1.','pm.psalter.progress.v1.','pm.psalter.browse.plan.v1.','pm.encounter.reflection.v1.','pm.encounter.position.v1.','pm.prayer.guided.v1.','pm.ancient.reading.v1.','pm.library.view.v1.','pm.book.theme.v1.','pm.book.typography.v1.','pm.book.continuous.v1.','pm.epub.appearance.v1.','pm.scripture.font.v2.','pm.teachings.saved.v1.','pm.prayer.rule.v1.','pm.journey.progress.v2.','pm.sacred.visited.v2.','pm.sacred.location.v1.','pm.fathers.favorites.v2.','pm.wisdom.favorites.v1.'].map(prefix=>prefix+id);
    const keys=await AsyncStorage.getAllKeys();
    const bookKeys=['pm.audiobook.v1.'+id,'pm.audiobook.v1.'+id+'.position','pm.audiobook.v1.'+id+'.cover','pm.book.study.v1.'+id,'pm.book.reader.v2.'+id,'pm.book.page.v1.'+id,'pm.book.audio.v2.'+id,'pm.book.size.v1.'+id,'pm.book.marks.v1.'+id,'pm.scripture.plans.v1.'+id];
    const owned=keys.filter(key=>exact.includes(key)||bookKeys.includes(key)||(key.startsWith('pm.book.recording.v2.'+id+'.')||key.startsWith('pm.book.speech.v1.'+id+'.')||key.startsWith('pm.book.speech.v2.'+id+'.')||key.startsWith('pm.book.recording.v3.'+id+'.')||key.startsWith('pm.print.position.v1.'+id+'.')||key.startsWith('pm.epub.position.v1.'+id+'.')||key.startsWith('pm.book.offset.v1.'+id+'.'))||key.startsWith('pm.tvt.draft.v2.'+id+'.')||((key.startsWith('pm.tvt.audio.v1.')||key.startsWith('pm.scripture.speech.v1.'))&&key.endsWith('.v2.'+id)));
    if(owned.length)await AsyncStorage.multiRemove(owned);
   }
   catch{Alert.alert('Local cleanup','Your online account was deleted. Some device-only data may remain on this device.');}
   onDeleted();
  }catch{setError('Account deletion could not be confirmed. Sign in again and contact the ministry if the problem continues.');}
  finally{setDeletePassword('');setDeleteWord('');deletionLock.current=false;setDeleteBusy(false);}
 }


 async function exportData(){
  if(exporting)return;
  setExporting(true);
  setError('');
  try{
   const account=await api('/auth/v1/user','GET',undefined,session.access_token);
   if(account?.id!==session.user.id)throw new Error('Account mismatch.');
   const entries:unknown[]=[];
   let cursor='';
   let size=0;
   while(true){
    const filter=cursor?'&id=gt.'+encodeURIComponent(cursor):'';
    const rows=await api('/rest/v1/sanctuary_entries?select=id,kind,title,body,created_at&user_id=eq.'+encodeURIComponent(session.user.id)+'&order=id.asc&limit=200'+filter,'GET',undefined,session.access_token);
    if(!Array.isArray(rows))throw new Error('Invalid export response.');
    if(!rows.length)break;
    for(const row of rows){
     size+=JSON.stringify(row).length;
     if(size>2000000)throw new Error('Export too large for the device share sheet.');
     entries.push(row);
    }
    const next=rows[rows.length-1]?.id;
    if(typeof next!=='string'||next===cursor)throw new Error('Invalid export cursor.');
    cursor=next;
   }
   const data=JSON.stringify({
    format:'patristic-mystic-account-export-v1',
    exported_at:new Date().toISOString(),
    account:{email:account.email??null,display_name:typeof account.user_metadata?.display_name==='string'?account.user_metadata.display_name:'',created_at:account.created_at??null},
    sanctuary_entries:entries
   },null,2);
   await Share.share({title:'Patristic Mystic account export',message:data});
  }catch{
   setError('Unable to export account data. Try again. Large journals may exceed the device share limit.');
  }finally{setExporting(false);}
 }

 function confirmExport(){
  if(Platform.OS==='web'){
   setError('Open the iPhone or Android app to export your account data.');
   return;
  }
  Alert.alert('Export private account data?','Your profile information and account-synced journal entries will be included as readable text. Device-only reflections and bookmarks are not included. Save it securely. It does not include your password, session tokens or profile photo.',[
   {text:'Cancel',style:'cancel'},
   {text:'Continue',onPress:()=>void exportData()}
  ]);
 }

 const [photo,setPhoto]=useState<string|null>(null);
 const [photoBusy,setPhotoBusy]=useState(true);
 const [photoError,setPhotoError]=useState('');
 const photoLock=useRef(false);
 const photoPath=session.user.id+'/avatar.jpg';
 const objectPath='/object/profile-photos/'+photoPath;

 async function loadPhoto(active:()=>boolean=()=>true){
  setPhotoBusy(true);
  setPhotoError('');
  try{
   const list=await photoRequest('/object/list/profile-photos',session.access_token,'POST',JSON.stringify({prefix:session.user.id,limit:10,offset:0}));
   if(!list.ok)throw new Error('Photo lookup failed.');
   const files=await list.json();
   if(!Array.isArray(files))throw new Error('Invalid photo response.');
   if(!files.some((file:any)=>file?.name==='avatar.jpg')){
    if(active())setPhoto(null);
    return;
   }
   const response=await photoRequest('/object/authenticated/profile-photos/'+photoPath,session.access_token);
   if(!response.ok)throw new Error('Photo download failed.');
   const data=photoData(await response.arrayBuffer());
   if(active())setPhoto(data);
  }catch{if(active())setPhotoError('Unable to load your photo. Try again.');}
  finally{if(active())setPhotoBusy(false);}
 }
 useEffect(()=>{let active=true;void loadPhoto(()=>active);return()=>{active=false;};},[session.user.id]);

 async function choosePhoto(){
  if(photoLock.current||photoBusy)return;
  photoLock.current=true;
  setPhotoBusy(true);
  setPhotoError('');
  try{
   const result=await ImagePicker.launchImageLibraryAsync({
    mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:0.45,base64:true,exif:false
   });
   if(result.canceled)return;
   const base64=result.assets[0]?.base64;
   if(!base64||base64.length>Math.ceil(photoLimit/3)*4){
    setPhotoError('Choose a smaller photo (up to 2 MB).');return;
   }
   let bytes:ArrayBuffer;
   try{bytes=photoBytes(base64);}catch{setPhotoError('Choose a smaller JPEG photo.');return;}
   const response=await photoRequest(objectPath,session.access_token,'POST',bytes,'image/jpeg',true);
   if(!response.ok)throw new Error('Upload failed.');
   setPhoto('data:image/jpeg;base64,'+base64);
  }catch{setPhotoError('Unable to save your photo. Please try again.');}
  finally{photoLock.current=false;setPhotoBusy(false);}
 }
 async function removePhoto(){
  if(photoLock.current||photoBusy)return;
  photoLock.current=true;
  setPhotoBusy(true);
  setPhotoError('');
  try{
   const response=await photoRequest('/object/profile-photos',session.access_token,'DELETE',JSON.stringify({prefixes:[photoPath]}));
   if(!response.ok)throw new Error('Removal failed.');
   setPhoto(null);
  }catch{setPhotoError('Unable to remove your photo. Please try again.');}
  finally{photoLock.current=false;setPhotoBusy(false);}
 }


 async function load(){
  setLoading(true);
  setError('');
  try{
   const data=await api('/auth/v1/user','GET',undefined,session.access_token);
   const value=typeof data?.user_metadata?.display_name==='string'
    ?data.user_metadata.display_name.slice(0,80):'';
   setName(value);
   setSavedName(value);
   setLoaded(true);
  }catch{
   setError('Unable to load your profile. Please try again.');
  }finally{setLoading(false);}
 }
 useEffect(()=>{void load();},[session.user.id]);

 async function saveProfile(){
  if(busy||!loaded)return;
  const value=name.trim();
  if(value.length>80){setError('Use a display name of up to 80 characters.');return;}
  setBusy(true);
  setError('');
  try{
   await api('/auth/v1/user','PUT',{data:{display_name:value}},session.access_token);
   setSavedName(value);
   setName(value);
   setEditing(false);
  }catch{
   setError('Unable to save your profile. Your previous name is unchanged.');
  }finally{setBusy(false);}
 }

 const initials=savedName.trim().split(/\s+/).filter(Boolean).slice(0,2)
  .map(word=>Array.from(word)[0]?.toUpperCase()).join('')||'PM';
 return <View style={{gap:14,paddingVertical:14,borderBottomWidth:1,borderColor:p.border}}>
  <View style={{alignItems:'center',gap:14}}>
   <View style={{width:96,height:96,borderRadius:48,borderWidth:2,borderColor:p.gold,backgroundColor:p.panel,alignItems:'center',justifyContent:'center'}}>
    {photo?<Image source={{uri:photo}} accessibilityLabel="Your profile photo" style={{width:90,height:90,borderRadius:45}}/>:<Text style={[S.heading,{fontSize:23}]} accessibilityLabel="Profile initials">{initials}</Text>}
   </View>
   <View style={{gap:4,alignItems:'center'}}>
    <Text style={[S.title,{textAlign:'center'}]}>{savedName||'My Sanctuary'}</Text>
    <Text style={[S.muted,{textAlign:'center'}]}>{session.user.email}</Text>
   </View>
  </View>
  <Button label={photoBusy?'Working…':photo?'Change profile photo':'Add profile photo'} disabled={photoBusy} onPress={()=>void choosePhoto()}/>
  {!!photo&&<Button label="Remove photo" disabled={photoBusy} onPress={()=>Alert.alert('Remove profile photo?','Your saved photo will be deleted.',[{text:'Cancel',style:'cancel'},{text:'Remove',style:'destructive',onPress:()=>void removePhoto()}])}/>}
  {!!photoError&&<><Text style={S.muted} accessibilityLiveRegion="polite">{photoError}</Text><Button label="Retry photo" disabled={photoBusy} onPress={()=>void loadPhoto()}/></>}
  {loading?<Text style={S.muted}>Loading profile…</Text>:!loaded?
   <Button label="Retry profile" onPress={()=>void load()}/>:editing?<>
   <Text style={S.body}>Display name</Text>
   <TextInput style={S.input} placeholder="Your name" placeholderTextColor={p.muted}
    accessibilityLabel="Display name" autoCapitalize="words" maxLength={80}
    value={name} editable={!busy} onChangeText={setName}/>
   <Button label="Save profile" disabled={busy} onPress={()=>void saveProfile()}/>
   <Button label="Cancel" disabled={busy} onPress={()=>{setName(savedName);setEditing(false);setError('');}}/>
  </>:<Button label="Edit profile" onPress={()=>{setName(savedName);setEditing(true);setError('');}}/>}
  {!!error&&<Text style={S.muted} accessibilityLiveRegion="polite">{error}</Text>}
  <Button label={privacy?'Hide privacy & security':'Privacy & security'} onPress={()=>setPrivacy(v=>!v)}/>
  {privacy&&<View style={{gap:8}}>
   <Text style={S.heading}>Your account</Text>
   <Text style={S.body}>Your display name and photo are stored with your signed-in account. They are not published to a member directory.</Text>
   <Text style={S.muted}>Journal entries use account-level access controls. They are not end-to-end encrypted. Avoid storing highly sensitive information.</Text>
   <Text style={S.body}>To change your password, sign out and use Forgot password? to receive a recovery code.</Text>
   <Text style={S.muted}>You can delete individual journal entries below.</Text>
   <Text style={S.body}>Export your account information and account-synced journal entries as structured text.</Text>
   <Button label={exporting?'Preparing export…':'Export account data'} disabled={exporting||deleteBusy} onPress={confirmExport}/>
   <Text style={S.heading}>Delete account</Text>
   <Text style={S.muted}>Permanently remove your online account, profile photo, synced journal, bookmarks and study progress. Export any records you want to keep first. Unassigned device data is not removed.</Text>
   {!deleting?<Button label="Delete my account" disabled={busy||photoBusy||exporting} onPress={()=>{setDeleting(true);setError('')}}/>:<>
    <TextInput style={S.input} placeholder="Current password" accessibilityLabel="Current password" secureTextEntry value={deletePassword} editable={!deleteBusy} onChangeText={setDeletePassword}/>
    <TextInput style={S.input} placeholder="Type DELETE" accessibilityLabel="Type DELETE" autoCapitalize="characters" autoCorrect={false} value={deleteWord} editable={!deleteBusy} onChangeText={setDeleteWord}/>
    <Button label={deleteBusy?'Deleting account…':'Permanently delete account'} disabled={deleteBusy||deleteWord!=='DELETE'||!deletePassword||exporting||photoBusy||busy} onPress={()=>Alert.alert('Permanently delete your account?','This cannot be undone.',[{text:'Cancel',style:'cancel'},{text:'Delete account',style:'destructive',onPress:()=>void deleteAccount()}])}/>
    <Button label="Cancel deletion" disabled={deleteBusy} onPress={()=>{setDeleting(false);setDeletePassword('');setDeleteWord('');setError('')}}/>
   </>}
  </View>}
 </View>;
}

export function Account({navigation}:any){const {session}=useAuth();return <AccountContent key={session?.user.id||'guest'} navigation={navigation}/>;}
function AccountSection({title,detail,open,onPress}:{title:string;detail:string;open:boolean;onPress:()=>void}){const {colors:c}=useAppearance();return <NativePressable accessibilityRole="button" accessibilityState={{expanded:open}} onPress={onPress} style={({pressed})=>({minHeight:64,flexDirection:'row',alignItems:'center',gap:12,padding:16,borderRadius:0,backgroundColor:c.background,borderBottomWidth:1,borderColor:open?c.gold:c.border,opacity:pressed?.75:1})}><NativeView style={{flex:1,gap:4}}><NativeText style={[d.type.headline,{color:c.text}]}>{title}</NativeText><NativeText style={[d.type.supporting,{color:c.muted}]}>{detail}</NativeText></NativeView><NativeText style={{color:c.gold,fontSize:24}}>{open?'−':'›'}</NativeText></NativePressable>;}
function AccountContent({navigation}:any){const {colors:c}=useAppearance();const {session,signIn,signOut}=useAuth();const dispatch=useDispatch();const [journalOpen,setJournalOpen]=useState(false);const [syncOpen,setSyncOpen]=useState(false);const [preferencesOpen,setPreferencesOpen]=useState(false);const [profileOpen,setProfileOpen]=useState(false);const journalLock=useRef(false);const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);const [entries,setEntries]=useState<Entry[]>([]);const [entryLimit,setEntryLimit]=useState(12);const [expandedEntries,setExpandedEntries]=useState<Record<string,boolean>>({});const [recovering,setRecovering]=useState(false);const [kind,setKind]=useState('study');const [editingEntry,setEditingEntry]=useState<string|null>(null);const [title,setTitle]=useState('');const [body,setBody]=useState('');const [uncertainSave,setUncertainSave]=useState(false),[refreshing,setRefreshing]=useState(false),[entriesLoaded,setEntriesLoaded]=useState(false);const requestGeneration=useRef(0);
 useFocusEffect(useCallback(()=>{let alive=true;const generation=++requestGeneration.current;if(session&&journalOpen&&!journalLock.current)api('/rest/v1/sanctuary_entries?select=*&user_id=eq.'+encodeURIComponent(session.user.id)+'&order=created_at.desc','GET',undefined,session.access_token).then(x=>{if(alive&&generation===requestGeneration.current&&activeUserId()===session.user.id){setEntries(verifiedJournalRows(x,session.user.id));setEntriesLoaded(true);}}).catch(()=>{if(alive&&generation===requestGeneration.current)setMsg('Account journal could not be refreshed. Device journal remains available offline.');});return()=>{alive=false;};},[session?.user.id,session?.access_token,journalOpen]));
 async function refreshJournal(){if(!session||refreshing||journalLock.current||busy)return;const generation=++requestGeneration.current;setRefreshing(true);try{const x=await api('/rest/v1/sanctuary_entries?select=*&user_id=eq.'+encodeURIComponent(session.user.id)+'&order=created_at.desc','GET',undefined,session.access_token);const rows=verifiedJournalRows(x,session.user.id);if(generation!==requestGeneration.current||activeUserId()!==session.user.id)return;setEntries(rows);setEntriesLoaded(true);if(uncertainSave){const match=rows.some(e=>(!editingEntry||e.id===editingEntry)&&e.title===title.trim()&&e.body===body&&e.kind===kind);setMsg(match?'A matching reflection exists in your account. Review it below, then clear the retained draft rather than saving another copy.':'No matching reflection was found. Review the refreshed list before deciding whether to retry.');if(!match)Alert.alert('Retry account save?','The account list has been refreshed. A delayed write could still appear. Retry only after checking that the reflection is not already present.',[{text:'Keep draft',style:'cancel'},{text:'Allow retry',onPress:()=>setUncertainSave(false)}]);}else setMsg('Account journal refreshed.');}catch{setMsg('Unable to refresh account journal. Your draft is unchanged.');}finally{setRefreshing(false);}}
 async function login(register:boolean){if(!email.trim()||password.length<8){setMsg('Enter an email and a password of at least 8 characters.');return;}setBusy(true);try{setMsg(await signIn(email.trim(),password,register));setPassword('');dispatch(clearChat());}catch(e){setMsg(String(e));}finally{setBusy(false);}}
 async function save(){if(!session||!title.trim()||!body.trim()||journalLock.current||uncertainSave||refreshing||busy)return;journalLock.current=true;requestGeneration.current++;setBusy(true);setMsg('Saving your reflection…');try{const x=await api('/rest/v1/sanctuary_entries'+(editingEntry?'?id=eq.'+encodeURIComponent(editingEntry)+'&user_id=eq.'+encodeURIComponent(session.user.id):''),editingEntry?'PATCH':'POST',{kind,title:title.trim(),body,...(!editingEntry?{user_id:session.user.id}:{})},session.access_token);const rows=verifiedJournalRows(x,session.user.id);if(activeUserId()!==session.user.id)return;if(rows.length!==1||rows[0].title!==title.trim()||rows[0].body!==body||rows[0].kind!==kind||(editingEntry&&rows[0].id!==editingEntry))throw Error('Saved entry not verified.');setEntries(old=>[rows[0],...old.filter(e=>e.id!==rows[0].id)]);setEntriesLoaded(true);setUncertainSave(false);setEditingEntry(null);setTitle('');setBody('');setMsg('Reflection saved to your account.');}catch(e){setUncertainSave(true);setMsg('Account save not confirmed. Your draft is retained. Refresh your account journal before retrying.');}finally{journalLock.current=false;setBusy(false);}}
 const focused=useIsFocused();
 const accountBack=useEdgeBack(()=>focused&&(recovering||journalOpen||syncOpen||profileOpen||preferencesOpen||canPopTab(navigation)),()=>{if(recovering){setRecovering(false);return;}if(journalOpen){setJournalOpen(false);return;}if(syncOpen){setSyncOpen(false);return;}if(profileOpen){setProfileOpen(false);return;}if(preferencesOpen){setPreferencesOpen(false);return;}popTab(navigation);});
 return <Page edgeHandlers={accountBack} adjustKeyboard><View style={{gap:8,paddingTop:6}}><Text style={S.eyebrow}>PATRISTIC MYSTIC</Text><Text accessibilityRole="header" style={[d.type.display,{color:c.text}]}>My Sanctuary</Text><Text style={S.muted}>Your personal space for prayer, reflection and sacred study.</Text></View><View style={{padding:18,gap:12,borderWidth:1,borderColor:c.heroLine,borderRadius:24,backgroundColor:c.hero}}><Text style={[d.type.eyebrow,{color:'#F4CB70'}]}>{session?'SIGNED-IN ACCOUNT':'DEVICE SANCTUARY'}</Text><Text style={[d.type.section,{color:'#FFF5DF'}]}>{session?'Welcome back':'Your private space'}</Text>{session&&<Text style={{color:'#D1C4A8',fontSize:13}}>{session.user.email}</Text>}<Text style={{color:'#D1C4A8',lineHeight:22}}>Your device journal works offline. Account copies are stored separately.</Text><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Home',{screen:'PersonalSanctuary'})} style={{minHeight:52,padding:12,backgroundColor:'#F4CB70',borderRadius:14,alignItems:'center',justifyContent:'center'}}><Text style={{color:'#201A0D',fontWeight:'700'}}>Open private journal</Text></Pressable></View><Text style={S.eyebrow}>YOUR ACCOUNT & PREFERENCES</Text><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Home',{screen:'Settings'})} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:c.border,paddingHorizontal:12}}><Text style={{color:c.text,fontWeight:'600'}}>Settings</Text><Text style={{color:c.gold,fontSize:24}}>›</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Home',{screen:'Shop'})} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:c.border,paddingHorizontal:12}}><Text style={{color:c.text,fontWeight:'600'}}>Ministry shop</Text><Text style={{color:c.gold,fontSize:24}}>›</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Home',{screen:'Membership'})} style={{minHeight:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:c.border,paddingHorizontal:12}}><Text style={{color:c.text,fontWeight:'600'}}>Invite a friend & membership</Text><Text style={{color:c.gold,fontSize:24}}>›</Text></Pressable><AccountSection title="Appearance" detail="Choose your reading and app theme" open={preferencesOpen} onPress={()=>setPreferencesOpen(v=>!v)}/>{preferencesOpen&&<View style={{gap:10,padding:14,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,borderRadius:18}}><AppearancePicker/></View>}{!session&&recovering?
 <PasswordRecovery initialEmail={email}
 onClose={()=>setRecovering(false)}
 onDone={()=>{setRecovering(false);setPassword('');setMsg('Password updated. Sign in with your new password.');}}/>
 :!session?<><Text style={S.body}>Create your personal account for private study notes, prayer and encounter journals, bookmarks and progress.</Text><TextInput style={S.input} placeholder="Email" placeholderTextColor={p.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}/><TextInput style={S.input} placeholder="Password" placeholderTextColor={p.muted} secureTextEntry value={password} onChangeText={setPassword}/><Button label="Sign in" disabled={busy||!configured} onPress={()=>void login(false)}/><Button label="Forgot password?" disabled={busy||!configured} onPress={()=>{setMsg("");setPassword("");setRecovering(true);}}/><Button label="Create account" disabled={busy||!configured} onPress={()=>void login(true)}/>{!configured&&<Text style={S.muted}>Account service has not been configured.</Text>}</>:<><AccountSection title="Account and profile" detail="Profile, security and account data" open={profileOpen} onPress={()=>setProfileOpen(v=>!v)}/>{profileOpen&&<AccountProfile key={session.user.id} session={session} onDeleted={()=>{dispatch(clearChat());signOut();Alert.alert('Account deleted','Your online account was removed.');}}/>}<AccountSection title="Reading synchronization" detail="Manage reading progress across devices" open={syncOpen} onPress={()=>setSyncOpen(v=>!v)}/>{syncOpen&&<ReadingSyncPanel/>}<AccountSection title="Account journal" detail={entriesLoaded?entries.length+' saved reflections':'Cloud-synced reflections'} open={journalOpen} onPress={()=>setJournalOpen(v=>!v)}/>{journalOpen&&<><Text style={S.eyebrow}>ACCOUNT-SYNCED JOURNAL</Text><Button label={refreshing?'Refreshing…':'Refresh account journal'} disabled={refreshing||busy} onPress={()=>void refreshJournal()}/><Pressable accessibilityRole="button" style={S.chip} onPress={()=>navigation.navigate('Home',{screen:'PersonalSanctuary'})}><Text style={S.body}>Open device journal ›</Text></Pressable><Text style={S.muted}>Entries are stored in your account with database access controls. Not end-to-end encrypted; avoid highly sensitive information.</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{['study','prayer','encounter','bookmark'].map(x=><Pressable key={x} disabled={busy||uncertainSave} onPress={()=>setKind(x)} style={[S.chip,kind===x&&{borderColor:p.gold}]}><Text style={S.muted}>{x}</Text></Pressable>)}</View><TextInput style={S.input} placeholder="Title" placeholderTextColor={p.muted} value={title} editable={!busy&&!uncertainSave} onChangeText={setTitle} maxLength={200}/><TextInput style={[S.input,{minHeight:110}]} placeholder="Private reflection" placeholderTextColor={p.muted} value={body} editable={!busy&&!uncertainSave} onChangeText={setBody} multiline maxLength={20000}/><Button label={busy?'Saving…':editingEntry?'Save changes':'Save entry'} disabled={busy||refreshing||uncertainSave||!title.trim()||!body.trim()} onPress={()=>void save()}/>{(editingEntry||title||body)&&<Button label="Clear account draft" disabled={busy||refreshing} onPress={()=>Alert.alert('Clear this draft?','Saved account reflections are not deleted.',[{text:'Keep draft',style:'cancel'},{text:'Clear',style:'destructive',onPress:()=>{setEditingEntry(null);setTitle('');setBody('');setUncertainSave(false);setMsg('');}}])}/>}{entries.slice(0,entryLimit).map(e=><View key={e.id} style={S.card}><Text style={S.eyebrow}>{e.kind}</Text><Text style={S.heading}>{e.title}</Text><Text selectable numberOfLines={expandedEntries[e.id]||e.body.length<=180?undefined:4} style={S.body}>{e.body}</Text>{e.body.length>180&&<Pressable accessibilityRole="button" accessibilityState={{expanded:!!expandedEntries[e.id]}} onPress={()=>setExpandedEntries(old=>({...old,[e.id]:!old[e.id]}))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{expandedEntries[e.id]?'Show less':'Read full reflection'}</Text></Pressable>}<Button label="Edit entry" disabled={busy||refreshing||uncertainSave} onPress={()=>{if(title.trim()||body.trim()){setMsg("Save or cancel your current draft before editing another entry.");return;}setEditingEntry(e.id);setKind(e.kind);setTitle(e.title);setBody(e.body);setMsg("Entry opened in the editor above.");}}/><Button label="Delete entry" disabled={busy||refreshing||uncertainSave} onPress={()=>Alert.alert("Delete this reflection?","This permanently removes the account-synced entry.",[{text:"Cancel",style:"cancel"},{text:"Delete",style:"destructive",onPress:async()=>{if(journalLock.current||activeUserId()!==session.user.id)return;journalLock.current=true;requestGeneration.current++;setBusy(true);try{const deleted=await api('/rest/v1/sanctuary_entries?id=eq.'+encodeURIComponent(e.id)+'&user_id=eq.'+encodeURIComponent(session.user.id),'DELETE',undefined,session.access_token);if(activeUserId()!==session.user.id)return;if(!verifiedJournalDeletion(deleted,session.user.id,e.id))throw Error('Deletion not confirmed');setEntries(old=>old.filter(x=>x.id!==e.id));if(editingEntry===e.id){setEditingEntry(null);setTitle("");setBody("");}setMsg('Reflection deleted from your account.');}catch{setMsg('Account deletion of this reflection was not confirmed. Refresh your journal before retrying.');}finally{journalLock.current=false;setBusy(false);}}}])}/></View>)}{entries.length>entryLimit&&<Button label={'Show more reflections ('+(entries.length-entryLimit)+')'} onPress={()=>setEntryLimit(v=>v+12)}/>}</>}<Button label="Sign out" disabled={busy||refreshing} onPress={()=>{if(title.trim()||body.trim()){Alert.alert('Unsaved account reflection','Save your reflection or clear the account draft before signing out.');return;}dispatch(clearChat());setEntries([]);setMsg('');signOut();}}/></>}{!!msg&&<Text accessibilityLiveRegion="polite" style={S.muted}>{msg}</Text>}</Page>}
