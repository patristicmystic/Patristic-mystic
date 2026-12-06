import React,{useRef,useState} from 'react';
import {View,Text,Pressable,ScrollView,Share,Platform} from 'react-native';
import {BrandMark} from '../components/BrandIdentity';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {ministry} from '../config/ministry';
export default function MembershipScreen(){
 const {colors:c}=useAppearance();const lock=useRef(false);const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function invite(){
  if(lock.current)return;lock.current=true;setBusy(true);setNotice('');
  try{
   // The public app is not released. Share only the ministry introduction, never
   // an Expo tunnel, account identifier, invitation token or unpublished content.
   const url=ministry.youtube;
   const message='Discover Patristic Mystic, an upcoming Torn Veil Ministries app for Scripture, prayer, the early Church and life in Christ. The app is in private preview; follow the ministry for launch news. '+url;
   await Share.share({message,title:'Discover Patristic Mystic'},{dialogTitle:'Invite a friend'});
  }catch{setNotice('The share sheet could not open. Please try again.');}
  finally{lock.current=false;setBusy(false);}
 }
 const body={color:c.muted,fontSize:15,lineHeight:23};
 return <ScrollView style={{flex:1,backgroundColor:c.background}} contentContainerStyle={{padding:22,gap:22,maxWidth:660,width:'100%',alignSelf:'center',paddingBottom:44}}>
  <View style={{alignItems:'center',gap:10,paddingVertical:12}}><BrandMark size={70}/><Text style={{...d.type.eyebrow,color:c.gold}}>TORN VEIL MINISTRIES</Text><Text accessibilityRole="header" style={{...d.type.title,color:c.text,textAlign:'center'}}>Share the journey</Text><Text style={[body,{textAlign:'center'}]}>Invite someone to discover Scripture, prayer and the wisdom of the early Church.</Text></View>
  <Pressable accessibilityRole="button" accessibilityState={{disabled:busy,busy}} disabled={busy} onPress={()=>void invite()} style={{minHeight:52,borderRadius:24,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',padding:14,opacity:busy?.6:1}}><Text style={{color:c.inverse,fontWeight:'700',fontSize:16}}>Invite a friend</Text></Pressable>
  <Text style={body}>During private preview, the invitation shares the ministry's public channel, not an app download or private access link.</Text>
  {!!notice&&<Text accessibilityLiveRegion="polite" style={body}>{notice}</Text>}
  <View style={{gap:12,borderTopWidth:1,borderColor:c.border,paddingTop:20}}>
   <Text style={{...d.type.eyebrow,color:c.gold}}>MEMBERSHIP &amp; PRICING</Text>
   <Text accessibilityRole="header" style={{...d.type.section,color:c.text}}>Private preview</Text>
   <Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:32,color:c.gold}}>No subscription charge</Text>
   <Text style={body}>There is no paid membership or checkout in this preview. Available app features remain accessible without a subscription.</Text>
   <Text style={{...d.type.headline,color:c.text}}>Future membership</Text>
   <Text style={body}>We are exploring ways to support ongoing ministry, library development, guided learning and high-quality audio. Membership benefits, pricing and availability will be announced before any paid plan launches.</Text>
   <Text style={{color:c.text,fontWeight:'600',fontSize:15}}>Price: not announced</Text>
   <Text style={body}>No payment is requested. No plan is activated automatically. This information does not promise future features or a particular price.</Text>
  </View>
 </ScrollView>;
}
