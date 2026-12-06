import React,{useEffect,useRef,useState} from 'react';
import {Animated,Modal,Pressable,ScrollView,Text,View,Image,useWindowDimensions,StyleSheet} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {GestureDetector,GestureHandlerRootView,usePanGesture} from 'react-native-gesture-handler';
import Svg,{Path} from 'react-native-svg';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {useAuth,api} from '../auth/Auth';
import {BrandMark} from './BrandIdentity';
import {readPrivateAvatar} from '../services/profile-preview';
import {readProgress} from '../services/journey-progress';
import {stageId} from '../data/journeyProgress';
import sonship from '../data/sonshipPath.json';
type Destination={title:string;route:string;tab?:boolean;params?:any};
const groups:{title:string;items:Destination[]}[]=[
 {title:'MY SANCTUARY',items:[{title:'My account',route:'AccountTab',tab:true},{title:'My Library',route:'Bookmarks'},{title:'Encounter journal',route:'PersonalSanctuary'},{title:'Settings',route:'Settings'}]},
 {title:'DEVOTION',items:[{title:'Prayer life',route:'Liturgy',tab:true},{title:'The Secret Place',route:'SecretPlace'},{title:'Calendar & commemorations',route:'Calendar',tab:true},{title:'The Psalter',route:'Psalter'}]},
 {title:'EXPLORE THE FAITH',items:[{title:'Patristic Wisdom',route:'PatristicWisdom'},{title:'School of Sonship',route:'Journey'},{title:'Mystic Academy',route:'Academy'},{title:'Ancient Library',route:'AncientLibrary'},{title:'Greek studies',route:'Lexicon',tab:true},{title:'Apostolic Timeline',route:'ApostolicTimeline'},{title:'Sacred Spaces',route:'SacredSpaces'},{title:'Research library',route:'ResearchLibrary'}]},
 {title:'MINISTRY',items:[{title:'Teaching Vault',route:'Teachings'},{title:'Community',route:'Community'},{title:'The Book',route:'BookTab',tab:true},{title:'Patristic Mystic Shop',route:'Shop'},{title:'Ministry Studio',route:'Admin'}]}
];
export default function SanctuaryDrawer({visible,onClose,onNavigate,streak,ready,reduced}:{visible:boolean;onClose:()=>void;onNavigate:(item:Destination)=>void;streak:number;ready:boolean;reduced:boolean}){
 const {colors:c,dark,change}=useAppearance();const {session}=useAuth();const {width}=useWindowDimensions();
 const panelWidth=Math.min(width*.84,400);const [offset]=useState(()=>new Animated.Value(-panelWidth));
 const [mounted,setMounted]=useState(visible),[expanded,setExpanded]=useState<string[]>(['DEVOTION']);
 const toggleGroup=(title:string)=>setExpanded(old=>old.includes(title)?old.filter(x=>x!==title):[...old,title]);
 const owner=session?.user.id||'guest';
 const [profile,setProfile]=useState<{owner:string;name:string;photo:string|null}>({owner,name:'',photo:null});
 const [progress,setProgress]=useState<{owner:string;count:number|null}>({owner,count:null});
 const name=profile.owner===owner?profile.name:'',photo=profile.owner===owner?profile.photo:null;
 const count=progress.owner===owner?progress.count:null;
 const active=useRef({visible,panelWidth,reduced,onClose});active.current={visible,panelWidth,reduced,onClose};
 useEffect(()=>{if(!visible)return;let live=true;const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
  void readProgress(owner).then(ids=>{if(live)setProgress({owner,count:sonship.filter(x=>ids.includes(stageId(x.id))).length});}).catch(()=>{if(live)setProgress({owner,count:null});});
  if(session){
   void api('/auth/v1/user','GET',undefined,session.access_token).then(u=>{if(live&&u?.id===owner)setProfile(p=>({owner,name:typeof u.user_metadata?.display_name==='string'?u.user_metadata.display_name.trim().slice(0,80):'',photo:p.owner===owner?p.photo:null}));}).catch(()=>{});
   void readPrivateAvatar(session,controller.signal).then(uri=>{if(live)setProfile(p=>({owner,name:p.owner===owner?p.name:'',photo:uri}));}).catch(()=>{}).finally(()=>clearTimeout(timeout));
  }
  return()=>{live=false;clearTimeout(timeout);controller.abort();};
 },[visible,owner,session?.access_token]);
 const pending=useRef<Destination|null>(null);
 const closing=useRef(false);
 const close=()=>{if(!active.current.visible||closing.current)return;closing.current=true;active.current.onClose();};
 const navigate=(item:Destination)=>{if(!active.current.visible||closing.current)return;pending.current=item;close();};
 const navigationRef=useRef(onNavigate);navigationRef.current=onNavigate;
 const finish=()=>{setMounted(false);const item=pending.current;pending.current=null;if(item)navigationRef.current(item);};
 const finishRef=useRef(finish);finishRef.current=finish;
 useEffect(()=>{offset.stopAnimation();if(visible){closing.current=false;pending.current=null;setMounted(true);if(reduced)offset.setValue(0);else Animated.spring(offset,{toValue:0,damping:24,stiffness:235,mass:.85,overshootClamping:true,useNativeDriver:true}).start();}else{if(reduced){offset.setValue(-panelWidth);finishRef.current();}else Animated.timing(offset,{toValue:-panelWidth,duration:170,useNativeDriver:true}).start(({finished})=>{if(finished&&!active.current.visible)finishRef.current();});}return()=>offset.stopAnimation();},[visible,panelWidth,reduced,offset]);
 const snapOpen=()=>{if(!active.current.visible||closing.current)return;if(active.current.reduced)offset.setValue(0);else Animated.spring(offset,{toValue:0,damping:24,stiffness:235,mass:.85,useNativeDriver:true}).start();};
 const multiTouch=useRef(false);
 const pan=usePanGesture({
  enabled:visible,runOnJS:true,activeOffsetX:-14,failOffsetX:12,failOffsetY:[-12,12],minPointers:1,maxPointers:1,cancelsTouchesInView:true,
  onBegin:e=>{multiTouch.current=e.numberOfPointers>1;},
  onTouchesDown:e=>{if(e.allTouches.length>1)multiTouch.current=true;},
  onActivate:()=>{if(active.current.visible&&!closing.current)offset.stopAnimation();},
  onUpdate:e=>{if(e.numberOfPointers>1)multiTouch.current=true;if(active.current.visible&&!closing.current&&!active.current.reduced&&!multiTouch.current)offset.setValue(Math.max(-active.current.panelWidth,Math.min(0,e.translationX)));},
  onDeactivate:e=>{if(!active.current.visible||closing.current)return;const dx=e.translationX,dy=e.translationY;if(!e.canceled&&!multiTouch.current&&Math.abs(dx)>Math.abs(dy)*1.5&&(dx<-active.current.panelWidth*.22||(dx<-35&&e.velocityX<-500)))close();else snapOpen();}
 });

 const routeIcons:Record<string,string>={AccountTab:'M12 12A4 4 0 1 0 12 4A4 4 0 0 0 12 12 M4 22V19C4 13 20 13 20 19V22',Bookmarks:'M6 3H18V21L12 17L6 21Z',PersonalSanctuary:'M5 3H20V21H5Z M8 7H16 M8 11H16 M8 15H14',Settings:'M12 2V5 M12 19V22 M2 12H5 M19 12H22 M5 5L7 7 M17 17L19 19 M5 19L7 17 M17 7L19 5 M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7',Liturgy:'M12 2V22 M5 8H19',SecretPlace:'M5 22V10A7 7 0 0 1 19 10V22 M9 22V11A3 3 0 0 1 15 11V22',Calendar:'M3 5H21V21H3Z M3 10H21 M8 2V7 M16 2V7',Psalter:'M5 3H19V21H5Z M8 7H16 M8 11H16',PatristicWisdom:'M12 3L20 7V16L12 21L4 16V7Z M8 12H16 M12 8V16',Journey:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2 M16 8L14 14L8 16L10 10Z',AncientLibrary:'M4 3H8V21H4Z M10 3H14V21H10Z M16 3L20 4L22 20L18 21Z',SacredSpaces:'M3 21H21 M5 21V10L12 4L19 10V21 M10 21V15H14V21',ApostolicTimeline:'M5 4V20 M5 6H20 M5 12H16 M5 18H20',Community:'M8 11A3 3 0 1 0 8 5A3 3 0 1 0 8 11 M16 11A3 3 0 1 0 16 5A3 3 0 1 0 16 11 M2 21V18C2 12 14 12 14 18V21 M15 14C19 13 22 15 22 19V21',Teachings:'M5 3L21 12L5 21Z',Shop:'M3 7H21L19 22H5Z M8 7V5A4 4 0 0 1 16 5V7',BookTab:'M5 3H19V21H5Z M8 3V21 M11 8H16 M11 12H16'};
 const icon=(path:string)=><Svg width={21} height={21} viewBox="0 0 24 24"><Path d={path} fill="none" stroke={c.gold} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/></Svg>;
 return <Modal visible={mounted} transparent animationType="none" onRequestClose={close}><GestureHandlerRootView style={{flex:1}}><SafeAreaProvider><View style={{flex:1,backgroundColor:'rgba(0,0,0,.58)'}}><Pressable accessibilityRole="button" accessibilityLabel="Close sanctuary menu" onPress={close} style={StyleSheet.absoluteFill}/><GestureDetector gesture={pan}><Animated.View collapsable={false} pointerEvents={visible?'auto':'none'} accessibilityViewIsModal style={{width:panelWidth,maxWidth:'100%',height:'100%',backgroundColor:c.background,borderRightWidth:1,borderColor:c.border,transform:[{translateX:offset}]}}><SafeAreaView style={{flex:1}}><ScrollView showsVerticalScrollIndicator={false} directionalLockEnabled contentContainerStyle={{padding:18,gap:17,paddingBottom:36}}>
 <View style={{gap:12}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><View style={{flexDirection:'row',backgroundColor:c.panel,borderRadius:24,borderWidth:1,borderColor:c.border,padding:3}}>{(['dark','light'] as const).map(mode=><Pressable key={mode} accessibilityRole="button" accessibilityLabel={mode+' appearance'} accessibilityState={{selected:dark===(mode==='dark')}} onPress={()=>change(mode)} style={{minWidth:44,minHeight:44,borderRadius:22,alignItems:'center',justifyContent:'center',backgroundColor:dark===(mode==='dark')?c.raised:'transparent'}}>{icon(mode==='dark'?'M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15Z':'M12 2V5 M12 19V22 M2 12H5 M19 12H22 M5 5L7 7 M17 17L19 19 M5 19L7 17 M17 7L19 5 M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7')}</Pressable>)}</View><Pressable accessibilityRole="button" accessibilityLabel="Close menu" onPress={close} style={{width:44,height:44,borderRadius:22,backgroundColor:c.panel,alignItems:'center',justifyContent:'center'}}>{icon('M6 6L18 18 M18 6L6 18')}</Pressable></View>
 <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={()=>navigate({title:'My account',route:'AccountTab',tab:true})} style={{alignItems:'center',gap:8}}>{photo?<Image source={{uri:photo}} accessibilityLabel="Your profile photo" style={{width:68,height:68,borderRadius:34,borderWidth:2,borderColor:c.gold}}/>:<BrandMark size={62}/>}<Text style={{...d.type.section,color:c.text,textAlign:'center'}}>{name||(session?'My Sanctuary':'Welcome, pilgrim')}</Text><Text style={{...d.type.eyebrow,color:c.gold}}>PATRISTIC MYSTIC</Text></Pressable>
 <View style={{borderTopWidth:1,borderBottomWidth:1,borderColor:c.border,paddingVertical:12,gap:12}}><View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={{flex:1,alignItems:'center',gap:3}}><Text style={{...d.type.title,color:c.gold}}>{ready?streak:'—'}</Text><Text style={{...d.type.supporting,color:c.text}}>Day streak</Text></View><View style={{width:1,height:38,backgroundColor:c.border}}/><Pressable accessibilityRole="button" accessibilityLabel="Open your formation progress" onPress={()=>navigate({title:'School of Sonship',route:'Journey'})} style={{flex:1,alignItems:'center',gap:3,minHeight:44}}><Text style={{...d.type.title,color:c.gold}}>{count===null?'—':count+'/'+sonship.length}</Text><Text style={{...d.type.supporting,color:c.text}}>Formation ›</Text></Pressable></View><View accessibilityRole="progressbar" accessibilityValue={count===null?{text:'Progress unavailable'}:{min:0,max:sonship.length,now:count}} style={{height:5,borderRadius:3,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:5,width:((count??0)/sonship.length*100)+'%',backgroundColor:c.gold}}/></View><Text style={{fontSize:12,color:c.muted,textAlign:'center'}}>Your personal rhythm · at your own pace</Text></View></View>
 <Pressable accessibilityRole="button" onPress={()=>navigate({title:'Teaching Vault',route:'Teachings'})} style={{backgroundColor:c.porphyryWash,borderRadius:22,borderWidth:1,borderColor:c.border,padding:14,gap:5}}><Text style={{...d.type.eyebrow,color:c.porphyry}}>TORN VEIL MINISTRIES</Text><Text style={{...d.type.section,color:c.text}}>Listen & grow</Text><Text style={{...d.type.supporting,color:c.muted}}>Teachings for life in Christ ›</Text></Pressable>
 {groups.map(group=><View key={group.title} style={{gap:4}}><Pressable accessibilityRole="button" accessibilityState={{expanded:group.title==='MY SANCTUARY'||expanded.includes(group.title)}} onPress={()=>toggleGroup(group.title)} disabled={group.title==='MY SANCTUARY'} style={{minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{...d.type.eyebrow,color:c.gold}}>{group.title}</Text>{group.title!=='MY SANCTUARY'&&<Text style={{color:c.gold,fontSize:23}}>{expanded.includes(group.title)?'−':'+'}</Text>}</Pressable>{(group.title==='MY SANCTUARY'||expanded.includes(group.title))&&group.items.map(item=><Pressable key={item.title} accessibilityRole="button" onPress={()=>navigate(item)} style={({pressed})=>({flexDirection:'row',alignItems:'center',minHeight:50,gap:12,borderBottomWidth:1,borderColor:c.border,opacity:pressed?.7:1})}><View style={{width:34,height:34,backgroundColor:c.amberWash,borderRadius:17,alignItems:'center',justifyContent:'center'}}>{icon(routeIcons[item.route]||'M5 12H18 M13 7L18 12 13 17')}</View><Text style={{...d.type.body,color:c.text,flex:1}}>{item.title}</Text><Text style={{color:c.muted,fontSize:20}}>›</Text></Pressable>)}</View>)}
 </ScrollView></SafeAreaView></Animated.View></GestureDetector></View></SafeAreaProvider></GestureHandlerRootView></Modal>;
}
