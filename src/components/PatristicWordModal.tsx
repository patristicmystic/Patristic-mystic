import React,{useEffect,useState} from 'react';
import {AccessibilityInfo,Alert,Modal,Platform,Pressable,ScrollView,Share,StatusBar,Text,View} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import Svg,{Path,Defs,LinearGradient,Stop,Rect} from 'react-native-svg';
import {earlyChurchPalettes} from '../theme/earlyChurchPalette';
import {sanctuaryDesign as d,useAppearance} from '../theme/Appearance';
import {useEdgeBack} from './EdgeBack';
import QuoteCard from './QuoteCard';
import {BrandMark} from './BrandIdentity';
import type {DailyWord} from '../data/patristicMysticWord';

const serif=Platform.OS==='ios'?'Georgia':'serif';
export default function PatristicWordModal({visible,word,bookVerified,onClose,onSource,onBook}:{visible:boolean;word:DailyWord;bookVerified:boolean;onClose:()=>void;onSource:()=>void;onBook:()=>void}){
 const {dark}=useAppearance();const [override,setOverride]=useState<boolean|null>(null);
 const [reduceMotion,setReduceMotion]=useState(true);
 useEffect(()=>{let active=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setReduceMotion(v);}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{active=false;sub.remove();};},[]);
 const night=override??dark,c=earlyChurchPalettes[night?'dark':'light'];
 async function share(){
  try{await Share.share({message:['Patristic Mystic Word — '+word.title,...(bookVerified?['“'+word.bookQuote+'” — Alberto Carlesimo, A House Not Made With Hands, '+word.chapter]:[]),'“'+word.father.quote+'” — '+word.father.author+', '+word.father.reference,'Reflection: '+word.why,'Practice: '+word.practice,word.prayer].join('\n\n')});}
  catch{Alert.alert('Share','Unable to open sharing. Please try again.');}
 }
 const button=(label:string,fn:()=>void,path:string)=><Pressable accessibilityRole="button" accessibilityLabel={label} onPress={fn} style={({pressed})=>({width:48,height:48,borderRadius:24,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:c.border,backgroundColor:c.raised,opacity:pressed?.65:1})}><Svg width={24} height={24} viewBox="0 0 24 24"><Path d={path} fill="none" stroke={c.gold} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/></Svg></Pressable>;
 const divider=<View style={{flexDirection:'row',alignItems:'center',gap:12,marginVertical:8}}><View style={{flex:1,height:1,backgroundColor:c.border}}/><Text style={{fontSize:23,color:c.gold}}>✚</Text><View style={{flex:1,height:1,backgroundColor:c.border}}/></View>;
 const section=(title:string,text:string,attribution?:string,action?:()=>void)=><View style={{gap:10,alignItems:'center'}}><Text accessibilityRole="header" style={{...d.type.section,color:c.gold,textAlign:'center'}}>✚  {title}</Text><Text style={{fontFamily:serif,fontSize:20,lineHeight:31,color:c.text,textAlign:'center'}}>{text}</Text>{!!attribution&&<Pressable accessibilityRole="button" accessibilityLabel={'Read source: '+attribution} onPress={action} style={{minHeight:44,justifyContent:'center'}}><Text style={{...d.type.supporting,color:c.muted,textAlign:'center',fontStyle:'italic'}}>{attribution} ›</Text></Pressable>}</View>;
 return <Modal visible={visible} animationType={reduceMotion?'none':'fade'} presentationStyle="fullScreen" onRequestClose={onClose}>
  {visible&&<SafeAreaProvider><WordSurface onClose={onClose} background={c.background}>
   <StatusBar barStyle={night?'light-content':'dark-content'}/>
   <Svg width="100%" height="100%" style={{position:'absolute',top:0,left:0}} pointerEvents="none"><Defs><LinearGradient id="wordGradient" x1="0%" y1="0%" x2="70%" y2="100%"><Stop offset="0%" stopColor={c.raised}/><Stop offset="62%" stopColor={c.background}/><Stop offset="100%" stopColor={c.quiet}/></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#wordGradient)"/></Svg>
   <View style={{flexDirection:'row',justifyContent:'space-between',paddingHorizontal:20,paddingVertical:8}}>
    {button('Close daily word',onClose,'M6 6L18 18 M18 6L6 18')}
    <View style={{flexDirection:'row',gap:8}}>{button(night?'Use light reading appearance':'Use dark reading appearance',()=>setOverride(!night),'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M12 2V5 M12 19V22 M2 12H5 M19 12H22 M5 5L7 7 M17 17L19 19 M5 19L7 17 M17 7L19 5')}{button('Share daily word',()=>void share(),'M12 16V3 M7 8L12 3L17 8 M7 12H4V21H20V12H17')}</View>
   </View>
   <ScrollView style={{flex:1}} contentContainerStyle={{width:'100%',maxWidth:660,alignSelf:'center',paddingHorizontal:24,paddingTop:16,paddingBottom:40,gap:24}} showsVerticalScrollIndicator={false}>
    <View style={{alignItems:'center',gap:12}}><BrandMark size={64}/><Text accessibilityRole="header" style={{...d.type.title,color:c.text,textAlign:'center'}}>Patristic Mystic Word</Text><Text style={{...d.type.supporting,color:c.muted,fontStyle:'italic'}}>Daily word · reflection</Text><Text style={{...d.type.display,color:c.gold,textAlign:'center'}}>{word.title}</Text></View>
    {divider}
    {bookVerified?section('From the book','“'+word.bookQuote+'”','A House Not Made With Hands · '+word.chapter,onBook):<Text style={{...d.type.supporting,color:c.muted,textAlign:'center'}}>Book excerpt withheld until matched against the installed edition.</Text>}
    {section('From the Fathers','“'+word.father.quote+'”',word.father.author+' · '+word.father.reference,onSource)}
    <QuoteCard key={word.father.workId+':'+word.father.quote} text={word.father.quote} source={word.father.author+' · '+word.father.reference}/>
    {section('Why it matters',word.why)}
    {section('In practice',word.practice)}
    {divider}
    <Text style={{...d.type.section,color:c.text,textAlign:'center',fontStyle:'italic',lineHeight:32}}>{word.prayer}</Text>
    <Text style={{...d.type.supporting,color:c.muted,textAlign:'center'}}>Reflection and prayer are editorial devotional guidance.</Text>
    <Pressable accessibilityRole="button" onPress={onClose} style={({pressed})=>({minHeight:50,justifyContent:'center',alignItems:'center',borderRadius:25,backgroundColor:c.gold,opacity:pressed?.7:1})}><Text style={{...d.type.headline,color:c.inverse}}>Continue to Today</Text></Pressable>
   </ScrollView>
  </WordSurface></SafeAreaProvider>}
 </Modal>;
}
function WordSurface({children,onClose,background}:{children:React.ReactNode;onClose:()=>void;background:string}){
 const edge=useEdgeBack(true,onClose);
 return <SafeAreaView {...edge} edges={['top','bottom','left','right']} style={{flex:1,backgroundColor:background}}>{children}</SafeAreaView>;
}
