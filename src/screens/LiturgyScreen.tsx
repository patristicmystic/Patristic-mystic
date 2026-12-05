import React from 'react';
import {View,Text,Pressable,ScrollView,Linking,Alert,Platform} from 'react-native';
import {useAppearance} from '../theme/Appearance';
const sources=[
 {title:'Morning Prayers',detail:'Traditional morning prayer rule',url:'https://www.oca.org/orthodoxy/prayers/morning-prayers'},
 {title:'O Heavenly King and Trisagion Prayers',detail:'Traditional opening prayers; seasonal practice varies',url:'https://www.oca.org/orthodoxy/prayers/trisagion'},
 {title:'Prayer of the Hours',detail:'Traditional prayer for the canonical hours',url:'https://www.oca.org/orthodoxy/prayers/prayer-of-the-hours'},
 {title:'Evening Prayers',detail:'Traditional evening prayer rule',url:'https://www.oca.org/orthodoxy/prayers/evening-prayers'},
 {title:'Daily service texts and readings',detail:'Full liturgical resources and appointed readings',url:'https://www.oca.org/daily-service-texts-readings'}
];
function LiturgyScreen(){
 const {colors:c}=useAppearance();
 const hour=new Date().getHours();
 const current=hour<6?'Night prayer':hour<9?'First Hour':hour<12?'Third Hour':hour<15?'Sixth Hour':hour<18?'Ninth Hour':'Evening prayer';
 const serif=Platform.OS==='ios'?'Georgia':'serif';
 const open=(url:string)=>void Linking.openURL(url).catch(()=>Alert.alert('Unable to open prayer source'));
 return <ScrollView style={{flex:1,backgroundColor:c.background}} contentContainerStyle={{paddingHorizontal:20,paddingTop:18,paddingBottom:28,gap:18,width:'100%',maxWidth:760,alignSelf:'center'}}>
  <Text style={{color:c.gold,fontSize:12,letterSpacing:1.5}}>THE HOURS</Text>
  <Text style={{color:c.text,fontSize:34,fontFamily:serif}}>Prayer</Text>
  <Text style={{color:c.muted,lineHeight:22}}>{current} · Daily prayer rhythm</Text>
  <View style={{backgroundColor:c.panel,borderRadius:22,padding:22,gap:12,borderWidth:1,borderColor:c.border}}>
   <Text style={{color:c.gold,fontSize:12,letterSpacing:1.4}}>THE JESUS PRAYER</Text>
   <Text selectable style={{color:c.text,fontSize:24,lineHeight:36,fontFamily:serif}}>Lord Jesus Christ, Son of God, have mercy on me, a sinner.</Text>
   <Pressable accessibilityRole="link" onPress={()=>open('https://www.oca.org/orthodoxy/the-orthodox-faith/spirituality/prayer-fasting-and-almsgiving/the-jesus-prayer')}><Text style={{color:c.gold,paddingVertical:8}}>Orthodox Church in America · Source ›</Text></Pressable>
  </View>
  <View style={{backgroundColor:c.panel,borderRadius:22,padding:22,gap:12,borderWidth:1,borderColor:c.border}}>
   <Text style={{color:c.gold,fontSize:12,letterSpacing:1.4}}>TRISAGION</Text>
   <Text selectable style={{color:c.text,fontSize:23,lineHeight:34,fontFamily:serif}}>O Holy God, Holy Mighty, Holy Immortal One, have mercy upon us.</Text>
   <Text style={{color:c.muted,fontSize:13}}>Traditionally recited three times. Isabel Hapgood, Service Book (1906).</Text>
   <Pressable accessibilityRole="link" onPress={()=>open('https://thelampada.com/prayers/trisagion')}><Text style={{color:c.gold,paddingVertical:8}}>Historical text and source ›</Text></Pressable>
  </View>
  <View style={{backgroundColor:c.panel,borderRadius:22,padding:22,gap:12,borderWidth:1,borderColor:c.border}}>
   <Text style={{color:c.gold,fontSize:12,letterSpacing:1.4}}>THE LORD’S PRAYER</Text>
   <Text selectable style={{color:c.text,fontSize:21,lineHeight:33,fontFamily:serif}}>Our Father which art in heaven, Hallowed be thy name. Thy kingdom come. Thy will be done in earth, as it is in heaven. Give us this day our daily bread. And forgive us our debts, as we forgive our debtors. And lead us not into temptation, but deliver us from evil.</Text>
   <Text style={{color:c.muted,fontSize:13}}>Matthew 6:9–13 · KJV reference wording. For the Orthodox liturgical wording and conclusion, see the source below.</Text>
   <Pressable accessibilityRole="link" onPress={()=>open('https://www.oca.org/orthodoxy/prayers/trisagion')}><Text style={{color:c.gold,paddingVertical:8}}>Orthodox prayer rule ›</Text></Pressable>
  </View>
  <Text style={{color:c.text,fontSize:24,fontFamily:serif}}>Traditional prayer texts</Text>
  <Text style={{color:c.muted,lineHeight:22}}>Read the published Orthodox prayers in their original source editions. This collection is not a complete local Horologion.</Text>
  {sources.map(s=><Pressable key={s.url} accessibilityRole="link" onPress={()=>open(s.url)} style={{paddingVertical:14,borderBottomWidth:1,borderBottomColor:c.border,gap:5}}>
   <Text style={{color:c.text,fontSize:18,fontWeight:'600'}}>{s.title} ›</Text>
   <Text style={{color:c.muted,lineHeight:20}}>{s.detail} · OCA</Text>
  </Pressable>)}
 </ScrollView>;
}
export {LiturgyScreen};
export default LiturgyScreen;
