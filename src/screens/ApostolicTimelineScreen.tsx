import React,{useEffect,useRef,useState} from 'react';
import {ScrollView,View,Text,Pressable,Platform} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {preferredNT} from '../data/scriptureCorpus';
import timeline from '../data/apostolicTimeline.json';
import WitnessPortrait from '../components/WitnessPortrait';
type Event={id:string;period:string;title:string;theme:string;summary:string;source:string;bible?:string[];workId?:string;page?:number;certainty:string};
const events:Event[]=timeline;
const serif=Platform.OS==='ios'?'Georgia':'serif';
export default function ApostolicTimelineScreen({navigation,route}:any){
 const {colors:c}=useAppearance();
 const requested=events.find(e=>e.id===route?.params?.eventId)?.id;
 const [selected,setSelected]=useState<string|null>(requested??null);
 const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null);
 const position=useRef<{id:string|undefined;y?:number;done:boolean}>({id:requested,done:false});
 if(position.current.id!==requested)position.current={id:requested,done:false};
 useEffect(()=>{setSelected(requested??null);},[requested]);
 function scrollToRequested(){const p=position.current;if(!p.id||p.done||p.y===undefined)return;requestAnimationFrame(()=>{if(position.current!==p||p.done||!scroll.current)return;p.done=true;scroll.current.scrollTo({y:Math.max(0,p.y!-12),animated:false});});}
 function openSource(event:Event){if(event.bible)navigation.navigate('BibleLibrary',{studyReference:{book:event.bible[0],chapter:event.bible[1],verse:event.bible[2],edition:preferredNT}});else if(event.workId)navigation.navigate('AncientLibrary',{workId:event.workId,readingPage:event.page??0,collection:'Christian'});}
 return <ScrollView ref={scroll} onContentSizeChange={scrollToRequested} directionalLockEnabled style={{flex:1,backgroundColor:c.background}} contentInsetAdjustmentBehavior="never" contentContainerStyle={{paddingHorizontal:18,paddingTop:18,paddingBottom:48,width:'100%',maxWidth:760,alignSelf:'center'}}>
 <View style={{gap:6,paddingBottom:24}}><Text accessibilityRole="header" style={{fontFamily:serif,fontSize:29,lineHeight:36,color:c.text}}>From Christ to the early Church</Text><Text style={{...d.type.supporting,color:c.muted}}>Walk through the centuries with the witnesses of the faith.</Text></View>
 {events.map((e,i)=>{
 const expanded=selected===e.id,first=i===0,last=i===events.length-1;
 return <View key={e.id} onLayout={e.id===requested?ev=>{if(position.current.id===e.id){position.current.y=ev.nativeEvent.layout.y;scrollToRequested();}}:undefined} style={{flexDirection:'row',gap:12}}>
  <View accessible={false} style={{width:64,alignItems:'center',alignSelf:'stretch'}}>
   {!first&&<View style={{position:'absolute',top:0,height:39,width:1,backgroundColor:c.gold,opacity:.55}}/>}
   {!last&&<View style={{position:'absolute',top:39,bottom:0,width:1,backgroundColor:c.gold,opacity:.55}}/>}
   <View style={{marginTop:8,backgroundColor:c.background,borderRadius:34,padding:3,borderWidth:1,borderColor:c.gold}}>
    {first?<View style={{width:54,height:54,borderRadius:27,backgroundColor:c.hero,alignItems:'center',justifyContent:'center'}}><Svg width={34} height={34} viewBox="0 0 32 32"><Path d="M16 3V29 M6 12H26" stroke="#E5C78C" strokeWidth={2} strokeLinecap="round" fill="none"/></Svg></View>:<WitnessPortrait name={e.title} id={e.id} size={54}/>}
   </View>
   <View style={{position:'absolute',top:39,right:-12,width:12,height:1,backgroundColor:c.gold,opacity:.55}}/>
  </View>
  <View style={{flex:1,paddingBottom:20}}>
   <Pressable accessibilityRole="button" accessibilityState={{expanded}} accessibilityLabel={e.title+', '+e.period} onPress={()=>setSelected(expanded?null:e.id)} style={({pressed})=>({paddingVertical:9,paddingHorizontal:12,gap:5,borderRadius:16,backgroundColor:expanded?c.amberWash:c.background,opacity:pressed?.65:1})}>
    <Text style={{fontSize:12,color:c.gold,fontWeight:'600'}}>{e.period}</Text>
    <View style={{flexDirection:'row',gap:8,alignItems:'center'}}><Text style={{fontFamily:serif,fontSize:22,lineHeight:29,color:c.text,flex:1}}>{e.title}</Text><Text style={{color:c.gold,fontSize:19}}>{expanded?'−':'+'}</Text></View>
    <Text style={{...d.type.supporting,color:c.muted}}>{e.theme}</Text>
   </Pressable>
   {expanded&&<View style={{padding:12,gap:10}}><Text selectable style={{fontFamily:serif,fontSize:19,lineHeight:28,color:c.text}}>{e.summary}</Text><Text style={{...d.type.supporting,color:c.muted}}>{e.certainty}</Text><Text selectable style={{...d.type.supporting,color:c.gold}}>{e.source}</Text>{(e.bible||e.workId)&&<Pressable accessibilityRole="button" onPress={()=>openSource(e)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{e.bible?'Read Scripture ›':'Read the primary work ›'}</Text></Pressable>}</View>}
  </View>
 </View>;
 })}
 <Text style={{...d.type.supporting,color:c.muted,paddingTop:8}}>Approximate chronology of texts and witnesses, not a documented chain of discipleship. Dates and attributions are sometimes disputed. Portraits are traditional iconography; symbols stand in where artwork is unavailable.</Text>
 </ScrollView>;
}
